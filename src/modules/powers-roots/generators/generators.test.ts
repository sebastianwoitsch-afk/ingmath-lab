/**
 * Property-Tests: Für jeden Generator × Modus × Stufe über viele Seeds gilt
 *  - jeder Referenzschritt ist äquivalent zur Vorzeile (Regeln sind korrekt)
 *  - das Ergebnis erfüllt die Zielform
 *  - alle Zahlen halten die Kopfrechen-Grenzen ein
 *  - Bug-Hunt: genau eine falsche Zeile; Blitz: genau eine richtige Antwort
 */
import { describe, expect, it } from 'vitest';
import { checkEquivalence } from '@core/cas/equivalence';
import { checkTargetForms } from '@core/cas/target-forms';
import { createRng } from '@core/learning/generator/rng';
import { checkPolicy } from '@core/learning/generator/policy';
import { isOp } from '@core/math/ast';
import type { DifficultyLevel, Exercise, NumberPolicy } from '@core/learning/types';
import type { DomainSpec, ExprNode } from '@core/math/types';
import { verifyAsk } from '../../../test/generator-check';
import { prLookup, PR_GENERATORS, prNumberPolicy } from '.';

const SEEDS = { scratchpad: 200, 'target-challenge': 25, 'bug-hunt': 12, blitz: 12, 'gap-fill': 25 } as const;

const eq = (a: ExprNode, b: ExprNode, domain: DomainSpec): boolean => {
  const r = checkEquivalence(a, b, { domain, samples: 12 }).relation;
  return r === 'equivalent' || r === 'equivalent-restricted';
};

function verify(ex: Exercise, policy: NumberPolicy): void {
  if (ex.mode === 'scratchpad' && ex.table) return verifyAsk(ex);
  switch (ex.mode) {
    case 'scratchpad':
    case 'target-challenge': {
      const lines = [ex.start.ast, ...ex.reference.map((s) => s.term.ast)];
      for (let i = 1; i < lines.length; i++) expect(eq(lines[i - 1]!, lines[i]!, ex.domain), `${ex.id} Schritt ${i} (${ex.reference[i - 1]!.ruleId})`).toBe(true);
      expect(checkTargetForms(lines.at(-1)!, ex.targetForms, prLookup).satisfied, ex.id).toBe(true);
      expect(checkPolicy(lines, policy), ex.id).toEqual([]);
      break;
    }
    case 'bug-hunt': {
      expect(ex.lines.length).toBeGreaterThanOrEqual(ex.difficulty <= 2 ? 3 : 4);
      expect(ex.lines.length).toBeLessThanOrEqual(5);
      for (let i = 1; i < ex.lines.length; i++) {
        expect(eq(ex.lines[i - 1]!.ast, ex.lines[i]!.ast, ex.domain), `${ex.id} Zeile ${i}`).toBe(i !== ex.faultyIndex);
      }
      expect(eq(ex.lines[ex.faultyIndex - 1]!.ast, ex.correctedLine.ast, ex.domain)).toBe(true);
      break;
    }
    case 'gap-fill': {
      expect(ex.gaps.length).toBeGreaterThanOrEqual(1);
      expect(ex.gaps.every((g) => g >= 1 && g < ex.lines.length)).toBe(true);
      for (let i = 1; i < ex.lines.length; i++) expect(eq(ex.lines[i - 1]!.ast, ex.lines[i]!.ast, ex.domain), `${ex.id} Zeile ${i}`).toBe(true);
      expect(checkPolicy(ex.lines.map((l) => l.ast), policy), ex.id).toEqual([]);
      break;
    }
    case 'blitz': {
      const q = ex.question;
      if (q.kind === 'true-false') {
        expect(isOp(q.claim.ast, 'Equal')).toBe(true);
        const [l, r] = (q.claim.ast as { args: readonly ExprNode[] }).args as [ExprNode, ExprNode];
        expect(eq(l, r, ex.domain)).toBe(q.isTrue);
      } else {
        expect(q.options.filter((o) => o.correct)).toHaveLength(1);
        expect(new Set(q.options.map((o) => JSON.stringify(o.content))).size).toBe(q.options.length);
      }
      break;
    }
  }
}

describe('Potenz- & Wurzel-Generatoren', () => {
  for (const gen of PR_GENERATORS) {
    for (const mode of gen.modes) {
      it(`${gen.id} · ${mode}`, () => {
        let ok = 0;
        for (const d of gen.difficulties) {
          for (let seed = 1; seed <= SEEDS[mode]; seed++) {
            const policy = gen.policy?.(d as DifficultyLevel) ?? prNumberPolicy(d as DifficultyLevel);
            const ex = gen.generate({ rng: createRng(seed * 7919 + d), mode, difficulty: d as DifficultyLevel, policy });
            expect(ex.mode).toBe(mode);
            verify(ex, policy);
            ok++;
          }
        }
        expect(ok).toBeGreaterThan(0);
      });
    }
  }

  it('ist reproduzierbar (gleicher Seed → gleiche Aufgabe)', () => {
    const gen = PR_GENERATORS[1]!;
    const make = () => gen.generate({ rng: createRng(4711), mode: 'scratchpad', difficulty: 3, policy: prNumberPolicy(3) });
    expect(make()).toEqual(make());
  });

  it('Bug-Fokus: provoziertes Fehlermuster wird im Bug-Hunt bevorzugt', () => {
    const gen = PR_GENERATORS.find((g) => g.id === 'pr.power-of-power')!;
    const focus = gen.provokes[0]!;
    let hits = 0;
    for (let seed = 1; seed <= 10; seed++) {
      const ex = gen.generate({ rng: createRng(seed), mode: 'bug-hunt', difficulty: 2, policy: prNumberPolicy(2), focusBug: focus });
      if (ex.mode === 'bug-hunt' && ex.bug === focus) hits++;
    }
    expect(hits).toBeGreaterThanOrEqual(6); // bevorzugt, nicht erzwungen: nicht jede Aufgabe bietet die Stelle
  });
});

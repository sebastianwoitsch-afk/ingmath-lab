/** Lieferung p16: Verkettung, Symmetrie, Bruchungleichungen, Partialbruch-Sonderfälle, Addieren und Nachkommastellen im Dualsystem. */
import { describe, expect, it } from 'vitest';
import { engine, adapter, lookupTargetForm, registry } from '../app/registry';
import { solveQuotient } from './equations/rules/rational-ineq';
import { createRng } from '@core/learning/generator/rng';
import type { ScratchpadExercise } from '@core/learning/types';
import { isOp } from '@core/math/ast';
import { evalFloat } from '@core/math/evaluate';
import { toLatex } from '@core/math/latex';
import { asLatex, type ExprNode } from '@core/math/types';
import { verifyExercise } from '../test/generator-check';

const NEW = ['fn.composition', 'fn.symmetry', 'eq.ineq-rational', 'fr.partial-fractions-special', 'ns.binary-add', 'ns.binary-fraction'];
const ast = (l: string): ExprNode => {
  const r = adapter.parse(asLatex(l));
  if (!r.ok) throw new Error(`${l}: ${r.error.message}`);
  return r.term.ast;
};
/** Wahrheitswert einer Aussage an einer Stelle; undefined, wenn nicht definiert. */
function holds(n: ExprNode, x: number): boolean | undefined {
  if (n.kind !== 'op') return undefined;
  if (isOp(n, 'Or') || isOp(n, 'And')) {
    const vs = n.args.map((a) => holds(a, x));
    return isOp(n, 'Or') ? vs.some(Boolean) : vs.every(Boolean);
  }
  const [a, b] = n.args.map((e) => evalFloat(e, { x })) as [number | undefined, number | undefined];
  if (a === undefined || b === undefined || !Number.isFinite(a)) return undefined;
  return n.op === 'Less' ? a < b : n.op === 'LessEqual' ? a <= b : n.op === 'Greater' ? a > b : a >= b;
}

describe('p16', () => {
  it('jeder neue Skill hat Aufgaben, Karte, Themenkarte, Lexikon, Fehlermuster und Nutzen', () => {
    for (const id of NEW) {
      const s = registry.modules().flatMap((m) => m.skills.map((x) => ({ m, x }))).find(({ x }) => x.id === id);
      expect(s, id).toBeDefined();
      const { m, x } = s!;
      expect(m.generators.filter((g) => g.skills.includes(x.id)).length, id).toBeGreaterThanOrEqual(2);
      expect(m.laws!.some((l) => l.skills.includes(x.id)), id).toBe(true);
      expect(m.sheets!.some((t) => t.skills.includes(x.id)), id).toBe(true);
      expect(m.glossary!.some((g) => (g.skills as readonly string[] | undefined)?.includes(id)), id).toBe(true);
      expect(m.uses?.[id], id).toBeTruthy();
      expect(x.typicalBugs!.every((b) => registry.bugPattern(b)), id).toBe(true);
    }
    expect(registry.modules().flatMap((m) => m.skills)).toHaveLength(132);
  });

  it('alle neuen Generatoren liefern in jedem Modus richtige Aufgaben', () => {
    for (const m of registry.modules())
      for (const g of m.generators.filter((q) => q.skills.some((s) => NEW.includes(s))))
        for (const mode of g.modes)
          for (const d of g.difficulties)
            for (let seed = 1; seed <= (mode === 'scratchpad' ? 25 : 8); seed++) {
              const policy = (l: typeof d) => g.policy?.(l) ?? m.numberPolicy(l);
              verifyExercise(g.generate({ rng: createRng(seed * 101 + d), mode, difficulty: d, policy: policy(d) }), policy, lookupTargetForm);
            }
  }, 120_000);

  it('Bruchungleichung: Lösung stimmt an vielen Stellen, auch an Nullstelle und Polstelle', () => {
    for (const top of ['x+1', '2x-3', '3-x', '1-2x', '5', '-4'])
      for (const bottom of ['x-2', '2x+1', '4-x', 'x'])
        for (const o of ['Less', 'LessEqual', 'Greater', 'GreaterEqual']) {
          const q = ast(`\\frac{${top}}{${bottom}}`);
          const sol = solveQuotient(q, o, 'x');
          expect(sol, `${top}/${bottom} ${o}`).toBeDefined();
          for (let i = -40; i <= 40; i++) {
            const x = i / 4;
            const v = evalFloat(q, { x });
            const want = v === undefined || !Number.isFinite(v) ? false : o === 'Less' ? v < 0 : o === 'LessEqual' ? v <= 0 : o === 'Greater' ? v > 0 : v >= 0;
            expect(holds(sol!, x), `${top}/${bottom} ${o} x=${x}: ${toLatex(sol!)}`).toBe(want);
          }
        }
  });

  it('Dualzahl mit Komma: lesen, schreiben, falsche Ziffern melden', () => {
    expect(evalFloat(ast('0{,}101_2'), {})).toBe(0.625);
    expect(evalFloat(ast('11.01_{2}'), {})).toBe(3.25);
    expect(toLatex(ast('11{,}01_2'))).toBe('11{,}01_{2}');
    expect(toLatex(ast('1011_2'))).toBe('1011_{2}');
    expect(adapter.parse(asLatex('0{,}12_2')).ok).toBe(false);
    expect(evalFloat(ast('0{,}5+1_2'), {})).toBe(1.5);
  });

  it('Verkettung: Eingabe wird erkannt, vertauschte Reihenfolge erklärt', () => {
    const g = registry.generator('fn.compose-term' as never)!;
    let seen = 0;
    let total = 0;
    for (let seed = 1; seed <= 48; seed++) {
      const d = ((seed % 5) + 1) as 1 | 2 | 3 | 4 | 5;
      const e = g.generate({ rng: createRng(seed), mode: 'scratchpad', difficulty: d, policy: registry.module('fn' as never)!.numberPolicy(d) }) as ScratchpadExercise;
      if (!('domain' in e) || !e.domain?.functions) continue; // Rückwärtsaufgabe ohne Rechenweg
      total++;
      const f = e.domain.functions;
      const swapped = g.strategyFor!(e.domain).slice(0, 1).flatMap((r) => r.apply(ast('g(f(x))')));
      expect(swapped.length).toBeGreaterThan(0);
      let t = ast('g(f(x))');
      for (let i = 0; i < 12; i++) {
        const a = g.strategyFor!(e.domain).flatMap((r) => r.apply(t))[0];
        if (!a) break;
        t = a.result;
      }
      const r = engine.evaluateStep({ lineIndex: 1, origin: e.start, previous: e.start, current: asLatex(toLatex(t)), domain: e.domain, targetForms: e.targetForms, rules: [], bugPatterns: registry.activeBugPatterns(['fn' as never]) } as never);
      expect(Object.keys(f)).toEqual(['f', 'g']);
      expect(r.verdict, `${e.instruction} → ${toLatex(t)}`).toBe('not-equivalent');
      if (r.bugMatches.some((b) => b.mutation.patternId === 'fn/composition-order')) seen++;
    }
    expect(total).toBeGreaterThanOrEqual(38);
    expect(seen).toBeGreaterThanOrEqual(total - 2);
  });
});

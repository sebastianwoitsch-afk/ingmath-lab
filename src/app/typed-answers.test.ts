/**
 * Endergebnisse so prüfen, wie man sie tippt: Die letzte Zeile jedes Lösungswegs geht als LaTeX durch den Parser,
 * dazu gleichwertige Schreibweisen (Reihenfolge, Vorzeichen). Der Baum sieht dann anders aus als der der Musterlösung –
 * „3x² − 10x − 8“ galt deshalb einmal als noch nicht zusammengefasst.
 */
import { describe, expect, it } from 'vitest';
import { hintFor } from '@core/cas/hints/hints';
import { createRng } from '@core/learning/generator/rng';
import type { ScratchpadExercise } from '@core/learning/types';
import { isOp } from '@core/math/ast';
import { toLatex } from '@core/math/latex';
import { asLatex, type ExprNode } from '@core/math/types';
import { adapter, engine, lookupTargetForm, registry } from './registry';

const ast = (l: string): ExprNode => {
  const r = adapter.parse(asLatex(l));
  if (!r.ok) throw new Error(`${l}: ${r.error.message}`);
  return r.term.ast;
};
const collected = (l: string): boolean => lookupTargetForm('fr/collected')!.check(ast(l), { id: 'fr/collected' }).length === 0;

/** Summanden bzw. Faktoren umgekehrt schreiben. */
const reversed = (n: ExprNode, op: 'Add' | 'Multiply'): ExprNode => (n.kind !== 'op' ? n : { ...n, args: (isOp(n, op) ? [...n.args].reverse() : n.args).map((a) => reversed(a, op)) });

describe('Getippte Ergebnisse', () => {
  it.each(['3x^2-10x-8', '-8-10x+3x^2', '3x^2+(-10)x-8', '3x^2-10x+(-8)', '2ab-6ba^2', 'xy^2-3y', '\\frac{x}{2}-3', '-\\frac{3x}{4}+1', 'x\\cdot3-5', '-x-y'])('%s ist zusammengefasst', (l) => expect(collected(l)).toBe(true));
  it.each(['3x^2-6x-4x-8', '3x-10-2', '2\\cdot3x-8', 'x\\cdot x-8', '\\frac{6x}{4}-1', '1x-3', 'ab-2ba', '3x^1-2'])('%s ist noch offen', (l) => expect(collected(l)).toBe(false));

  it('Musterlösung getippt: jede Aufgabe wird als fertig erkannt', () => {
    const bad = new Map<string, string>();
    let n = 0;
    for (const m of registry.modules())
      for (const g of m.generators) {
        if (!g.modes.includes('scratchpad')) continue;
        for (let s = 1; s <= 30; s++) {
          const d = g.difficulties[s % g.difficulties.length]!;
          const e = g.generate({ rng: createRng(s), mode: 'scratchpad', difficulty: d, policy: m.numberPolicy(d) }) as ScratchpadExercise;
          if (e.choice || e.table || !e.reference.length) continue;
          const last = e.reference.at(-1)!.term;
          const forms = [last.latex as string];
          if (last.kind === 'expression' && !e.domain.bindings) forms.push(...(['Add', 'Multiply'] as const).map((o) => toLatex(reversed(ast(last.latex), o))));
          for (const l of forms) {
            n++;
            const r = engine.evaluateStep({ lineIndex: 1, origin: e.start, previous: e.reference.at(-2)?.term ?? e.start, current: asLatex(l), domain: e.domain, targetForms: e.targetForms, rules: [], bugPatterns: [] } as never);
            if (!r.targetForm.satisfied) bad.set(`${g.id}${l === last.latex ? '' : ' (umgestellt)'}`, `${e.start.latex} → ${l}: ${r.targetForm.results.flatMap((x) => x.violations.map((v) => v.message))[0] ?? r.verdict}`);
          }
        }
      }
    expect([...bad].map(([k, v]) => `${k}: ${v}`)).toEqual([]);
    expect(n).toBeGreaterThan(3000);
  }, 120_000);

  it('Vergessene Minusklammer nach einer binomischen Formel wird erklärt, der richtige Schritt gilt nicht als Umweg', () => {
    const start = { latex: asLatex('(2x-1)^2-(x+3)^2'), ast: ast('(2x-1)^2-(x+3)^2'), kind: 'expression' as const };
    const step = (l: string) =>
      engine.evaluateStep({ lineIndex: 1, origin: start, previous: start, current: asLatex(l), domain: { variables: [] }, targetForms: [{ id: 'expanded' }, { id: 'fr/collected' }], rules: [], bugPatterns: registry.activeBugPatterns(['fr' as never]) } as never);
    expect(step('4x^2-4x+1-x^2+6x+9').bugMatches[0]?.mutation.patternId).toBe('core/minus-distribution');
    expect(step('4x^2-4x+1-x^2-6x-9').progress.direction).toBe('closer');
  });

  it('Hinweise sagen nie „a = a“', () => {
    const strategy = registry.generator('fr.binomial' as never)!.strategy;
    const h = hintFor({ current: ast('3x^2-10x-8'), level: 3, rules: strategy, targetForms: [{ id: 'expanded' }, { id: 'fr/collected' }], lookup: lookupTargetForm });
    expect(h.text).toContain('Zielform ist erreicht');
  });
});

import { describe, expect, it } from 'vitest';
import { binomial, factorial, falling } from '../../math/combinatorics';
import { evaluate } from '../../math/evaluate';
import { toLatex } from '../../math/latex';
import { asLatex, type DomainSpec } from '../../math/types';
import { div, mul, num, sym } from '../../math/ast';
import * as Q from '../../math/rational';
import { parseLatex, parseProbExpr } from '../adapter/latex-parser';
import { createLiteAdapter } from '../adapter/lite';
import { createStepEngine } from '../engine';
import { CORE_BUG_PATTERNS } from '../bugs/library';
import { lineKindOf } from '../adapter/mathjson';
import { and, ev, not, or, probName } from './event-expr';
import { laplaceSpace, probability, randomSpace, standardProbabilities, valueBindings, weightedSpace } from './space';

const P = parseLatex;

describe('Kombinatorik-Funktionen', () => {
  it('Fakultät und Binomialkoeffizient exakt', () => {
    expect(factorial(0)).toBe(1);
    expect(factorial(7)).toBe(5040);
    expect(binomial(49, 6)).toBe(13983816);
    expect(binomial(5, 7)).toBe(0);
    expect(falling(5, 3)).toBe(60);
  });
  it('Pascal-Identität für alle n ≤ 20', () => {
    for (let n = 1; n <= 20; n++) for (let k = 1; k <= n; k++) expect(binomial(n, k)).toBe(binomial(n - 1, k - 1)! + binomial(n - 1, k)!);
  });
  it('Evaluator und Drucker kennen n! und \\binom', () => {
    expect(evaluate(P('\\binom{5}{2}\\cdot 3!'), {})).toEqual({ exact: true, value: Q.rat(60) });
    expect(toLatex(P('\\binom{6}{2}'))).toBe('\\binom{6}{2}');
    expect(toLatex(P('(n-k)!'))).toBe('\\left(n-k\\right)!');
    expect(evaluate(P('25\\%'), {})).toEqual({ exact: true, value: Q.rat(1, 4) });
  });
});

describe('P(…) im Parser', () => {
  it('kanonischer Name unabhängig von der Reihenfolge', () => {
    expect(P('P(B\\cap A)')).toEqual(sym('P(A\\cap B)'));
    expect(P('P\\left(A\\cap B\\right)')).toEqual(sym('P(A\\cap B)'));
    expect(P('P(\\overline{A})')).toEqual(sym('P(\\overline{A})'));
    expect(P('P(\\overline{\\overline{A}})')).toEqual(sym('P(A)'));
    expect(P('P(A\\mid B)')).toEqual(sym('P(A\\mid B)'));
    expect(P('P\\left(A\\middle|B\\right)')).toEqual(sym('P(A\\mid B)'));
    expect(P('P(A\\cup B\\cap C)')).toEqual(P('P((C\\cap B)\\cup A)'));
    expect(probName({ event: and(ev('B'), or(ev('A'), ev('C'))) })).toBe('P((A\\cup C)\\cap B)');
  });
  it('fällt bei Nicht-Ereignissen auf normales Lesen zurück', () => {
    expect(P('P(x+1)')).toEqual(mul(sym('P'), P('x+1')));
  });
  it('P(E) in Rechnungen und Ketten', () => {
    expect(P('1-P(\\overline{E})')).toEqual(P('1-P(\\overline{E})'));
    expect(lineKindOf(P('P(E)=\\frac{1}{6}'))).toBe('equation');
    expect(P('\\frac{1}{3}\\approx 0{,}33').kind).toBe('op');
    expect(toLatex(P('\\frac{1}{3}\\approx 0{,}33'))).toBe('\\frac{1}{3}\\approx \\frac{33}{100}');
    expect(parseProbExpr('P(A\\cap\\overline{B})')).toEqual({ event: and(ev('A'), not(ev('B'))) });
  });
});

describe('Endlicher W-Raum', () => {
  const dice = laplaceSpace(6, { G: [1, 3, 5], H: [3, 4, 5] }); // Augen 2,4,6 bzw. ≥ 4 (Index = Augen − 1)
  it('Laplace, Schnitt, Vereinigung, Gegenereignis, bedingt', () => {
    expect(probability(dice, { event: ev('G') })).toEqual(Q.rat(1, 2));
    expect(probability(dice, { event: and(ev('G'), ev('H')) })).toEqual(Q.rat(1, 3));
    expect(probability(dice, { event: or(ev('G'), ev('H')) })).toEqual(Q.rat(2, 3));
    expect(probability(dice, { event: not(ev('G')) })).toEqual(Q.rat(1, 2));
    expect(probability(dice, { event: ev('H'), given: ev('G') })).toEqual(Q.rat(2, 3));
  });
  it('Katalog-Bindungen enthalten alle Paarkombinationen', () => {
    const b = valueBindings(dice, standardProbabilities(['G', 'H']));
    expect(b['P(G\\cap H)']?.value).toEqual(Q.rat(1, 3));
    expect(b[probName({ event: or(not(ev('G')), ev('H')) })]?.value).toEqual(Q.rat(5, 6));
    expect(b['P(H\\mid G)']?.value).toEqual(Q.rat(2, 3));
  });
  it('Gewichte müssen 1 ergeben; Additionssatz gilt in Zufallsräumen', () => {
    expect(() => weightedSpace([Q.rat(1, 2)], {})).toThrow();
    let s = 7;
    const next = () => ((s = (s * 48271) % 2147483647) / 2147483647);
    for (let t = 0; t < 30; t++) {
      const r = randomSpace(['A', 'B'], next);
      const pa = probability(r, { event: ev('A') })!;
      const pb = probability(r, { event: ev('B') })!;
      const pab = probability(r, { event: and(ev('A'), ev('B')) })!;
      expect(probability(r, { event: or(ev('A'), ev('B')) })).toEqual(Q.sub(Q.add(pa, pb), pab));
    }
  });
});

describe('Wertzeilen in der Engine', () => {
  const adapter = createLiteAdapter();
  const engine = createStepEngine({ adapter });
  const domain: DomainSpec = {
    variables: [],
    quantity: 'probability',
    bindings: {
      'P(E)': { value: Q.rat(1, 2), model: div(num(3), num(6)) },
      'P(\\overline{E})': { value: Q.rat(1, 2) },
    },
  };
  const start = { latex: asLatex('P(E)'), ast: sym('P(E)'), kind: 'expression' as const };
  const step = (current: string, previous = start) =>
    engine.evaluateStep({ previous, current: asLatex(current), lineIndex: 1, domain, targetForms: [{ id: 'numeric-value' }, { id: 'fully-reduced' }], bugPatterns: CORE_BUG_PATTERNS, rules: [] });

  it('Ansatz, Kette und Ergebnis', () => {
    expect(step('\\frac{3}{6}').verdict).toBe('equivalent');
    const r = step('P(E)=\\frac{3}{6}=\\frac{1}{2}');
    expect(r.verdict).toBe('equivalent');
    expect(r.targetForm.satisfied).toBe(true);
    expect(step('1-P(\\overline{E})').verdict).toBe('equivalent');
  });
  it('falsche Kette, falscher Wert, unbekannte Größe', () => {
    expect(step('\\frac{3}{6}=\\frac{1}{3}').verdict).toBe('not-equivalent');
    expect(step('\\frac{1}{3}').verdict).toBe('not-equivalent');
    expect(step('P(A)').note).toContain('kommt in dieser Aufgabe nicht vor');
  });
  it('Rundung: = mit gerundetem Wert → Hinweis, ≈ korrekt, zu grob → Fehler', () => {
    const prev = { latex: asLatex('\\frac{1}{3}'), ast: P('\\frac{1}{3}'), kind: 'expression' as const };
    const d2: DomainSpec = { ...domain, bindings: { 'P(E)': { value: Q.rat(1, 3) } } };
    const s2 = (c: string) => engine.evaluateStep({ previous: prev, current: asLatex(c), lineIndex: 2, domain: d2, targetForms: [{ id: 'numeric-value' }], bugPatterns: [], rules: [] });
    expect(s2('0{,}33').verdict).toBe('rounded');
    expect(s2('\\frac{1}{3}\\approx 0{,}33').verdict).toBe('equivalent');
    expect(s2('\\frac{1}{3}\\approx 0{,}33').targetForm.satisfied).toBe(true);
    expect(s2('\\approx 33\\%').verdict).toBe('equivalent');
    expect(s2('\\approx 33\\%').targetForm.satisfied).toBe(false);
    expect(s2('\\frac{1}{3}\\approx 0{,}4').verdict).toBe('not-equivalent');
    expect(s2('0{,}4').verdict).toBe('not-equivalent');
  });
  it('Plausibilität: Wahrscheinlichkeit > 1', () => {
    const r = step('\\frac{7}{6}');
    expect(r.note).toContain('zwischen 0 und 1');
    expect(r.bugMatches[0]?.mutation.patternId).toBe('core/prob-range');
  });
  it('≈ außerhalb der Stochastik ist nicht erlaubt', () => {
    const r = engine.evaluateStep({ previous: { latex: asLatex('x'), ast: sym('x'), kind: 'expression' }, current: asLatex('x\\approx 1'), lineIndex: 1, domain: { variables: [] }, targetForms: [], bugPatterns: [], rules: [] });
    expect(r.verdict).toBe('parse-error');
  });
});

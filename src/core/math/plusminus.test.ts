import { describe, expect, it } from 'vitest';
import { parseLatex } from '@core/cas/adapter/latex-parser';
import { checkEquivalence } from '@core/cas/equivalence';
import { solutionSet } from '@core/cas/solve/solve';
import { toLatex } from './latex';
import type { DomainSpec } from './types';
import { branches, hasPlusMinus } from './plusminus';

const X: DomainSpec = { variables: [{ name: 'x', set: 'R', role: 'unknown' }] };
const rel = (a: string, b: string) => checkEquivalence(parseLatex(a), parseLatex(b), { domain: X }).relation;

describe('± in Termen und Zeilen', () => {
  it('liest und schreibt ± und ∓', () => {
    for (const s of ['x=2\\pm 3', '-1\\pm\\sqrt{9}', '\\pm 3', 'a\\mp b', 'x=\\frac{-4\\pm\\sqrt{16-12}}{2}']) {
      const a = parseLatex(s);
      expect(hasPlusMinus(a)).toBe(true);
      expect(toLatex(parseLatex(toLatex(a)))).toBe(toLatex(a));
    }
    expect(toLatex(parseLatex('2\\pm 3'))).toBe('2\\pm 3');
  });

  it('Zweige: alle ± gleich, ∓ entgegengesetzt', () => {
    const [p, m] = branches(parseLatex('(a\\pm b)(c\\mp d)'));
    expect(toLatex(p).replace(/\\left|\\right/g, '')).toBe('(a+b)(c-d)');
    expect(toLatex(m).replace(/\\left|\\right/g, '')).toBe('(a-b)(c+d)');
  });

  it('Lösungszeile mit ± ist zwei Lösungen', () => {
    expect(rel('x=2\\pm 3', 'x=5\\lor x=-1')).toBe('equivalent');
    expect(rel('x^2=9', 'x=\\pm 3')).toBe('equivalent');
    expect(rel('x^2-2x-8=0', 'x=1\\pm\\sqrt{9}')).toBe('equivalent');
    expect(rel('x=1\\pm\\sqrt{9}', 'x=1\\pm 3')).toBe('equivalent');
    expect(rel('x^2=9', 'x=3')).not.toBe('equivalent');
    expect(solutionSet(parseLatex('x=2\\pm 3'), 'x').map((i) => i.lo.value)).toEqual([-1, 5]);
  });

  it('Terme mit ± werden zweigweise verglichen', () => {
    expect(rel('-1\\pm\\sqrt{9}', '-1\\pm 3')).toBe('equivalent');
    expect(rel('2\\pm 3', '2\\mp 3')).toBe('equivalent'); // dasselbe Paar in anderer Reihenfolge
    expect(rel('x\\pm 2x', 'x\\pm 3x')).not.toBe('equivalent');
    expect(rel('-1\\pm 3', '2')).not.toBe('equivalent');
    expect(rel('3\\pm 0', '3')).toBe('equivalent');
  });
});

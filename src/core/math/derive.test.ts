import { describe, expect, it } from 'vitest';
import { parseLatex } from '@core/cas/adapter/latex-parser';
import { checkEquivalence } from '@core/cas/equivalence';
import { toLatex } from './latex';
import type { DomainSpec } from './types';

const D: DomainSpec = { variables: [{ name: 'x', set: 'R+', role: 'unknown' }] };
const rel = (a: string, b: string) => checkEquivalence(parseLatex(a), parseLatex(b), { domain: D }).relation;

describe('Ableitungsstrich', () => {
  it('liest und schreibt Striche an Klammern', () => {
    for (const s of ["(x^2)'", "3\\cdot(x^4)'", "\\left(\\frac{x}{x+1}\\right)'", "(x\\cdot e^{-x})''"]) expect(toLatex(parseLatex(toLatex(parseLatex(s)))), s).toBe(toLatex(parseLatex(s)));
  });
  it('jede Regel stimmt, auch halb fertig', () => {
    const ok: [string, string][] = [
      ["(x^5)'", '5x^4'],
      ["(7)'", '0'],
      ["\\left(\\frac{1}{x^2}\\right)'", '-\\frac{2}{x^3}'],
      ["(\\sqrt{x})'", '\\frac{1}{2\\sqrt{x}}'],
      ["(\\ln(x))'", '\\frac{1}{x}'],
      ["(2e^x-3\\cos(x))'", '2e^x+3\\sin(x)'],
      ["(x^2\\cdot e^x)'", "2x\\cdot e^x+x^2\\cdot(e^x)'"],
      ["\\left(\\frac{x}{x^2+1}\\right)'", '\\frac{1-x^2}{(x^2+1)^2}'],
      ["((3x+1)^5)'", "5(3x+1)^4\\cdot(3x+1)'"],
      ["(x\\cdot e^{-x})''", '(x-2)\\cdot e^{-x}'],
    ];
    for (const [a, b] of ok) expect(rel(a, b), a).toBe('equivalent');
  });
  it('typische Fehler fallen auf', () => {
    const bad: [string, string][] = [["(x^5)'", '5x^5'], ["(\\cos(x))'", '\\sin(x)'], ["(x^2\\cdot e^x)'", '2x\\cdot e^x'], ["((3x+1)^5)'", '5(3x+1)^4'], ["(x^2+7)'", '2x+7']];
    for (const [a, b] of bad) expect(rel(a, b), a).toBe('not-equivalent');
  });
});

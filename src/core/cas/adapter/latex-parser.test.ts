/**
 * Parität: Der schlanke Parser liefert für MathLive-typisches LaTeX denselben
 * (normalisierten) AST wie der CortexJS-Pfad.
 */
import { describe, expect, it } from 'vitest';
import { asLatex } from '../../math/types';
import { normalize } from '../../math/normalize';
import { toLatex } from '../../math/latex';
import { createCortexAdapter } from './cortex';
import { createLiteAdapter } from './lite';

const cortex = createCortexAdapter();
const lite = createLiteAdapter();

const CORPUS = [
  '2x-3y', '-(a-b)', '\\frac{a+b}{a}', '(a+b)^2', '\\left(a+b\\right)^{2}', 'x^2\\cdot x^3', 'a^{-2}', '-2^2', '(-2)^3',
  '\\sqrt{a+b}', '\\sqrt[3]{x^2}', 'x^{\\frac{2}{3}}', '\\frac{1}{2}x', '2\\sqrt{3}', 'ab', '3\\cdot 4', 'x=2y+1', '2(x+1)',
  '\\frac{x^2-1}{x-1}', '\\frac{2}{-3}', '|x|', '\\left|x-1\\right|', '\\pi r^2', 'e^x', '0.5x', '-2(x-3)', '2a^3\\cdot 3a^2',
  '\\frac{6\\sqrt{3}}{3}', '8^{\\frac{2}{3}}', '27^{-\\frac{1}{3}}', '\\left(a^2b^{-1}\\right)^3a^{-4}b^5', 'x^2\\le 4', 'x\\ge -1',
  '\\frac{\\frac{1}{x}}{2}', 'x^{2}x^{3}', '\\sqrt{3^2+4^2}', '2^3\\cdot 5^3', '\\sqrt{2}\\cdot\\sqrt{8}', '3x^{-1}', 'a^{m}',
  '\\frac{x}{x+y}', '5-(a-b)', '\\frac{a}{b}-\\frac{c}{d}', '(x^2)^3\\cdot x', 'x_1+x_2', '\\sin(x)+\\cos x', '\\ln(2x)',
];

describe('Eigener LaTeX-Parser', () => {
  it.each(CORPUS)('%s', (latex) => {
    const a = cortex.parse(asLatex(latex));
    const b = lite.parse(asLatex(latex));
    expect(a.ok, `CortexJS: ${latex}`).toBe(true);
    expect(b.ok, `Lite: ${latex}`).toBe(true);
    if (a.ok && b.ok) {
      expect(normalize(b.term.ast)).toEqual(normalize(a.term.ast));
      expect(b.term.kind).toBe(a.term.kind);
    }
  });

  it('liest das deutsche Dezimalkomma von MathLive ({,}) als Dezimalzahl', () => {
    const r = lite.parse(asLatex('1{,}25'));
    expect(r.ok && r.term.ast).toEqual({ kind: 'num', value: { num: 5, den: 4 } });
  });

  it.each(['\\frac{}{2}', '\\sqrt{', 'x^{}', '2+', '(a+b', '\\placeholder{}', '\\unbekannt{x}', ''])('lehnt „%s“ ab', (latex) => {
    expect(lite.parse(asLatex(latex)).ok).toBe(false);
  });

  it.each([
    ['2\\lg 5', '2\\cdot \\lg\\left(5\\right)'],
    ['2\\log_2 8', '2\\cdot \\log_{2}\\left(8\\right)'],
    ['x\\lg 5', 'x\\cdot \\lg\\left(5\\right)'],
  ])('Malpunkt vor lg/log darf fehlen: „%s“', (latex, out) => {
    const r = lite.parse(asLatex(latex));
    expect(r.ok && toLatex(r.term.ast)).toBe(out);
  });
});

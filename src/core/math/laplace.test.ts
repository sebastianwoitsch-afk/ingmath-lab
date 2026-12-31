/** Laplace: Tafel, Regeln und Rückweg gegen das Integral ∫₀^∞ f(t)·e^(−st) dt gerechnet. */
import { describe, expect, it } from 'vitest';
import { parseLatex } from '../cas/adapter/latex-parser';
import { evalFloat } from './evaluate';
import { laplace, original, transform } from './laplace';
import { toLatex } from './latex';

/** Das Integral selbst, mit feiner Simpsonregel. */
const integral = (f: string, s: number): number => { const u = parseLatex(f); const [N, B] = [40000, 40]; const h = B / N; let I = 0; for (let i = 0; i <= N; i++) I += (i === 0 || i === N ? 1 : i % 2 ? 4 : 2) * (evalFloat(u, { t: i * h }) ?? NaN) * Math.exp(-s * i * h); return (I * h) / 3; };
describe('ℒ und ℒ⁻¹', () => {
  it('stimmt mit dem Integral überein', () => {
    for (const f of ['3', '3+2e^{-t}', 't', '4t^2-t', 't\\cdot e^{-2t}', '5t^3e^{-t}', '\\sin(3t)', '2\\cos(4t)-\\sin(t)', 'e^{-t}\\cdot\\sin(2t)', '3e^{-2t}\\cos(5t)', 't\\cdot\\sin(2t)', '(1-e^{-3t})\\cdot 2', '\\frac{1-e^{-2t}}{2}', 'e^{\\frac{t}{2}}', 'e^{-t}(2+t)'])
      for (const s of [2, 3.5]) expect(evalFloat(transform(parseLatex(f))!, { s }), f).toBeCloseTo(integral(f, s), 5);
  });
  it('kommt wieder zurück', () => {
    for (const F of ['\\frac{5}{s(s+5)}', '\\frac{3}{s}+\\frac{2}{s+1}', '\\frac{2s+7}{(s+2)(s+3)}', '\\frac{1}{s^2+9}', '\\frac{3s-4}{s^2+4}', '\\frac{1}{(s+1)^2}', '\\frac{s+3}{s^2+2s+5}', '\\frac{10}{s(s^2+4)}', '\\frac{4}{s^2(s+2)}', '\\frac{1}{(2s+1)(s+3)}', '\\frac{6}{s^4}', '\\frac{9(s+1)^2}{(s^2+9)(s+1)^2}+\\frac{4(s^2+9)}{(s+1)^2(s^2+9)}'])
      for (const s of [2, 3]) expect(evalFloat(parseLatex(F), { s }), F).toBeCloseTo(evalFloat(transform(original(parseLatex(F))!)!, { s })!, 9);
    expect(original(parseLatex('\\frac{1}{s^2+2}'))).toBeUndefined();
    expect(original(parseLatex('s'))).toBeUndefined();
    expect(transform(parseLatex('\\ln(t)'))).toBeUndefined();
  });
  it('lesen und schreiben, auch wie MathLive es liefert', () => {
    for (const s of ['\\mathcal{L}\\left\\{3+2e^{-t}\\right\\}', '\\mathcal{L}^{-1}\\left\\{\\frac{5}{s}\\right\\}']) expect(toLatex(parseLatex(s))).toBe(s);
    expect(toLatex(parseLatex('\\mathcal{L}\\left\\lbrace t\\right\\rbrace'))).toBe(toLatex(laplace(parseLatex('t'))));
    expect(toLatex(parseLatex('3\\mathcal L^{-1}\\{\\frac1s\\}'))).toContain('^{-1}');
    expect(() => parseLatex('\\mathcal{L}^{2}\\{t\\}')).toThrow();
  });
});

import { describe, expect, it } from 'vitest';
import { parseLatex } from '@core/cas/adapter/latex-parser';
import { evalExact, evalFloat } from './evaluate';
import { toLatex } from './latex';
import { piMultiple, trigExact } from './trig';
import * as Q from './rational';

const ANGLES = [0, 1 / 6, 1 / 4, 1 / 3, 1 / 2, 2 / 3, 3 / 4, 5 / 6, 1, 7 / 6, 5 / 4, 4 / 3, 3 / 2, 5 / 3, 7 / 4, 11 / 6, 2, -1 / 6, -3 / 4, 13 / 6, 9 / 4];

describe('exakte Trig-Werte', () => {
  it('stimmen für alle Tabellenwinkel mit Math überein (auch negativ und > 2π)', () => {
    for (const r of ANGLES) {
      const den = [1, 2, 3, 4, 6].find((d) => Math.abs(r * d - Math.round(r * d)) < 1e-12)!;
      const arg = parseLatex(`\\frac{${Math.round(r * den)}\\pi}{${den}}`);
      for (const op of ['Sin', 'Cos', 'Tan'] as const) {
        const v = trigExact(op, arg);
        const f = op === 'Sin' ? Math.sin(r * Math.PI) : op === 'Cos' ? Math.cos(r * Math.PI) : Math.tan(r * Math.PI);
        if (op === 'Tan' && Math.abs(Math.cos(r * Math.PI)) < 1e-9) {
          expect(v).toBeUndefined();
          continue;
        }
        expect(v, `${op}(${r}π)`).toBeDefined();
        expect(evalFloat(v!, {})!).toBeCloseTo(f, 10);
      }
    }
  });

  it('erkennt Vielfache von π, auch in Grad', () => {
    expect(piMultiple(parseLatex('\\frac{5\\pi}{6}'))).toEqual(Q.rat(5, 6));
    expect(piMultiple(parseLatex('30^{\\circ}'))).toEqual(Q.rat(1, 6));
    expect(toLatex(trigExact('Sin', parseLatex('\\frac{\\pi}{3}'))!)).toBe('\\frac{\\sqrt{3}}{2}');
    expect(evalExact(parseLatex('\\sin\\left(\\frac{\\pi}{6}\\right)'), {})).toEqual(Q.rat(1, 2));
    expect(evalExact(parseLatex('\\cos(\\pi)'), {})).toEqual(Q.rat(-1));
  });
});

describe('neue Operatoren', () => {
  it('liest sinh, cosh, tanh, arcsin, arccos, arctan, sin² und Grad', () => {
    for (const s of ['\\sinh(x)', '\\cosh(x)', '\\tanh(x)', '\\arcsin(x)', '\\arccos(x)', '\\arctan(x)', '\\sin^{2}(x)+\\cos^{2}(x)']) {
      const a = parseLatex(s);
      expect(toLatex(parseLatex(toLatex(a)))).toBe(toLatex(a));
    }
    expect(evalFloat(parseLatex('\\sin^{2}(x)+\\cos^{2}(x)'), { x: 0.7 })).toBeCloseTo(1, 12);
    expect(evalFloat(parseLatex('\\cosh^{2}(x)-\\sinh^{2}(x)'), { x: 1.3 })).toBeCloseTo(1, 10);
    expect(evalFloat(parseLatex('\\sin(30^{\\circ})'), {})).toBeCloseTo(0.5, 12);
    expect(() => parseLatex('\\sin^{-1}(x)')).toThrow();
  });

  it('cosh(ln a) und sinh(ln a) exakt', () => {
    expect(evalExact(parseLatex('\\cosh(\\ln(2))'), {})).toEqual(Q.rat(5, 4));
    expect(evalExact(parseLatex('\\sinh(\\ln(3))'), {})).toEqual(Q.rat(4, 3));
  });
});

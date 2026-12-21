import { describe, expect, it } from 'vitest';
import { parseLatex } from './adapter/latex-parser';
import { sample, sampleSpec, tickStep } from './plot';
import { asLatex } from '../math/types';

describe('Funktionsplotter', () => {
  it('zeichnet keine Linie über einen Pol', () => {
    const segs = sample(parseLatex('\\frac{1}{x-2}'), 'x', -5, 5, [-5, 5]);
    expect(segs.length).toBe(2);
    expect(segs[0]!.every(([x]) => x < 2)).toBe(true);
    expect(segs[1]!.every(([x]) => x > 2)).toBe(true);
  });

  it('setzt an Definitionslücken ab (Wurzel, ln)', () => {
    const segs = sample(parseLatex('\\sqrt{x}'), 'x', -3, 3, [-1, 3]);
    expect(segs.length).toBe(1);
    expect(segs[0]![0]![0]).toBeGreaterThanOrEqual(0);
    expect(sample(parseLatex('\\ln(x)'), 'x', -3, 3, [-3, 3])[0]![0]![0]).toBeGreaterThan(0);
  });

  it('tan hat je Periode ein eigenes Stück; Parabel ist ein Stück', () => {
    expect(sample(parseLatex('\\tan(x)'), 'x', -4.7, 4.7, [-4, 4]).length).toBe(3); // Pole bei ±π/2
    expect(sample(parseLatex('x^2-4'), 'x', -4, 4, [-5, 12]).length).toBe(1);
  });

  it('Spezifikation: fehlerhafte Terme werden übersprungen, Einschränkung beachtet', () => {
    const r = sampleSpec({ curves: [{ latex: asLatex('x^2'), from: 0 }, { latex: asLatex('\\frac{') }], x: [-3, 3], y: [-1, 9] });
    expect(r).toHaveLength(1);
    expect(r[0]!.segments[0]![0]![0]).toBe(0);
    expect(tickStep(-5, 5)).toBe(1);
    expect(tickStep(-50, 50)).toBe(10);
  });
});

import { describe, expect, it } from 'vitest';
import { P } from '../../test/parse';
import { toLatex } from './latex';
import { asMonomial, collectLike, expandProduct, monoKey, polyCoeffs, simplifyProduct, sqrtMonomial, termsOf } from './polynomial';
import { rat } from './rational';

describe('Monome und Polynome', () => {
  it('fasst Produkte zusammen', () => {
    expect(toLatex(simplifyProduct(P('2x\\cdot 3x')))).toBe('6x^{2}');
    expect(toLatex(simplifyProduct(P('(2x)^3')))).toBe('8x^{3}');
    expect(toLatex(simplifyProduct(P('-1\\cdot x')))).toBe('-x');
    expect(toLatex(simplifyProduct(P('2(x+1)\\cdot 3')))).toBe('6\\left(x+1\\right)');
  });

  it('erkennt gleichartige Terme', () => {
    expect(monoKey(asMonomial(P('3xy'))!)).toBe(monoKey(asMonomial(P('-yx'))!));
    expect(monoKey(asMonomial(P('x^2'))!)).not.toBe(monoKey(asMonomial(P('x'))!));
  });

  it('fasst Summen zusammen', () => {
    expect(toLatex({ kind: 'op', op: 'Add', args: collectLike(termsOf(P('2x+3-x+4+x^2')))! })).toBe('x+7+x^{2}');
    expect(collectLike(termsOf(P('x-x')))).toEqual([]);
  });

  it('multipliziert aus', () => {
    expect(expandProduct(P('x+2'), P('x-3')).map(toLatex)).toEqual(['x^{2}', '-3x', '2x', '-6']);
  });

  it('liest Koeffizienten und zieht Wurzeln aus Monomen', () => {
    expect(polyCoeffs(P('x^2-5x+6'), 'x')).toEqual([rat(6), rat(-5), rat(1)]);
    expect(polyCoeffs(P('x^2+y'), 'x')).toBeUndefined();
    expect(toLatex(simplifyProduct({ kind: 'op', op: 'Multiply', args: [P('1'), P('x')] }))).toBe('x');
    const r = sqrtMonomial(asMonomial(P('9x^4'))!);
    expect(r && r.coef).toEqual(rat(3));
    expect(sqrtMonomial(asMonomial(P('2x^2'))!)).toBeUndefined();
  });
});

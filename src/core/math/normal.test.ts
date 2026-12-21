import { describe, expect, it } from 'vitest';
import { parseLatex } from '../cas/adapter/latex-parser';
import { evaluate } from './evaluate';
import { toLatex } from './latex';
import { phiValue, QUANTILES } from './normal';
import * as Q from './rational';

const phi = (z: number) => Q.toNumber(phiValue(Q.rat(Math.round(z * 100), 100))!);

describe('Φ-Tafel', () => {
  it('stimmt mit gedruckten Tafeln überein', () => {
    expect(phi(0)).toBe(0.5);
    expect(phi(1)).toBe(0.8413);
    expect(phi(1.28)).toBe(0.8997);
    expect(phi(1.5)).toBe(0.9332);
    expect(phi(1.64)).toBe(0.9495);
    expect(phi(1.65)).toBe(0.9505);
    expect(phi(1.96)).toBe(0.975);
    expect(phi(2)).toBe(0.9772);
    expect(phi(2.33)).toBe(0.9901);
    expect(phi(2.5)).toBe(0.9938);
    expect(phi(2.58)).toBe(0.9951);
    expect(phi(3)).toBe(0.9987);
  });
  it('Φ(−z) = 1 − Φ(z) exakt', () => {
    for (let i = 0; i <= 399; i++) {
      const z = Q.rat(i, 100);
      expect(Q.eq(phiValue(Q.neg(z))!, Q.sub(Q.ONE, phiValue(z)!))).toBe(true);
    }
  });
  it('Quantile passen zur Tafel', () => {
    for (const q of QUANTILES) expect(Math.abs(Q.toNumber(phiValue(q.z)!) - Q.toNumber(q.p))).toBeLessThan(0.0011);
  });
  it('z mit mehr als zwei Stellen ist kein Tafelwert', () => {
    expect(phiValue(Q.rat(11, 16))).toBeUndefined();
  });
  it('Parser und Auswertung: \\Phi(1{,}5) = 0,9332', () => {
    const ast = parseLatex('\\Phi\\left(1.5\\right)');
    expect(ast).toMatchObject({ kind: 'op', op: 'Phi' });
    const v = evaluate(ast, {});
    expect(v?.exact && Q.toNumber(v.value)).toBe(0.9332);
    expect(toLatex(ast)).toBe('\\Phi\\left(\\frac{3}{2}\\right)');
    const w = evaluate(parseLatex('1-\\Phi(2)'), {});
    expect(w?.exact && Q.toNumber(w.value)).toBeCloseTo(0.0228, 10);
  });
  it('\\Phi ohne Klammer bleibt der Buchstabe', () => {
    expect(parseLatex('\\Phi')).toMatchObject({ kind: 'sym', name: 'Phi' });
  });
});

import { describe, expect, it } from 'vitest';
import { P } from '../../../test/parse';
import { rat } from '../../math/rational';
import { findCounterexample } from './counterexample';

const R = { variables: [] };

describe('Zahlen-Gegenbeweis', () => {
  it('wählt kleine, verschiedene Werte und liefert beide Rechenwege', () => {
    const ce = findCounterexample(P('(a+b)^2'), P('a^2+b^2'), R)!;
    expect(ce.exact).toBe(true);
    expect(ce.assignment).toEqual({ a: rat(2), b: rat(3) });
    expect(ce.before.value).toEqual(rat(25));
    expect(ce.after.value).toEqual(rat(13));
    expect(ce.before.substituted).toBe('\\left(2+3\\right)^{2}');
    expect(ce.after.steps.at(-1)).toBe('13');
  });

  it('meidet 0 und 1, die den Fehler verstecken würden', () => {
    const ce = findCounterexample(P('x^2\\cdot x^3'), P('x^6'), R)!;
    expect(ce.assignment.x).toEqual(rat(2));
  });

  it('respektiert den Definitionsbereich', () => {
    const domain = { variables: [{ name: 'a', set: 'R+' as const, role: 'parameter' as const }] };
    const ce = findCounterexample(P('a^{-1}'), P('-a'), domain)!;
    expect(ce.assignment.a!.num).toBeGreaterThan(0);
  });

  it('überspringt Stellen, an denen ein Term undefiniert ist', () => {
    const ce = findCounterexample(P('\\frac{a+b}{a}'), P('b'), R)!;
    expect(ce.assignment.a!.num).not.toBe(0);
    expect(ce.before.value).toEqual(rat(5, 2));
  });

  it('liefert nichts, wenn die Terme gleich sind', () => {
    expect(findCounterexample(P('(x+1)^2'), P('x^2+2x+1'), R)).toBeUndefined();
  });

  it('weicht bei irrationalen Werten auf Näherung aus', () => {
    const ce = findCounterexample(P('\\sqrt{a+b}'), P('\\sqrt{a}+\\sqrt{b}'), R)!;
    expect(ce).toBeDefined();
  });
});

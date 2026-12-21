import { describe, expect, it } from 'vitest';
import { P } from '../../../test/parse';
import type { TargetFormSpec } from '../types';
import { checkTargetForms, coreTargetFormLookup } from '.';

const ok = (latex: string, ...specs: TargetFormSpec[]) => checkTargetForms(P(latex), specs, coreTargetFormLookup).satisfied;
const f = (id: TargetFormSpec['id'], params?: TargetFormSpec['params']): TargetFormSpec => (params ? { id, params } : { id });

describe('Zielformen', () => {
  it('ohne negative Exponenten', () => {
    expect(ok('\\frac{1}{a^2}', f('no-negative-exponents'))).toBe(true);
    expect(ok('a^{-2}', f('no-negative-exponents'))).toBe(false);
  });
  it('vollständig gekürzt', () => {
    expect(ok('\\frac{2}{3}', f('fully-reduced'))).toBe(true);
    expect(ok('\\frac{4}{6}', f('fully-reduced'))).toBe(false);
    expect(ok('\\frac{2x+4}{6}', f('fully-reduced'))).toBe(false);
    expect(ok('\\frac{x^2}{x}', f('fully-reduced'))).toBe(false);
    expect(ok('\\frac{x+1}{x}', f('fully-reduced'))).toBe(true);
  });
  it('ein Bruch / kein Doppelbruch', () => {
    expect(ok('\\frac{a+b}{c}', f('single-fraction'))).toBe(true);
    expect(ok('\\frac{a}{c}+\\frac{b}{c}', f('single-fraction'))).toBe(false);
    expect(ok('1+\\frac{1}{x}', f('single-fraction'))).toBe(false);
    expect(ok('\\frac{\\frac{1}{x}}{2}', f('no-nested-fractions'))).toBe(false);
  });
  it('ausmultipliziert vs. faktorisiert', () => {
    expect(ok('x^2+2x+1', f('expanded'))).toBe(true);
    expect(ok('(x+1)^2', f('expanded'))).toBe(false);
    expect(ok('2(x+1)', f('expanded'))).toBe(false);
    expect(ok('-(a-b)', f('expanded'))).toBe(false);
    expect(ok('(x+1)^2', f('factored'))).toBe(true);
    expect(ok('3x(x-2)', f('factored'))).toBe(true);
    expect(ok('3x^2-6x', f('factored'))).toBe(false);
  });
  it('jede Basis nur einmal', () => {
    expect(ok('x^5', f('single-power'))).toBe(true);
    expect(ok('x^2x^3', f('single-power'))).toBe(false);
    expect(ok('(x^2)^3', f('single-power'))).toBe(false);
    expect(ok('\\frac{x^3}{x}', f('single-power'))).toBe(false);
  });
  it('Potenz- vs. Wurzelschreibweise', () => {
    expect(ok('x^{\\frac{2}{3}}', f('power-notation'))).toBe(true);
    expect(ok('\\sqrt[3]{x^2}', f('power-notation'))).toBe(false);
    expect(ok('\\sqrt[3]{x^2}', f('root-notation'))).toBe(true);
    expect(ok('x^{\\frac{1}{2}}', f('root-notation'))).toBe(false);
  });
  it('Wurzeln: rationaler Nenner, teilweise radiziert', () => {
    expect(ok('\\frac{\\sqrt{2}}{2}', f('rational-denominator'))).toBe(true);
    expect(ok('\\frac{1}{\\sqrt{2}}', f('rational-denominator'))).toBe(false);
    expect(ok('6\\sqrt{2}', f('simplified-radical'))).toBe(true);
    expect(ok('\\sqrt{72}', f('simplified-radical'))).toBe(false);
    expect(ok('\\sqrt{x^3}', f('simplified-radical'))).toBe(false);
  });
  it('Zahlwert und aufgelöste Gleichung', () => {
    expect(ok('\\frac{5}{6}', f('numeric-value'))).toBe(true);
    expect(ok('2+3', f('numeric-value'))).toBe(false);
    expect(ok('x=3', f('isolated-variable', { variable: 'x' }))).toBe(true);
    expect(ok('x=3-x', f('isolated-variable', { variable: 'x' }))).toBe(false);
    expect(ok('2x=6', f('isolated-variable', { variable: 'x' }))).toBe(false);
  });
  it('mehrere Zielformen gleichzeitig + Verstöße mit Fundstelle', () => {
    const report = checkTargetForms(P('a^{-2}\\cdot a^3'), [f('no-negative-exponents'), f('single-power')], coreTargetFormLookup);
    expect(report.satisfied).toBe(false);
    expect(report.results.every((r) => r.violations.length > 0)).toBe(true);
    expect(report.results[0]!.violations[0]!.at).toEqual([0]);
  });
  it('unbekannte Zielform wird als Verstoß gemeldet', () => {
    expect(ok('x', f('pr/unbekannt'))).toBe(false);
  });
});

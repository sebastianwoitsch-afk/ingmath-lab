/** Gemeinsames der Aufgabentypen Integrieren. */
import { parseLatex } from '@core/cas/adapter/latex-parser';
import type { RewriteRule } from '@core/cas/types';
import type { DifficultyLevel, NumberPolicy, TaskCore } from '@core/learning/types';
import type { DomainSpec, NumberSet } from '@core/math/types';
import { LINES, m } from '../../derivatives/generators/common';

export { ALL, evalPoly, frac, gcd, lead, m, nz, par, poly, q, signed, unit, VALUES, type Spec } from '../../derivatives/generators/common';
export const lines = (strategy: readonly RewriteRule[]) => ({ modes: LINES, strategy });

/** „Integriere …“: Die Aufgabe steht als ∫ … dx da und wird Zeile für Zeile umgeformt. */
export function anti(term: string, set: NumberSet = 'R', more: { readonly ask?: string; readonly by?: string } = {}): TaskCore {
  const domain: DomainSpec = { variables: [{ name: 'x', set, role: 'unknown' }], upTo: 'x', ...(more.by ? { sub: { name: 'u', by: parseLatex(more.by) } } : {}) };
  const shown = /^-|(?<![{^(])[+-]/.test(term) ? `(${term})` : term;
  return {
    start: parseLatex(`\\int ${shown}\\,dx`),
    instruction: more.ask ?? 'Integriere. Vergiss am Ende das + C nicht.',
    targetForms: [{ id: 'it/antiderivative' }],
    domain,
  };
}
export const definiteCore = (term: string, a: string | number, b: string | number): TaskCore => ({
  start: parseLatex(`\\int_{${a}}^{${b}}(${term})\\,dx`),
  instruction: 'Berechne das bestimmte Integral.',
  targetForms: [{ id: 'it/value' }],
  domain: { variables: [] },
});
export function itNumberPolicy(_d: DifficultyLevel): NumberPolicy {
  return { maxAbsCoefficient: 400, maxAbsIntermediate: 2000, maxDenominator: 60, maxExponent: 9, allowNegative: true };
}
/** Stammfunktion eines Polynoms als Brüche: Wert an der Stelle x mal 12. */
export const polyArea = (c: readonly number[], a: number, b: number): number => {
  const F = (x: number): number => c.reduce((s, k, i) => { const n = c.length - i; return s + (k * x ** n) / n; }, 0);
  return F(b) - F(a);
};
/** Dezimalwert eines Integrals mit kleinen Nennern als Bruch (Nenner teilt 60). */
export const rat60 = (v: number): { num: number; den: number } => {
  const n = Math.round(v * 60);
  const g = ((a: number, b: number): number => { while (b) [a, b] = [b, a % b]; return Math.abs(a) || 1; })(n, 60);
  return { num: n / g, den: 60 / g };
};
export const tex = (v: number): string => { const r = rat60(v); return r.den === 1 ? String(r.num) : `${r.num < 0 ? '-' : ''}\\frac{${Math.abs(r.num)}}{${r.den}}`; };
export const int = (a: string | number, b: string | number, term: string): string => `\\int_{${a}}^{${b}}${term}\\,dx`;
export const shownInt = (a: string | number, b: string | number, term: string): string => m(int(a, b, term));

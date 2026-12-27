/** Gemeinsames der Aufgabentypen Ableiten. */
import { parseLatex } from '@core/cas/adapter/latex-parser';
import type { RewriteRule } from '@core/cas/types';
import { lead, signed, tx } from '@core/learning/generator/ask';
import type { GeneratorSpec } from '@core/learning/generator/factory';
import type { DifficultyLevel, NumberPolicy, Rng, TaskCore } from '@core/learning/types';
import { prime } from '@core/math/derive';
import type { DomainSpec, NumberSet, Rational } from '@core/math/types';
import { DF_ADVANCED } from '../rules';

export type Spec = Omit<GeneratorSpec, 'moduleId'>;
export const ALL = [1, 2, 3, 4, 5] as const;
export const LINES = ['scratchpad', 'bug-hunt', 'gap-fill', 'blitz'] as const;
export const VALUES = { modes: ['scratchpad'], strategy: [] } as const;
export { lead, signed };
export const m = tx;
export const nz = (rng: Rng, lo: number, hi: number): number => rng.int(lo, hi) || nz(rng, lo, hi);
export const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
export const q = (a: number, b: number): Rational => {
  const g = gcd(a, b) * Math.sign(b);
  return { num: a / g, den: b / g };
};
export const frac = (a: number, b: number): string => {
  const r = q(a, b);
  return r.den === 1 ? String(r.num) : `${r.num < 0 ? '-' : ''}\\frac{${Math.abs(r.num)}}{${r.den}}`;
};
export const par = (x: number): string => (x < 0 ? `(${x})` : String(x));
/** Polynom aus Vorzahlen von der höchsten Potenz an. */
export function poly(c: readonly number[], x = 'x'): string {
  let s = '';
  c.forEach((k, i) => {
    if (!k) return;
    const e = c.length - 1 - i;
    const p = e === 0 ? '' : e === 1 ? x : `${x}^${e < 10 ? e : `{${e}}`}`;
    s += s ? signed(k, p) : p ? lead(k, p) : String(k);
  });
  return s || '0';
}
export const evalPoly = (c: readonly number[], x: number): number => c.reduce((s, k) => s * x + k, 0);
export const polyPrime = (c: readonly number[]): number[] => c.slice(0, -1).map((k, i) => k * (c.length - 1 - i));

const domain = (set: NumberSet): DomainSpec => ({ variables: [{ name: 'x', set, role: 'unknown' }] });
/** „Leite f(x) = … ab“: Die Aufgabe steht als (…)' da und wird Zeile für Zeile umgeformt. */
export function derive(term: string, set: NumberSet = 'R', ask?: string, times: 1 | 2 = 1): TaskCore {
  const u = prime(parseLatex(term));
  return {
    start: times === 2 ? prime(u) : u,
    instruction: ask ?? `Leite ${m(`f(x)=${term}`)} ab. Der Strich an der Klammer heißt „Ableitung von“.`,
    targetForms: [{ id: 'df/derived' }],
    domain: domain(set),
  };
}
export const lines = (strategy: readonly RewriteRule[] = DF_ADVANCED) => ({ modes: LINES, strategy });
export function dfNumberPolicy(_d: DifficultyLevel): NumberPolicy {
  return { maxAbsCoefficient: 400, maxAbsIntermediate: 1000, maxDenominator: 60, maxExponent: 9, allowNegative: true };
}
/** Zahl mit Zeiteinheit: 1 Minute, 5 Minuten. */
export const unit = (n: number, one: string): string => `${n} ${one}${n === 1 ? '' : 'n'}`;

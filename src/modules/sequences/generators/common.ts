/** Gemeinsames der Aufgabentypen Folgen und Reihen. */
import { askCore, dec, tn, tx } from '@core/learning/generator/ask';
import type { GeneratorSpec } from '@core/learning/generator/factory';
import type { DifficultyLevel, NumberPolicy } from '@core/learning/types';
import type { Rational } from '@core/math/types';

export type Spec = Omit<GeneratorSpec, 'moduleId'>;
export const ALL = [1, 2, 3, 4, 5] as const;
export const VALUES = { modes: ['scratchpad'], strategy: [] } as const;
export const ask = askCore;
export const m = tx;
export { dec, tn };
export const par = (x: number): string => (x < 0 ? `\\left(${dec(x)}\\right)` : dec(x));
export const list = (xs: readonly (number | string)[], more = true): string => tx(`${xs.map((x) => (typeof x === 'number' ? dec(x) : x)).join(';\\ ')}${more ? ';\\ \\ldots' : ''}`);
/** „a · “ vor einem Produkt; die 1 fällt weg. */
export const times = (a: number): string => (a === 1 ? '' : `${a}\\cdot `);
export const until = <T>(make: () => T | null): T => {
  for (;;) {
    const x = make();
    if (x !== null) return x;
  }
};
export const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
/** Gekürzter Bruch als LaTeX. */
export const frac = (a: number, b: number): string => {
  const g = gcd(a, b) * Math.sign(b);
  const [p, q] = [a / g, b / g];
  return q === 1 ? String(p) : `${p < 0 ? '-' : ''}\\frac{${Math.abs(p)}}{${q}}`;
};
export const q = (a: number, b: number): Rational => {
  const g = gcd(a, b) * Math.sign(b);
  return { num: a / g, den: b / g };
};
export function sqNumberPolicy(_d: DifficultyLevel): NumberPolicy {
  return { maxAbsCoefficient: 200, maxAbsIntermediate: 20_000, maxDenominator: 200, maxExponent: 8, allowNegative: true };
}

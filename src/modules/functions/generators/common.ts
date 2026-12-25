import { noOnes } from '@core/learning/generator/ask';
import { coreTargetFormLookup } from '@core/cas/target-forms';
import type { TargetFormChecker, TargetFormId } from '@core/cas/types';
import type { PlotCurve, PlotSpec } from '@core/cas/plot';
import type { GeneratorSpec } from '@core/learning/generator/factory';
import type { DifficultyLevel, NumberPolicy, Rng } from '@core/learning/types';
import { num, numR } from '@core/math/ast';
import { toLatex } from '@core/math/latex';
import * as Q from '@core/math/rational';
import { asLatex, type DomainSpec, type Latex, type Rational } from '@core/math/types';
import { FR_TARGET_FORMS } from '../../fractions-terms/target-forms';
import { FN_TARGET_FORMS } from '../target-forms';

export const ALL: readonly DifficultyLevel[] = [1, 2, 3, 4, 5];
export type Spec = Omit<GeneratorSpec, 'moduleId'>;

export function fnNumberPolicy(d: DifficultyLevel): NumberPolicy {
  return { maxAbsCoefficient: d <= 2 ? 20 : 40, maxAbsIntermediate: d <= 2 ? 200 : 500, maxDenominator: 12, maxExponent: 4, allowNegative: true };
}

export const fnLookup = (id: TargetFormId): TargetFormChecker | undefined => coreTargetFormLookup(id) ?? [...FN_TARGET_FORMS, ...FR_TARGET_FORMS].find((t) => t.id === id);

export const X: DomainSpec = { variables: [{ name: 'x', set: 'R', role: 'unknown' }] };
export const m = (latex: string): string => `\\(${noOnes(latex)}\\)`;
/** „x − 3“ für Fließtext; bei 0 nur „x“. */
export const xPlus = (n: number): string => (n === 0 ? 'x' : `x ${n < 0 ? '−' : '+'} ${Math.abs(n)}`);
export const tex = (n: number | Rational): string => toLatex(typeof n === 'number' ? num(n) : numR(n));
/** Punkt P(a | b) als LaTeX. */
export const pt = (name: string, x: number | Rational, y: number | Rational): string => `${name}\\left(${tex(x)}\\mid ${tex(y)}\\right)`;
/** Vorzeichen-Summand „+ 3“ / „− 3“ (leer bei 0). */
export const plus = (n: number): string => (n === 0 ? '' : n > 0 ? `+${n}` : `-${-n}`);
/** (x − d) bzw. x, wenn d = 0. */
export const shifted = (d: number, v = 'x'): string => (d === 0 ? v : `\\left(${v}${plus(-d)}\\right)`);
export const nonZero = (rng: Rng, lo: number, hi: number): number => {
  for (;;) {
    const n = rng.int(lo, hi);
    if (n !== 0) return n;
  }
};
export const frac = (a: number, b: number): Rational => Q.rat(a, b);
export const L = (s: string): Latex => asLatex(s);

export function plot(curves: readonly (string | PlotCurve)[], x: readonly [number, number], y: readonly [number, number], extra: Partial<PlotSpec> = {}): PlotSpec {
  return { curves: curves.map((c) => (typeof c === 'string' ? { latex: asLatex(c) } : c)), x, y, ...extra };
}

/** a·x² mit a als Koeffizient (1 → x², −1 → −x², ½ → \frac{1}{2}x²). */
export function coef(a: Rational, rest: string): string {
  if (Q.eq(a, Q.ONE)) return rest;
  if (Q.eq(a, Q.neg(Q.ONE))) return `-${rest}`;
  return `${tex(a)}${rest.startsWith('\\left') ? '\\cdot ' : ''}${rest}`;
}
/** Zahl nach einem Malpunkt oder in einer Potenz: negative in Klammern. */
export const par = (n: number): string => (n < 0 ? `\\left(${n}\\right)` : `${n}`);
/** a·x + b als LaTeX, 1 und −1 ohne Ziffer. */
export const line = (a: number, b: number, v = 'x'): string => `${a === 1 ? '' : a === -1 ? '-' : a}${v}${plus(b)}`;

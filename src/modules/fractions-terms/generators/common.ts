import { coreTargetFormLookup } from '@core/cas/target-forms';
import type { TargetFormChecker, TargetFormId } from '@core/cas/types';
import type { GeneratorSpec } from '@core/learning/generator/factory';
import type { DifficultyLevel, NumberPolicy, Rng } from '@core/learning/types';
import { add, div, mul, neg, num, pow, sym } from '@core/math/ast';
import { simplifyProduct, sumOf } from '@core/math/polynomial';
import * as Q from '@core/math/rational';
import type { DomainSpec, ExprNode } from '@core/math/types';
import { FR_TARGET_FORMS } from '../target-forms';

export const ALL: readonly DifficultyLevel[] = [1, 2, 3, 4, 5];
export type Spec = Omit<GeneratorSpec, 'moduleId'>;

export function frNumberPolicy(d: DifficultyLevel): NumberPolicy {
  const t: Record<DifficultyLevel, NumberPolicy> = {
    1: { maxAbsCoefficient: 9, maxAbsIntermediate: 100, maxDenominator: 24, maxExponent: 4, allowNegative: true },
    2: { maxAbsCoefficient: 10, maxAbsIntermediate: 150, maxDenominator: 36, maxExponent: 4, allowNegative: true },
    3: { maxAbsCoefficient: 12, maxAbsIntermediate: 250, maxDenominator: 48, maxExponent: 5, allowNegative: true },
    4: { maxAbsCoefficient: 12, maxAbsIntermediate: 400, maxDenominator: 60, maxExponent: 5, allowNegative: true },
    5: { maxAbsCoefficient: 15, maxAbsIntermediate: 600, maxDenominator: 72, maxExponent: 6, allowNegative: true },
  };
  return t[d];
}

export const frLookup = (id: TargetFormId): TargetFormChecker | undefined => coreTargetFormLookup(id) ?? FR_TARGET_FORMS.find((f) => f.id === id);

export const X = sym('x');
export const realX: DomainSpec = { variables: [{ name: 'x', set: 'R', role: 'unknown' }] };
export const realXWithout = (...poles: number[]): DomainSpec => ({
  variables: [{ name: 'x', set: 'R', role: 'unknown', excluded: poles.map((p) => Q.rat(p)) }],
});
export const NUMERIC: DomainSpec = { variables: [] };

/** Polynom in x aus Koeffizienten [c0, c1, c2, …] (absteigend sortiert ausgegeben). */
export function poly(cs: readonly number[]): ExprNode {
  const terms: ExprNode[] = [];
  for (let d = cs.length - 1; d >= 0; d--) {
    const c = cs[d]!;
    if (c === 0) continue;
    terms.push(simplifyProduct(d === 0 ? num(c) : mul(num(c), d === 1 ? X : pow(X, num(d)))));
  }
  return sumOf(terms);
}

/** a·x + b */
export const lin = (a: number, b: number): ExprNode => poly([b, a]);
/** (x − r) */
export const root = (r: number): ExprNode => (r === 0 ? X : add(X, num(-r)));

export const fraction = (a: number, b: number): ExprNode => div(num(a), num(b));
export const minus = (e: ExprNode): ExprNode => neg(e);

export const nonZero = (rng: Rng, lo: number, hi: number): number => {
  for (;;) {
    const v = rng.int(lo, hi);
    if (v !== 0) return v;
  }
};

export const gcd = Q.gcd;
export const lcm = (a: number, b: number): number => Math.abs(a * b) / Q.gcd(a, b);

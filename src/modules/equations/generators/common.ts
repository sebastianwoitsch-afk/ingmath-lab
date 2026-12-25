import { coreTargetFormLookup } from '@core/cas/target-forms';
import type { TargetFormChecker, TargetFormId } from '@core/cas/types';
import type { GeneratorSpec } from '@core/learning/generator/factory';
import type { DifficultyLevel, NumberPolicy, Rng } from '@core/learning/types';
import { asLatex, type DomainSpec, type Latex } from '@core/math/types';

export const ALL: readonly DifficultyLevel[] = [1, 2, 3, 4, 5];
export type Spec = Omit<GeneratorSpec, 'moduleId'>;

export function eqNumberPolicy(d: DifficultyLevel): NumberPolicy {
  const t: Record<DifficultyLevel, NumberPolicy> = {
    1: { maxAbsCoefficient: 20, maxAbsIntermediate: 150, maxDenominator: 12, maxExponent: 4, allowNegative: true },
    2: { maxAbsCoefficient: 24, maxAbsIntermediate: 200, maxDenominator: 12, maxExponent: 4, allowNegative: true },
    3: { maxAbsCoefficient: 30, maxAbsIntermediate: 300, maxDenominator: 24, maxExponent: 4, allowNegative: true },
    4: { maxAbsCoefficient: 36, maxAbsIntermediate: 400, maxDenominator: 24, maxExponent: 4, allowNegative: true },
    5: { maxAbsCoefficient: 40, maxAbsIntermediate: 600, maxDenominator: 36, maxExponent: 4, allowNegative: true },
  };
  return t[d];
}

export const eqLookup = (id: TargetFormId): TargetFormChecker | undefined => coreTargetFormLookup(id);

export const X: DomainSpec = { variables: [{ name: 'x', set: 'R', role: 'unknown' }] };
export const XY: DomainSpec = {
  variables: [
    { name: 'x', set: 'R', role: 'unknown' },
    { name: 'y', set: 'R', role: 'unknown' },
  ],
};
export const ISOLATED = [{ id: 'isolated-variable' as const }];
export const shape = (s: string): Latex => asLatex(s);

export const nonZero = (rng: Rng, lo: number, hi: number): number => {
  for (;;) {
    const v = rng.int(lo, hi);
    if (v !== 0) return v;
  }
};

/** Zufälliges Relationszeichen für Ungleichungen (als LaTeX). */
export const ineqOp = (rng: Rng): string => rng.pick(['<', '\\le ', '>', '\\ge '] as const);

/** Zahl mit Vorzeichen für LaTeX-Bausteine: „+ 3“, „- 3“. */
export const signed = (n: number): string => (n < 0 ? `-${-n}` : `+${n}`);
/** a·x als LaTeX mit 1/−1 ohne Ziffer. */
export const coef = (a: number, v = 'x'): string => (a === 1 ? v : a === -1 ? `-${v}` : `${a}${v}`);

/** Summand, der auch 0 sein darf (dann leer). */
export const plus = (n: number): string => (n === 0 ? '' : signed(n));
/** Zahl nach einem Malpunkt: negative in Klammern. */
export const par = (n: number): string => (n < 0 ? `\\left(${n}\\right)` : `${n}`);

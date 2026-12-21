import { generatorId } from '@core/ids';
import type { GeneratorSpec } from '@core/learning/generator/factory';
import type { DifficultyLevel, NumberPolicy, Rng } from '@core/learning/types';
import { num, pow, sym } from '@core/math/ast';
import type { DomainSpec, ExprNode, VariableSpec } from '@core/math/types';
import { PR } from '../ids';

export const ALL_LEVELS: readonly DifficultyLevel[] = [1, 2, 3, 4, 5];
export const gid = (slug: string) => generatorId(PR, slug);

/** Kopfrechen-Grenzen je Stufe. */
export function prNumberPolicy(d: DifficultyLevel): NumberPolicy {
  const table: Record<DifficultyLevel, NumberPolicy> = {
    1: { maxAbsCoefficient: 5, maxAbsIntermediate: 100, maxDenominator: 12, maxExponent: 5, allowNegative: true },
    2: { maxAbsCoefficient: 6, maxAbsIntermediate: 200, maxDenominator: 12, maxExponent: 6, allowNegative: true },
    3: { maxAbsCoefficient: 8, maxAbsIntermediate: 500, maxDenominator: 16, maxExponent: 8, allowNegative: true },
    4: { maxAbsCoefficient: 10, maxAbsIntermediate: 1000, maxDenominator: 25, maxExponent: 10, allowNegative: true },
    5: { maxAbsCoefficient: 13, maxAbsIntermediate: 1000, maxDenominator: 32, maxExponent: 12, allowNegative: true },
  };
  return table[d];
}

/** Alle Variablen im Potenzmodul sind positiv (Wurzeln und Bruchexponenten sind dann eindeutig). */
export const positive = (...names: string[]): DomainSpec => ({
  variables: names.map((name): VariableSpec => ({ name, set: 'R+', role: 'parameter' })),
});
export const NUMERIC: DomainSpec = { variables: [] };

export const pickVar = (rng: Rng, exclude: string[] = []): string => rng.pick(['a', 'b', 'x', 'y'].filter((v) => !exclude.includes(v)));

/** a^e, aber a^1 als a */
export const p = (base: string | ExprNode, e: number): ExprNode => {
  const b = typeof base === 'string' ? sym(base) : base;
  return e === 1 ? b : pow(b, num(e));
};

/** Ganzzahl ≠ 0 aus [lo, hi] */
export const nonZero = (rng: Rng, lo: number, hi: number): number => {
  for (;;) {
    const v = rng.int(lo, hi);
    if (v !== 0) return v;
  }
};

export type Spec = Omit<GeneratorSpec, 'moduleId'>;

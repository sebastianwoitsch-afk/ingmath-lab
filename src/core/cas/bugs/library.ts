import type { BugPattern } from '../types';
import { binomialMissingCrossTerm } from './patterns/binomial-missing-cross-term';
import { cancelAcrossSum } from './patterns/cancel-across-sum';
import { fractionAddAcross } from './patterns/fraction-add-across';
import { minusDistribution } from './patterns/minus-distribution';
import { negativeExponentSign } from './patterns/negative-exponent-sign';
import { powerProductFromSum } from './patterns/power-product-from-sum';
import { powerOfSum } from './patterns/power-of-sum';
import { productMultipliesExponents } from './patterns/product-multiplies-exponents';
import { rootOfSum } from './patterns/root-of-sum';

/** Modulübergreifende Fehlermuster (Namespace "core"). Module ergänzen eigene. */
export const CORE_BUG_PATTERNS: readonly BugPattern[] = [
  cancelAcrossSum,
  minusDistribution,
  binomialMissingCrossTerm,
  powerOfSum,
  powerProductFromSum,
  rootOfSum,
  negativeExponentSign,
  fractionAddAcross,
  productMultipliesExponents,
];

export { CORE_SET_PATTERNS, DOMAIN_IGNORED, EXTRANEOUS_KEPT, INTERVAL_BRACKET, SOLUTION_MISSING } from './patterns/set-patterns';
export { CORE_VALUE_PATTERNS, PROB_RANGE } from './patterns/value-patterns';

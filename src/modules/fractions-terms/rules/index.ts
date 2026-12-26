import type { RewriteRule } from '@core/cas/types';
import { binomialExpand, collectLikeTerms, distribute, expandNumerator } from './algebra';
import { cancelFactors, factorBinomial, factorCommon, factorVieta } from './factor';
import { factorPairs, splitMiddle } from './leading';
import { PARTIAL_RULES, pbzDivideFirst, pbzFactorDenominator, pbzQuadraticFactor, pbzSplit } from './partial';
import { MENTAL_RULES } from './mental';
import { addSameDenominator, commonDenominator, evaluateAll, multiplyFractions, nestedFraction, reduceNumberFraction } from './fractions';

export const FR_RULES: readonly RewriteRule[] = [
  reduceNumberFraction,
  multiplyFractions,
  nestedFraction,
  addSameDenominator,
  commonDenominator,
  evaluateAll,
  distribute,
  expandNumerator,
  binomialExpand,
  collectLikeTerms,
  factorCommon,
  factorBinomial,
  factorVieta,
  splitMiddle,
  factorPairs,
  cancelFactors,
  ...PARTIAL_RULES,
  ...MENTAL_RULES,
];

/** Geordnete Strategien je Aufgabentyp (Referenzweg + Hinweise). */
export const FR_STRATEGY = {
  fractions: [nestedFraction, multiplyFractions, addSameDenominator, commonDenominator, evaluateAll, reduceNumberFraction],
  expand: [binomialExpand, distribute, collectLikeTerms, evaluateAll],
  factor: [factorCommon, factorBinomial, factorVieta],
  leading: [factorPairs, factorCommon, factorBinomial, factorVieta, splitMiddle],
  rationalReduce: [factorCommon, factorBinomial, factorVieta, cancelFactors],
  rationalAdd: [addSameDenominator, commonDenominator, expandNumerator, collectLikeTerms, evaluateAll],
  partialFractions: [pbzDivideFirst, pbzFactorDenominator, pbzSplit, pbzQuadraticFactor],
} as const satisfies Record<string, readonly RewriteRule[]>;

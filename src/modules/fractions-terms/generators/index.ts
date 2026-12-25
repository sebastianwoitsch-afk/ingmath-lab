import { CORE_BUG_PATTERNS } from '@core/cas/bugs/library';
import { defineGenerator } from '@core/learning/generator/factory';
import type { ExerciseGenerator } from '@core/learning/types';
import { FR_BUG_PATTERNS } from '../bugs';
import { oppositeGen } from './opposite';
import { FR } from '../ids';
import { FR_RULES } from '../rules';
import { binomialGen, distributeGen, factorBinomialGen, factorCommonGen, rationalAddGen, rationalReduceGen, vietaGen } from './algebra';
import { frLookup } from './common';
import { addGen, multiplyGen, nestedGen, reduceGen } from './fractions';
import { MENTAL_GENERATORS } from './mental';
import { partialAnsatzGen, partialDoubleGen, partialFractionsGen, partialImproperGen, partialQuadraticGen, partialSpecialChoiceGen } from './partial';

export { frLookup, frNumberPolicy } from './common';

const env = { lawPool: FR_RULES, bugPatterns: () => [...CORE_BUG_PATTERNS, ...FR_BUG_PATTERNS], lookup: frLookup };

export const FR_GENERATORS: readonly ExerciseGenerator[] = [
  reduceGen,
  multiplyGen,
  addGen,
  nestedGen,
  distributeGen,
  binomialGen,
  factorCommonGen,
  factorBinomialGen,
  vietaGen,
  rationalReduceGen,
  oppositeGen,
  rationalAddGen,
  partialFractionsGen,
  partialDoubleGen,
  partialAnsatzGen,
  partialQuadraticGen,
  partialImproperGen,
  partialSpecialChoiceGen,
  ...MENTAL_GENERATORS,
].map((spec) => defineGenerator({ ...spec, moduleId: FR }, env));

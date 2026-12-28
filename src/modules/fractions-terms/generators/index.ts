import { FR_NEXT } from '../next';
import { CORE_BUG_PATTERNS } from '@core/cas/bugs/library';
import { defineGenerator } from '@core/learning/generator/factory';
import type { ExerciseGenerator } from '@core/learning/types';
import { FR_BUG_PATTERNS } from '../bugs';
import { oppositeGen } from './opposite';
import { bracketTimesBracketGen, reduceOrStayGen, subtractFractionGen, temptingOrderGen } from './stay';
import { FR, frGen, frSkill } from '../ids';
import { NUMBER_POOLS, NUMBER_TRICKS, spotGenerators } from '../../applied/spot';
import { FR_RULES } from '../rules';
import { binomialGen, distributeGen, factorBinomialGen, factorCommonGen, rationalAddGen, rationalReduceGen, vietaGen } from './algebra';
import { frLookup } from './common';
import { addGen, multiplyGen, nestedGen, reduceGen } from './fractions';
import { MENTAL_GENERATORS } from './mental';
import { TRICK_GENERATORS } from './tricks';
import { partialAnsatzGen, partialDoubleGen, partialFractionsGen, partialImproperGen, partialQuadraticGen, partialSpecialChoiceGen } from './partial';

export { frLookup, frNumberPolicy } from './common';

const env = { next: FR_NEXT, lawPool: FR_RULES, bugPatterns: () => [...CORE_BUG_PATTERNS, ...FR_BUG_PATTERNS], lookup: frLookup };

export const FR_GENERATORS: readonly ExerciseGenerator[] = [
  reduceGen,
  reduceOrStayGen,
  multiplyGen,
  addGen,
  nestedGen,
  distributeGen,
  bracketTimesBracketGen,
  binomialGen,
  factorCommonGen,
  factorBinomialGen,
  vietaGen,
  rationalReduceGen,
  oppositeGen,
  rationalAddGen,
  subtractFractionGen,
  partialFractionsGen,
  partialDoubleGen,
  partialAnsatzGen,
  partialQuadraticGen,
  partialImproperGen,
  partialSpecialChoiceGen,
  ...MENTAL_GENERATORS,
  temptingOrderGen,
  ...TRICK_GENERATORS,
  ...spotGenerators(frGen, frSkill('trick-spot'), NUMBER_TRICKS, NUMBER_POOLS),
].map((spec) => defineGenerator({ ...spec, moduleId: FR }, env));

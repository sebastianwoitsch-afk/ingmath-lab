import { ST_NEXT } from '../next';
import { ST_STEP_GENERATORS } from './steps';
import { CORE_BUG_PATTERNS, CORE_VALUE_PATTERNS } from '@core/cas/bugs/library';
import { coreTargetFormLookup } from '@core/cas/target-forms';
import type { TargetFormChecker, TargetFormId } from '@core/cas/types';
import { defineGenerator } from '@core/learning/generator/factory';
import type { ExerciseGenerator } from '@core/learning/types';
import { ST_BUG_PATTERNS } from '../bugs';
import { ST } from '../ids';
import { ST_RULES } from '../rules';
import { ST_TARGET_FORMS } from '../target-forms';
import { additionGen, eventsGen, laplaceGen } from './basics';
import { combinationGen, permutationGen, productRuleGen, urnCombinGen } from './combinatorics';
import { atLeastGen, noReplaceGen, reliabilityGen, treeGen } from './trees';
import { bayesGen, conditionalGen, fourfoldTableGen, fourfoldValueGen, independenceGen } from './conditional';
import { bernoulliGen, cumulativeGen, cumulativeTableGen, distributionTableGen, distributionValueGen, expectationGen, hyperGen, poissonGen, sigmaGen } from './distributions';
import { approxConditionGen, normalApproxGen, normalGraphGen, normalPhiGen, normalQuantileGen, normalStandardizeGen } from './normal';
import { errorMeaningGen, exponentialGen, hypothesesGen, sampleSizeGen, sigmaTestGen, tableTestGen, testErrorGen } from './tests';

export { stNumberPolicy } from './common';

export const stLookup = (id: TargetFormId): TargetFormChecker | undefined => coreTargetFormLookup(id) ?? ST_TARGET_FORMS.find((t) => t.id === id);

const env = { next: ST_NEXT, lawPool: ST_RULES, bugPatterns: () => [...ST_BUG_PATTERNS, ...CORE_BUG_PATTERNS, ...CORE_VALUE_PATTERNS], lookup: stLookup };

export const ST_GENERATORS: readonly ExerciseGenerator[] = [
  eventsGen,
  laplaceGen,
  additionGen,
  treeGen,
  noReplaceGen,
  atLeastGen,
  reliabilityGen,
  productRuleGen,
  permutationGen,
  combinationGen,
  urnCombinGen,
  fourfoldTableGen,
  fourfoldValueGen,
  conditionalGen,
  bayesGen,
  independenceGen,
  distributionTableGen,
  distributionValueGen,
  expectationGen,
  bernoulliGen,
  cumulativeGen,
  cumulativeTableGen,
  sigmaGen,
  hyperGen,
  poissonGen,
  normalStandardizeGen,
  normalGraphGen,
  normalPhiGen,
  normalQuantileGen,
  normalApproxGen,
  approxConditionGen,
  hypothesesGen,
  sigmaTestGen,
  tableTestGen,
  testErrorGen,
  errorMeaningGen,
  sampleSizeGen,
  exponentialGen,
  ...ST_STEP_GENERATORS,
].map((spec) => defineGenerator({ ...spec, moduleId: ST }, env));

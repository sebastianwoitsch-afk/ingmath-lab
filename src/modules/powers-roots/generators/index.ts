import { PR_NEXT } from '../next';
import { CORE_BUG_PATTERNS } from '@core/cas/bugs/library';
import { coreTargetFormLookup } from '@core/cas/target-forms';
import { defineGenerator } from '@core/learning/generator/factory';
import type { ExerciseGenerator } from '@core/learning/types';
import { PR_BUG_PATTERNS } from '../bugs';
import { logOrStayGen, rootExistsGen, rootOrStayGen, splitExponentGen, powerOrStayGen, zeroExponentGen, rationalizeFactorGen } from './stay';
import { tripleCheckGen, tripleSideGen } from './triples';
import { PR } from '../ids';
import { PR_RULES } from '../rules';
import { mixedGen, negativeExponentGen, powerOfPowerGen, productSameBaseGen, quotientSameBaseGen } from './powers';
import { powerValueGen, rationalPowerValueGen, rootOfSumGen, rootValueGen, sameExponentGen } from './numeric';
import { partialRootGen, powerToRootGen, rationalizeGen, rootToPowerGen } from './roots';
import { baseChangeGen, logCombineGen, logMeaningGen, logSplitGen, logValueGen } from './logs';
import { PR_TARGET_FORMS } from '../target-forms';

export { prNumberPolicy } from './common';

export const prLookup = (id: Parameters<typeof coreTargetFormLookup>[0]) => coreTargetFormLookup(id) ?? PR_TARGET_FORMS.find((t) => t.id === id);

const env = {
  next: PR_NEXT, lawPool: PR_RULES,
  bugPatterns: () => [...CORE_BUG_PATTERNS, ...PR_BUG_PATTERNS],
  lookup: prLookup,
};

export const PR_GENERATORS: readonly ExerciseGenerator[] = [
  powerValueGen,
  productSameBaseGen,
  quotientSameBaseGen,
  powerOfPowerGen,
  sameExponentGen,
  negativeExponentGen,
  rootValueGen,
  rootOfSumGen,
  rationalPowerValueGen,
  rootToPowerGen,
  powerToRootGen,
  partialRootGen,
  rationalizeGen,
  mixedGen,
  logValueGen,
  logMeaningGen,
  logCombineGen,
  logSplitGen,
  baseChangeGen,
  rootOrStayGen,
  splitExponentGen,
  logOrStayGen,
  rootExistsGen,
  powerOrStayGen,
  zeroExponentGen,
  rationalizeFactorGen,
  tripleSideGen,
  tripleCheckGen,
].map((spec) => defineGenerator({ ...spec, moduleId: PR }, env));

/** Generatoren Modul Funktionen (Stand Schritt 3). */
import { FN_NEXT } from '../next';
import { defineGenerator } from '@core/learning/generator/factory';
import type { ExerciseGenerator } from '@core/learning/types';
import { CORE_BUG_PATTERNS } from '@core/cas/bugs/library';
import { EQ_BUG_PATTERNS } from '../../equations/bugs';
import { FN_BUG_PATTERNS } from '../bugs';
import { FN } from '../ids';
import { FN_RULES } from '../rules';
import { BASIC_GENERATORS } from './basics';
import { fnLookup, fnNumberPolicy } from './common';
import { QUADRATIC_GENERATORS } from './quadratic';
import { GROWTH_GENERATORS } from './growth';
import { TRIG_GENERATORS } from './trig';
import { ANALYSIS_GENERATORS } from './analysis';
import { FN_STEP_GENERATORS } from './steps';
import { COMPOSITION_GENERATORS } from './composition';
import { LADDER_GENERATORS } from './ladder';

export { fnLookup, fnNumberPolicy };

export const FN_GENERATORS: readonly ExerciseGenerator[] = [...BASIC_GENERATORS, ...QUADRATIC_GENERATORS, ...GROWTH_GENERATORS, ...TRIG_GENERATORS, ...ANALYSIS_GENERATORS, ...COMPOSITION_GENERATORS, ...FN_STEP_GENERATORS, ...LADDER_GENERATORS].map((spec) =>
  defineGenerator({ ...spec, moduleId: FN }, { next: FN_NEXT, lawPool: FN_RULES, bugPatterns: () => [...FN_BUG_PATTERNS, ...EQ_BUG_PATTERNS, ...CORE_BUG_PATTERNS], lookup: fnLookup }),
);

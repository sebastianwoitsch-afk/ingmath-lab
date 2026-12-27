/** Aufgabentypen Ableiten: Zeile für Zeile mit eigenen Regeln, dazu Werte und Auswahl. */
import { coreTargetFormLookup } from '@core/cas/target-forms';
import type { TargetFormChecker, TargetFormId } from '@core/cas/types';
import { defineGenerator } from '@core/learning/generator/factory';
import type { ExerciseGenerator } from '@core/learning/types';
import { APPROX_GENERATORS } from '../curves/approx';
import { SHAPE_GENERATORS } from '../curves/shape';
import { STUDY_GENERATORS } from '../curves/study';
import { DF_BUG_PATTERNS } from '../bugs';
import { DF } from '../ids';
import { DF_NEXT } from '../next';
import { DF_RULES } from '../rules';
import { DF_TARGET_FORMS } from '../target-forms';
import { APPLY_GENERATORS } from './apply';
import { BASIC_GENERATORS } from './basics';
import { RULE_GENERATORS } from './rules';

export { dfNumberPolicy } from './common';
const lookup = (id: TargetFormId): TargetFormChecker | undefined => coreTargetFormLookup(id) ?? DF_TARGET_FORMS.find((t) => t.id === id);
const env = { next: DF_NEXT, lawPool: DF_RULES, bugPatterns: () => [...DF_BUG_PATTERNS], lookup };
export const DF_GENERATORS: readonly ExerciseGenerator[] = [...BASIC_GENERATORS, ...RULE_GENERATORS, ...APPLY_GENERATORS, ...SHAPE_GENERATORS, ...STUDY_GENERATORS, ...APPROX_GENERATORS].map((spec) => defineGenerator({ ...spec, moduleId: DF }, env));

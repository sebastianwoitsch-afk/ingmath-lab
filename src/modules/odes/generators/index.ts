/** Aufgabentypen Differenzialgleichungen 1. Ordnung: Zeile für Zeile mit eigenen Regeln, dazu Werte und Auswahl. */
import { coreTargetFormLookup } from '@core/cas/target-forms';
import type { TargetFormChecker, TargetFormId } from '@core/cas/types';
import { defineGenerator } from '@core/learning/generator/factory';
import type { ExerciseGenerator } from '@core/learning/types';
import { DG_BUG_PATTERNS } from '../bugs';
import { DG } from '../ids';
import { DG_NEXT } from '../next';
import { DG_RULES } from '../rules';
import { DG_TARGET_FORMS } from '../target-forms';
import { APPLY_GENERATORS } from './apply';
import { BASIC_GENERATORS } from './basics';
import { LINE_GENERATORS } from './lines';

export { dgNumberPolicy } from './common';
const lookup = (id: TargetFormId): TargetFormChecker | undefined => coreTargetFormLookup(id) ?? DG_TARGET_FORMS.find((t) => t.id === id);
const env = { next: DG_NEXT, lawPool: DG_RULES, bugPatterns: () => [...DG_BUG_PATTERNS], lookup };
export const DG_GENERATORS: readonly ExerciseGenerator[] = [...LINE_GENERATORS, ...BASIC_GENERATORS, ...APPLY_GENERATORS].map((spec) => defineGenerator({ ...spec, moduleId: DG }, env));

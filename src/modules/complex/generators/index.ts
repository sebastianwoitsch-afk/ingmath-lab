/** Aufgabentypen Komplexe Zahlen und Schwingungen: Zeile für Zeile mit eigenen Regeln, dazu Werte und Auswahl. */
import { coreTargetFormLookup } from '@core/cas/target-forms';
import type { TargetFormChecker, TargetFormId } from '@core/cas/types';
import { defineGenerator } from '@core/learning/generator/factory';
import type { ExerciseGenerator } from '@core/learning/types';
import { CX_BUG_PATTERNS } from '../bugs';
import { CX } from '../ids';
import { CX_NEXT } from '../next';
import { CX_RULES } from '../rules';
import { CX_TARGET_FORMS } from '../target-forms';
import { LINE_GENERATORS } from './lines';
import { NUMBER_GENERATORS } from './numbers';
import { SWING_GENERATORS } from './swing';

export { cxNumberPolicy } from './common';
const lookup = (id: TargetFormId): TargetFormChecker | undefined => coreTargetFormLookup(id) ?? CX_TARGET_FORMS.find((t) => t.id === id);
const env = { next: CX_NEXT, lawPool: CX_RULES, bugPatterns: () => [...CX_BUG_PATTERNS], lookup };
export const CX_GENERATORS: readonly ExerciseGenerator[] = [...LINE_GENERATORS, ...NUMBER_GENERATORS, ...SWING_GENERATORS].map((spec) => defineGenerator({ ...spec, moduleId: CX }, env));

/** Aufgabentypen Numerik: gerechnet wird mit Werten, nicht mit Umformungen. */
import { coreTargetFormLookup } from '@core/cas/target-forms';
import { defineGenerator } from '@core/learning/generator/factory';
import type { ExerciseGenerator } from '@core/learning/types';
import { NU_BUG_PATTERNS } from '../bugs';
import { NU } from '../ids';
import { NU_NEXT } from '../next';
import { CURVE_GENERATORS } from './curves';
import { ERROR_GENERATORS } from './errors';
import { STEP_GENERATORS } from './steps';

export { nuNumberPolicy } from './common';
const env = { next: NU_NEXT, lawPool: [], bugPatterns: () => [...NU_BUG_PATTERNS], lookup: coreTargetFormLookup };
export const NU_GENERATORS: readonly ExerciseGenerator[] = [...ERROR_GENERATORS, ...CURVE_GENERATORS, ...STEP_GENERATORS].map((spec) => defineGenerator({ ...spec, moduleId: NU }, env));

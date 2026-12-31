/** Aufgabentypen Laplace und Fourier: Übersetzen Zeile für Zeile, sonst Werte und Auswahl. */
import { coreTargetFormLookup } from '@core/cas/target-forms';
import type { TargetFormChecker, TargetFormId } from '@core/cas/types';
import { defineGenerator } from '@core/learning/generator/factory';
import type { ExerciseGenerator } from '@core/learning/types';
import { NU } from '../../numerics/ids';
import { TF_BUG_PATTERNS } from '../bugs';
import { TF_NEXT } from '../next';
import { TF_RULES } from '../rules';
import { TF_TARGET_FORMS } from '../target-forms';
import { FOURIER_GENERATORS } from './fourier';
import { LAPLACE_GENERATORS } from './laplace';
import { SIGNAL_GENERATORS } from './signals';
import { SYSTEM_GENERATORS } from './systems';

const lookup = (id: TargetFormId): TargetFormChecker | undefined => coreTargetFormLookup(id) ?? TF_TARGET_FORMS.find((t) => t.id === id);
const env = { next: TF_NEXT, lawPool: TF_RULES, bugPatterns: () => [...TF_BUG_PATTERNS], lookup };
export const TF_GENERATORS: readonly ExerciseGenerator[] = [...LAPLACE_GENERATORS, ...SYSTEM_GENERATORS, ...FOURIER_GENERATORS, ...SIGNAL_GENERATORS].map((spec) => defineGenerator({ ...spec, moduleId: NU }, env));

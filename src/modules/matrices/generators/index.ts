/** Aufgabentypen Matrizen: gefragt sind Zahlen, Vektoren und ganze Matrizen. */
import { coreTargetFormLookup } from '@core/cas/target-forms';
import { defineGenerator } from '@core/learning/generator/factory';
import type { ExerciseGenerator } from '@core/learning/types';
import { MX_BUG_PATTERNS } from '../bugs';
import { MX } from '../ids';
import { MX_NEXT } from '../next';
import { BASIC_GENERATORS } from './basics';
import { EIGEN_GENERATORS } from './eigen';
import { MAP_GENERATORS } from './maps';
import { SYSTEM_GENERATORS } from './systems';

export { mxNumberPolicy } from './common';
const env = { next: MX_NEXT, lawPool: [], bugPatterns: () => [...MX_BUG_PATTERNS], lookup: coreTargetFormLookup };
export const MX_GENERATORS: readonly ExerciseGenerator[] = [...BASIC_GENERATORS, ...SYSTEM_GENERATORS, ...MAP_GENERATORS, ...EIGEN_GENERATORS].map((spec) => defineGenerator({ ...spec, moduleId: MX }, env));

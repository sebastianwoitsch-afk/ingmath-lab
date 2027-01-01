/** Aufgabentypen Vektoren und Geometrie: gefragt sind Zahlen, Vektoren, Geraden und Ebenen. */
import { coreTargetFormLookup } from '@core/cas/target-forms';
import { defineGenerator } from '@core/learning/generator/factory';
import type { ExerciseGenerator } from '@core/learning/types';
import { VG_BUG_PATTERNS } from '../bugs';
import { VG } from '../ids';
import { VG_NEXT } from '../next';
import { ARROW_GENERATORS } from './arrows';
import { LINE_GENERATORS } from './lines';
import { PLANE_GENERATORS } from './planes';
import { PRODUCT_GENERATORS } from './products';
import { TRIANGLE_GENERATORS } from './triangles';

export { vgNumberPolicy } from './common';
const env = { next: VG_NEXT, lawPool: [], bugPatterns: () => [...VG_BUG_PATTERNS], lookup: coreTargetFormLookup };
export const VG_GENERATORS: readonly ExerciseGenerator[] = [...TRIANGLE_GENERATORS, ...ARROW_GENERATORS, ...PRODUCT_GENERATORS, ...LINE_GENERATORS, ...PLANE_GENERATORS].map((spec) => defineGenerator({ ...spec, moduleId: VG }, env));

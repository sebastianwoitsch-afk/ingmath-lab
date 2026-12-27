/** Aufgabentypen Folgen und Reihen: Glieder, Summen, Grenzwerte und Begründungen. */
import { coreTargetFormLookup } from '@core/cas/target-forms';
import { defineGenerator } from '@core/learning/generator/factory';
import type { ExerciseGenerator } from '@core/learning/types';
import { SQ_BUG_PATTERNS } from '../bugs';
import { SQ } from '../ids';
import { SQ_NEXT } from '../next';
import { SEQUENCE_GENERATORS } from './sequences';
import { SERIES_GENERATORS } from './series';

export { sqNumberPolicy } from './common';

const env = { next: SQ_NEXT, lawPool: [], bugPatterns: () => [...SQ_BUG_PATTERNS], lookup: coreTargetFormLookup };
export const SQ_GENERATORS: readonly ExerciseGenerator[] = [...SEQUENCE_GENERATORS, ...SERIES_GENERATORS].map((spec) => defineGenerator({ ...spec, moduleId: SQ }, env));

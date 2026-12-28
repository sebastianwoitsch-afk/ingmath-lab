/** Aufgabentypen Integrieren: Zeile für Zeile mit eigenen Regeln, dazu Werte und Auswahl. */
import { coreTargetFormLookup } from '@core/cas/target-forms';
import type { TargetFormChecker, TargetFormId } from '@core/cas/types';
import { defineGenerator } from '@core/learning/generator/factory';
import type { ExerciseGenerator } from '@core/learning/types';
import { IT_BUG_PATTERNS } from '../bugs';
import { IT, itGen, itSkill } from '../ids';
import { IT_NEXT } from '../next';
import { IT_RULES } from '../rules';
import { IT_TARGET_FORMS } from '../target-forms';
import { HIGHER_POOLS, HIGHER_TRICKS, spotGenerators } from '../../applied/spot';
import { APPLY_GENERATORS } from './apply';
import { ODD_ZERO_GENERATORS } from './odd-zero';
import { LINE_GENERATORS } from './lines';
import { TOOL_GENERATORS } from './tools';
import { VALUE_GENERATORS } from './values';

export { itNumberPolicy } from './common';
const lookup = (id: TargetFormId): TargetFormChecker | undefined => coreTargetFormLookup(id) ?? IT_TARGET_FORMS.find((t) => t.id === id);
const env = { next: IT_NEXT, lawPool: IT_RULES, bugPatterns: () => [...IT_BUG_PATTERNS], lookup };
export const IT_GENERATORS: readonly ExerciseGenerator[] = [...LINE_GENERATORS, ...VALUE_GENERATORS, ...TOOL_GENERATORS, ...APPLY_GENERATORS, ...ODD_ZERO_GENERATORS, ...spotGenerators(itGen, itSkill('trick-spot'), HIGHER_TRICKS, HIGHER_POOLS)].map((spec) => defineGenerator({ ...spec, moduleId: IT }, env));

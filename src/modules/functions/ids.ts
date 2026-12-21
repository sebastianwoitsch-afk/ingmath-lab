import { bugPatternId, generatorId, labId, lawId, moduleId, ruleId, skillId } from '@core/ids';

/** Modul 6 „Funktionen“. */
export const FN = moduleId('fn');
export const fnSkill = (slug: string) => skillId(FN, slug);
export const fnBug = (slug: string) => bugPatternId(FN, slug);
export const fnRule = (slug: string) => ruleId(FN, slug);
export const fnGen = (slug: string) => generatorId(FN, slug);
export const fnLaw = (slug: string) => lawId(FN, slug);
export const fnLab = (slug: string) => labId(FN, slug);

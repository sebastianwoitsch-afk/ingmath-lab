import { bugPatternId, generatorId, labId, lawId, moduleId, ruleId, skillId } from '@core/ids';

/** Modul 4 „Stochastik“. */
export const ST = moduleId('st');
export const stSkill = (slug: string) => skillId(ST, slug);
export const stBug = (slug: string) => bugPatternId(ST, slug);
export const stRule = (slug: string) => ruleId(ST, slug);
export const stGen = (slug: string) => generatorId(ST, slug);
export const stLaw = (slug: string) => lawId(ST, slug);
export const stLab = (slug: string) => labId(ST, slug);

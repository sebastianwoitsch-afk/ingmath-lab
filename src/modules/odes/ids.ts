import { bugPatternId, generatorId, labId, lawId, moduleId, ruleId, skillId } from '@core/ids';

/** Modul 11 „Differenzialgleichungen“ (Analysis, Lieferung 9). */
export const DG = moduleId('dg');
export const dgSkill = (slug: string) => skillId(DG, slug);
export const dgBug = (slug: string) => bugPatternId(DG, slug);
export const dgRule = (slug: string) => ruleId(DG, slug);
export const dgGen = (slug: string) => generatorId(DG, slug);
export const dgLaw = (slug: string) => lawId(DG, slug);
export const dgLab = (slug: string) => labId(DG, slug);

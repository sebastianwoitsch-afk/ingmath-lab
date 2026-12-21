import { bugPatternId, generatorId, labId, lawId, moduleId, ruleId, skillId } from '@core/ids';

/** Modul „Brüche, Terme & Faktorisieren“. */
export const FR = moduleId('fr');
export const frSkill = (slug: string) => skillId(FR, slug);
export const frBug = (slug: string) => bugPatternId(FR, slug);
export const frRule = (slug: string) => ruleId(FR, slug);
export const frGen = (slug: string) => generatorId(FR, slug);
export const frLaw = (slug: string) => lawId(FR, slug);
export const frLab = (slug: string) => labId(FR, slug);

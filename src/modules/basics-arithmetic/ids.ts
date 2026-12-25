import { bugPatternId, generatorId, lawId, moduleId, ruleId, skillId } from '@core/ids';

/** Modul 0 „Grundrechnen“. */
export const GR = moduleId('gr');
export const grSkill = (slug: string) => skillId(GR, slug);
export const grBug = (slug: string) => bugPatternId(GR, slug);
export const grRule = (slug: string) => ruleId(GR, slug);
export const grGen = (slug: string) => generatorId(GR, slug);
export const grLaw = (slug: string) => lawId(GR, slug);

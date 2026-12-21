import { bugPatternId, generatorId, labId, lawId, moduleId, ruleId, skillId } from '@core/ids';

/** Modul „Gleichungen & Ungleichungen“. */
export const EQ = moduleId('eq');
export const eqSkill = (slug: string) => skillId(EQ, slug);
export const eqBug = (slug: string) => bugPatternId(EQ, slug);
export const eqRule = (slug: string) => ruleId(EQ, slug);
export const eqGen = (slug: string) => generatorId(EQ, slug);
export const eqLaw = (slug: string) => lawId(EQ, slug);
export const eqLab = (slug: string) => labId(EQ, slug);

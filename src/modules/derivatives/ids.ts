import { bugPatternId, generatorId, labId, lawId, moduleId, ruleId, skillId } from '@core/ids';

/** Modul 9 „Differenzialrechnung“ (Analysis, Lieferung 6). */
export const DF = moduleId('df');
export const dfSkill = (slug: string) => skillId(DF, slug);
export const dfBug = (slug: string) => bugPatternId(DF, slug);
export const dfRule = (slug: string) => ruleId(DF, slug);
export const dfGen = (slug: string) => generatorId(DF, slug);
export const dfLaw = (slug: string) => lawId(DF, slug);
export const dfLab = (slug: string) => labId(DF, slug);

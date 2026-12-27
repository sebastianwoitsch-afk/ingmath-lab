import { bugPatternId, generatorId, labId, lawId, moduleId, ruleId, skillId } from '@core/ids';

/** Modul 10 „Integralrechnung“ (Analysis, Lieferung 8). */
export const IT = moduleId('it');
export const itSkill = (slug: string) => skillId(IT, slug);
export const itBug = (slug: string) => bugPatternId(IT, slug);
export const itRule = (slug: string) => ruleId(IT, slug);
export const itGen = (slug: string) => generatorId(IT, slug);
export const itLaw = (slug: string) => lawId(IT, slug);
export const itLab = (slug: string) => labId(IT, slug);

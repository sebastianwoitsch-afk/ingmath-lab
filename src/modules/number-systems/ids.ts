import { bugPatternId, generatorId, labId, lawId, moduleId, ruleId, skillId } from '@core/ids';

/** Modul 5 „Zahlensysteme“. */
export const NS = moduleId('ns');
export const nsSkill = (slug: string) => skillId(NS, slug);
export const nsBug = (slug: string) => bugPatternId(NS, slug);
export const nsRule = (slug: string) => ruleId(NS, slug);
export const nsGen = (slug: string) => generatorId(NS, slug);
export const nsLaw = (slug: string) => lawId(NS, slug);
export const nsLab = (slug: string) => labId(NS, slug);

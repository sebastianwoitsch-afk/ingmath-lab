import { bugPatternId, generatorId, labId, lawId, moduleId, ruleId, skillId } from '@core/ids';

/** Modul 12 „Komplexe Zahlen und Schwingungen“ (Lieferung 10). */
export const CX = moduleId('cx');
export const cxSkill = (slug: string) => skillId(CX, slug);
export const cxBug = (slug: string) => bugPatternId(CX, slug);
export const cxRule = (slug: string) => ruleId(CX, slug);
export const cxGen = (slug: string) => generatorId(CX, slug);
export const cxLaw = (slug: string) => lawId(CX, slug);
export const cxLab = (slug: string) => labId(CX, slug);

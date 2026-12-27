import { bugPatternId, generatorId, labId, lawId, moduleId, skillId } from '@core/ids';

/** Modul 8 „Folgen und Reihen“ (Analysis, Lieferung 5). */
export const SQ = moduleId('sq');
export const sqSkill = (slug: string) => skillId(SQ, slug);
export const sqBug = (slug: string) => bugPatternId(SQ, slug);
export const sqGen = (slug: string) => generatorId(SQ, slug);
export const sqLaw = (slug: string) => lawId(SQ, slug);
export const sqLab = (slug: string) => labId(SQ, slug);

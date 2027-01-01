import { bugPatternId, generatorId, labId, lawId, moduleId, skillId } from '@core/ids';

/** Modul 15 „Matrizen“ (Lieferung 3 und 4). */
export const MX = moduleId('mx');
export const mxSkill = (slug: string) => skillId(MX, slug);
export const mxBug = (slug: string) => bugPatternId(MX, slug);
export const mxGen = (slug: string) => generatorId(MX, slug);
export const mxLaw = (slug: string) => lawId(MX, slug);
export const mxLab = (slug: string) => labId(MX, slug);

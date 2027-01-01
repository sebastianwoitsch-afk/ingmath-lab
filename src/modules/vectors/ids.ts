import { bugPatternId, generatorId, labId, lawId, moduleId, skillId } from '@core/ids';

/** Modul 14 „Vektoren und Geometrie“ (Lieferung 1 und 2). */
export const VG = moduleId('vg');
export const vgSkill = (slug: string) => skillId(VG, slug);
export const vgBug = (slug: string) => bugPatternId(VG, slug);
export const vgGen = (slug: string) => generatorId(VG, slug);
export const vgLaw = (slug: string) => lawId(VG, slug);
export const vgLab = (slug: string) => labId(VG, slug);

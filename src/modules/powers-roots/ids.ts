import { bugPatternId, moduleId, skillId } from '@core/ids';

/** Modul-ID des Referenzmoduls „Potenz- & Wurzelgesetze“. */
export const PR = moduleId('pr');
export const prSkill = (slug: string) => skillId(PR, slug);
export const prBug = (slug: string) => bugPatternId(PR, slug);

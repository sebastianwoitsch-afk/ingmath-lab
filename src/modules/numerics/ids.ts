import { bugPatternId, generatorId, labId, lawId, moduleId, skillId } from '@core/ids';

/** Modul 13 „Numerik“ (Lieferung 11). Laplace und Fourier kommen später im selben Viertel dazu. */
export const NU = moduleId('nu');
export const nuSkill = (slug: string) => skillId(NU, slug);
export const nuBug = (slug: string) => bugPatternId(NU, slug);
export const nuGen = (slug: string) => generatorId(NU, slug);
export const nuLaw = (slug: string) => lawId(NU, slug);
export const nuLab = (slug: string) => labId(NU, slug);

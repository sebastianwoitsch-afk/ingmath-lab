import { bugPatternId, generatorId, labId, lawId, moduleId, ruleId, skillId } from '@core/ids';

/** Modul 13 „Numerik, Laplace und Fourier“ (Lieferung 11 und 12): Numerik liegt in modules/numerics, der Rest in modules/transforms. */
export const NU = moduleId('nu');
export const nuSkill = (slug: string) => skillId(NU, slug);
export const nuBug = (slug: string) => bugPatternId(NU, slug);
export const nuGen = (slug: string) => generatorId(NU, slug);
export const nuLaw = (slug: string) => lawId(NU, slug);
export const nuLab = (slug: string) => labId(NU, slug);
export const nuRule = (slug: string) => ruleId(NU, slug);

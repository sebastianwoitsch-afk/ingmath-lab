/** Modul 13 „Numerik“: Rundungsfehler, Interpolation, Ausgleichsgerade, numerisch ableiten und integrieren, Euler bis Runge-Kutta (Lieferung 11). Laplace und Fourier (Lieferung 12) stehen in modules/transforms und gehören zum selben Bereich. */
import type { ModuleManifest, ModulePlugin } from '@core/plugin/types';
import { DF } from '../derivatives/ids';
import { FN } from '../functions/ids';
import { IT } from '../integrals/ids';
import { DG } from '../odes/ids';
import { NU_BUG_PATTERNS } from './bugs';
import { NU_CALCULATOR } from './calculator';
import { NU_GENERATORS, nuNumberPolicy } from './generators';
import { NU_GLOSSARY } from './glossary';
import { NU } from './ids';
import { NU_KEYPAD } from './keypad';
import { NU_LAWS } from './knowledge';
import { bestLineLab } from './labs/best-line';
import { NU_SHEETS } from './sheets';
import { NU_SKILLS } from './skills';
import { NU_TRAPS } from './traps';
import { NU_USES } from './uses';
import { TF_BUG_PATTERNS } from '../transforms/bugs';
import { TF_CALCULATOR } from '../transforms/calculator';
import { TF_GENERATORS } from '../transforms/generators';
import { TF_GLOSSARY } from '../transforms/glossary';
import { TF_LAWS } from '../transforms/knowledge';
import { toneBuilderLab } from '../transforms/labs/tone-builder';
import { TF_RULES } from '../transforms/rules';
import { TF_SHEETS } from '../transforms/sheets';
import { TF_SKILLS } from '../transforms/skills';
import { TF_TARGET_FORMS } from '../transforms/target-forms';
import { TF_TRAPS } from '../transforms/traps';
import { TF_USES } from '../transforms/uses';
import { TF_WHY } from '../transforms/why';

export const manifest: ModuleManifest = {
  id: NU,
  version: '1.0.0',
  title: 'Numerik, Laplace und Fourier',
  shortTitle: 'Numerik & Fourier',
  tier: 1,
  description: 'Vier Messpunkte liegen fast auf einer Geraden. Welche passt am besten? Rechnen mit Messwerten: Fehler, Kurven durch Punkte, Ausgleichsgerade, Steigung und Fläche aus Tabellen, Simulation in Schritten. Dazu Laplace und Fourier: Differenzialgleichungen ohne Integral lösen und jeden Klang in Sinuswellen zerlegen.',
  dependsOn: [FN, DF, IT, DG],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'gap-fill'],
};

export const numericsModule: ModulePlugin = {
  manifest,
  why: TF_WHY,
  uses: { ...NU_USES, ...TF_USES },
  skills: [...NU_SKILLS, ...TF_SKILLS],
  generators: [...NU_GENERATORS, ...TF_GENERATORS],
  traps: [...NU_TRAPS, ...TF_TRAPS],
  rules: TF_RULES,
  bugPatterns: [...NU_BUG_PATTERNS, ...TF_BUG_PATTERNS],
  targetForms: TF_TARGET_FORMS,
  keypad: NU_KEYPAD,
  labs: [bestLineLab, toneBuilderLab],
  laws: [...NU_LAWS, ...TF_LAWS],
  sheets: [...NU_SHEETS, ...TF_SHEETS],
  numberPolicy: nuNumberPolicy,
  glossary: [...NU_GLOSSARY, ...TF_GLOSSARY],
  calculator: { ...NU_CALCULATOR, ...TF_CALCULATOR },
};

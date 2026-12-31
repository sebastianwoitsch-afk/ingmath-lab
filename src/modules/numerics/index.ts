/** Modul 13 „Numerik“: Rundungsfehler, Interpolation, Ausgleichsgerade, numerisch ableiten und integrieren, Euler bis Runge-Kutta (Lieferung 11). */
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

export const manifest: ModuleManifest = {
  id: NU,
  version: '1.0.0',
  title: 'Numerik',
  shortTitle: 'Numerik',
  tier: 1,
  description: 'Vier Messpunkte liegen fast auf einer Geraden. Welche passt am besten? Rechnen mit Messwerten: Fehler, Kurven durch Punkte, Ausgleichsgerade, Steigung und Fläche aus Tabellen, Simulation in Schritten.',
  dependsOn: [FN, DF, IT, DG],
  modes: ['scratchpad'],
};

export const numericsModule: ModulePlugin = {
  manifest,
  uses: NU_USES,
  skills: NU_SKILLS,
  generators: NU_GENERATORS,
  traps: NU_TRAPS,
  rules: [],
  bugPatterns: NU_BUG_PATTERNS,
  targetForms: [],
  keypad: NU_KEYPAD,
  labs: [bestLineLab],
  laws: NU_LAWS,
  sheets: NU_SHEETS,
  numberPolicy: nuNumberPolicy,
  glossary: NU_GLOSSARY,
  calculator: NU_CALCULATOR,
};

/** Modul 15 „Matrizen“: Rechnen, Gauß, Inverse, Abbildungen, Determinante, Eigenwerte und Zerlegungen (Lieferung 3 und 4). */
import type { ModuleManifest, ModulePlugin } from '@core/plugin/types';
import { EQ } from '../equations/ids';
import { VG } from '../vectors/ids';
import { MX_BUG_PATTERNS } from './bugs';
import { MX_CALCULATOR } from './calculator';
import { MX_GENERATORS, mxNumberPolicy } from './generators';
import { MX_GLOSSARY } from './glossary';
import { MX } from './ids';
import { MX_KEYPAD } from './keypad';
import { MX_LAWS } from './knowledge';
import { warpLab } from './labs/warp';
import { MX_SHEETS } from './sheets';
import { MX_SKILLS } from './skills';
import { MX_TRAPS } from './traps';
import { MX_USES } from './uses';

export const manifest: ModuleManifest = {
  id: MX,
  version: '1.0.0',
  title: 'Matrizen',
  shortTitle: 'Matrizen',
  tier: 1,
  description: 'Eine Stückliste sagt, wie viele Teile in welcher Baugruppe stecken. Genau so arbeitet eine Matrix. Du löst damit Gleichungssysteme, drehst Figuren und findest die Richtungen, in die sich ein Gummituch dehnt, ohne sich zu drehen.',
  dependsOn: [EQ, VG],
  modes: ['scratchpad'],
};

export const matricesModule: ModulePlugin = {
  manifest,
  uses: MX_USES,
  skills: MX_SKILLS,
  generators: MX_GENERATORS,
  traps: MX_TRAPS,
  rules: [],
  bugPatterns: MX_BUG_PATTERNS,
  targetForms: [],
  keypad: MX_KEYPAD,
  labs: [warpLab],
  laws: MX_LAWS,
  sheets: MX_SHEETS,
  numberPolicy: mxNumberPolicy,
  glossary: MX_GLOSSARY,
  calculator: MX_CALCULATOR,
};

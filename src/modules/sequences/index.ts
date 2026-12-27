/** Modul 8 „Folgen und Reihen“: Glieder, Grenzwerte, Summen, Konvergenz, Induktion, Potenzreihen. */
import type { ModuleManifest, ModulePlugin } from '@core/plugin/types';
import { FN } from '../functions/ids';
import { SQ_BUG_PATTERNS } from './bugs';
import { SQ_CALCULATOR } from './calculator';
import { SQ_GENERATORS, sqNumberPolicy } from './generators';
import { SQ_GLOSSARY } from './glossary';
import { SQ } from './ids';
import { SQ_KEYPAD } from './keypad';
import { SQ_LAWS } from './knowledge';
import { ballLab } from './labs/ball';
import { SQ_SHEETS } from './sheets';
import { SQ_SKILLS } from './skills';
import { SQ_TRAPS } from './traps';
import { SQ_USES } from './uses';
import { SQ_WHY } from './why';

export const manifest: ModuleManifest = {
  id: SQ,
  version: '1.0.0',
  title: 'Folgen und Reihen',
  shortTitle: 'Folgen',
  tier: 1,
  description: 'Was passiert, wenn etwas immer weitergeht: Glieder berechnen, Grenzwerte, Summen mit unendlich vielen Teilen, Induktion und Potenzreihen.',
  dependsOn: [FN],
  modes: ['scratchpad', 'blitz'],
};

export const sequencesModule: ModulePlugin = {
  manifest,
  why: SQ_WHY,
  uses: SQ_USES,
  skills: SQ_SKILLS,
  generators: SQ_GENERATORS,
  traps: SQ_TRAPS,
  rules: [],
  bugPatterns: SQ_BUG_PATTERNS,
  targetForms: [],
  keypad: SQ_KEYPAD,
  labs: [ballLab],
  laws: SQ_LAWS,
  sheets: SQ_SHEETS,
  numberPolicy: sqNumberPolicy,
  glossary: SQ_GLOSSARY,
  calculator: SQ_CALCULATOR,
  bugLaws: { 'sq/alternating-sign': 'sq/alternating', 'sq/index-shift': 'sq/arithmetic', 'sq/ratio-as-difference': 'sq/geometric-sequence', 'sq/sum-count': 'sq/sigma' },
};

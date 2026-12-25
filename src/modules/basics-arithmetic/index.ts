/** Modul 0 „Grundrechnen“: was alle anderen Bereiche voraussetzen. */
import type { ModuleManifest, ModulePlugin } from '@core/plugin/types';
import { GR_BUG_PATTERNS } from './bugs';
import { GR_CALCULATOR } from './calculator';
import { GR_GENERATORS, grNumberPolicy } from './generators';
import { GR_GLOSSARY } from './glossary';
import { GR } from './ids';
import { GR_KEYPAD } from './keypad';
import { GR_LAWS } from './knowledge';
import { GR_RULES } from './rules';
import { GR_SHEETS } from './sheets';
import { GR_SKILLS } from './skills';
import { GR_TRAPS } from './traps';
import { GR_USES } from './uses';
import { GR_WHY } from './why';

export const manifest: ModuleManifest = {
  id: GR,
  version: '1.0.0',
  title: 'Grundrechnen',
  shortTitle: 'Grundrechnen',
  tier: 1,
  description: 'Negative Zahlen, Rechenreihenfolge, Teiler, Dezimalzahlen, Runden, Prozent, Dreisatz, Zehnerpotenzen und Einheiten: alles, was die anderen Bereiche voraussetzen.',
  dependsOn: [],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'gap-fill'],
};

export const basicsArithmeticModule: ModulePlugin = {
  manifest,
  why: GR_WHY,
  uses: GR_USES,
  skills: GR_SKILLS,
  generators: GR_GENERATORS,
  rules: GR_RULES,
  bugPatterns: GR_BUG_PATTERNS,
  targetForms: [],
  keypad: GR_KEYPAD,
  labs: [],
  laws: GR_LAWS,
  sheets: GR_SHEETS,
  numberPolicy: grNumberPolicy,
  glossary: GR_GLOSSARY,
  calculator: GR_CALCULATOR,
  traps: GR_TRAPS,
  bugLaws: {
    'gr/right-to-left': 'gr/order',
    'gr/unit-direction': 'gr/power-of-ten',
    'gr/prefix-step': 'gr/power-of-ten',
  },
};

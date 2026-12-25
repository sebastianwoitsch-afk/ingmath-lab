/** Modul 5 „Zahlensysteme“: Dual, Oktal, Hexadezimal, Zweierkomplement. */
import { NS_TRAPS } from './traps';
import { NS_CALCULATOR } from './calculator';
import { NS_WHY } from './why';
import { NS_USES } from './uses';
import type { ModuleManifest, ModulePlugin } from '@core/plugin/types';
import { NS_SOLVERS } from './solvers';
import { NS_GLOSSARY } from './glossary';
import { PR } from '../powers-roots/ids';
import { NS_BUG_PATTERNS } from './bugs';
import { NS_GENERATORS, nsNumberPolicy } from './generators';
import { NS } from './ids';
import { NS_KEYPAD } from './keypad';
import { NS_LAWS } from './knowledge';
import { bitsLab } from './labs/bits';
import { NS_RULES } from './rules';
import { NS_SHEETS } from './sheets';
import { NS_SKILLS } from './skills';
import { NS_TARGET_FORMS } from './target-forms';

export const manifest: ModuleManifest = {
  id: NS,
  version: '1.0.0',
  title: 'Zahlensysteme',
  shortTitle: 'Zahlensysteme',
  tier: 1,
  description: 'Dual-, Oktal- und Hexadezimalsystem im Kopf umrechnen, Bitgruppen, Zweierkomplement, Addieren mit Übertrag und Nachkommastellen – für SPS, Mikrocontroller und Registerwerte.',
  dependsOn: [PR],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'gap-fill'],
};

export const numberSystemsModule: ModulePlugin = {
  manifest,
  why: NS_WHY,
  uses: NS_USES,
  skills: NS_SKILLS,
  generators: NS_GENERATORS,
  traps: NS_TRAPS,
  rules: NS_RULES,
  bugPatterns: NS_BUG_PATTERNS,
  targetForms: NS_TARGET_FORMS,
  keypad: NS_KEYPAD,
  labs: [bitsLab],
  laws: NS_LAWS,
  sheets: NS_SHEETS,
  numberPolicy: nsNumberPolicy,
  solvers: NS_SOLVERS,
  glossary: NS_GLOSSARY,
  calculator: NS_CALCULATOR,
  bugLaws: {
    'ns/sign-bit-ignored': 'ns/twos-complement',
  },
};

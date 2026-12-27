/** Modul 11 „Differenzialgleichungen“: einordnen, Probe, trennen, Anfangswert, Variation der Konstanten, Störansatz, Anwendungen (Lieferung 9). */
import type { ModuleManifest, ModulePlugin } from '@core/plugin/types';
import { DF } from '../derivatives/ids';
import { IT } from '../integrals/ids';
import { PR } from '../powers-roots/ids';
import { DG_BUG_PATTERNS } from './bugs';
import { DG_CALCULATOR } from './calculator';
import { DG_GENERATORS, dgNumberPolicy } from './generators';
import { DG_GLOSSARY } from './glossary';
import { DG } from './ids';
import { DG_KEYPAD } from './keypad';
import { DG_LAWS } from './knowledge';
import { fieldLab } from './labs/field';
import { DG_RULES } from './rules';
import { DG_SHEETS } from './sheets';
import { DG_SKILLS } from './skills';
import { DG_TARGET_FORMS } from './target-forms';
import { DG_TRAPS } from './traps';
import { DG_USES } from './uses';
import { DG_WHY } from './why';

export const manifest: ModuleManifest = {
  id: DG,
  version: '1.0.0',
  title: 'Differenzialgleichungen',
  shortTitle: 'Diff.-Gleichungen',
  tier: 1,
  description: 'Gleichungen, in denen die Änderung steckt: warum heißer Kaffee schnell abkühlt und lauwarmer langsam. Trennen, Anfangswert, Variation der Konstanten, Störansatz.',
  dependsOn: [IT, DF, PR],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'gap-fill'],
};

export const odesModule: ModulePlugin = {
  manifest,
  why: DG_WHY,
  uses: DG_USES,
  skills: DG_SKILLS,
  generators: DG_GENERATORS,
  traps: DG_TRAPS,
  rules: DG_RULES,
  bugPatterns: DG_BUG_PATTERNS,
  targetForms: DG_TARGET_FORMS,
  keypad: DG_KEYPAD,
  labs: [fieldLab],
  laws: DG_LAWS,
  sheets: DG_SHEETS,
  numberPolicy: dgNumberPolicy,
  glossary: DG_GLOSSARY,
  calculator: DG_CALCULATOR,
};

/** Modul 10 „Integralrechnung“: Stammfunktion, Hauptsatz, Flächen, Integrationsverfahren, Körper (Lieferung 8). */
import type { ModuleManifest, ModulePlugin } from '@core/plugin/types';
import { DF } from '../derivatives/ids';
import { EQ } from '../equations/ids';
import { IT_BUG_PATTERNS } from './bugs';
import { IT_CALCULATOR } from './calculator';
import { IT_GENERATORS, itNumberPolicy } from './generators';
import { IT_GLOSSARY } from './glossary';
import { IT } from './ids';
import { IT_KEYPAD } from './keypad';
import { IT_LAWS } from './knowledge';
import { stripsLab } from './labs/strips';
import { IT_RULES } from './rules';
import { IT_SHEETS } from './sheets';
import { IT_SKILLS } from './skills';
import { IT_TARGET_FORMS } from './target-forms';
import { IT_TRAPS } from './traps';
import { IT_USES } from './uses';
import { IT_WHY } from './why';

export const manifest: ModuleManifest = {
  id: IT,
  version: '1.0.0',
  title: 'Integralrechnung',
  shortTitle: 'Integrieren',
  tier: 1,
  description: 'Aus dem Zufluss je Minute wird die Menge. Von der Stammfunktion über Flächen und alle Integrationsverfahren bis zu Rotationskörpern und Kurvenlängen.',
  dependsOn: [DF, EQ],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'gap-fill'],
};

export const integralsModule: ModulePlugin = {
  manifest,
  why: IT_WHY,
  uses: IT_USES,
  skills: IT_SKILLS,
  generators: IT_GENERATORS,
  traps: IT_TRAPS,
  rules: IT_RULES,
  bugPatterns: IT_BUG_PATTERNS,
  targetForms: IT_TARGET_FORMS,
  keypad: IT_KEYPAD,
  labs: [stripsLab],
  laws: IT_LAWS,
  sheets: IT_SHEETS,
  numberPolicy: itNumberPolicy,
  glossary: IT_GLOSSARY,
  calculator: IT_CALCULATOR,
};

/** Modul 12 „Komplexe Zahlen und Schwingungen“: Rechnen mit i, Zeiger, Wurzeln, Wechselstrom, Schwingungen, Systeme (Lieferung 10). */
import type { ModuleManifest, ModulePlugin } from '@core/plugin/types';
import { EQ } from '../equations/ids';
import { FN } from '../functions/ids';
import { DG } from '../odes/ids';
import { CX_BUG_PATTERNS } from './bugs';
import { CX_CALCULATOR } from './calculator';
import { CX_GENERATORS, cxNumberPolicy } from './generators';
import { CX_GLOSSARY } from './glossary';
import { CX } from './ids';
import { CX_KEYPAD } from './keypad';
import { CX_LAWS } from './knowledge';
import { pointerLab } from './labs/pointer';
import { CX_RULES } from './rules';
import { CX_SHEETS } from './sheets';
import { CX_SKILLS } from './skills';
import { CX_TARGET_FORMS } from './target-forms';
import { CX_TRAPS } from './traps';
import { CX_USES } from './uses';
import { CX_WHY } from './why';

export const manifest: ModuleManifest = {
  id: CX,
  version: '1.0.0',
  title: 'Komplexe Zahlen und Schwingungen',
  shortTitle: 'Komplexe Zahlen',
  tier: 1,
  description: 'Ein Zeiger dreht sich im Kreis, und sein Schatten schwingt hin und her. Rechnen mit i, Wechselstrom, gedämpfte Schwingung, Resonanz und Systeme.',
  dependsOn: [DG, FN, EQ],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'gap-fill'],
};

export const complexModule: ModulePlugin = {
  manifest,
  why: CX_WHY,
  uses: CX_USES,
  skills: CX_SKILLS,
  generators: CX_GENERATORS,
  traps: CX_TRAPS,
  rules: CX_RULES,
  bugPatterns: CX_BUG_PATTERNS,
  targetForms: CX_TARGET_FORMS,
  keypad: CX_KEYPAD,
  labs: [pointerLab],
  laws: CX_LAWS,
  sheets: CX_SHEETS,
  numberPolicy: cxNumberPolicy,
  glossary: CX_GLOSSARY,
  calculator: CX_CALCULATOR,
};

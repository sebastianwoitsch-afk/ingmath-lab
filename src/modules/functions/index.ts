/** Modul 6 „Funktionen“ als ModulePlugin (F1–F21). */
import { FN_TRAPS } from './traps';
import type { ModuleManifest, ModulePlugin } from '@core/plugin/types';
import { FN_WHY } from './why';
import { FN_USES } from './uses';
import { FUNCTION_SHEETS } from './sheets';
import { EQ } from '../equations/ids';
import { FR } from '../fractions-terms/ids';
import { PR } from '../powers-roots/ids';
import { FN_BUG_PATTERNS } from './bugs';
import { FN_CALCULATOR } from './calculator';
import { FN_GENERATORS, fnNumberPolicy } from './generators';
import { FN_GLOSSARY } from './glossary';
import { FN } from './ids';
import { FN_KEYPAD } from './keypad';
import { FN_LAWS } from './knowledge';
import { inverseLab } from './labs/inverse';
import { transformLab } from './labs/transform';
import { growthLab } from './labs/growth';
import { sineLab } from './labs/sine';
import { rationalLab } from './labs/rational';
import { epsilonDeltaLab } from './labs/epsilon-delta';
import { FN_RULES } from './rules';
import { FN_SKILLS } from './skills';
import { FN_TARGET_FORMS } from './target-forms';
import { FN_SOLVERS } from './solvers';

export const manifest: ModuleManifest = {
  id: FN,
  version: '1.0.0',
  title: 'Funktionen',
  shortTitle: 'Funktionen',
  tier: 2,
  description: 'Funktionsbegriff, D und W, Verkettung, Symmetrie, Geraden, Parabeln in Scheitelpunktform, Transformationen, Polynome mit Vielfachheit und Verhalten im Unendlichen, Umkehrfunktionen, maximaler Definitionsbereich, e-Funktion und Wachstum, Bogenmaß, Sinusfunktionen, Hyperbelfunktionen, Additionstheoreme, rationale Funktionen, injektiv/surjektiv, Grenzwerte, Stetigkeit und ε-δ – mit Graphen.',
  dependsOn: [FR, PR, EQ],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'target-challenge', 'gap-fill'],
};

export const functionsModule: ModulePlugin = {
  manifest,
  why: FN_WHY,
  uses: FN_USES,
  skills: FN_SKILLS,
  generators: FN_GENERATORS,
  traps: FN_TRAPS,
  rules: FN_RULES,
  bugPatterns: FN_BUG_PATTERNS,
  targetForms: FN_TARGET_FORMS,
  keypad: FN_KEYPAD,
  labs: [transformLab, inverseLab, growthLab, sineLab, rationalLab, epsilonDeltaLab],
  laws: FN_LAWS,
  sheets: FUNCTION_SHEETS,
  numberPolicy: fnNumberPolicy,
  solvers: FN_SOLVERS,
  glossary: FN_GLOSSARY,
  calculator: FN_CALCULATOR,
  bugLaws: {
    'fn/zero-vs-intercept': 'fn/slope',
    'fn/second-angle-missing': 'fn/unit-circle',
    'fn/angle-factor-out': 'fn/double-angle',
    'fn/angle-cancelled': 'fn/double-angle',
    'fn/mirror-axis': 'fn/transformations',
    'fn/slope-first-number': 'fn/slope',
  },
};

export { FN_SKILLS };

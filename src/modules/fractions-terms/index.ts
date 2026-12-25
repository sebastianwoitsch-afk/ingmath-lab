/** Modul 2 „Brüche, Terme & Faktorisieren“ als ModulePlugin. */
import { FR_TRAPS } from './traps';
import { FR_CALCULATOR } from './calculator';
import { FR_WHY } from './why';
import { FR_USES } from './uses';
import type { ModuleManifest, ModulePlugin } from '@core/plugin/types';
import { FR_SOLVERS } from './solvers';
import { FR_GLOSSARY } from './glossary';
import { FR_BUG_PATTERNS } from './bugs';
import { FR_GENERATORS, frNumberPolicy } from './generators';
import { FR } from './ids';
import { FR_KEYPAD } from './keypad';
import { FR_LAWS } from './knowledge';
import { areaModelLab } from './labs/area-model';
import { fractionGridLab } from './labs/fraction-grid';
import { FR_RULES } from './rules';
import { FRACTION_SHEETS } from './sheets';
import { FR_SKILLS } from './skills';
import { FR_TARGET_FORMS } from './target-forms';

export const manifest: ModuleManifest = {
  id: FR,
  version: '1.0.0',
  title: 'Brüche, Terme & Faktorisieren',
  shortTitle: 'Terme',
  tier: 1,
  description: 'Bruchrechnung, Ausmultiplizieren, binomische Formeln, Ausklammern, Vieta und Bruchterme – das Handwerkszeug jeder Umformung.',
  dependsOn: [],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'target-challenge', 'gap-fill'],
};

export const fractionsTermsModule: ModulePlugin = {
  manifest,
  why: FR_WHY,
  uses: FR_USES,
  skills: FR_SKILLS,
  generators: FR_GENERATORS,
  traps: FR_TRAPS,
  rules: FR_RULES,
  bugPatterns: FR_BUG_PATTERNS,
  targetForms: FR_TARGET_FORMS,
  keypad: FR_KEYPAD,
  labs: [fractionGridLab, areaModelLab],
  laws: FR_LAWS,
  sheets: FRACTION_SHEETS,
  numberPolicy: frNumberPolicy,
  solvers: FR_SOLVERS,
  glossary: FR_GLOSSARY,
  calculator: FR_CALCULATOR,
  bugLaws: {
    'core/fraction-add-across': 'fr/add-different',
    'core/solution-missing': 'fr/zero-product',
    'fr/square-sum-split': 'fr/binomial-1',
    'fr/square-five-carry': 'fr/binomial-1',
    'fr/near-100-wrong-sign': 'fr/bracket-bracket',
    'fr/pairwise-product': 'fr/bracket-bracket',
    'fr/minus-before-fraction': 'fr/minus-bracket',
    'fr/integer-times-both': 'fr/multiply',
    'fr/factor-missing-one': 'fr/factor-out',
    'fr/binomial-last-sign': 'fr/binomial-2',
    'fr/left-to-right': 'gr/order',
    'fr/numerator-forgotten': 'fr/expand',
    'fr/cancel-to-zero': 'fr/expand',
    'fr/swapped-difference': 'fr/sign',
    'fr/minus-factor-partial': 'fr/minus-bracket',
  },
};

export { FR_SKILLS };

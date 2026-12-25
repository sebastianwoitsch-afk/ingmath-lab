/** Referenzmodul „Potenz- & Wurzelgesetze“ als vollständiges ModulePlugin. */
import { PR_TRAPS } from './traps';
import { LOGARITHM_SHEET } from './sheets/logarithm';
import { POWERS_SHEET } from './sheets/powers';
import { ROOTS_SHEET } from './sheets/roots';
import { PR_CALCULATOR } from './calculator';
import { PR_WHY } from './why';
import { PR_USES } from './uses';
import type { ModuleManifest, ModulePlugin } from '@core/plugin/types';
import { PR_SOLVERS } from './solvers';
import { PR_GLOSSARY } from './glossary';
import { PR_BUG_PATTERNS } from './bugs';
import { PR_GENERATORS, prNumberPolicy } from './generators';
import { PR } from './ids';
import { PR_KEYPAD } from './keypad';
import { factorChainLab } from './labs/factor-chain';
import { powerStairsLab } from './labs/power-stairs';
import { rootSquareLab } from './labs/root-square';
import { logScaleLab } from './labs/log-scale';
import { PR_LAWS } from './knowledge';
import { PR_RULES } from './rules';
import { PR_SKILLS } from './skills';
import { PR_TARGET_FORMS } from './target-forms';

export const manifest: ModuleManifest = {
  id: PR,
  version: '1.2.0',
  title: 'Potenzen, Wurzeln, Logarithmen',
  shortTitle: 'Potenzen',
  tier: 1,
  description: 'Potenzgesetze, rationale Exponenten, Wurzelgesetze, rationale Nenner und Logarithmen – taschenrechnerfrei.',
  dependsOn: [],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'target-challenge', 'gap-fill'],
};

export const powersRootsModule: ModulePlugin = {
  manifest,
  why: PR_WHY,
  uses: PR_USES,
  skills: PR_SKILLS,
  generators: PR_GENERATORS,
  traps: PR_TRAPS,
  rules: PR_RULES,
  bugPatterns: PR_BUG_PATTERNS,
  targetForms: PR_TARGET_FORMS,
  keypad: PR_KEYPAD,
  labs: [factorChainLab, rootSquareLab, powerStairsLab, logScaleLab],
  laws: PR_LAWS,
  sheets: [POWERS_SHEET, ROOTS_SHEET, LOGARITHM_SHEET],
  numberPolicy: prNumberPolicy,
  solvers: PR_SOLVERS,
  glossary: PR_GLOSSARY,
  calculator: PR_CALCULATOR,
  bugLaws: {
    'core/power-product-from-sum': 'pr/same-exponent-product',
    'pr/coefficient-not-powered': 'pr/same-exponent-product',
    'pr/zero-exponent-zero': 'pr/zero-exponent',
    'pr/log-of-one': 'pr/def-log',
    'pr/number-joins-power': 'pr/def-power',
    'pr/sqrt-sum-merge': 'pr/root-product',
    'pr/unlike-roots': 'pr/partial-root',
    'pr/exponent-sum-split': 'pr/product-same-base',
    'pr/factor-into-base': 'pr/same-exponent-product',
    'pr/log-difference-split': 'pr/log-product',
    'pr/power-numerator-only': 'pr/same-exponent-quotient',
    'pr/log-quotient-cancel': 'pr/log-base-change',
    'pr/inverse-cancel-early': 'pr/log-product',
    'pr/root-of-negative': 'pr/def-root',
    'pr/root-number-only': 'pr/root-product',
    'pr/odd-power-sign': 'pr/sign-rule',
  },
};

export { PR_SKILLS };

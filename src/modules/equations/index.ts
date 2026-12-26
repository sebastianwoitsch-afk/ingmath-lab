/** Modul 3 „Gleichungen & Ungleichungen“ als ModulePlugin. */
import { EQ_TRAPS } from './traps';
import { EQ_CALCULATOR } from './calculator';
import { EQ_WHY } from './why';
import { EQ_USES } from './uses';
import { EQUATION_SHEETS } from './sheets';
import type { ModuleManifest, ModulePlugin } from '@core/plugin/types';
import { EQ_SOLVERS } from './solvers';
import { EQ_GLOSSARY } from './glossary';
import { FR } from '../fractions-terms/ids';
import { PR } from '../powers-roots/ids';
import { EQ_BUG_PATTERNS } from './bugs';
import { EQ_GENERATORS, eqNumberPolicy } from './generators';
import { EQ } from './ids';
import { EQ_KEYPAD } from './keypad';
import { EQ_LAWS } from './knowledge';
import { balanceLab } from './labs/balance';
import { numberLineLab } from './labs/number-line';
import { newtonLab } from './labs/newton';
import { parabolaLab } from './labs/parabola';
import { EQ_RULES } from './rules';
import { EQ_SKILLS } from './skills';

export const manifest: ModuleManifest = {
  id: EQ,
  version: '1.1.0',
  title: 'Gleichungen & Ungleichungen',
  shortTitle: 'Gleichungen',
  tier: 1,
  description: 'Äquivalenzumformungen, quadratische Gleichungen, Bruch-, Wurzel- und Betragsgleichungen, Ungleichungen 2×2- und 3×3-Systeme, Exponentialgleichungen, Polynome mit Horner, Newton und Bisektion – mit Definitions- und Lösungsmenge.',
  dependsOn: [FR, PR],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'target-challenge', 'gap-fill'],
};

export const equationsModule: ModulePlugin = {
  manifest,
  why: EQ_WHY,
  uses: EQ_USES,
  skills: EQ_SKILLS,
  generators: EQ_GENERATORS,
  traps: EQ_TRAPS,
  rules: EQ_RULES,
  bugPatterns: EQ_BUG_PATTERNS,
  targetForms: [],
  keypad: EQ_KEYPAD,
  labs: [balanceLab, parabolaLab, numberLineLab, newtonLab],
  laws: EQ_LAWS,
  sheets: EQUATION_SHEETS,
  numberPolicy: eqNumberPolicy,
  solvers: EQ_SOLVERS,
  glossary: EQ_GLOSSARY,
  calculator: EQ_CALCULATOR,
  bugLaws: {
    'eq/pq-sign-of-q': 'eq/pq',
    'eq/denominator-skips-term': 'eq/multiply-both',
    'eq/newton-sign': 'eq/newton-bisection',
    'eq/interval-bracket': 'fn/domain-range',
    'eq/negative-divisor': 'eq/linear-solution',
    'eq/reverse-operation': 'eq/multiply-both',
    'eq/termwise-reciprocal': 'eq/multiply-term',
    'eq/coefficient-under-root': 'eq/square-root-both',
    'eq/back-substitution': 'eq/substitution',
    'eq/parabola-side': 'eq/sign-product',
    'eq/distance-side': 'eq/abs-inequality',
    'eq/and-for-or': 'eq/square-root-both',
    'eq/no-solution-denied': 'eq/discriminant',
    'eq/inner-before-outer': 'eq/multiply-both',
  },
};

export { EQ_SKILLS };

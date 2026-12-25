/** Modul 4 „Stochastik“ als ModulePlugin (Phase 7a–7c: Grundlagen bis Normalverteilung und Tests). */
import { ST_TRAPS } from './traps';
import { ST_CALCULATOR } from './calculator';
import { ST_WHY } from './why';
import { ST_USES } from './uses';
import type { ModuleManifest, ModulePlugin } from '@core/plugin/types';
import { ST_SOLVERS } from './solvers';
import { ST_GLOSSARY } from './glossary';
import { EQ } from '../equations/ids';
import { FR } from '../fractions-terms/ids';
import { PR } from '../powers-roots/ids';
import { ST_BUG_PATTERNS } from './bugs';
import { ST_GENERATORS, stNumberPolicy } from './generators';
import { ST } from './ids';
import { ST_KEYPAD } from './keypad';
import { ST_LAWS } from './knowledge';
import { fourfoldLab } from './labs/fourfold';
import { galtonLab } from './labs/galton';
import { treeLab } from './labs/tree';
import { bellLab } from './labs/bell';
import { testLab } from './labs/test';
import { ST_RULES } from './rules';
import { STOCHASTICS_SHEETS } from './sheets';
import { ST_SKILLS } from './skills';
import { ST_TARGET_FORMS } from './target-forms';

export const manifest: ModuleManifest = {
  id: ST,
  version: '0.9.0',
  title: 'Stochastik',
  shortTitle: 'Stochastik',
  tier: 2,
  description: 'Laplace, Baumdiagramme, Kombinatorik, Vierfeldertafel und Bayes, Zufallsgrößen, Binomialverteilung mit Tafel, σ-Regeln, Normalverteilung mit Φ-Tafel und Hypothesentests – exakt und im Kopf.',
  dependsOn: [PR, FR, EQ],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'gap-fill'],
};

export const stochasticsModule: ModulePlugin = {
  manifest,
  why: ST_WHY,
  uses: ST_USES,
  skills: ST_SKILLS,
  generators: ST_GENERATORS,
  traps: ST_TRAPS,
  rules: ST_RULES,
  bugPatterns: ST_BUG_PATTERNS,
  targetForms: ST_TARGET_FORMS,
  keypad: ST_KEYPAD,
  labs: [treeLab, fourfoldLab, galtonLab, bellLab, testLab],
  laws: ST_LAWS,
  sheets: STOCHASTICS_SHEETS,
  numberPolicy: stNumberPolicy,
  solvers: ST_SOLVERS,
  glossary: ST_GLOSSARY,
  calculator: ST_CALCULATOR,
  bugLaws: {
    'st/false-laplace': 'st/laplace',
    'st/zero-factorial': 'st/permutation',
    'st/variance-factor': 'st/linearity',
  },
};

export { ST_SKILLS };

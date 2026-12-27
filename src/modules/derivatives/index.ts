/** Modul 9 „Differenzialrechnung“: Änderungsrate, Ableitungsregeln, Tangente (Lieferung 6), Kurven untersuchen und Taylor (Lieferung 7, Ordner curves). */
import type { ModuleManifest, ModulePlugin } from '@core/plugin/types';
import { EQ } from '../equations/ids';
import { FN } from '../functions/ids';
import { DF_BUG_PATTERNS } from './bugs';
import { DF_CALCULATOR } from './calculator';
import { DF_GENERATORS, dfNumberPolicy } from './generators';
import { DF_GLOSSARY } from './glossary';
import { DF } from './ids';
import { DF_KEYPAD } from './keypad';
import { DF_LAWS } from './knowledge';
import { secantLab } from './labs/secant';
import { taylorLab } from './labs/taylor';
import { DF_RULES } from './rules';
import { DF_SHEETS } from './sheets';
import { DF_SKILLS } from './skills';
import { DF_TARGET_FORMS } from './target-forms';
import { DF_TRAPS } from './traps';
import { DF_USES } from './uses';
import { DF_WHY } from './why';

export const manifest: ModuleManifest = {
  id: DF,
  version: '1.0.0',
  title: 'Differenzialrechnung',
  shortTitle: 'Ableiten',
  tier: 1,
  description: 'Wie schnell ändert sich etwas? Von der mittleren Steigung über alle Ableitungsregeln bis zu Kurvendiskussion, Extremwertaufgaben und Taylorpolynom.',
  dependsOn: [FN, EQ],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'gap-fill'],
};

export const derivativesModule: ModulePlugin = {
  manifest,
  why: DF_WHY,
  uses: DF_USES,
  skills: DF_SKILLS,
  generators: DF_GENERATORS,
  traps: DF_TRAPS,
  rules: DF_RULES,
  bugPatterns: DF_BUG_PATTERNS,
  targetForms: DF_TARGET_FORMS,
  keypad: DF_KEYPAD,
  labs: [secantLab, taylorLab],
  laws: DF_LAWS,
  sheets: DF_SHEETS,
  numberPolicy: dfNumberPolicy,
  glossary: DF_GLOSSARY,
  calculator: DF_CALCULATOR,
  bugLaws: { 'df/inner-missing': 'df/chain', 'df/product-termwise': 'df/product' },
};

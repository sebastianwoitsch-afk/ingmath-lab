/** Modul 14 „Vektoren und Geometrie“: Dreiecke, Vektoren, Geraden und Ebenen im Raum (Lieferung 1 und 2). */
import type { ModuleManifest, ModulePlugin } from '@core/plugin/types';
import { EQ } from '../equations/ids';
import { FN } from '../functions/ids';
import { PR } from '../powers-roots/ids';
import { VG_BUG_PATTERNS } from './bugs';
import { VG_CALCULATOR } from './calculator';
import { VG_GENERATORS, vgNumberPolicy } from './generators';
import { VG_GLOSSARY } from './glossary';
import { VG } from './ids';
import { VG_KEYPAD } from './keypad';
import { VG_LAWS } from './knowledge';
import { hookLab } from './labs/hook';
import { spaceLab } from './labs/space';
import { VG_SHEETS } from './sheets';
import { VG_SKILLS } from './skills';
import { VG_TRAPS } from './traps';
import { VG_USES } from './uses';

export const manifest: ModuleManifest = {
  id: VG,
  version: '1.0.0',
  title: 'Vektoren und Geometrie',
  shortTitle: 'Vektoren',
  tier: 1,
  description: 'Ein Kran hebt eine Last, und zwei Seile ziehen schräg daran. Wie stark zieht jedes? Von Dreiecken über Pfeile mit Länge und Richtung bis zu Geraden und Ebenen im Raum: Schnittpunkte, Winkel und Abstände.',
  dependsOn: [PR, EQ, FN],
  modes: ['scratchpad'],
};

export const vectorsModule: ModulePlugin = {
  manifest,
  uses: VG_USES,
  skills: VG_SKILLS,
  generators: VG_GENERATORS,
  traps: VG_TRAPS,
  rules: [],
  bugPatterns: VG_BUG_PATTERNS,
  targetForms: [],
  keypad: VG_KEYPAD,
  labs: [hookLab, spaceLab],
  laws: VG_LAWS,
  sheets: VG_SHEETS,
  numberPolicy: vgNumberPolicy,
  glossary: VG_GLOSSARY,
  calculator: VG_CALCULATOR,
};

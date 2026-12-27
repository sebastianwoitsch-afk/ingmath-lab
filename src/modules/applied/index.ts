/**
 * Anwenden: Sachaufgaben und Verfahrenswahl. Kein eigener Bereich: Die Skills ergänzen bestehende Module,
 * ihre Häuser stehen in deren Vierteln. `withApplied` hängt sie beim Registrieren an.
 */
import { coreTargetFormLookup } from '@core/cas/target-forms';
import { defineGenerator } from '@core/learning/generator/factory';
import type { ModuleId } from '@core/ids';
import type { CalculatorKind, ModulePlugin } from '@core/plugin/types';
import { GR } from '../basics-arithmetic/ids';
import { EQ } from '../equations/ids';
import { FR } from '../fractions-terms/ids';
import { frLookup } from '../fractions-terms/generators/common';
import { PR } from '../powers-roots/ids';
import { prLookup } from '../powers-roots/generators';
import { ST } from '../stochastics/ids';
import { EQ_EXTRA_BUGS, FR_EXTRA_BUGS, PR_EXTRA_BUGS } from './bugs';
import { CHOOSE_EQUATION } from './choose/equation';
import { CHOOSE_FACTOR } from './choose/factor';
import { CHOOSE_MODEL } from './choose/model';
import { CHOOSE_POWER } from './choose/power';
import { CHOOSE_QUADRATIC } from './choose/quadratic';
import { APPLIED_GLOSSARY } from './glossary';
import { APPLIED_LAWS } from './laws';
import { CHOOSE_SHEET } from './sheets/choose';
import type { NextTexts } from '@core/learning/generator/next';
import { EQ_NEXT } from '../equations/next';
import { FR_NEXT } from '../fractions-terms/next';
import { PR_NEXT } from '../powers-roots/next';
import { ST_NEXT } from '../stochastics/next';
import { WORD_SHEET } from './sheets/word';
import { APPLIED_SKILLS, APPLIED_USES } from './skills';
import type { Spec } from './story';
import { WORD_FRACTIONS } from './word/fractions';
import { WORD_GROWTH } from './word/growth';
import { WORD_LINEAR } from './word/linear';
import { WORD_QUADRATIC } from './word/quadratic';
import { WORD_SYSTEM } from './word/system';

interface Extra {
  readonly specs: readonly Spec[];
  readonly bugs?: ModulePlugin['bugPatterns'];
  readonly sheets?: ModulePlugin['sheets'];
  readonly glossary?: ModulePlugin['glossary'];
  readonly dependsOn: readonly ModuleId[];
  readonly next: NextTexts;
}
const EXTRAS: Readonly<Record<string, Extra>> = {
  [FR]: { specs: [...WORD_FRACTIONS, ...CHOOSE_FACTOR], bugs: FR_EXTRA_BUGS, dependsOn: [GR, EQ], next: FR_NEXT },
  [EQ]: { specs: [...WORD_LINEAR, ...WORD_SYSTEM, ...WORD_QUADRATIC, ...CHOOSE_QUADRATIC, ...CHOOSE_EQUATION], bugs: EQ_EXTRA_BUGS, sheets: [WORD_SHEET, CHOOSE_SHEET], glossary: APPLIED_GLOSSARY, dependsOn: [FR, PR, GR], next: EQ_NEXT },
  [PR]: { specs: [...WORD_GROWTH, ...CHOOSE_POWER], bugs: PR_EXTRA_BUGS, dependsOn: [EQ, FR, GR], next: PR_NEXT },
  [ST]: { specs: CHOOSE_MODEL, dependsOn: [], next: ST_NEXT },
};

/** Rechnerweg: Gleichungen und Terme lassen sich prüfen, reine Entscheidungen nicht. */
const calculatorFor = (s: Spec, m: ModuleId): CalculatorKind => {
  if (/-pick$/.test(s.id) || m === ST) return 'none';
  return /choose-(factor|power)$/.test(s.id) ? 'term' : 'equation';
};

export function withApplied(plugin: ModulePlugin): ModulePlugin {
  const m = plugin.manifest.id;
  const x = EXTRAS[m];
  if (!x) return plugin;
  const lookup = (id: Parameters<typeof coreTargetFormLookup>[0]) => coreTargetFormLookup(id) ?? frLookup(id) ?? prLookup(id);
  const env = { lawPool: plugin.rules, bugPatterns: () => [], lookup, next: x.next };
  const own = <T extends { readonly moduleId: ModuleId }>(xs: readonly T[]): T[] => xs.filter((y) => y.moduleId === m);
  return {
    ...plugin,
    manifest: { ...plugin.manifest, dependsOn: [...new Set([...plugin.manifest.dependsOn, ...x.dependsOn])] },
    skills: [...plugin.skills, ...own(APPLIED_SKILLS)],
    generators: [...plugin.generators, ...x.specs.map((s) => defineGenerator({ ...s, moduleId: m }, env))],
    bugPatterns: [...plugin.bugPatterns, ...(x.bugs ?? [])],
    laws: [...plugin.laws, ...own(APPLIED_LAWS)],
    sheets: [...(plugin.sheets ?? []), ...(x.sheets ?? [])],
    glossary: [...(plugin.glossary ?? []), ...(x.glossary ?? [])],
    uses: { ...plugin.uses, ...APPLIED_USES },
    calculator: { ...plugin.calculator, ...Object.fromEntries(x.specs.map((s) => [s.id, calculatorFor(s, m)])) },
  };
}

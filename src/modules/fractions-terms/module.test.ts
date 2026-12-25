import { describe, expect, it } from 'vitest';
import { CORE_BUG_PATTERNS } from '@core/cas/bugs/library';
import { detectBugs } from '@core/cas/bugs/detect';
import { hintFor } from '@core/cas/hints/hints';
import { CORE_TARGET_FORMS, coreTargetFormLookup } from '@core/cas/target-forms';
import type { TargetFormId } from '@core/cas/types';
import { counterexampleForPattern, isDerivable, verifyLaw } from '@core/knowledge/verify';
import { toLatex } from '@core/math/latex';
import { createRegistry } from '@core/plugin/registry';
import { powersRootsModule } from '@modules/powers-roots';
import { P, term } from '../../test/parse';
import { fractionsTermsModule } from '.';
import { FR_BUG_PATTERNS } from './bugs';
import { FR_LAWS } from './knowledge';
import { areaModelLab } from './labs/area-model';
import { fractionGridLab } from './labs/fraction-grid';
import { FR_STRATEGY } from './rules';
import { FR_TARGET_FORMS } from './target-forms';

const both = () => {
  const reg = createRegistry({ bugPatterns: CORE_BUG_PATTERNS, targetForms: CORE_TARGET_FORMS });
  reg.register(powersRootsModule);
  reg.register(fractionsTermsModule);
  return reg;
};
const lookup = (id: TargetFormId) => coreTargetFormLookup(id) ?? FR_TARGET_FORMS.find((f) => f.id === id);

describe('Modul „Brüche, Terme & Faktorisieren“', () => {
  it('besteht die Registry-Validierung zusammen mit Modul 1', () => {
    const reg = both();
    expect(reg.validate()).toEqual([]);
    expect(reg.allLaws()).toHaveLength(25 + FR_LAWS.length);
    expect(reg.lawsForBug('core/binomial-missing-cross-term' as never).map((l) => l.code)).toEqual(expect.arrayContaining(['BI1', 'BI2']));
  });

  it.each([
    ['fr/distribute-partial', '3(x+2)', '3x+2'],
    ['fr/vieta-sign', 'x^2-5x+6', '(x+2)(x+3)'],
    ['fr/divide-without-reciprocal', '\\frac{2}{3}:\\frac{4}{5}', '\\frac{8}{15}'],
    ['fr/reduce-one-side', '\\frac{6}{8}', '\\frac{3}{8}'],
    ['core/fraction-add-across', '\\frac{1}{2}+\\frac{1}{3}', '\\frac{2}{5}'],
  ])('erkennt %s', (id, prev, cur) => {
    const c = term(cur);
    const matches = detectBugs(P(prev), c.ast, c.kind, [...CORE_BUG_PATTERNS, ...FR_BUG_PATTERNS], { variables: [{ name: 'x', set: 'R', role: 'unknown' }] });
    expect(matches.map((m) => m.mutation.patternId)).toContain(id);
  });
});

describe('Wissenskarten B/T/BI/K/V/N', () => {
  it.each(FR_LAWS.map((l) => [`${l.code} ${l.title}`, l] as const))('%s ist korrekt und vollständig', (_n, law) => {
    expect(verifyLaw(law)).toEqual([]);
  });

  it('fast alle Folgerungen sind im Herleitungsmodus nachrechenbar', () => {
    const derivable = FR_LAWS.filter(isDerivable).map((l) => l.code);
    expect(derivable).toEqual(expect.arrayContaining(['B1', 'B2', 'B3', 'B5', 'B6', 'B7', 'T2', 'T3', 'T4', 'BI1', 'BI2', 'BI3', 'KU1', 'KU2', 'V']));
  });

  it('B1 braucht k ≠ 0 – sonst ist Kürzen falsch', () => {
    const b1 = FR_LAWS.find((l) => l.code === 'B1')!;
    expect(b1.counterDomain).toBeDefined();
    expect(verifyLaw(b1)).toEqual([]);
  });

  it('jedes neue Fehlermuster hat einen Zahlen-Gegenbeweis', () => {
    for (const p of FR_BUG_PATTERNS) expect(counterexampleForPattern(p), p.id).toBeDefined();
  });
});

describe('Hinweise und Zielformen', () => {
  it('Vieta-Hinweis führt in einem Schritt zur faktorisierten Form', () => {
    const h3 = hintFor({ current: P('x^2-5x+6'), level: 3, rules: FR_STRATEGY.factor, targetForms: [{ id: 'fr/fully-factored' as never }], lookup });
    expect(h3.level === 3 && toLatex(h3.nextStep.ast).replace(/\\left|\\right/g, '')).toMatch(/\(x-2\)\(x-3\)|\(x-3\)\(x-2\)/);
  });

  it('„vollständig faktorisiert“ verlangt, dass kein Faktor weiter zerlegbar ist', () => {
    const ff = FR_TARGET_FORMS.find((f) => f.id === 'fr/fully-factored')!;
    const spec = { id: ff.id };
    expect(ff.check(P('2(x-2)(x-3)'), spec)).toEqual([]);
    expect(ff.check(P('2(x^2-5x+6)'), spec).length).toBeGreaterThan(0);
    expect(ff.check(P('(x-1)(x+1)'), spec)).toEqual([]);
  });
});

describe('Labs (bidirektional)', () => {
  it('Flächenmodell: Produkt, Quadrat und ausmultiplizierte Form ergeben dieselbe Geometrie', () => {
    expect(areaModelLab.fromTerm(P('(x+3)(x+2)'))).toEqual({ b: 2, d: 3 });
    expect(areaModelLab.fromTerm(P('x^2+5x+6'))).toEqual({ b: 2, d: 3 });
    expect(areaModelLab.fromTerm(P('(x+4)^2'))).toEqual({ b: 4, d: 4 });
    expect(areaModelLab.fromTerm(P('x^2+8x+16'))).toEqual({ b: 4, d: 4 });
    expect(areaModelLab.fromTerm(P('x^2+3x+7'))).toBeNull();
    for (const [b, d] of [[1, 2], [0, 5], [3, 3]] as const) expect(areaModelLab.fromTerm(areaModelLab.toTerm({ b, d }))).toEqual({ b, d });
    expect(areaModelLab.scene({ b: 3, d: 3 }).shapes.some((s) => s.type === 'label' && s.text.includes('zwei gleiche'))).toBe(true);
  });

  it('Bruchgitter: 2/3 · 3/4 markiert 6 von 12 Zellen', () => {
    expect(fractionGridLab.fromTerm(P('\\frac{2}{3}\\cdot\\frac{3}{4}'))).toEqual({ n1: 2, d1: 3, n2: 3, d2: 4 });
    const scene = fractionGridLab.scene({ n1: 2, d1: 3, n2: 3, d2: 4 });
    expect(scene.shapes.filter((s) => s.type === 'rect' && s.role === 'result')).toHaveLength(6);
    expect(scene.shapes.filter((s) => s.type === 'rect')).toHaveLength(12);
    expect(fractionGridLab.fromTerm(fractionGridLab.toTerm({ n1: 1, d1: 5, n2: 4, d2: 7 }))).toEqual({ n1: 1, d1: 5, n2: 4, d2: 7 });
  });
});

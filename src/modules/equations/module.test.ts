import { describe, expect, it } from 'vitest';
import { parseLatex } from '@core/cas/adapter/latex-parser';
import { createLiteAdapter } from '@core/cas/adapter/lite';
import { CORE_BUG_PATTERNS, CORE_SET_PATTERNS } from '@core/cas/bugs/library';
import { detectBugs } from '@core/cas/bugs/detect';
import { createStepEngine } from '@core/cas/engine';
import { CORE_TARGET_FORMS } from '@core/cas/target-forms';
import { isDerivable, verifyLaw } from '@core/knowledge/verify';
import { asLatex } from '@core/math/types';
import { lineKindOf } from '@core/cas/adapter/mathjson';
import { createRegistry } from '@core/plugin/registry';
import { fractionsTermsModule } from '@modules/fractions-terms';
import { powersRootsModule } from '@modules/powers-roots';
import { equationsModule } from '.';
import { EQ_BUG_PATTERNS } from './bugs';
import { EQ_LAWS } from './knowledge';
import { balanceLab } from './labs/balance';
import { numberLineLab } from './labs/number-line';
import { parabolaLab } from './labs/parabola';

const X = { variables: [{ name: 'x', set: 'R' as const, role: 'unknown' as const }] };
const P = parseLatex;

describe('Modul „Gleichungen & Ungleichungen“', () => {
  it('besteht die Registry-Validierung mit allen Modulen', () => {
    const reg = createRegistry({ bugPatterns: [...CORE_BUG_PATTERNS, ...CORE_SET_PATTERNS], targetForms: CORE_TARGET_FORMS });
    reg.register(powersRootsModule);
    reg.register(fractionsTermsModule);
    reg.register(equationsModule);
    expect(reg.validate()).toEqual([]);
    expect(reg.allLaws()).toHaveLength(25 + 28 + 31);
    expect(reg.lawsForBug('eq/ineq-no-flip' as never)[0]?.code).toBe('U3');
  });

  it.each([
    ['eq/one-side-only', '2x+3=7', '2x=7'],
    ['eq/move-without-sign', 'x-4=6', 'x=2'],
    ['eq/divide-coefficient-wrong', '3x=12', 'x=9'],
    ['eq/divide-by-variable', 'x^2=3x', 'x=3'],
    ['eq/sqrt-one-root', 'x^2=9', 'x=3'],
    ['eq/pq-sign', 'x^2-6x+8=0', 'x=-2\\lor x=-4'],
    ['eq/zero-product-nonzero', '(x-1)(x-2)=6', 'x=7\\lor x=8'],
    ['eq/abs-one-case', '\\left|x-3\\right|=5', 'x=8'],
    ['eq/ineq-no-flip', '-2x<6', 'x<-3'],
    ['eq/ineq-square-root', 'x^2<4', 'x<2'],
  ])('erkennt %s', (id, prev, cur) => {
    const c = P(cur);
    const ids = detectBugs(P(prev), c, lineKindOf(c), [...EQ_BUG_PATTERNS, ...CORE_BUG_PATTERNS], X).map((m) => m.mutation.patternId);
    expect(ids).toContain(id);
  });
});

describe('Schmierblatt: Mengenzeilen und neue Urteile', () => {
  const engine = createStepEngine({ adapter: createLiteAdapter() });
  const term = (l: string) => ({ latex: asLatex(l), ast: P(l), kind: lineKindOf(P(l)) });
  const step = (prev: string, cur: string, origin?: string) =>
    engine.evaluateStep({ previous: term(prev), current: asLatex(cur), lineIndex: 1, domain: X, targetForms: [{ id: 'isolated-variable' }], bugPatterns: [...EQ_BUG_PATTERNS], rules: [], ...(origin ? { origin: term(origin) } : {}) });

  it('Quadrieren: Folgerung; Scheinlösung in L wird benannt', () => {
    expect(step('\\sqrt{x+5}=x-1', 'x+5=x^2-2x+1').verdict).toBe('implied');
    const bad = step('x=4\\lor x=-1', 'L=\\{4;-1\\}', '\\sqrt{x+5}=x-1');
    expect(bad.verdict).toBe('not-equivalent');
    expect(bad.bugMatches[0]?.mutation.patternId).toBe('core/extraneous-kept');
    const ok = step('x=4\\lor x=-1', 'L=\\{4\\}', '\\sqrt{x+5}=x-1');
    expect(ok.verdict).toBe('equivalent');
    expect(ok.targetForm.satisfied).toBe(true);
  });

  it('Definitionsmenge und Intervalle in beiden Schreibweisen', () => {
    expect(step('\\frac{2}{x-1}=\\frac{3}{x+1}', 'D=\\mathbb{R}\\setminus\\{-1;1\\}', '\\frac{2}{x-1}=\\frac{3}{x+1}').verdict).toBe('equivalent');
    expect(step('\\frac{2}{x-1}=\\frac{3}{x+1}', 'D=\\mathbb{R}\\setminus\\{1\\}', '\\frac{2}{x-1}=\\frac{3}{x+1}').verdict).toBe('not-equivalent');
    expect(step('x>-3', 'L=]-3;\\infty[', '-2x<6').verdict).toBe('equivalent');
    expect(step('x>-3', 'L=(-3,\\infty)', '-2x<6').verdict).toBe('equivalent');
    expect(step('x>-3', 'L=[-3,\\infty)', '-2x<6').verdict).toBe('not-equivalent');
  });

  it('Lösung verloren wird als eigenes Urteil gemeldet', () => {
    const r = step('x^2=3x', 'x=3');
    expect(r.verdict).toBe('lost-solutions');
    expect(r.note).toContain('x = 0');
  });
});

describe('Wissenskarten E/L/S/Q/B/U', () => {
  it.each(EQ_LAWS.map((l) => [`${l.code} ${l.title}`, l] as const))('%s ist korrekt und vollständig', (_n, law) => {
    expect(verifyLaw(law)).toEqual([]);
  });

  it('Q2 ist im Herleitungsmodus nachrechenbar', () => {
    expect(EQ_LAWS.filter(isDerivable).map((l) => l.code)).toContain('Q2');
  });

  it('eine falsche Folgerung würde auffallen', () => {
    const e3 = EQ_LAWS.find((l) => l.code === 'E3')!;
    expect(verifyLaw({ ...e3, check: 'equivalence', statement: 'a=b\\iff a^2=b^2' as never, verifyAs: 'x=c\\iff x^2=c^2' as never })).not.toEqual([]);
  });
});

describe('Labs (bidirektional)', () => {
  it('Waage, Parabel, Zahlenstrahl', () => {
    expect(balanceLab.fromTerm(P('3x+2=x+8'))).toEqual({ a: 3, b: 2, c: 1, d: 8 });
    expect(balanceLab.fromTerm(balanceLab.toTerm({ a: 2, b: 0, c: 0, d: 6 }))).toEqual({ a: 2, b: 0, c: 0, d: 6 });
    expect(parabolaLab.fromTerm(P('x^2-2x-3=0'))).toEqual({ p: -2, q: -3 });
    expect(parabolaLab.fromTerm(P('(x+1)(x-3)=0'))).toEqual({ p: -2, q: -3 });
    expect(parabolaLab.scene({ p: 0, q: 4 }).shapes.some((s) => s.type === 'label' && s.text.includes('keine Lösung'))).toBe(true);
    expect(numberLineLab.fromTerm(P('\\left|x-2\\right|\\le 3'))).toEqual({ a: 2, r: 3, k: 1 });
    expect(numberLineLab.fromTerm(numberLineLab.toTerm({ a: -1, r: 2, k: 2 }))).toEqual({ a: -1, r: 2, k: 2 });
  });
});

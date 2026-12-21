import { describe, expect, it } from 'vitest';
import { CORE_BUG_PATTERNS } from '@core/cas/bugs/library';
import { hintFor } from '@core/cas/hints/hints';
import { CORE_TARGET_FORMS, coreTargetFormLookup } from '@core/cas/target-forms';
import { createRegistry } from '@core/plugin/registry';
import { toLatex } from '@core/math/latex';
import { P, term } from '../../test/parse';
import { detectBugs } from '@core/cas/bugs/detect';
import { powersRootsModule } from '.';
import { PR_BUG_PATTERNS } from './bugs';
import { factorChainLab } from './labs/factor-chain';
import { rootSquareLab } from './labs/root-square';
import { STRATEGY } from './rules';

describe('Modul „Potenz- & Wurzelgesetze“', () => {
  it('besteht die Registry-Validierung', () => {
    const reg = createRegistry({ bugPatterns: CORE_BUG_PATTERNS, targetForms: CORE_TARGET_FORMS });
    reg.register(powersRootsModule);
    expect(reg.validate()).toEqual([]);
    expect(reg.topologicalSkills()[0]).toBe('pr.power-definition');
  });

  it.each([
    ['pr/power-of-power-adds', '(a^2)^3', 'a^5'],
    ['pr/quotient-divides-exponents', '\\frac{x^6}{x^2}', 'x^3'],
    ['pr/base-times-exponent', '2^3+1', '6+1'],
    ['pr/rational-exponent-inverted', '\\sqrt[3]{x^2}', 'x^{\\frac{3}{2}}'],
  ])('erkennt %s', (id, prev, cur) => {
    const c = term(cur);
    const [m] = detectBugs(P(prev), c.ast, c.kind, [...CORE_BUG_PATTERNS, ...PR_BUG_PATTERNS], { variables: [] });
    expect(m?.mutation.patternId).toBe(id);
  });
});

describe('3-Stufen-Hinweise', () => {
  const req = (latex: string, level: 1 | 2 | 3) =>
    hintFor({ current: P(latex), level, rules: STRATEGY.powers, targetForms: [{ id: 'single-power' }], lookup: coreTargetFormLookup });

  it('Stufe 1 nennt das Gesetz, Stufe 2 den Teilterm, Stufe 3 genau einen Schritt', () => {
    const h1 = req('(a^2)^3\\cdot a', 1);
    expect(h1.text).toContain('Potenz einer Potenz');
    const h2 = req('(a^2)^3\\cdot a', 2);
    expect(h2.level === 2 && h2.focus).toEqual([0]);
    const h3 = req('(a^2)^3\\cdot a', 3);
    expect(h3.level === 3 && toLatex(h3.nextStep.ast)).toBe('a^{6}a');
  });

  it('meldet „fertig“, wenn nichts mehr zu tun ist', () => {
    expect(req('a^7', 1).text).toContain('fertig');
  });
});

describe('Labs (bidirektional)', () => {
  it('Faktor-Kette: Parameter → Term → Parameter', () => {
    for (const op of [0, 1, 2])
      for (const m of [1, 3, 6])
        for (const n of [2, 5]) {
          const params = { op, m, n };
          expect(factorChainLab.fromTerm(factorChainLab.toTerm(params))).toEqual(params);
        }
    expect(factorChainLab.fromTerm(P('a^3\\cdot a^2'))).toEqual({ op: 0, m: 3, n: 2 });
    expect(factorChainLab.fromTerm(P('(a^2)^4'))).toEqual({ op: 2, m: 2, n: 4 });
    expect(factorChainLab.fromTerm(P('b^3'))).toBeNull();
  });

  it('Wurzel-Quadrat: √72 und 6√2 ergeben dieselbe Geometrie', () => {
    expect(rootSquareLab.fromTerm(P('\\sqrt{72}'))).toEqual({ k: 6, m: 2 });
    expect(rootSquareLab.fromTerm(P('6\\sqrt{2}'))).toEqual({ k: 6, m: 2 });
    expect(rootSquareLab.fromTerm(rootSquareLab.toTerm({ k: 4, m: 3 }))).toEqual({ k: 4, m: 3 });
    expect(rootSquareLab.scene({ k: 3, m: 2 }).shapes.length).toBeGreaterThan(3);
  });
});

describe('Neue Fehlermuster und Potenztreppe', () => {
  it.each([
    ['pr/missing-absolute', '\\sqrt{x^2}+1', 'x+1'],
    ['pr/minus-binding', '-2^2+5', '4+5'],
    ['pr/minus-binding', '(-3)^2', '-9'],
  ])('erkennt %s', (id, prev, cur) => {
    const c = term(cur);
    const [m] = detectBugs(P(prev), c.ast, c.kind, [...CORE_BUG_PATTERNS, ...PR_BUG_PATTERNS], { variables: [] });
    expect(m?.mutation.patternId).toBe(id);
  });

  it('Potenztreppe ist bidirektional', async () => {
    const { powerStairsLab } = await import('./labs/power-stairs');
    expect(powerStairsLab.fromTerm(P('2^{-3}'))).toEqual({ a: 2, k: -3 });
    expect(powerStairsLab.fromTerm(P('9^{\\frac{1}{2}}'))).toBeNull();
    expect(powerStairsLab.fromTerm(powerStairsLab.toTerm({ a: 3, k: 1.5 }))).toEqual({ a: 3, k: 1.5 });
    expect(powerStairsLab.scene({ a: 2, k: -1 }).shapes.some((s) => s.type === 'label' && s.text.includes('links'))).toBe(true);
  });
});

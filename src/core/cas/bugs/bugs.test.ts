import { describe, expect, it } from 'vitest';
import { P, term } from '../../../test/parse';
import { checkEquivalence } from '../equivalence';
import { detectBugs } from './detect';
import { CORE_BUG_PATTERNS } from './library';

const R = { variables: [] };

function diagnose(prev: string, cur: string) {
  const c = term(cur);
  return detectBugs(P(prev), c.ast, c.kind, CORE_BUG_PATTERNS, R);
}

describe('Semantische Bug-Library – Erkennung', () => {
  it.each([
    ['cancel-across-sum', '\\frac{a+b}{a}', 'b'],
    ['cancel-across-sum', '\\frac{2x+3}{2}', 'x+3'],
    ['cancel-across-sum', '\\frac{x}{x+y}', '\\frac{1}{y}'],
    ['minus-distribution', '5-(a-b)', '5-a-b'],
    ['minus-distribution', '-2(x-3)', '-2x-6'],
    ['binomial-missing-cross-term', '(a+b)^2', 'a^2+b^2'],
    ['binomial-missing-cross-term', '(x-3)^2', 'x^2-9'],
    ['binomial-missing-cross-term', '(x-3)^2', 'x^2+9'],
    ['power-of-sum', '(a+b)^3', 'a^3+b^3'],
    ['power-of-sum', '(x+y)^{-1}', 'x^{-1}+y^{-1}'],
    ['root-of-sum', '\\sqrt{a^2+b^2}', 'a+b'],
    ['root-of-sum', '\\sqrt{x+9}', '\\sqrt{x}+3'],
    ['negative-exponent-sign', 'a^{-2}', '-a^2'],
    ['negative-exponent-sign', '3x^{-1}', '-3x'],
    ['fraction-add-across', '\\frac{1}{2}+\\frac{1}{3}', '\\frac{2}{5}'],
    ['fraction-add-across', '\\frac{a}{b}-\\frac{c}{d}', '\\frac{a-c}{b-d}'],
    ['product-multiplies-exponents', 'x^2\\cdot x^3', 'x^6'],
    ['product-multiplies-exponents', '2a^3\\cdot a^4', '2a^{12}'],
  ])('%s: %s → %s', (id, prev, cur) => {
    const matches = diagnose(prev, cur);
    expect(matches[0]?.mutation.patternId).toBe(`core/${id}`);
  });

  it('erkennt den Fehler auch, wenn danach korrekt weitergerechnet wurde', () => {
    // (x+2)^2 + 4x  →  x^2 + 4 + 4x  (Mischterm vergessen, Rest korrekt)
    const [m] = diagnose('(x+2)^2+4x', 'x^2+4x+4');
    expect(m?.mutation.patternId).toBe('core/binomial-missing-cross-term');
    expect(m?.confidence).toBeLessThanOrEqual(1);
  });

  it('wirkt auch in Gleichungen', () => {
    const [m] = diagnose('(x+1)^2=9', 'x^2+1=9');
    expect(m?.mutation.patternId).toBe('core/binomial-missing-cross-term');
  });

  it('liefert eine konkrete Erklärung an der Fundstelle', () => {
    const [m] = diagnose('(a+b)^2', 'a^2+b^2');
    expect(m!.confidence).toBe(1);
    expect(m!.explanation.wrong).toBe('\\left(a+b\\right)^{2}\\neq a^{2}+b^{2}');
    expect(m!.explanation.right).toBe('\\left(a+b\\right)^{2}=a^{2}+2ab+b^{2}');
  });

  it('meldet nichts bei unbekannten Fehlern', () => {
    expect(diagnose('(a+b)^2', 'a^2+3ab+b^2')).toEqual([]);
  });
});

describe('Semantische Bug-Library – Generativ (Bug-Hunt & Distraktoren)', () => {
  const examples: Record<string, string> = {
    'core/cancel-across-sum': '\\frac{a+b}{a}',
    'core/minus-distribution': '-(a-b)',
    'core/binomial-missing-cross-term': '(a+b)^2',
    'core/power-of-sum': '(a+b)^3',
    'core/power-product-from-sum': 'a^2+b^2',
    'core/root-of-sum': '\\sqrt{a+b}',
    'core/negative-exponent-sign': 'a^{-3}',
    'core/fraction-add-across': '\\frac{a}{b}+\\frac{c}{d}',
    'core/product-multiplies-exponents': 'a^2a^5',
  };

  it('jedes Pattern hat ein Beispiel', () => {
    expect(Object.keys(examples).sort()).toEqual(CORE_BUG_PATTERNS.map((p) => p.id).sort());
  });

  it.each(CORE_BUG_PATTERNS.map((p) => [p.id, p] as const))('%s erzeugt echte Fehler mit korrekter Gegenform', (id, pattern) => {
    const ast = P(examples[id]!);
    const muts = pattern.mutate(ast);
    expect(muts.length).toBeGreaterThan(0);
    for (const m of muts) {
      expect(checkEquivalence(m.result, ast, { domain: R }).relation).toBe('not-equivalent');
      if (m.correct) expect(checkEquivalence(m.correct, m.before, { domain: R }).relation).toMatch(/^equivalent/);
    }
  });

  it('greift nicht, wo das Muster nicht vorkommt', () => {
    const ast = P('3x+5');
    for (const p of CORE_BUG_PATTERNS) expect(p.mutate(ast)).toEqual([]);
  });
});

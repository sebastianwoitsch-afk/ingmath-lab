import { describe, expect, it } from 'vitest';
import { parseLatex } from '@core/cas/adapter/latex-parser';
import { checkEquivalence } from '@core/cas/equivalence';
import { variables } from './ast';
import { expandFunctions } from './functions';
import { toLatex } from './latex';
import type { DomainSpec } from './types';

const f = { param: 'x', body: parseLatex('x^2+1'), inverse: { param: 'x', body: parseLatex('\\sqrt{x-1}') } };
const D: DomainSpec = { variables: [{ name: 'x', set: 'R', role: 'unknown' }], functions: { f } };

describe('Funktionen als Objekte', () => {
  it('liest f(3), f(x-2), f^{-1}(x) und schreibt sie zurück', () => {
    for (const s of ['f\\left(3\\right)', 'g\\left(x-2\\right)', 'f^{-1}\\left(x\\right)', 'f(x)=x^2+1']) {
      const a = parseLatex(s);
      expect(toLatex(parseLatex(toLatex(a)))).toBe(toLatex(a));
    }
    expect([...variables(parseLatex('f(x-2)'))]).toEqual(['x']);
  });

  it('setzt die Definition ein', () => {
    expect(toLatex(expandFunctions(parseLatex('f(3)'), D.functions))).toBe('3^{2}+1');
    expect(checkEquivalence(parseLatex('f(3)'), parseLatex('10'), { domain: D }).relation).toBe('equivalent');
    expect(checkEquivalence(parseLatex('f(x-2)'), parseLatex('x^2-4x+5'), { domain: D }).relation).toBe('equivalent');
    // f(f⁻¹(x)) = x gilt nur für x ≥ 1 – die Prüfung meldet die Einschränkung
    expect(checkEquivalence(parseLatex('f(f^{-1}(x))'), parseLatex('x'), { domain: D }).relation).toBe('equivalent-restricted');
  });

  it('andere Buchstaben mit Klammer bleiben ein Produkt', () => {
    expect([...variables(parseLatex('a(x+1)'))].sort()).toEqual(['a', 'x']);
  });
});

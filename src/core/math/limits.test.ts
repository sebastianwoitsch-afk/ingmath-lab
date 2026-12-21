import { describe, expect, it } from 'vitest';
import { parseLatex } from '@core/cas/adapter/latex-parser';
import { equalSets } from '@core/cas/solve/intervals';
import { parseSet } from '@core/cas/solve/notation';
import { evaluateSetLine } from '@core/cas/set-line';
import { asLatex, type DomainSpec, type MathTerm } from './types';
import { infinityOf, limitAt, limitAtInfinity } from './limits';

const term = (l: string): MathTerm => ({ latex: asLatex(l), ast: parseLatex(l), kind: 'expression' });
const X: DomainSpec = { variables: [{ name: 'x', set: 'R', role: 'unknown' }] };

describe('Mengen und Intervalle', () => {
  it('versteht ℝ \\ {2}, ]a; b[, (a, b), Halbgeraden und {x | …} gleich', () => {
    const same = (a: string, b: string) => expect(equalSets(parseSet(a).set, parseSet(b).set), `${a} ≡ ${b}`).toBe(true);
    same('\\mathbb{R}\\setminus\\{2\\}', ']-\\infty;2[\\cup]2;\\infty[');
    same(']-1;3[', '(-1,3)');
    same('\\mathbb{R}^+_0', '[0;\\infty[');
    same('\\mathbb{R}_{>0}', ']0;\\infty[');
    same('\\{x\\mid x>1\\}', ']1;\\infty[');
    same('\\{x\\in\\mathbb{R}\\mid x^2\\le 4\\}', '[-2;2]');
    expect(parseSet('W=[0;\\infty[').label).toBe('W');
  });

  it('prüft D eines Terms und eine vorgegebene Wertemenge', () => {
    const f = term('\\frac{1}{x-2}');
    expect(evaluateSetLine('D=\\mathbb{R}\\setminus\\{2\\}', f, f, X, []).verdict).toBe('equivalent');
    expect(evaluateSetLine('D=\\mathbb{R}', f, f, X, []).verdict).toBe('not-equivalent');
    const g = term('\\sqrt{x-1}');
    expect(evaluateSetLine('D=[1;\\infty[', g, g, X, []).verdict).toBe('equivalent');
    const sq = term('x^2+1');
    const withW: DomainSpec = { ...X, params: { W: '[1;\\infty[' } };
    expect(evaluateSetLine('W=[1;\\infty[', sq, sq, withW, []).verdict).toBe('equivalent');
    expect(evaluateSetLine('W=[0;\\infty[', sq, sq, withW, []).verdict).toBe('not-equivalent');
  });
});

describe('Grenzwerte', () => {
  it('einseitig an Polstellen und für x → ±∞', () => {
    const f = parseLatex('\\frac{1}{x-2}');
    expect(limitAt(f, 'x', 2, 1)).toBe(Infinity);
    expect(limitAt(f, 'x', 2, -1)).toBe(-Infinity);
    expect(limitAtInfinity(f, 'x', 1)).toBe(0);
    expect(limitAtInfinity(parseLatex('\\frac{2x^2+1}{x^2-3}'), 'x', -1)).toBe(2);
    expect(limitAt(parseLatex('\\frac{x^2-1}{x-1}'), 'x', 1, 1)).toBe(2);
    expect(limitAtInfinity(parseLatex('x^3'), 'x', -1)).toBe(-Infinity);
  });

  it('Grenzwert-Zellen lesen ±∞', () => {
    expect(infinityOf('\\infty')).toBe(1);
    expect(infinityOf('+\\infty')).toBe(1);
    expect(infinityOf('-\\infty')).toBe(-1);
    expect(infinityOf('3')).toBeUndefined();
  });
});

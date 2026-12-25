import { describe, expect, it } from 'vitest';
import { P } from '../../test/parse';
import { add, mul, neg, num, pow, sym } from './ast';
import { complexity } from './complexity';
import { evaluate } from './evaluate';
import { toLatex } from './latex';
import { normalize } from './normalize';
import * as Q from './rational';
import { traceEvaluation } from './trace';

const r = Q.rat;

describe('Rational', () => {
  it('kürzt und normiert das Vorzeichen', () => {
    expect(r(6, -8)).toEqual({ num: -3, den: 4 });
    expect(r(0, -5)).toEqual({ num: 0, den: 1 });
    expect(Object.is(r(0, -5).num, -0)).toBe(false);
  });
  it('rechnet exakt', () => {
    expect(Q.add(r(1, 2), r(1, 3))).toEqual(r(5, 6));
    expect(Q.powInt(r(2, 3), -2)).toEqual(r(9, 4));
    expect(Q.powInt(r(0), -1)).toBeUndefined();
    expect(Q.div(r(1), r(0))).toBeUndefined();
  });
  it('zieht Wurzeln nur, wenn sie aufgehen', () => {
    expect(Q.nthRoot(r(9, 4), 2)).toEqual({ kind: 'exact', value: r(3, 2) });
    expect(Q.nthRoot(r(-27), 3)).toEqual({ kind: 'exact', value: r(-3) });
    expect(Q.nthRoot(r(2), 2).kind).toBe('irrational');
    expect(Q.nthRoot(r(-4), 2).kind).toBe('undefined');
  });
  it('liest Dezimalzahlen exakt', () => {
    expect(Q.fromDecimalString('1.25')).toEqual(r(5, 4));
    expect(Q.fromDecimalString('-0.5')).toEqual(r(-1, 2));
  });
  it('wirft bei Überlauf', () => {
    expect(() => Q.mul(r(2 ** 40), r(2 ** 40))).toThrow(Q.RationalOverflowError);
  });
  it('findet größten Potenzfaktor', () => {
    expect(Q.largestPowerFactor(72, 2)).toBe(6);
    expect(Q.largestPowerFactor(54, 3)).toBe(3);
  });
});

describe('evaluate', () => {
  it('exakt mit Variablen', () => {
    expect(evaluate(P('\\frac{a+b}{a}'), { a: r(2), b: r(3) })).toEqual({ exact: true, value: r(5, 2) });
    expect(evaluate(P('x^{\\frac{3}{2}}'), { x: r(4) })).toEqual({ exact: true, value: r(8) });
    expect(evaluate(P('\\sqrt[3]{-8}'), {})).toEqual({ exact: true, value: r(-2) });
  });
  it('trennt undefiniert von irrational', () => {
    expect(evaluate(P('\\frac{1}{x}'), { x: r(0) })).toBeUndefined();
    expect(evaluate(P('\\sqrt{x}'), { x: r(-1) })).toBeUndefined();
    const v = evaluate(P('\\sqrt{2}'), {});
    expect(v?.exact).toBe(false);
    expect(v?.value).toBeCloseTo(Math.SQRT2, 12);
  });
  it('negative Basis mit ungeradem Wurzelexponenten ist reell', () => {
    const v = evaluate(P('x^{\\frac{1}{3}}'), { x: r(-27) });
    expect(v).toEqual({ exact: true, value: r(-3) });
  });
});

describe('LaTeX-Ausgabe', () => {
  it.each([
    ['(a+b)^2', '\\left(a+b\\right)^{2}'],
    ['a-b', 'a-b'],
    ['-(a-b)', '-\\left(a-b\\right)'],
    ['2x-3y', '2x-3y'],
    ['\\frac{x^2}{3}', '\\frac{x^{2}}{3}'],
    ['(x^2)^3', '\\left(x^{2}\\right)^{3}'],
    ['2\\sqrt{3}', '2\\sqrt{3}'],
    ['a^{-2}', 'a^{-2}'],
    ['3\\cdot 4', '3\\cdot 4'],
  ])('%s → %s', (input, out) => {
    expect(toLatex(P(input))).toBe(out);
  });
  it('klammert negative Zahlen in Produkten und Potenzen', () => {
    expect(toLatex(mul(num(2), num(-3)))).toBe('2\\cdot \\left(-3\\right)');
    expect(toLatex(pow(num(-1), num(2)))).toBe('\\left(-1\\right)^{2}');
    expect(toLatex(add(sym('a'), neg(sym('b'))))).toBe('a-b');
    expect(toLatex(pow(num(1, 2), num(2)))).toBe('\\left(\\frac{1}{2}\\right)^{2}');
  });
  it('Rundreise LaTeX → AST → LaTeX → AST bleibt gleich', () => {
    for (const s of ['\\frac{2a-b}{a^{-1}}', '-3(x+1)^2', '\\sqrt[3]{x^2}+\\frac{1}{2}y', 'x^2-2x+1=0']) {
      const once = P(s);
      expect(normalize(P(toLatex(once)))).toEqual(normalize(once));
    }
  });
});

describe('normalize', () => {
  it('ist kommutativ-invariant und rechnet Zahlen aus', () => {
    expect(normalize(P('b+a'))).toEqual(normalize(P('a+b')));
    expect(normalize(P('x^{2\\cdot 3}'))).toEqual(normalize(P('x^6')));
    expect(normalize(P('2\\cdot x\\cdot 3'))).toEqual(normalize(P('6x')));
  });
});

describe('Rechenweg', () => {
  it('rechnet schrittweise von innen nach außen', () => {
    const t = traceEvaluation(P('(a+b)^2'), { a: r(2), b: r(3) })!;
    expect(t.substituted).toBe('\\left(2+3\\right)^{2}');
    expect(t.steps).toEqual(['5^{2}', '25']);
    expect(t.value).toEqual(r(25));
    expect(t.exact).toBe(true);
  });
  it('klammert eingesetzte negative Werte', () => {
    const t = traceEvaluation(P('a^2'), { a: r(-1) })!;
    expect(t.substituted).toBe('\\left(-1\\right)^{2}');
  });
});

describe('complexity', () => {
  it('bewertet Doppelbrüche und negative Exponenten als komplexer', () => {
    expect(complexity(P('\\frac{1}{\\frac{1}{x}}'))).toBeGreaterThan(complexity(P('x')));
    expect(complexity(P('a^{-2}'))).toBeGreaterThan(complexity(P('\\frac{1}{a^2}')) - 2);
    expect(complexity(P('2\\cdot 3'))).toBeGreaterThan(complexity(P('6')));
  });
});

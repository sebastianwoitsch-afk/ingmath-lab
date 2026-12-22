import { describe, expect, it } from 'vitest';
import { parseLatex } from '../adapter/latex-parser';
import { contains, difference, equalSets, finitePoints, subset, type IntervalSet } from './intervals';
import { definitionSet, solutionSet } from './solve';

const L = (s: string): IntervalSet => solutionSet(parseLatex(s), 'x');
const pts = (s: IntervalSet) => finitePoints(s)?.map((b) => b.value);

describe('Lösungsmengen', () => {
  it('lineare und quadratische Gleichungen', () => {
    expect(pts(L('2x+3=7'))).toEqual([2]);
    expect(pts(L('x^2=3x'))).toEqual([0, 3]);
    expect(pts(L('x^2-5x+6=0'))).toEqual([2, 3]);
    const irr = pts(L('x^2-4x+1=0'))!;
    expect(irr).toHaveLength(2);
    expect(irr[0]).toBeCloseTo(2 - Math.sqrt(3), 9);
    expect(L('x^2+1=0')).toEqual([]);
    expect(pts(L('(x-\\sqrt{2})^2=0'))![0]).toBeCloseTo(Math.SQRT2, 7);
  });

  it('Scheinlösungen und Definitionslücken', () => {
    expect(pts(L('\\sqrt{x+5}=x-1'))).toEqual([4]);
    expect(pts(L('x+5=(x-1)^2'))).toEqual([-1, 4]);
    expect(L('\\frac{x}{x-2}=\\frac{2}{x-2}')).toEqual([]);
    const d = definitionSet(parseLatex('\\frac{1}{x-2}=3'), 'x');
    expect(contains(d, 2)).toBe(false);
    expect(contains(d, 2.5)).toBe(true);
  });

  it('Ungleichungen, Betrag, Verknüpfungen', () => {
    const s = L('-2x<6');
    expect(contains(s, -3)).toBe(false);
    expect(contains(s, -2.9)).toBe(true);
    expect(contains(s, 1000)).toBe(true);
    expect(equalSets(L('x^2<4'), L('-2<x<2'))).toBe(true);
    expect(equalSets(L('\\left|x-3\\right|\\le 2'), L('1\\le x\\le 5'))).toBe(true);
    expect(equalSets(L('\\frac{1}{x}<2'), L('x<0\\lor x>\\frac{1}{2}'))).toBe(true);
    expect(pts(L('x=2\\lor x=-3'))).toEqual([-3, 2]);
  });

  it('Vergleich: Teilmenge und Gegenbeispiel', () => {
    expect(subset(L('x=3'), L('x^2=3x'))).toBe(true);
    expect(subset(L('x^2=3x'), L('x=3'))).toBe(false);
    const d = difference(L('-2x<6'), L('x<-3'))!;
    expect(d.exact).toBeDefined();
    expect(Number.isInteger(d.x)).toBe(true);
  });
});

import { looksLikeSet, niceIrrational, parseSet, setToLatex } from './notation';

describe('Mengenschreibweise', () => {
  const eq = (a: string, b: string) => expect(equalSets(parseSet(a).set, parseSet(b).set)).toBe(true);
  it('beide Intervallschreibweisen sind gleichwertig', () => {
    eq(']-3;\\infty[', '\\left(-3,\\infty\\right)');
    eq('[1;5[', '[1,5)');
    eq('L=\\{-2;4\\}', '\\{4,-2\\}');
    eq('L=\\{\\}', '\\emptyset');
    eq('D=\\mathbb{R}\\setminus\\{2\\}', ']-\\infty;2[\\cup]2;\\infty[');
    expect(parseSet('L=\\{\\frac{3}{2}\\}').label).toBe('L');
    expect(parseSet('D = \\mathbb{R}').label).toBe('D');
    expect(looksLikeSet('L=\\{2\\}')).toBe(true);
    expect(looksLikeSet('x=2')).toBe(false);
  });

  it('stimmt mit der berechneten Lösungsmenge überein', () => {
    expect(equalSets(parseSet('L=\\{2-\\sqrt{3};2+\\sqrt{3}\\}').set, L('x^2-4x+1=0'))).toBe(true);
    expect(equalSets(parseSet(']-3;\\infty[').set, L('-2x<6'))).toBe(true);
  });

  it('Ausgabe in beiden Schreibweisen', () => {
    expect(setToLatex(L('-2x<6'), 'bracket')).toBe(']-3; \\infty[');
    expect(setToLatex(L('-2x<6'), 'paren')).toBe('(-3, \\infty)');
    expect(setToLatex(L('x^2=3x'))).toBe('\\{0, 3\\}');
    expect(setToLatex(L('x^2-4x+1=0'), 'bracket')).toBe('\\{2-\\sqrt{3}; 2+\\sqrt{3}\\}');
    expect(setToLatex(definitionSet(parseLatex('\\frac{1}{x-2}=3'), 'x'))).toBe('\\mathbb{R}\\setminus\\{2\\}');
    expect(niceIrrational(-Math.SQRT2)).toBe('-\\sqrt{2}');
  });
});

import { solveSystem } from './system';
import { checkEquivalence } from '../equivalence';

describe('Lineare Gleichungssysteme 2×2', () => {
  const R = { variables: [] };
  const rel = (a: string, b: string) => checkEquivalence(parseLatex(a), parseLatex(b), { domain: R }).relation;
  it('löst exakt und vergleicht Systeme', () => {
    const s = solveSystem(parseLatex('2x+y=7\\land x-y=-1'), 'x', 'y');
    expect(s).toEqual({ kind: 'point', x: { num: 2, den: 1 }, y: { num: 3, den: 1 } });
    expect(rel('2x+y=7\\land x-y=-1', '2x+y=7\\land 3x=6')).toBe('equivalent');
    expect(rel('2x+y=7\\land 3x=6', 'x=2\\land y=3')).toBe('equivalent');
    expect(rel('2x+y=7\\land x-y=-1', 'x=2\\land y=4')).toBe('not-equivalent');
    expect(rel('2x+y=7\\land x-y=-1', '3x=6')).toBe('implied');
    expect(solveSystem(parseLatex('x+y=1\\land 2x+2y=3'), 'x', 'y')?.kind).toBe('none');
  });
});

describe('Lösungen weit außerhalb von ±50', () => {
  const rel = (a: string, b: string) => checkEquivalence(parseLatex(a), parseLatex(b), { domain: { variables: [] } }).relation;
  it.each([
    ['1{,}19x=238', 'x=200', 'equivalent'],
    ['1{,}19x=238', 'x=201', 'not-equivalent'],
    ['150=\\frac{30000}{x}', 'x=200', 'equivalent'],
    ['150=\\frac{30000}{x}', 'x=201', 'not-equivalent'],
    ['0{,}2x<60', 'x<300', 'equivalent'],
    ['0{,}2x<60', 'x<301', 'not-equivalent'],
    ['\\left|x-180\\right|\\le 8', '172\\le x\\le 188', 'equivalent'],
    ['\\left|x-180\\right|\\le 8', '172\\le x\\le 189', 'not-equivalent'],
    ['x^2=40000', 'x=200\\lor x=-200', 'equivalent'],
    ['x^2=40000', 'x=200', 'lost-solutions'],
    ['x^2-400x+40000=0', 'x=200', 'equivalent'],
    ['\\sqrt{x}=20', 'x=400', 'equivalent'],
    ['\\sqrt{x}=20', 'x=401', 'not-equivalent'],
    ['\\ln x=6', 'x=e^{6}', 'equivalent'],
    ['\\ln x=6', 'x=404', 'not-equivalent'],
    ['e^x>5', 'x>\\ln 5', 'equivalent'],
    ['\\frac{1}{2^x}\\le 0{,}01', '2^x\\ge 100', 'equivalent'],
    ['3^x=2^{x+1}', 'x\\cdot\\ln 3=(x+1)\\cdot\\ln 2', 'equivalent'],
    ['e^{-0{,}001x}=0{,}5', 'x=1000\\ln 2', 'equivalent'],
    ['210000=\\frac{x}{0{,}5}', 'x=105000', 'equivalent'],
    ['\\sin x=1', '2\\sin x=2', 'equivalent'],
  ])('%s → %s: %s', (a, b, r) => {
    expect(rel(a, b)).toBe(r);
  });
});

/** Rechnet die Integral-Aufgaben unabhängig nach: mit einfacher Mittelpunktsregel und Differenzenquotienten. */
import { describe, expect, it } from 'vitest';
import { parseLatex } from '@core/cas/adapter/latex-parser';
import { detectBugs } from '@core/cas/bugs/detect';
import { checkEquivalence } from '@core/cas/equivalence';
import { solvePath } from '@core/cas/rules/strategy';
import { createRng } from '@core/learning/generator/rng';
import type { DifficultyLevel, ScratchpadExercise } from '@core/learning/types';
import { evalFloat } from '@core/math/evaluate';
import { toLatex } from '@core/math/latex';
import type { DomainSpec, ExprNode } from '@core/math/types';
import { IT_BUG_PATTERNS } from './bugs';
import { IT_GENERATORS, itNumberPolicy } from './generators';
import { exactArea, stripSum } from './labs/strips';
import { hasConstant } from './rules';
import { antiderivativeTarget, valueTarget } from './target-forms';

type Values = Record<string, number>;
const make = (slug: string, d: number, seed: number): ScratchpadExercise => IT_GENERATORS.find((x) => x.id === `it.${slug}`)!.generate({ rng: createRng(seed), mode: 'scratchpad', difficulty: d as DifficultyLevel, policy: itNumberPolicy(d as DifficultyLevel) }) as ScratchpadExercise;
const each = (slug: string, levels: readonly number[], run: (t: string, v: Values, d: number) => void) => {
  for (const d of levels)
    for (let i = 0; i < 50; i++) {
      const e = make(slug, d, i * 131 + d);
      run(e.instruction.replaceAll('−', '-'), Object.fromEntries(e.table!.rowHeads.map((h, k) => { const c = e.table!.cells[k]![0]!; if (!('answer' in c)) throw new Error('leer'); return [h, c.answer.num / c.answer.den]; })), d);
    }
};
const fn = (latex: string, x = 'x') => { const n = parseLatex(latex.replaceAll('{,}', '.')); return (v: number): number => evalFloat(n, { [x]: v }) as number; };
/** Mittelpunktsregel, absichtlich eine andere Rechnung als in der App. */
const area = (f: (x: number) => number, a: number, b: number, n = 4000): number => { const h = (b - a) / n; let s = 0; for (let k = 0; k < n; k++) s += f(a + (k + 0.5) * h); return s * h; };
const near = (a: number, b: number, what: string, tol = 1e-4) => expect(Math.abs(a - b), `${what}: ${a} statt ${b}`).toBeLessThan(tol * Math.max(1, Math.abs(b)));
const X: DomainSpec = { variables: [{ name: 'x', set: 'R+', role: 'unknown' }], upTo: 'x' };
const value = (s: string): number | undefined => evalFloat(parseLatex(s), {});
/** ∫ aus dem Aufgabentext: Grenzen und Integrand. */
const INT = /\\int_(?:\{(.+?)\}|(\w))\^(?:\{(.+?)\}|(\w))(.*?)\\,d[xt]/;
const read = (t: string) => { const m = INT.exec(t)!; return { a: value(m[1] ?? m[2]!)!, b: (m[3] ?? m[4])!, f: m[5]! }; };

describe('Integrale lesen, schreiben, vergleichen', () => {
  it('liest und schreibt jede Form', () => {
    for (const s of ['\\int x^2\\,dx', '\\int(3x+1)dx', '\\int\\frac{1}{x}\\mathrm{d}x', '\\int_0^3x^2\\,dx', '\\int_{-1}^{2}(x-1)\\,dx', '\\left[\\frac{x^3}{3}\\right]_0^3', '2\\int u^3\\,du', 'x\\cdot e^x-\\int e^x\\,dx']) {
      const n = parseLatex(s);
      expect(toLatex(parseLatex(toLatex(n))), s).toBe(toLatex(n));
    }
  });
  it('vergleicht bis auf eine Konstante, aber nicht mehr', () => {
    const same = (a: string, b: string, d: DomainSpec = X) => checkEquivalence(parseLatex(a), parseLatex(b), { domain: d }).relation;
    expect(same('\\int 2x\\,dx', 'x^2+C')).toBe('equivalent');
    expect(same('\\int 2x\\,dx', 'x^2+7')).toBe('equivalent');
    expect(same('\\int 2x\\,dx', '2x^2+C')).toBe('not-equivalent');
    expect(same('\\int\\frac{1}{x}\\,dx', '\\ln(x)+C')).toBe('equivalent');
    const sub: DomainSpec = { ...X, sub: { name: 'u', by: parseLatex('x^2') } };
    expect(same('\\int 2x\\cdot e^{x^2}\\,dx', '\\int e^u\\,du', sub)).toBe('equivalent');
    expect(same('\\int 2x\\cdot e^{x^2}\\,dx', '2\\int e^u\\,du', sub)).toBe('not-equivalent');
  });
  it('rechnet bestimmte Integrale aus', () => {
    near(value('\\int_0^3x^2\\,dx')!, 9, 'x²');
    near(value('\\int_0^{\\pi}\\sin(x)\\,dx')!, 2, 'sin');
    near(value('\\int_0^4\\frac{1}{\\sqrt{x}}\\,dx')!, 4, 'Rand', 1e-3);
    expect(value('\\int_{-1}^1\\frac{1}{x}\\,dx')).toBeUndefined();
  });
  it('fertig heißt: kein Integral, kein u, mit + C, ausgerechnet', () => {
    const msg = (s: string) => antiderivativeTarget.check(parseLatex(s), { id: 'it/antiderivative' } as never)[0]?.message;
    expect(msg('x^2+C')).toBeUndefined();
    expect(msg('\\frac{x^3}{3}+c')).toBeUndefined();
    expect(msg('x^2')).toContain('+ C');
    expect(msg('e^u+C')).toContain('u');
    expect(msg('x^2+\\int x\\,dx')).toContain('Integralzeichen');
    const val = (s: string) => valueTarget.check(parseLatex(s), { id: 'it/value' } as never).length;
    for (const s of ['9', '-\\frac{3}{2}', '\\frac{e^2}{2}-\\frac{1}{2}', '\\ln(3)+1', '2e-2']) expect(val(s), s).toBe(0);
    for (const s of ['\\frac{3^3}{3}', '\\frac{4}{2}', '9-1', '\\left[x\\right]_0^3']) expect(val(s), s).toBeGreaterThan(0);
  });
});

describe('Zeile für Zeile', () => {
  const LINES = ['power-anti', 'elementary-anti', 'linear-anti', 'substitution-anti', 'parts-anti', 'partial-anti'];
  it('jeder Lösungsweg endet in einer Stammfunktion, deren Steigung der Integrand ist', () => {
    for (const slug of LINES) {
      const g = IT_GENERATORS.find((x) => x.id === `it.${slug}`)!;
      for (const d of g.difficulties)
        for (let i = 0; i < 25; i++) {
          const e = make(slug, d, i * 77 + d);
          const start = toLatex(e.start.ast);
          const path = solvePath(e.start.ast, g.strategyFor?.(e.domain) ?? g.strategy);
          const F = path.at(-1)!.ast;
          expect(antiderivativeTarget.check(F, { id: 'it/antiderivative' } as never), `${start} → ${toLatex(F)}`).toEqual([]);
          expect(hasConstant(F), start).toBe(true);
          const f = fn(/^\\int (.*)\\,dx$/.exec(start)![1]!);
          const G = (x: number) => evalFloat(F, { x, C: 0 }) as number;
          for (const x of [1.7, 3.3]) if (Number.isFinite(f(x)) && Math.abs(f(x)) < 1e5) near((G(x + 1e-4) - G(x - 1e-4)) / 2e-4, f(x), `${start} → ${toLatex(F)}`, 1e-3);
          for (const s of path) expect(toLatex(s.ast), start).not.toMatch(/1\\cdot \\int|NaN|undefined/);
        }
    }
  });
  it('bestimmte Integrale kommen auf den Wert der Mittelpunktsregel', () => {
    const g = IT_GENERATORS.find((x) => x.id === 'it.definite-value')!;
    for (const d of g.difficulties)
      for (let i = 0; i < 25; i++) {
        const e = make('definite-value', d, i * 77 + d);
        const [w, , a, b] = (e.start.ast as { args: readonly ExprNode[] }).args as [ExprNode, ExprNode, ExprNode, ExprNode];
        const end = solvePath(e.start.ast, g.strategy).at(-1)!.ast;
        expect(valueTarget.check(end, { id: 'it/value' } as never), toLatex(end)).toEqual([]);
        near(evalFloat(end, {})!, area((x) => evalFloat(w, { x })!, evalFloat(a, {})!, evalFloat(b, {})!, 4000), toLatex(e.start.ast), 1e-3);
      }
  });
  it('erkennt die typischen Fehler', () => {
    const bug = (from: string, to: string, domain: DomainSpec = X) => detectBugs(parseLatex(from), parseLatex(to), 'expression', IT_BUG_PATTERNS, domain)[0]?.mutation.patternId;
    expect(bug('\\int x^3\\,dx', 'x^4+C')).toBe('it/not-divided');
    expect(bug('\\int x^3\\,dx', '3x^2+C')).toBe('it/derived');
    expect(bug('\\int 5\\sin(x)\\,dx', '5\\cos(x)+C')).toBe('it/sine-sign');
    expect(bug('\\int\\frac{3}{x}\\,dx', '\\frac{6}{x^2}+C')).toBe('it/low-integrated');
    expect(bug('\\int(2x+1)^3\\,dx', '\\frac{(2x+1)^4}{4}+C')).toBe('it/inner-forgotten');
    expect(bug('\\int e^{2x}\\,dx', '2e^{2x}+C')).toBe('it/inner-multiplied');
    expect(bug('\\int x\\cdot e^{x^2}\\,dx', 'e^{x^2}+C')).toBe('it/du-factor');
    expect(bug('\\int x\\cdot e^x\\,dx', '\\frac{x^2}{2}\\cdot e^x+C')).toBe('it/product-single');
    expect(bug('\\int x\\cdot e^x\\,dx', 'x\\cdot e^x+\\int e^x\\,dx')).toBe('it/parts-sign');
    expect(bug('\\int\\frac{1}{x^2-1}\\,dx', '\\ln|x^2-1|+C')).toBe('it/whole-denominator');
    expect(bug('\\int_1^32x\\,dx', '1-9', { variables: [] })).toBe('it/bounds-swapped');
    expect(bug('\\int_1^32x\\,dx', '9', { variables: [] })).toBe('it/lower-forgotten');
  });
});

describe('Werte', () => {
  it('Integral und Fläche', () =>
    each('area-value', [1, 2, 3, 4, 5], (t, v) => {
      const { a, b, f } = read(t);
      const g = fn(f);
      near(area(g, a, value(b)!), v['\\text{Integral}']!, t);
      near(area((x) => Math.abs(g(x)), a, value(b)!), v.A!, t);
    }));
  it('Fläche zwischen Kurven', () =>
    each('between-area', [1, 2, 3, 4, 5], (t, v, d) => {
      const [f, g] = ['f', 'g'].map((n) => fn(new RegExp(`\\\\\\(${n}\\(x\\)=(.*?)\\\\\\)`).exec(t)![1]!)) as [(x: number) => number, (x: number) => number];
      if (d === 5) { const x = value(/x=(.*?)\\\)/.exec(t.split('Stelle')[1]!)![1]!)!; near(Math.abs(f(x) - g(x)), v['\\text{Abstand}']!, t); return; }
      near(f(v.x_1!), g(v.x_1!), t); near(f(v.x_2!), g(v.x_2!), t);
      expect(v.x_1!).toBeLessThan(v.x_2!);
      near(Math.abs(area((x) => f(x) - g(x), v.x_1!, v.x_2!)), v.A!, t);
    }));
  it('Klammer mit Grenzen, Substitution, uneigentliche Integrale', () => {
    each('linear-value', [4, 5], (t, v) => { const { a, b, f } = read(t); near(area(fn(f), a, value(b)!), v['\\text{Wert}']!, t); });
    each('substitution-bounds', [3, 5], (t, v) => { const { a, b, f } = read(t); near(area(fn(f), a, value(b)!), v['\\text{Wert}']!, t); });
    each('improper-value', [1, 2, 3], (t, v) => { const { a, f } = read(t); const g = fn(f); near(area(g, a, a + 40, 20000) + area((s) => g(1 / s) / (s * s), 1e-9, 1 / (a + 40), 2000), v['\\text{Wert}']!, t, 1e-3); });
    each('improper-value', [4], (t, v) => { const { b, f } = read(t.split('groß ist trotzdem')[1]!); const g = fn(f); near(area((s) => g(s * s) * 2 * s, 0, Math.sqrt(value(b)!)), v['\\text{Wert}']!, t); });
  });
  it('Mittelwert und Arbeit', () => {
    each('mean-value', [2, 3, 4], (t, v) => { const m = /f\(x\)=(.*?)\\\)\S* zwischen (-?\d+) und (-?\d+)/.exec(t)!; const [a, b] = [Number(m[2]), Number(m[3])]; near(area(fn(m[1]!), a, b) / (b - a), v['\\text{Mittelwert}']!, t); });
    each('mean-value', [5], (t, v) => { const f = fn(/f\(x\)=(.*?)\\\)/.exec(t)![1]!); near(area(f, 0, v.b!) / v.b!, Number(/Mittelwert (\d+)/.exec(t)![1]), t); });
    each('mean-work', [4], (t, v) => { const m = /F\(s\)=(.*?)\\\).*schon (\d+) cm.*auf (\d+) cm/.exec(t)!; near(area(fn(m[1]!, 's'), Number(m[2]), Number(m[3])), v.W!, t); });
    each('mean-work', [3], (t, v) => { const m = /f\(t\)=(.*?)\\\).*ersten (\d+) Min/.exec(t)!; near(area(fn(m[1]!, 't'), 0, Number(m[2])), v['\\text{Liter}']!, t); });
  });
  it('Drehkörper und Kurvenlänge', () => {
    each('rotation-volume', [1, 2, 3, 4, 5], (t, v) => { const m = /f\(x\)=(.*?)\\\) kreist zwischen (-?\d+) und (-?\d+)/.exec(t)!; const f = fn(m[1]!); near(area((x) => f(x) ** 2, Number(m[2]), Number(m[3])), v.k!, t); });
    const length = (f: (x: number) => number, a: number, b: number): number => { let s = 0; const n = 4000; for (let k = 0; k < n; k++) { const [p, q] = [a + ((b - a) * k) / n, a + ((b - a) * (k + 1)) / n]; s += Math.hypot(q - p, f(q) - f(p)); } return s; };
    each('arc-length', [1, 3, 4], (t, v) => { const m = /f\(x\)=(.*?)\\\).*von (\d+) bis (\d+)/.exec(t)!; near(length(fn(m[1]!), Number(m[2]), Number(m[3])), v.L!, t, 1e-3); });
    each('arc-length', [2], (t, v) => { const m = /die (\d+) m .* hängt sie (\d+) m durch/.exec(t)!; const [w, h] = [Number(m[1]), Number(m[2])]; near(length((x) => (4 * h * x * (w - x)) / (w * w), 0, w) - w, v['L-w']!, t, 0.04); });
    each('arc-length', [5], (t, v) => { const m = /f\(x\)=(.*?)\\\) kreist von 0 bis (\d+)/.exec(t)!; const f = fn(m[1]!); const x = Number(m[2]); near(f(x) * Math.hypot(x, f(x)), v.k!, t); });
  });
  it('gegebene Werte und Partialbrüche', () => {
    each('partial-numbers', [1, 2, 3], (t, v) => { const m = /\\\(\\frac\{(.*?)\}\{(.*?)\}=\\frac\{A\}\{(.*?)\}\+\\frac\{B\}\{(.*?)\}\\\)/.exec(t)!; const [n, l, p, q] = m.slice(1).map((s) => fn(s)) as ((x: number) => number)[]; near(n!(20.5) / l!(20.5), v.A! / p!(20.5) + v.B! / q!(20.5), t); });
    each('partial-numbers', [4, 5], (t, v) => { const m = /\\frac\{(.*?)\}\{(.*?)\}\\,dx=A\\ln\|(.*?)\|\+B\\ln\|(.*?)\|/.exec(t)!; const [n, l, p, q] = m.slice(1).map((s) => fn(s)) as ((x: number) => number)[]; near(n!(20.5) / l!(20.5), v.A! / p!(20.5) + v.B! / q!(20.5), t); });
    each('power-point', [3, 5], (t, v) => { const m = /f\(x\)=(.*?)\\\).*\((-?\d+)\\mid (-?[\d.]+)\)/.exec(t)!; const [f, p, y] = [fn(m[1]!), Number(m[2]), Number(m[3])]; near(y - area(f, 0, p), v.C!, t); });
    each('definite-bound', [5], (t, v) => { const m = /\\int_\{?(\d+)\}?\^\{?b\}?\((.*?)\)\\,dx=(\d+)/.exec(t)!; near(area(fn(m[2]!), Number(m[1]), v.b!), Number(m[3]), t); });
  });
  it('Lab: Streifen laufen auf den genauen Wert zu', () => {
    for (const i of [0, 1, 2]) for (const b of [1, 2.5, 4]) { near(stripSum(i, b, 64), exactArea(i, b), `${i}/${b}`, 2e-3); expect(Math.abs(stripSum(i, b, 64) - exactArea(i, b))).toBeLessThan(Math.abs(stripSum(i, b, 4) - exactArea(i, b)) + 1e-9); }
  });
});

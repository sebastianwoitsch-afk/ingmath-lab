/** Rechnet die Antworten der Kurven-Aufgaben unabhängig nach: numerisch ableiten, abtasten, vergleichen. */
import { describe, expect, it } from 'vitest';
import { parseLatex } from '@core/cas/adapter/latex-parser';
import { createRng } from '@core/learning/generator/rng';
import type { DifficultyLevel, ScratchpadExercise } from '@core/learning/types';
import { evalFloat } from '@core/math/evaluate';
import { DF_GENERATORS, dfNumberPolicy } from '../generators';
import { taylorAt, taylorLab } from '../labs/taylor';

const RUNS = 60;
const each = (slug: string, levels: readonly number[], run: (e: ScratchpadExercise, v: Record<string, number>, d: number) => void) => {
  const g = DF_GENERATORS.find((x) => x.id === `df.${slug}`)!;
  for (const d of levels)
    for (let i = 0; i < RUNS; i++) {
      const difficulty = d as DifficultyLevel;
      const e = g.generate({ rng: createRng(i * 131 + d), mode: 'scratchpad', difficulty, policy: dfNumberPolicy(difficulty) }) as ScratchpadExercise;
      const v = Object.fromEntries(e.table!.rowHeads.map((h, k) => { const c = e.table!.cells[k]![0]!; if (!('answer' in c)) throw new Error('leer'); return [h, c.answer.num / c.answer.den]; }));
      run(e, v, d);
    }
};
const fn = (latex: string) => { const n = parseLatex(latex.replaceAll('{,}', '.')); return (x: number): number => evalFloat(n, { x }) as number; };
const ofText = (e: ScratchpadExercise, name = 'f'): ((x: number) => number) => fn(new RegExp(`\\\\\\(${name}\\(x\\)=(.*?)\\\\\\)`).exec(e.instruction)![1]!);
const H = 1e-3;
const d1 = (f: (x: number) => number, x: number) => (f(x + H) - f(x - H)) / (2 * H);
const d2 = (f: (x: number) => number, x: number) => (f(x + H) - 2 * f(x) + f(x - H)) / (H * H);
const near = (a: number, b: number, what: string, tol = 0.01) => expect(Math.abs(a - b), `${what}: ${a} statt ${b}`).toBeLessThan(tol * Math.max(1, Math.abs(b)));

describe('Kurven untersuchen: Antworten stimmen', () => {
  it('Extrempunkte', () =>
    each('extrema-points', [1, 2, 3, 4], (e, v, d) => {
      const f = ofText(e);
      const t = e.instruction;
      if (d === 1) { near(d1(f, v.x!), 0, t); near(f(v.x!), v.y!, t); return; }
      if (d === 4) { near(d1(f, v.x_T!), 0, t); near(f(v.x_T!), v.y_T!, t); near(f(0), v.y_H!, t); expect(d2(f, v.x_T!)).toBeGreaterThan(0); return; }
      near(d1(f, v.x_H!), 0, t); near(d1(f, v.x_T!), 0, t);
      expect(d2(f, v.x_H!), t).toBeLessThan(0); expect(d2(f, v.x_T!), t).toBeGreaterThan(0);
      if (d === 3) near(f(v.x_H!), v.y_H!, t);
    }));
  it('Wendepunkte', () =>
    each('inflection-point', [1, 2, 3, 4], (e, v) => {
      const f = ofText(e);
      near(d2(f, v.x_W!), 0, e.instruction, 0.02);
      if ('y_W' in v) near(f(v.x_W!), v.y_W!, e.instruction);
      if ('m' in v) near(d1(f, v.x_W!), v.m!, e.instruction);
    }));
  it('Kurvendiskussion', () =>
    each('curve-study', ALL_LEVELS, (e, v, d) => {
      const f = ofText(e);
      const t = e.instruction;
      if (d === 1) { near(f(v.x_1!), 0, t); near(f(v.x_2!), 0, t); near(f(v.x_T!), v.y_T!, t); near(d1(f, v.x_T!), 0, t); return; }
      if (d === 4) {
        near(f(v.x_T!), v.y_T!, t);
        let n = 0;
        for (let x = -12.0005; x < 12; x += 0.001) if (f(x) * f(x + 0.001) < 0) n++;
        if (v.y_T === 0) n += 2;
        if (Math.abs(f(0)) < 1e-9) n += 1;
        expect(n, t).toBe(v['\\text{Nullstellen}']);
        return;
      }
      const s = d === 5 ? Math.abs(f(v.x_E!)) : 1;
      near(f(v.x_N!) / s, 0, t); near(d1(f, v.x_E!) / s, 0, t); near(d2(f, v.x_W!) / s, 0, t, 0.02);
      if ('y_E' in v) near(f(v.x_E!), v.y_E!, t);
    }));
  it('Ränder', () =>
    each('optimize-boundary', [2, 4], (e, v) => {
      const f = ofText(e);
      const [a, b] = [...e.instruction.matchAll(/\\\((-?\d+)\\\)/g)].map((m) => Number(m[1])) as [number, number];
      const ys = Array.from({ length: 4001 }, (_, i) => f(a + ((b - a) * i) / 4000));
      near(Math.max(...ys), v['\\text{größter Wert}']!, e.instruction); near(Math.min(...ys), v['\\text{kleinster Wert}']!, e.instruction);
    }));
  it('Losgröße, Gewinn und Bleche: kein Nachbar ist besser', () =>
    each('optimize-value', [1, 3, 4], (e, v, d) => {
      const t = e.instruction;
      if (d === 3) {
        const [a, b] = /von (\d+) cm mal (\d+) cm/.exec(t)!.slice(1).map(Number) as [number, number];
        const V = (x: number) => x * (a - 2 * x) * (b - 2 * x);
        near(V(v.x!), v.V!, t);
        for (let x = 0; x <= b / 2; x += 0.01) expect(V(x), t).toBeLessThanOrEqual(v.V! + 1e-6);
        return;
      }
      const f = ofText(e, d === 1 ? 'f' : 'k');
      const y = d === 1 ? v['f(x)']! : v['k(x)']!;
      near(f(v.x!), y, t);
      for (let x = 0.05; x < 30; x += 0.05) if (d === 1) expect(f(x), t).toBeLessThanOrEqual(y + 1e-6); else expect(f(x), t).toBeGreaterThanOrEqual(y - 1e-6);
    }));
  it('Taylor: Vorzahlen und Schätzwerte', () => {
    each('taylor-coefficients', [1, 3], (e, v, d) => {
      const f = ofText(e);
      const T = fn(/\\\(T\(x\)=(.*?)\\\)/.exec(e.instruction)![1]!.replace(/a(?=x)/, `(${v.a!.toFixed(8)})\\cdot `).replace(/b(?=x)/, `(${v.b!.toFixed(8)})\\cdot `));
      const x = 0.01;
      expect(Math.abs(f(x) - T(x)), e.instruction).toBeLessThan(d === 1 ? 4 * 300 * x ** 3 : 5 * 800 * x ** 5 * 26);
    });
    each('taylor-value', [2, 3, 4], (e, v) => {
      const m = /Schätz \\\((.*?)\\\)/.exec(e.instruction)![1]!;
      expect(Math.abs(fn(m)(0) - v['\\approx']!), m).toBeLessThan(0.3);
    });
  });
  it('knickfreie Übergänge', () =>
    each('smooth-join', [2, 3], (e, v) => {
      const f = fn(/die Form \\\((.*?)\\\)/.exec(e.instruction)![1]!);
      const p = Number(/x=(-?\d+)/.exec(e.instruction)![1]);
      near(d1(f, p), v.m!, e.instruction); near(f(p), v.m! * p + v.b!, e.instruction);
    }));
  it('Lab: höherer Grad ist genauer, der Term passt zum Wert', () => {
    [Math.sin, Math.cos, Math.exp].forEach((g, i) => {
      expect(Math.abs(taylorAt(i, 8, 1) - g(1))).toBeLessThan(1e-5);
      for (const n of [0, 1, 4, 7]) { const t = taylorLab.toTerm({ f: i, n, x: 1 }); expect(t.kind).toBe('op'); if (t.kind === 'op') expect(evalFloat(t.args[1]!, { x: 0.7 })).toBeCloseTo(taylorAt(i, n, 0.7), 8); }
    });
  });
});
const ALL_LEVELS = [1, 2, 3, 4, 5];

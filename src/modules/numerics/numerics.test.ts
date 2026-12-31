/** Rechnet die Numerik-Aufgaben unabhängig nach: alles wird aus dem Aufgabentext gelesen und mit eigenen Verfahren gelöst. */
import { describe, expect, it } from 'vitest';
import { createRng } from '@core/learning/generator/rng';
import type { DifficultyLevel, ScratchpadExercise } from '@core/learning/types';
import { DISTRICTS, SCHEMES } from '@core/city';
import { parseLatex } from '@core/cas/adapter/latex-parser';
import { evalFloat } from '@core/math/evaluate';
import { NU_GENERATORS, nuNumberPolicy } from './generators';
import { NU_SKILLS } from './skills';
import { best, bestLineLab, squares } from './labs/best-line';

const make = (slug: string, d: number, seed: number): ScratchpadExercise => NU_GENERATORS.find((x) => x.id === `nu.${slug}`)!.generate({ rng: createRng(seed), mode: 'scratchpad', difficulty: d as DifficultyLevel, policy: nuNumberPolicy(d as DifficultyLevel) }) as ScratchpadExercise;
const clean = (s: string) => s.replaceAll('−', '-').replaceAll('{,}', ',');
const num = (s: string): number => Number(clean(s).replace(',', '.').replace(/^\+/, ''));
const NUM = '-?\\d+(?:,\\d+)?';
const nums = (s: string): number[] => (clean(s).match(new RegExp(NUM, 'g')) ?? []).map(num);
const pts = (t: string): [number, number][] => [...t.matchAll(new RegExp(`\\((${NUM}) \\| (${NUM})\\)`, 'g'))].map((m) => [num(m[1]!), num(m[2]!)]);
const maths = (t: string): string[] => [...t.matchAll(/\\\((.*?)\\\)/g)].map((m) => m[1]!);
const at = (tex: string, x: number, y = 0): number => evalFloat(parseLatex(tex.replaceAll(',', '.')), { x, y }) ?? NaN;
const near = (a: number, b: number, tol: number, why: string) => expect(Math.abs(a - b), `${why}: ${a} statt ${b}`).toBeLessThanOrEqual(tol + 1e-9);
const each = (slug: string, levels: readonly number[], run: (t: string, v: number[], d: number) => void) => {
  for (const d of levels) for (let i = 0; i < 60; i++) {
    const e = make(slug, d, i * 137 + d);
    run(clean(e.instruction), e.table!.cells.map((r) => { const c = r[0]!; if (!('answer' in c)) throw new Error('leer'); return c.answer.num / c.answer.den; }), d);
  }
};

describe('Zahlen und Fehler', () => {
  it('Speichern: abgeschnitten auf n Dualstellen', () => each('binary-store', [2, 3], (t, [kept, err]) => {
    const n = Number(/nur (\d+) Dualstellen/.exec(t)![1]); const x = num(maths(t)[0]!);
    let [rest, sum] = [x, 0]; for (let k = 1; k <= n; k++) if (rest >= 2 ** -k - 1e-12) { rest -= 2 ** -k; sum += 2 ** -k; }
    near(kept!, sum, 1e-6, t); near(err!, x - sum, 1e-6, t);
  }));
  it('Sollwert und Messwert', () => each('error-size', [1, 2], (t, [a, p]) => {
    const [soll, ist] = [num(/soll[^\d]*([\d,]+)/i.exec(t)![1]!), num(/Du misst ([\d,]+)/.exec(t)![1]!)];
    near(a!, Math.abs(ist - soll), 1e-9, t); near(p!, (Math.abs(ist - soll) / soll) * 100, 1e-6, t);
  }));
  it('Vier geltende Ziffern', () => each('cancellation', [3, 4], (t, [shown, right]) => {
    const [a, b] = nums(maths(t)[0]!.replace('-', ' ')) as [number, number];
    near(right!, a - b, 1e-9, t); near(shown!, Number(a.toPrecision(4)) - Number(b.toPrecision(4)), 1e-9, t);
  }));
});

/** Interpolation nach Lagrange, unabhängig vom Newton-Schema. */
const lagrange = (ps: readonly [number, number][], x: number) => ps.reduce((s, [a, y], i) => s + ps.reduce((p, [b], j) => (i === j ? p : (p * (x - b)) / (a - b)), y), 0);
describe('Kurven', () => {
  it('Newton-Schema trifft alle Punkte', () => each('newton-scheme', [1, 2, 3, 4], (t, c) => {
    const ps = pts(t); expect(c).toHaveLength(ps.length);
    for (const x of [-3.3, 0.7, 5.1]) near(c.reduce((s, k, i) => s + k * ps.slice(0, i).reduce((p, [a]) => p * (x - a), 1), 0), lagrange(ps, x), 1e-6, t);
  }));
  it('Newton-Form: Wert, Ausmultiplizieren, vierter Punkt', () => {
    each('newton-value', [2, 3], (t, [v]) => { const [f, x] = maths(t); near(v!, at(f!.replace('p(x)=', ''), num(x!.replace('x=', ''))), 1e-9, t); });
    each('newton-value', [4], (t, [a, b, c]) => { for (const x of [-2, 1, 3]) near(a! * x * x + b! * x + c!, at(maths(t)[0]!.replace('p(x)=', ''), x), 1e-9, t); });
    each('newton-value', [5], (t, [c]) => { const [p, x4] = [maths(t)[0]!.replace('p(x)=', ''), pts(t)[0]!]; const tail = maths(t)[1]!.replace('p(x)+c_3\\cdot ', ''); near(at(p, x4[0]) + c! * at(tail, x4[0]), x4[1], 1e-9, t); });
  });
  it('Spline: Höhe, Steigung und Krümmung stimmen an der Naht', () => {
    const h = 1e-3;
    each('spline-joint', [1, 2, 4], (t, v, l) => {
      const f = maths(t)[0]!.replace('s_1(x)=', ''); const X = num(maths(t)[1]!.replace('x=', '')); const [p, q, r] = [X - h, X, X + h].map((x) => at(f, x)) as [number, number, number];
      near(v[0]!, q, 1e-9, t); near(v[1]!, (r - p) / (2 * h), 1e-4, t); if (l === 4) near(2 * v[2]!, (r - 2 * q + p) / h ** 2, 1e-3, t);
    });
    each('spline-joint', [3], (t, [v, s]) => { const f = maths(t)[1]!.replace('s_2(x)=', ''); const x = num(maths(t)[2]!.replace('x=', '')); near(v!, at(f, x), 1e-9, t); near(s!, (at(f, x + h) - at(f, x - h)) / (2 * h), 1e-4, t); });
  });
  it('Sprung, Knick oder glatt: Die richtige Antwort passt zu den Formeln', () => {
    const h = 1e-3;
    for (const d of [1, 2, 3]) for (let i = 0; i < 60; i++) {
      const e = make('spline-check', d, i * 91 + d); const [X, a, b] = maths(clean(e.instruction)); const x = num(X!.replace('x=', '')); const [f, g] = [a!.replace('s_1(x)=', ''), b!.replace('s_2(x)=', '')];
      const D = (k: string) => { const [p, q, r] = [x - h, x, x + h].map((u) => at(k, u)) as [number, number, number]; return [q, (r - p) / (2 * h), (r - 2 * q + p) / h ** 2] as const; };
      const [L, R] = [D(f), D(g)]; const k = L.findIndex((v, j) => Math.abs(v - R[j]!) > 0.5);
      const right = e.choice!.options.find((o) => o.correct)!; expect(right.text, e.instruction).toContain(['Sprung', 'Knick', 'ruckartig'][k] ?? 'passen');
    }
  });
  it('Natürlicher Spline: Die Energie der Latte ist am kleinsten', () => each('spline-natural', [4, 5], (t, [M, second], l) => {
    const p = pts(t); const h = p[1]![0] - p[0]![0]; const y = p.map((q) => q[1]);
    // Kubisch links: Krümmung 0 → M linear, rechts gespiegelt; Steigungen an der Mitte müssen gleich sein.
    const left = (x: number) => (M! * x ** 3) / (6 * h) + ((y[1]! - y[0]!) / h - (M! * h) / 6) * x + y[0]!;
    const right = (x: number) => (M! * (h - x) ** 3) / (6 * h) + ((y[2]! - y[1]!) / h + (M! * h) / 6) * x + y[1]! - (M! * h * h) / 6;
    const e = 1e-4; const [sl, sr] = [(left(h) - left(h - e)) / e, (right(e) - right(0)) / e];
    near(sl, sr, 1e-2, t); near(left(h), y[1]!, 1e-9, t); near(right(h), y[2]!, 1e-9, t);
    near(second!, l === 4 ? sl : left(h / 2), l === 4 ? 1e-2 : 1e-6, t);
  }));
  it('Ausgleichsgerade: Jede kleine Drehung oder Verschiebung macht es schlechter', () => {
    each('fit-line', [1], (t, [x, y]) => { const p = pts(t); near(x!, p.reduce((s, q) => s + q[0], 0) / p.length, 0.001, t); near(y!, p.reduce((s, q) => s + q[1], 0) / p.length, 0.001, t); });
    each('fit-line', [2, 3, 4], (t, [m, b]) => { const p = pts(t); const Q = (u: number, v: number) => p.reduce((s, [x, y]) => s + (y - u * x - v) ** 2, 0); for (const [u, v] of [[0.05, 0], [-0.05, 0], [0, 0.05], [0, -0.05], [0.05, -0.1], [-0.05, 0.1]] as const) expect(Q(m! + u, b! + v), t).toBeGreaterThan(Q(m!, b!)); });
    each('fit-line', [5], (t, [m, b]) => { const n = Number(/Aus (\d+)/.exec(t)![1]); const [sx, sy, sxy, sxx] = maths(t).slice(0, 4).map((q) => num(q.split('=')[1]!)) as [number, number, number, number]; near(m! * sx + b! * n, sy, 0.02, t); near(m! * sxx + b! * sx, sxy, 0.05, t); });
  });
  it('Quadratsummen und Abstände', () => {
    each('fit-residual', [1], (t, v) => { const g = maths(t)[0]!.replace('y=', ''); pts(t).forEach(([x, y], i) => near(v[i]!, y - at(g, x), 1e-9, t)); });
    each('fit-residual', [2, 3], (t, v) => maths(t).slice(0, 2).forEach((g, i) => near(v[i]!, pts(t).reduce((s, [x, y]) => s + (y - at(g.replace('y=', ''), x)) ** 2, 0), 1e-9, t)));
  });
  it('Zurück zur Kurve', () => {
    each('log-line', [1, 2], (t, [a, b]) => { const [, bb, la] = new RegExp(`y=(${NUM})\\\\cdot .*?([+-]\\d+(?:,\\d+)?)$`).exec(maths(t)[3]!) ?? []; near(Math.log(a!), num(la!), 0.01, t); near(b!, num(bb!), 1e-9, t); });
    each('log-line', [3, 4], (t, [a, b], l) => { for (const [x, y] of pts(t)) { const f = l === 3 ? a! * Math.exp(b! * x) : a! * x ** b!; near(Math.log(f), Math.log(y), 0.06, t); } });
    each('fit-origin', [2, 3, 5], (t, [up, down, k], l) => { const p = pts(t).map(([x, y]) => [l === 2 ? x : x * x, y] as const); near(up! / down!, k!, 0.006, t); const Q = (c: number) => p.reduce((s, [u, y]) => s + (y - c * u) ** 2, 0); expect(Q(up! / down!)).toBeLessThan(Math.min(Q(up! / down! + 0.02), Q(up! / down! - 0.02))); });
  });
});

type F = (x: number, y: number) => number;
const problem = (t: string): { f: F; x: number; y: number; h: number; n: number } => { const M = maths(t); const [, x, y] = /^y\((-?[\d,]+)\)=(-?[\d,]+)$/.exec(M[1]!)!; return { f: (u, v) => at(M[0]!.replace("y'=", ''), u, v), x: num(x!), y: num(y!), h: num(M.find((q) => /^h=/.test(q))!.slice(2)), n: / drei Schritte/.test(t) ? 3 : / zwei Schritte/.test(t) ? 2 : 1 }; };
/** Runge-Kutta-Verfahren aus seiner Tabelle (Butcher), für Euler, Heun und RK4 gleich. */
const TABLE = { euler: { a: [[]], b: [1], c: [0] }, heun: { a: [[], [1]], b: [0.5, 0.5], c: [0, 1] }, rk4: { a: [[], [0.5], [0, 0.5], [0, 0, 1]], b: [1 / 6, 1 / 3, 1 / 3, 1 / 6], c: [0, 0.5, 0.5, 1] } };
const step = (kind: keyof typeof TABLE, f: F, x: number, y: number, h: number) => { const { a, b, c } = TABLE[kind]; const k: number[] = []; c.forEach((ci, i) => k.push(f(x + ci * h, y + h * (a[i] as number[]).reduce((s, w, j) => s + w * k[j]!, 0)))); return { k, y: y + h * b.reduce((s, w, i) => s + w * k[i]!, 0) }; };
describe('Schritt für Schritt', () => {
  it('Ableitungen aus Messwerten', () => {
    each('diff-central', [1, 2, 3], (t, v, l) => { const p = maths(t).slice(0, 3).map((q) => { const [, x, y] = /f\((.*?)\)=(.*)/.exec(q)!; return [num(x!), num(y!)] as const; }); const s = (i: number, j: number) => (p[j]![1] - p[i]![1]) / (p[j]![0] - p[i]![0]); near(v.at(-1)!, s(0, 2), 1e-6, t); if (l > 1) near(v[0]!, s(1, 2), 1e-6, t); });
    each('diff-second', [2, 3, 4], (t, [, a]) => { const h = /jede Sekunde/.test(t) ? 1 : num(/alle ([\d,]+)/.exec(t)![1]!); const [p, q, r] = nums(/bei (.*?) m\. Schätz/.exec(t)![1]!) as [number, number, number]; near(a!, ((r - q) / h - (q - p) / h) / h, 1e-6, t); });
  });
  it('Simpson: Lagrange-Parabeln, exakt integriert', () => {
    each('simpson', [2], (t, [T, S]) => { const f = maths(t)[0]!.replace('f(x)=', ''); const X = Number(/von 0 bis (\d+)/.exec(t)![1]); const N = 2000; let I = 0; for (let i = 0; i < N; i++) I += (at(f, ((i + 0.5) * X) / N) * X) / N; near(S!, I, 0.006, t); near(T!, ((at(f, 0) + 2 * at(f, X / 2) + at(f, X)) * X) / 4, 0.006, t); });
    each('simpson', [3, 4, 5], (t, [S]) => { const h = num(/alle ([\d,]+) m/.exec(t)![1]!); const v = nums(/gemessen: (.*?) \(/.exec(t)![1]!); expect(v.length % 2).toBe(1); let I = 0; for (let i = 0; i + 2 < v.length; i += 2) { const p = [[0, v[i]!], [1, v[i + 1]!], [2, v[i + 2]!]] as [number, number][]; for (let k = 0; k < 400; k++) I += (lagrange(p, (k + 0.5) / 200) * h) / 200; } near(S!, I, 0.01, t); });
  });
  it('Trapezregel: Summe der einzelnen Trapeze', () => { const seen = new Set<number>(); each('trapezoid', [1, 2, 3, 4], (t, v, l) => { const h = /(jede|jeden) /.test(t) && !/alle [\d,]+/.test(t) ? 1 : num(/alle ([\d,]+)/.exec(t)?.[1] ?? '1'); const list = /: ([-\d,; ?]+)[.(\s]/.exec(t)?.[1]; if (!list) throw new Error(t); const w = list.split(';').map((q) => q.trim()); const area = (u: number[]) => u.slice(1).reduce((s, y, i) => s + ((y + u[i]!) / 2) * h, 0);
    if (w.includes('?')) near(area(w.map((q) => (q === '?' ? v[0]! : num(q)))), num(/ergab ([\d,]+)/.exec(t)![1]!), 1e-6, t); else expect([area(w.map(num)), area(w.map(num)) / (h * (w.length - 1))].some((a) => v.some((b) => Math.abs(a - b) < 0.006)), `${t} ${v.join()}`).toBe(true); seen.add(l); }); expect(seen.size).toBeGreaterThan(2); });
  it('Euler, Heun und Runge-Kutta nach der Butcher-Tabelle', () => {
    each('euler-steps', [1, 2, 3, 4, 5], (t, v) => { const q = problem(t); if (q.n === 1) { const s = step('euler', q.f, q.x, q.y, q.h); near(v[0]!, s.k[0]!, 1e-4, t); near(v[1]!, s.y, 1e-4, t); return; } let y = q.y; for (let i = 0; i < q.n; i++) { y = step('euler', q.f, q.x + i * q.h, y, q.h).y; near(v[i]!, y, 2e-4, t); } });
    each('heun-step', [2, 3], (t, v) => { const q = problem(t); const s = step('heun', q.f, q.x, q.y, q.h); [...s.k, s.y].forEach((w, i) => near(v[i]!, w, 1e-4, t)); });
    each('heun-step', [4, 5], (t, v) => { const q = problem(t); let y = q.y; v.forEach((w, i) => { y = step('heun', q.f, q.x + i * q.h, y, q.h).y; near(w, y, 2e-4, t); }); });
    each('rk-step', [3, 4, 5], (t, v) => { const q = problem(t); const s = step('rk4', q.f, q.x, q.y, q.h); [...s.k, s.y].forEach((w, i) => near(v[i]!, w, 2e-4, t)); });
  });
  it('Die Ordnungen stimmen: halber Schritt, Fehler 2-, 4- und 16-mal kleiner', () => {
    const err = (kind: keyof typeof TABLE, n: number) => { let y = 1; for (let i = 0; i < n; i++) y = step(kind, (_, v) => -v, i / n, y, 1 / n).y; return Math.abs(y - Math.exp(-1)); };
    for (const [k, f] of [['euler', 2], ['heun', 4], ['rk4', 16]] as const) near(err(k, 20) / err(k, 40), f, f * 0.08, k);
  });
});

describe('Labor und Schemata', () => {
  it('Die beste Gerade ist wirklich die beste', () => {
    for (const last of [0, 2.5, 5, 7]) { const { m, b } = best(last); for (const [u, v] of [[0.01, 0], [-0.01, 0], [0, 0.01], [0, -0.01]] as const) expect(squares(m + u, b + v, last)).toBeGreaterThan(squares(m, b, last)); }
    for (const m of [-1, 0, 0.8, 2]) for (const b of [0, 1.5, 5]) for (const last of [0, 7]) for (const s of bestLineLab.scene({ m, b, last }).shapes) if (s.type === 'segment') expect(Math.max(s.x1, s.x2)).toBeLessThanOrEqual(360);
  });
  const mine = SCHEMES.filter((s) => s.district === 'nu');
  it('Jeder Skill hat ein Schema, eines ist geschenkt', () => {
    expect(DISTRICTS.some((d) => d.id === 'nu')).toBe(true);
    for (const s of NU_SKILLS) expect(mine.some((x) => x.skills.includes(s.id)), s.id).toBe(true);
    expect(mine.filter((s) => s.price === 0)).toHaveLength(1);
  });
  it('Die Beispiele laufen bis zum Ergebnis durch', () => {
    const want: Record<string, string> = { 'how-far-off': '0,2, relativ 0,4 %', 'bit-box': '0,09375', 'error-budget': '4 %', 'newton-triangle': '4,75', 'smooth-joint': '1 + 2', 'four-means': 'y = 0,8 · x + 1,5', 'iron-the-curve': '5 · e^(0,6931x)', 'ask-the-neighbours': 'Steigung 4, zweite Ableitung 2', 'roofs-over-strips': 'Trapez 22, Simpson 21,3333', 'try-then-go': '0,625', 'four-scouts': '0,6068' };
    for (const s of mine.filter((x) => want[x.id])) {
      const v = Object.fromEntries(s.inputs.map((i) => [i.key, i.example])) as Parameters<typeof s.result>[0];
      expect(s.problem?.(v), s.id).toBeUndefined();
      const done: string[] = []; for (let i = 0; i < 20; i++) { const f = s.next(v, done as never); if (!f || (Array.isArray(f) && !f.length)) break; const g = (Array.isArray(f) ? f[0] : f) as { want: number }; expect(Number.isFinite(g.want), s.id).toBe(true); done.push(String(g.want)); }
      expect(done.length, s.id).toBeGreaterThan(1); expect(s.result(v, done), s.id).toContain(want[s.id]!); expect(s.useOf!(v)!.length).toBeGreaterThan(30);
    }
  });
});

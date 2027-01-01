/** Rechnet die Matrixaufgaben unabhängig nach: gelesen wird nur der Aufgabentext, geprüft wird durch Einsetzen. */
import { describe, expect, it } from 'vitest';
import { createRng } from '@core/learning/generator/rng';
import { checkFree } from '@core/learning/free-form';
import { checkRow, goalReached, nextRowStep, swapRows } from '@core/learning/row-work';
import type { DifficultyLevel, ScratchpadExercise } from '@core/learning/types';
import { inverse, rref } from '@core/math/matrix';
import { SCHEMES, answerOk, schemeById } from '@core/city';
import { show } from '@core/city/scheme-kit';
import { MX_GENERATORS, mxNumberPolicy } from './generators';
import { areaText, fixedDirections } from './labs/warp';
import { MX_SKILLS } from './skills';

type A = number[][];
const make = (slug: string, d: number, seed: number): ScratchpadExercise => MX_GENERATORS.find((x) => x.id === `mx.${slug}`)!.generate({ rng: createRng(seed), mode: 'scratchpad', difficulty: d as DifficultyLevel, policy: mxNumberPolicy(d as DifficultyLevel) }) as ScratchpadExercise;
const num = (s: string): number => Number(s.replaceAll('−', '-').replace('{,}', '.').replace(',', '.').replace(/^(-?)\\frac\{(\d+)\}\{(\d+)\}$/, (_, g: string, a: string, b: string) => g + String(Number(a) / Number(b))));
const mats = (t: string): A[] => [...t.matchAll(/\\begin\{pmatrix\}(.*?)\\end\{pmatrix\}/g)].map((m) => m[1]!.split('\\\\').map((r) => r.split('&').map(num)));
const col = (m: A): number[] => m.map((r) => r[0]!);
const pts = (t: string): number[][] => [...t.matchAll(/\((−?[\d,]+(?:\s\|\s−?[\d,]+)+)\)/g)].map((m) => m[1]!.split(/\s\|\s/).map(num));
const nums = (t: string): number[] => (t.replaceAll('{,}', ',').match(/[−-]?\d+(?:,\d+)?/g) ?? []).map(num);
// eigene Rechenhelfer, absichtlich anders als in core/math/matrix
const times = (a: A, b: A): A => { const out: A = []; for (let i = 0; i < a.length; i++) { out.push([]); for (let j = 0; j < b[0]!.length; j++) { let s = 0; for (let k = 0; k < b.length; k++) s += a[i]![k]! * b[k]![j]!; out[i]!.push(s); } } return out; };
const flip = (a: A): A => a[0]!.map((_, j) => a.map((r) => r[j]!));
/** Determinante als Summe über alle Vertauschungen. */
const perm = (a: A): number => { const go = (rows: number[], i: number): number => rows.reduce((s, c, k) => s + (k % 2 ? -1 : 1) * a[i]![c]! * (i + 1 === a.length ? 1 : go(rows.filter((x) => x !== c), i + 1)), 0); return go(a.map((_, i) => i), 0); };
const pick = (n: number, k: number): number[][] => (k === 0 ? [[]] : n < k ? [] : [...pick(n - 1, k), ...pick(n - 1, k - 1).map((x) => [...x, n - 1])]);
/** Rang als Größe der größten Teilmatrix mit Determinante ungleich 0. */
const rk = (a: A): number => { for (let k = Math.min(a.length, a[0]!.length); k > 0; k--) for (const r of pick(a.length, k)) for (const c of pick(a[0]!.length, k)) if (Math.abs(perm(r.map((i) => c.map((j) => a[i]![j]!)))) > 1e-7) return k; return 0; };
const one = (n: number): A => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_x, j) => (i === j ? 1 : 0)));
const near = (a: number, b: number, tol: number, why: string) => expect(Math.abs(a - b), `${why}: ${a} statt ${b}`).toBeLessThanOrEqual(tol + 1e-9);
const same = (a: A, b: A, why: string, tol = 1e-7) => { expect(a.length, why).toBe(b.length); a.forEach((r, i) => r.forEach((x, j) => near(x, b[i]![j]!, tol, why))); };
const dot = (a: number[], b: number[]) => a.reduce((s, x, i) => s + x * b[i]!, 0);
/** Antwort als Matrix, Zeilen wie auf dem Bildschirm. */
const answer = (e: ScratchpadExercise): A => e.table!.cells.map((r) => r.map((x) => { if (!('answer' in x)) throw new Error('leer'); return x.answer.num / x.answer.den; }));
const levels = (slug: string) => [1, 2, 3, 4, 5].filter((l) => MX_GENERATORS.find((x) => x.id === `mx.${slug}`)!.difficulties.includes(l as DifficultyLevel));
const each = (slug: string, run: (t: string, v: A, l: number, e: ScratchpadExercise) => void, only?: readonly number[]) => { for (const d of only ?? levels(slug)) for (let i = 0; i < 60; i++) { const e = make(slug, d, i * 137 + d); run(e.instruction, e.table ? answer(e) : [], d, e); } };
const right = (e: ScratchpadExercise) => e.choice!.options.find((o) => o.correct)!.text;
const choices = (slug: string, run: (t: string, a: string, l: number) => void) => { for (const d of levels(slug)) for (let i = 0; i < 80; i++) { const e = make(slug, d, i * 91 + d); run(e.instruction, right(e), d); } };
const R = Math.PI / 180;
/** Gleichungen „3x-2y+z=5“ aus dem Text als Zeilen mit rechter Seite. */
const system = (t: string, names = 'xyz'): A => { const eqs = [...t.matchAll(/\\\(([-+\dxyz{},]+)=(-?\d+)\\\)/g)].filter((m) => /[xyz]/.test(m[1]!)); const used = [...names].filter((n) => eqs.some((m) => m[1]!.includes(n))); return eqs.map((m) => [...used.map((n) => { const q = new RegExp(`([-+]?)(\\d*)${n}`).exec(m[1]!); return q ? Number(`${q[1]}${q[2] || 1}`) : 0; }), num(m[2]!)]); };

describe('Rechnen mit Matrizen', () => {
  it('Produkte und Transponierte', () => {
    each('mat-vec', (t, v, l) => { const [m, x, b] = mats(t) as [A, A, A]; if (l < 4) return same(v, times(m, x), t); if (b) same(times(m.map((r) => r.map((q) => (Number.isNaN(q) ? v[0]![0]! : q))), x.map((r) => r.map((q) => (Number.isNaN(q) ? v[0]![0]! : q)))), b, t); });
    each('mat-mul', (t, v, l) => { const [a, b] = mats(t) as [A, A]; if (l < 5) return same(v, times(a, b), t); const [i, j] = [num(/Zeile (\d)/.exec(t)![1]!) - 1, num(/Spalte (\d)/.exec(t)![1]!) - 1]; same([v.flat()], [[times(a, b)[i]![j]!, times(b, a)[i]![j]!]], t); });
    each('transpose', (t, v) => same(flip(v), mats(t)[0]!, t), [2, 3]);
    each('transpose', (t, v) => { const q = v.flat(); let k = 0; const full = mats(t)[0]!.map((r) => r.map((x) => (Number.isNaN(x) ? q[k++]! : x))); same(full, flip(full), t); }, [4]);
    each('transpose', (t, v) => { const k = num(/\\\((\d)\\cdot X/.exec(t)![1]!); const [b, c] = mats(t) as [A, A]; same(v.map((r, i) => r.map((x, j) => k * x + b[i]![j]!)), flip(c), t); }, [5]);
    each('add', (t, v, l) => { const [a, b] = mats(t) as [A, A]; const q = /\\\((-?)(\d?)(?:\\cdot )?A([-+])(\d?)/.exec(t)!; const [p, k] = [Number(`${q[1]}${q[2] || 1}`), Number(`${q[3]}${q[4] || 1}`)]; if (l < 4) same(v, a.map((r, i) => r.map((x, j) => p * x + k * b[i]![j]!)), t); });
  });
  it('Stücklisten: Zählen ohne Matrix', () => each('parts', (t, v) => {
    const rows = [...t.matchAll(/: (\d+) je Baugruppe P und (\d+) je Baugruppe Q/g)].map((m) => [num(m[1]!), num(m[2]!)]);
    const two = /besteht aus (\d+) P und (\d+) Q, eines vom Typ 2 aus (\d+) P und (\d+) Q. Bestellt sind (\d+) Geräte? vom Typ 1 und (\d+)/.exec(t);
    const [p, q] = two ? (() => { const [a, b, c, d, m, n] = two.slice(1).map(Number) as [number, number, number, number, number, number]; return [a * m + c * n, b * m + d * n]; })() : /(\d+) Baugruppen P und (\d+) Baugruppen Q/.exec(t)!.slice(1).map(Number);
    same(v, rows.map((r) => [r[0]! * p! + r[1]! * q!]), t);
  }));
  it('Größen', () => choices('mul-size', (t, a) => { const [r, s, u, w] = nums(t) as [number, number, number, number]; expect(a, t).toBe(s === u ? `\\(${r}\\times ${w}\\)` : 'Das geht nicht'); }));
});

describe('Gleichungssysteme', () => {
  it('Lösungen erfüllen jede Gleichung', () => {
    each('gauss', (t, v) => { const s = system(t); expect(s.length, t).toBe(v.length); for (const r of s) near(dot(r.slice(0, -1), v.flat()), r.at(-1)!, 1e-9, t); });
    each('to-matrix', (t, v) => same(v, system(t), t));
    each('row-step', (t, v) => { const [m] = mats(t) as [A]; const q = /(\d*)(?:\\cdot )?\\text\{II\}([-+])(\d*)(?:\\cdot )?\\text\{I\}/.exec(t)!; const [f, k] = [Number(q[1] || 1), Number(`${q[2]}${q[3] || 1}`)]; const row = m[1]!.map((x, j) => f * x + k * m[0]![j]!); expect(row[0]).toBe(0); same([v.flat()], [row], t); });
  });
  it('Lösbarkeit über Teildeterminanten', () => {
    choices('solutions', (t, a) => { const m = mats(t)[0]!; const [r, s, n] = [rk(m.map((x) => x.slice(0, -1))), rk(m), m[0]!.length - 1]; expect(a, t).toContain(r < s ? 'Keine' : r === n ? 'Genau eine' : 'Unendlich'); });
    each('rank', (t, v) => near(v[0]![0]!, rk(mats(t)[0]!), 0, t));
    each('dimension', (t, v) => { const k = rk(mats(t).map(col)); same([v.flat()], [[k, mats(t).length - k]], t); });
    each('kernel-dim', (t, v) => { const m = mats(t)[0]!; same([v.flat()], [[rk(m), m[0]!.length - rk(m)]], t); }, [3, 4]);
    choices('span', (t, a) => expect(a, t).toBe(['Eine Gerade', 'Eine Ebene', 'Der ganze Raum'][rk(pts(t)) - 1]));
    for (const d of levels('independent')) for (let i = 0; i < 80; i++) { const e = make('independent', d, i * 91 + d); const m = mats(e.instruction).map(col); expect(right(e).startsWith('Ja'), e.instruction).toBe(rk(m) === m.length); }
  });
  it('Parameter', () => {
    each('solvable', (t, v) => { const [p, q] = system(t.replace(/a\\cdot /, '')) as [number[], number[]]; const a = v[0]![0]!; near(p[0]! * a - p[1]! * q[0]!, 0, 1e-9, t); expect(Math.abs(p[0]! * q[2]! - q[0]! * p[2]!), t).toBeGreaterThan(0); }, [3]);
    each('solvable', (t, v) => { const [b, c] = [/x\+?(-?\d*)y/.exec(t)![1]!, /(-?\d+)x\+a/.exec(t)?.[1] ?? '1']; const k = (b === '' ? 1 : b === '-' ? -1 : Number(b)) * Number(c); for (const a of v.flat()) near(a * a, k, 1e-9, t); expect(v.flat()[0]!).toBeLessThan(v.flat()[1]!); }, [4]);
    each('dependent-k', (t, v) => { const m = mats(t).map(col); const q = /k-(\d)/.exec(t); const full = (k: number) => m.map((r) => r.map((x) => (Number.isNaN(x) ? k - (q ? Number(q[1]) : 0) : x))); expect(rk(full(v[0]![0]!)), t).toBeLessThan(m.length); expect(rk(full(v[0]![0]! + 1))).toBe(m.length); }, [3, 4]);
    each('combination', (t, v) => { const [a, b, c] = mats(t) as [A, A, A]; same(a.map((r, i) => [v.flat()[0]! * r[0]! + v.flat()[1]! * b[i]![0]!]), c, t); });
    each('coordinates', (t, v) => { const m = mats(t); const y = v.flat(); const c = m.at(-1)!; if (y.length === m.length - 1) same(c.map((_, i) => [m.slice(0, -1).reduce((s, b, k) => s + y[k]! * b[i]![0]!, 0)]), c, t); });
  });
});

describe('Inverse und Abbildungen', () => {
  it('Inverse mal Matrix ist die Einheitsmatrix', () => {
    each('inverse2', (t, v) => same(times(mats(t)[0]!, v), one(2), t), [2, 3]);
    each('inverse2', (t, v) => { const [m, b] = mats(t) as [A, A]; same(times(m, v), b, t); }, [5]);
    each('gauss-jordan', (t, v) => same(times(mats(t)[0]!, v), one(3), t));
    each('inverse-check', (t, v) => { const [a, b] = mats(t) as [A, A]; same(v, times(a, b), t); }, [3]);
    each('inverse-check', (t, v) => { const [a, b] = mats(t) as [A, A]; same(times(v, times(b, a)), one(2), t); }, [4]);
    each('inverse2', (t, v) => { const m = mats(t)[0]!.map((r) => r.map((x) => (Number.isNaN(x) ? v[0]![0]! : x))); near(perm(m), 0, 1e-9, t); }, [4]);
  });
  it('Drehen: Abstand bleibt, Winkel stimmt', () => each('rotate', (t, v) => {
    const P = pts(t); const c = P[1] ?? [0, 0]; const w = num(/um (\d+)°/.exec(t)![1]!); const u = [P[0]![0]! - c[0]!, P[0]![1]! - c[1]!]; const q = [v.flat()[0]! - c[0]!, v.flat()[1]! - c[1]!];
    const turn = /im Uhrzeigersinn/.test(t) ? -w : w; const to = Math.atan2(u[1]!, u[0]!) + turn * R; const n = Math.hypot(...u); near(q[0]!, n * Math.cos(to), 0.006, t); near(q[1]!, n * Math.sin(to), 0.006, t);
  }));
  it('Homogene Koordinaten und zusammengesetzte Abbildungen', () => {
    each('homogeneous', (t, v) => { const m = mats(t)[0]!; const [x, y] = pts(t)[0]!; same(v, times(m, [[x!], [y!], [1]]).slice(0, v.length), t); }, [4]);
    each('homogeneous', (t, v) => { const [a, b] = pts(t)[0]!; const w = num(/um (\d+)°/.exec(t)![1]!) * R; for (const [x, y] of [[0, 0], [1, 0], [2, -3]] as const) { const [p, q] = [x + a!, y + b!]; same(times(v, [[x], [y], [1]]), [[p * Math.cos(w) - q * Math.sin(w)], [p * Math.sin(w) + q * Math.cos(w)], [1]], t); } }, [5]);
    const act = (s: string) => ([x, y]: readonly [number, number]): readonly [number, number] => { const w = /um (\d+)°/.exec(s); if (w) { const a = Number(w[1]) * R * (/ im Uhrzeigersinn/.test(s) ? -1 : 1); return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]; } const f = /das (\d+)-Fache/.exec(s); if (f) { const k = Number(f[1]); return /schert/.test(s) ? [x + k * y, y] : /x-Richtung/.test(s) ? [k * x, y] : [k * x, k * y]; } if (/projiziert/.test(s)) return [x, 0]; if (/x-Achse/.test(s)) return [x, -y]; if (/y-Achse/.test(s)) return [-x, y]; if (/y = x/.test(s)) return [y, x]; if (/y = −x/.test(s)) return [-y, -x]; throw new Error(s); };
    each('map-matrix', (t, v) => { const [a, b] = t.split('der zweite') as [string, string]; for (const p of [[1, 0], [2, 5]] as const) same(times(v, [[p[0]], [p[1]]]), act(b.split('Welche')[0]!)(act(a.split('Der erste')[1]!)(p)).map((x) => [x]), t); }, [4]);
    each('map-matrix', (t, v) => { const P = pts(t); same(times(v, [[P[0]![0]!], [P[0]![1]!]]), P[1]!.map((x) => [x]), t); }, [2]);
  });
});

describe('Determinante und Kern', () => {
  it('Determinanten über alle Vertauschungen', () => {
    each('det', (t, v) => near(v[0]![0]!, perm(mats(t).at(-1)!), 1e-9, t), [1, 2, 3, 4]);
    each('det', (t, v) => near(perm(mats(t)[0]!.map((r) => r.map((x) => (Number.isNaN(x) ? v[0]![0]! : x)))), num(/Determinante (−?\d+)/.exec(t)![1]!), 1e-9, t), [5]);
    each('det-expand', (t, v) => near(v[0]![0]!, perm(mats(t)[0]!), 1e-9, t));
  });
  it('Regeln an Beispielmatrizen mit genau diesen Determinanten', () => {
    each('det-rules', (t, v) => { const n = num(/eine (\d)×/.exec(t)![1]!); const d = num(/det A=(-?\d+)/.exec(t)![1]!); const m = one(n); m[0]![0] = d; m[0]![1] = 4; near(v[0]![0]!, perm(m.map((r) => r.map((x) => x * num(/mit (\d+) gestreckt/.exec(t)![1]!)))), 1e-9, t); }, [2]);
    each('det-rules', (t, v) => { const [a, b] = [num(/det A=(-?\d+)/.exec(t)![1]!), num(/det B=(-?\d+)/.exec(t)![1]!)]; const k = num(/det\((-?\d+)\\cdot A/.exec(t)![1]!); const n = num(/beide (\d)/.exec(t)![1]!); const [p, q] = [one(n), one(n)]; p[0]![0] = a; q[1]![1] = b; q[0]![1] = 3; near(v[0]![0]!, perm(times(p.map((r) => r.map((x) => k * x)), inverse(q)!)), 1e-6, t); }, [4]);
  });
  it('Kern: wird null, selbst nicht null', () => {
    each('kernel', (t, v) => { const m = mats(t)[0]!; expect(v.flat().some((x) => x !== 0)).toBe(true); if (v[0]!.length === 1) same(times(m, v), m.map(() => [0]), t); });
    choices('kernel-read', (t, a) => { const k = 2 - rk(mats(t)[0]!); expect(a, t).toContain(['Nur der Nullpunkt', 'Gerade', 'Alle'][k]); });
  });
  it('Gram-Schmidt: senkrecht, und b lässt sich wieder zusammensetzen', () => {
    each('gs-step', (t, v) => { const [a, b] = mats(t).map(col) as [number[], number[]]; const w = v.flat(); near(dot(a, w), 0, 1e-9, t); near(rk([a, b.map((x, i) => x - w[i]!)]), 1, 1, t); near(perm([[dot(a, a), dot(a, b.map((x, i) => x - w[i]!))], [dot(a, b.map((x, i) => x - w[i]!)), dot(b.map((x, i) => x - w[i]!), b.map((x, i) => x - w[i]!))]]), 0, 1e-6, t); });
    each('gs-full', (t, v) => { const [a] = mats(t).map(col) as [number[]]; const [p, q] = flip(v) as [number[], number[]]; near(dot(p, p), 1, 1e-9, t); near(dot(q, q), 1, 1e-9, t); near(dot(p, q), 0, 1e-9, t); near(dot(p, a), Math.hypot(...a), 1e-9, t); }, [3, 4]);
    each('gs-full', (t, v) => { const [a, b] = mats(t).map(col) as [number[], number[]]; near(dot(a, v.flat()), 0, 1e-9, t); near(dot(b, v.flat()), 0, 1e-9, t); expect(Math.hypot(...v.flat())).toBeGreaterThan(0); }, [5]);
  });
});

describe('Eigenwerte und Zerlegungen', () => {
  const minusL = (m: A, l: number): A => m.map((r, i) => r.map((x, j) => (i === j ? x - l : x)));
  it('Eigenwerte machen A − λE platt', () => {
    each('eigenvalues', (t, v) => { const m = mats(t)[0]!; if (!m.flat().some(Number.isNaN)) for (const l of v.flat()) near(perm(minusL(m, l)), 0, 0.2, t); });
    choices('eigen-read', (t, a) => { const m = mats(t)[0]!; const l = nums(a); if (l.length === 2) for (const x of l) near(perm(minusL(m, x)), 0, 1e-9, t); });
  });
  it('Eigenvektoren bleiben auf ihrer Linie', () => {
    each('eigenvector', (t, v) => { const m = mats(t)[0]!; const w = v.map((r) => [r[0]!]); if (w.length !== m.length) return; const out = times(m, w).flat(); near(rk([out, w.flat()]), 1, 0, t); expect(w.flat().some((x) => x !== 0)).toBe(true); });
    each('diagonal-parts', (t, v) => { const m = mats(t)[0]!; const ls = [...t.matchAll(/Eigenwert (−?\d+)|zu (−?\d+) die/g)].map((x) => num(x[1] ?? x[2]!)); flip(v).forEach((w, k) => same(times(m, w.map((x) => [x])), w.map((x) => [ls[k]! * x]), t)); expect(perm(v)).not.toBe(0); });
    choices('diagonalizable', (t, a) => { const m = mats(t)[0]!; const D = (m[0]![0]! + m[1]![1]!) ** 2 - 4 * perm(m); expect(a, t).toContain(D > 0 ? 'zwei verschiedene' : D < 0 ? 'nicht reell' : m[0]![1] === 0 && m[1]![0] === 0 ? 'jede' : 'nur eine Richtung'); });
  });
  it('Hohe Potenzen Schritt für Schritt', () => {
    each('power', (t, v) => { const [P, D, Q] = mats(t) as [A, A, A]; same(times(P, Q), one(2), t); const m = times(times(P, D), Q); let p = one(2); for (let i = 0; i < num(/A\^(\d)/.exec(t)![1]!); i++) p = times(p, m); same(v, p, t); }, [3, 4]);
    each('power', (t, v) => { const [m, a, b] = mats(t) as [A, A, A]; const q = /\\vec\{v\}=(-?\d*)(?:\\cdot )?\\begin.*?\\end\{pmatrix\}([-+])(\d*)/.exec(t)!; const k = (s: string) => (s === '' ? 1 : s === '-' ? -1 : Number(s)); let x = a.map((r, i) => [k(q[1]!) * r[0]! + Number(`${q[2]}1`) * k(q[3]!) * b[i]![0]!]); for (let i = 0; i < num(/nach (\d) Takten/.exec(t)![1]!); i++) x = times(m, x); same(v, x, t); }, [5]);
  });
  it('Definitheit: Vorzeichen der Form in vielen Richtungen', () => choices('definite', (t, a) => {
    const m = mats(t)[0]!; const n = m.length; let [lo, hi] = [Infinity, -Infinity];
    for (let i = 0; i <= 180; i += 3) for (let j = 0; j < (n === 2 ? 1 : 360); j += 3) { const x = n === 2 ? [Math.cos(i * R), Math.sin(i * R)] : [Math.sin(i * R) * Math.cos(j * R), Math.sin(i * R) * Math.sin(j * R), Math.cos(i * R)]; const q = dot(x, times(m, x.map((y) => [y])).flat()); lo = Math.min(lo, q); hi = Math.max(hi, q); }
    if (Math.min(Math.abs(lo), Math.abs(hi)) > 0.15) expect(a, t).toContain(lo > 0 ? 'Positiv definit' : hi < 0 ? 'Negativ definit' : 'Indefinit');
  }), 60_000);
  it('Hauptminoren und Grenzwerte', () => {
    each('definite-k', (t, v) => { const m = mats(t)[0]!; near(perm(m.map((r) => r.map((x) => (Number.isNaN(x) ? v[0]![0]! : x)))), 0, 1e-9, t); }, [3]);
    each('definite-k', (t, v) => { const m = mats(t)[0]!; same([v.flat()], [[1, 2, 3].map((k) => perm(m.slice(0, k).map((r) => r.slice(0, k))))], t); }, [4]);
  });
  it('Cholesky: L mal Lᵀ', () => {
    each('cholesky', (t, v) => { const [a, b, c] = v.flat() as [number, number, number]; const L = [[a, 0], [b, c]]; same(times(L, flip(L)), mats(t)[0]!, t); expect(a > 0 && c > 0).toBe(true); }, [2]);
    each('cholesky', (t, v) => { same(times(v, flip(v)), mats(t)[0]!, t); v.forEach((r, i) => expect(r[i]!).toBeGreaterThan(0)); }, [3, 4]);
    each('cholesky', (t, v) => { const [L, b] = mats(t) as [A, A]; same(times(L, v), b, t); }, [5]);
    choices('cholesky-possible', (t, a) => { const m = mats(t)[0]!; expect(a, t).toContain(m[0]![1] !== m[1]![0] ? 'nicht symmetrisch' : m[0]![0]! > 0 && perm(m) > 0 ? 'Ja' : 'Negatives'); });
  });
  it('Singulärwerte: größte und kleinste Streckung im Kreis', () => {
    each('gram-matrix', (t, v) => { const m = mats(t)[0]!; same(v, times(flip(m), m), t); }, [1, 2]);
    each('singular', (t, v) => { const m = mats(t)[0]!; let [lo, hi] = [Infinity, 0]; for (let i = 0; i < 1800; i++) { const s = Math.hypot(...times(m, [[Math.cos((i * R) / 10)], [Math.sin((i * R) / 10)]]).flat()); lo = Math.min(lo, s); hi = Math.max(hi, s); } near(v.flat()[0]!, hi, 0.03, t); near(v.flat()[1]!, lo, 0.05, t); if (v.flat()[2]) near(v.flat()[2]!, hi / lo, 0.02, t); });
  });
});

describe('Gauß-Blatt', () => {
  const m: A = [[1, 2, 8], [3, 1, 9]];
  it('nennt die Umformung', () => {
    expect(checkRow(m, 1, [0, -5, -15])).toEqual({ ok: true, op: 'II − 3 · I' });
    expect(checkRow(m, 1, [6, 2, 18])).toEqual({ ok: true, op: '2 · II' });
    expect(checkRow(m, 0, [-5, 0, -10])).toEqual({ ok: true, op: 'I − 2 · II' });
  });
  it('findet die falsche Spalte, auch rechts vom Strich', () => { const r = checkRow(m, 1, [0, -5, 9]); expect(r.ok).toBe(false); expect(r).toMatchObject({ col: 2 }); });
  it('lehnt ab, was eine Gleichung verliert', () => {
    for (const row of [[0, 0, 0], [1, 2, 8], [2, 4, 16]]) expect(checkRow(m, 1, row).ok, row.join()).toBe(false);
    expect(checkRow([[1, 2], [2, 4]], 1, [0, 0]).ok).toBe(true);
    expect(checkRow(m, 0, [1, 2, 8])).toMatchObject({ ok: false, text: 'Diese Zeile hat sich nicht geändert.' });
  });
  it('Wer nur den Tipps folgt, kommt immer an', () => {
    for (const slug of ['gauss', 'rank', 'gauss-jordan', 'kernel', 'dimension']) each(slug, (t, _v, _l, e) => {
      const w = e.table!.work!; const cols = w.bar ?? w.matrix[0]!.length; let a = w.matrix.map((r) => [...r]); let n = 0;
      while (!goalReached(a, w.goal, cols)) {
        const tip = nextRowStep(a, w.goal, cols); expect(tip, t).toBeDefined(); if (n++ > 25) throw new Error(`hängt: ${t}`);
        const swap = /Tausch Zeile (I+) und (I+)/.exec(tip!); if (swap) { a = swapRows(a, swap[1]!.length - 1, swap[2]!.length - 1); continue; }
        const frac = (s?: string): number => { if (!s) return 1; const [p, q] = s.replace('−', '-').split('/'); return Number(p!.replace(',', '.')) / Number(q ?? 1); };
        const div = /Teil Zeile (I+) durch (−?[\d/,]+)/.exec(tip!); const q = /Rechne (?:([\d/,]+) · )?(I+) ([+−]) (?:([\d/,]+) · )?(I+)\./.exec(tip!);
        const i = (div ? div[1]! : q![2]!).length - 1; const row = div ? a[i]!.map((x) => x / frac(div[2])) : a[i]!.map((x, j) => frac(q![1]) * x + (q![3] === '+' ? 1 : -1) * frac(q![4]) * a[q![5]!.length - 1]![j]!);
        const c = checkRow(a, i, row); expect(c.ok, `${t}\n${tip}\n${JSON.stringify(a)}`).toBe(true); a = a.map((r, k) => (k === i ? row.map((x) => Math.round(x * 1e9) / 1e9 || 0) : r));
      }
      expect(rk(a), t).toBe(rk(w.matrix.map((r) => [...r])));
    });
  }, 60_000);
  it('rref verliert keinen Rang bei Brüchen', () => { for (let s = 1; s < 300; s++) { const r = createRng(s); const a = Array.from({ length: 3 }, () => Array.from({ length: 4 }, () => r.int(-6, 6))); expect(rref(a).pivots.length).toBe(rk(a)); } });
  it('Einheitsvektoren: Vorzeichen frei, Länge nicht', () => {
    const f = { kind: 'multiple', cols: [0], unit: true } as const;
    expect(checkFree(f, [[0.6, 0.8]], [[-0.6, -0.8]])).toBeUndefined(); expect(checkFree(f, [[0.6, 0.8]], [[3, 4]])).toContain('Länge'); expect(checkFree(f, [[0.6, 0.8]], [[0.8, 0.6]])).toContain('Richtung');
  });
});

it('Labor: Fläche und feste Richtungen', () => {
  expect(areaText(0)).toContain('plattgedrückt'); expect(areaText(-1)).toBe('Die Fläche bleibt gleich groß, aber gespiegelt.'); expect(areaText(2.5)).toContain('2,5-mal');
  const e = fixedDirections({ a: 1.5, b: 0.5, c: 0.5, d: 1.5 }); expect(e.map((x) => x.l).sort()).toEqual([1, 2]);
  for (const { l, v } of e) same(times([[1.5, 0.5], [0.5, 1.5]], [[v[0]], [v[1]]]), [[l * v[0]], [l * v[1]]], 'Eigenvektor');
  expect(fixedDirections({ a: 0, b: -1, c: 1, d: 0 })).toHaveLength(0); expect(fixedDirections({ a: 1, b: 1, c: 0, d: 1 })).toHaveLength(1);
});

describe('Rechenschemata', () => {
  const walk = (id: string, raw: Record<string, number | string>) => {
    const s = schemeById(id)!; const v = Object.fromEntries(s.inputs.map((i) => [i.key, raw[i.key] === undefined ? i.empty ?? '' : String(raw[i.key])])); const stop = s.problem?.(v); if (stop) return { stop, text: stop };
    const done: string[] = []; for (let n = 0; n < 80; n++) { const step = s.next(v, done); if (!step) { const text = `${s.result(v, done)} ${s.useOf?.(v) ?? ''}`; expect(text, `${id} ${JSON.stringify(raw)}`).not.toMatch(/NaN|undefined|Infinity/); return { text, done }; }
      expect(`${step.ask} ${step.tip ?? ''}`, id).not.toMatch(/NaN|undefined|Infinity|− −|\+ −/); const w = step.want!; if (step.options) { expect(step.options).toContain(w); done.push(w as string); } else { const a = show(w as number); expect(answerOk(step, a), `${id}: ${step.ask} → ${w}`).toBe(true); done.push(a); } }
    throw new Error(`${id} endet nicht`);
  };
  const rng = createRng(77); const z = (k = 6) => rng.int(-k, k);
  const grid = (k: string, r: number, c: number, max = 6): [Record<string, number>, A] => { const m = Array.from({ length: r }, () => Array.from({ length: c }, () => z(max))); return [Object.fromEntries(m.flatMap((x, i) => x.map((y, j) => [`${k}${i + 1}${j + 1}`, y]))), m]; };
  const list = (k: string, n: number): [Record<string, number>, number[]] => { const v = Array.from({ length: n }, () => z()); return [Object.fromEntries(v.map((x, i) => [`${k}${i + 1}`, x])), v]; };
  const near2 = (text: string, want: number[]) => { const got = nums(text); want.forEach((w, i) => near(got[i]!, w, 0.0002 + Math.abs(w) * 1e-4, text)); };
  it('Beispiele laufen durch, jeder Skill hat ein Schema', () => {
    const own = SCHEMES.filter((s) => s.district === 'mx'); expect(own).toHaveLength(18);
    for (const s of own) expect(walk(s.id, Object.fromEntries(s.inputs.map((i) => [i.key, i.example]))).stop, s.id).toBeUndefined();
    const covered = new Set(own.flatMap((s) => s.skills)); expect(MX_SKILLS.filter((s) => !covered.has(s.id)).map((s) => s.id)).toEqual([]);
  });
  it('Treppe und Rang mit Zufallszahlen', () => { for (let i = 0; i < 400; i++) { const [raw, m] = grid('a', 3, 4, i % 2 ? 6 : 2); const r = walk('staircase', raw); if (r.stop) continue; const A3 = m.map((x) => x.slice(0, 3)); const [p, q] = [rk(A3), rk(m)]; if (p < q) expect(r.text).toContain('Keine Lösung'); else if (p === 3) { const x = [/x = (−?\d+(?:,\d+)?)/, /y = (−?\d+(?:,\d+)?)/, /z = (−?\d+(?:,\d+)?)/].map((e) => num(e.exec(r.text)![1]!)); for (const row of m) near(dot(row.slice(0, 3), x), row[3]!, 0.002, JSON.stringify(m)); } else if (!m.every((x) => x[2] === 0)) expect(r.text).toContain(`Rang ${p}`); }
    for (let i = 0; i < 200; i++) { const [raw, m] = grid('a', 3, 3, i % 2 ? 6 : 1); const r = walk('rows-that-count', raw); if (!r.stop) expect(r.text).toContain(`Rang ${rk(m)}`); } }, 60_000);
  it('Inversen, Determinanten, Produkte', () => { for (let i = 0; i < 200; i++) {
    const [r2, m2] = grid('a', 2, 2); const [r3, m3] = grid('a', 3, 3, i % 2 ? 6 : 2); const [rb, mb] = grid('b', 2, 2); const [rx, x] = list('x', 3);
    near2(walk('row-times-column', { ...r2, ...rb }).text, times(m2, mb).flat());
    const a = walk('swap-flip-divide', r2); expect(!!a.stop).toBe(perm(m2) === 0); if (!a.stop) near2(a.text, inverse(m2)!.flat());
    const b = walk('nine-crosses', r3); expect(!!b.stop).toBe(perm(m3) === 0); if (!b.stop) near2(b.text, inverse(m3)!.flat());
    const c = walk('sarrus', r3); if (!c.stop && !m3.every((r) => r[2] === 0)) near2(c.text, [perm(m3)]); const d = walk('most-zeros', r3); if (!d.stop) near2(d.text, [perm(m3)]);
    near2(walk('sarrus', r2).text, m2.flat().some((q) => q) ? [perm(m2)] : []); if (m3.every((r) => r.some((q) => q))) near2(walk('row-on-vector', { ...r3, ...rx }).text, times(m3, x.map((q) => [q])).flat());
  } });
  it('Mischen, drehen, Kern, Schatten', () => { for (let i = 0; i < 200; i++) {
    const [ra, a] = list('a', 2); const [rb, b] = list('b', 2); const [rt, t] = list('t', 2); const m = walk('mixing-desk', { ...ra, ...rb, ...rt }); if (!m.stop) { const [r, s] = nums(m.text) as [number, number]; near(r * a[0]! + s * b[0]!, t[0]!, 0.003, m.text); near(r * a[1]! + s * b[1]!, t[1]!, 0.003, m.text); }
    const [rp, p] = list('p', 2); const [rc, c] = list('c', 2); const w = rng.pick([30, 45, 90, 180, -60]); const q = walk('turn-about', { ...rp, ...rc, w }); if (!q.stop) { const [x, y] = nums(q.text) as [number, number]; near(Math.hypot(x - c[0]!, y - c[1]!), Math.hypot(p[0]! - c[0]!, p[1]! - c[1]!), 0.001, q.text); }
    const [ru, u] = list('a', 3); const [rv, v] = list('b', 3); const k = walk('what-vanishes', { ...ru, ...rv }); if (!k.stop) { const n = nums(k.text).slice(0, 3); near(dot(u, n), 0, 1e-9, k.text); near(dot(v, n), 0, 1e-9, k.text); expect(n.some((g) => g)).toBe(true); }
    const s = walk('shadow-away', { ...ru, ...rv }); if (!s.stop) near(dot(nums(s.text).slice(0, 3), u), 0, 0.005, s.text);
  } });
  it('Eigenwerte, Richtungen, Potenzen', () => { for (let i = 0; i < 300; i++) {
    const [raw, m] = grid('a', 2, 2, 5); const sp = m[0]![0]! + m[1]![1]!; const D = sp * sp - 4 * perm(m); const e = walk('trace-and-det', raw);
    if (D < 0) { expect(e.text).toContain('Keine reellen'); continue; } const l = D === 0 ? [sp / 2] : nums(e.text.split('.')[0]!).slice(0, 2); for (const x of l) near(perm(minusLambda(m, x)), 0, 0.02, e.text);
    for (const x of l.filter(Number.isInteger)) { const f = walk('fixed-direction', { ...raw, l: x }); if (f.stop) { expect(f.stop).toContain('Einheitsmatrix'); continue; } const w = nums(f.text).slice(0, 2); same(times(m, w.map((q) => [q])), w.map((q) => [x * q]), f.text); }
    const [rv, v] = list('v', 2); const k = rng.int(1, 6); const g = walk('many-times', { ...raw, ...rv, k }); if (!g.stop) { let x: A = v.map((q) => [q]); for (let n = 0; n < k; n++) x = times(m, x); near2(g.text.split(': ')[1]!, x.flat()); } else expect(D === 0 || v.every((q) => q === 0)).toBe(true);
  } });
  const minusLambda = (m: A, l: number): A => m.map((r, i) => r.map((x, j) => (i === j ? x - l : x)));
  it('Definitheit, Dreieckswurzel, Streckung', () => { let roots = 0; for (let i = 0; i < 300; i++) {
    const L = [[rng.int(1, 4), 0, 0], [z(3), rng.int(1, 4), 0], [z(3), z(3), rng.int(1, 4)]]; const S = i % 2 ? times(L, flip(L)) : (() => { const [a, b, c, d, e, f] = [z(), z(), z(), z(), z(), rng.int(1, 6)]; return [[a, b, c], [b, d, e], [c, e, f]]; })();
    const raw = { a: S[0]![0]!, b: S[0]![1]!, c: S[0]![2]!, d: S[1]![1]!, e: S[1]![2]!, f: S[2]![2]! }; const H = [1, 2, 3].map((k) => perm(S.slice(0, k).map((r) => r.slice(0, k)))); const t = walk('growing-corner', raw); near2(t.text, H); if (i % 2) expect(t.text).toContain('positiv definit');
    const c = walk('triangle-root', raw); expect(!!c.stop).toBe(!H.every((h) => h > 0)); if (!c.stop && i % 2) { roots++; near2(c.text, L.flat()); }
    const [r2, m] = grid('a', 2, 2, 7); const s = walk('longest-stretch', r2); if (!s.stop) { const [x, y] = nums(s.text) as [number, number]; near(x * y, Math.abs(perm(m)), 0.01, s.text); near(x * x + y * y, m.flat().reduce((q, w) => q + w * w, 0), 0.01, s.text); }
  } expect(roots).toBeGreaterThan(100); });
});

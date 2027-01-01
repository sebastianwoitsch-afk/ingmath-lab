/** Rechnet die Vektoraufgaben unabhängig nach: Alles wird aus dem Aufgabentext gelesen und durch Einsetzen geprüft. */
import { describe, expect, it } from 'vitest';
import { createRng } from '@core/learning/generator/rng';
import { checkFree, freeMistake } from '@core/learning/free-form';
import type { DifficultyLevel, ScratchpadExercise } from '@core/learning/types';
import { SCHEMES, answerOk, schemeById } from '@core/city';
import { show } from '@core/city/scheme-kit';
import { VG_GENERATORS, vgNumberPolicy } from './generators';
import { VG_SKILLS } from './skills';
import { forces } from './labs/hook';
import { hit, START } from './labs/space';

type V = number[];
const make = (slug: string, d: number, seed: number): ScratchpadExercise => VG_GENERATORS.find((x) => x.id === `vg.${slug}`)!.generate({ rng: createRng(seed), mode: 'scratchpad', difficulty: d as DifficultyLevel, policy: vgNumberPolicy(d as DifficultyLevel) }) as ScratchpadExercise;
const num = (s: string): number => Number(s.replaceAll('−', '-').replace('{,}', '.').replace(',', '.'));
/** Alle Spaltenvektoren im Text. */
const cols = (t: string): V[] => [...t.matchAll(/\\begin\{pmatrix\}(.*?)\\end\{pmatrix\}/g)].map((m) => m[1]!.split('\\\\').map((x) => (x === 'k' ? NaN : num(x))));
/** Alle Punkte A(1 | 2 | 3). */
const pts = (t: string): V[] => [...t.matchAll(/[A-Z]\((−?[\d,]+(?:\s\|\s−?[\d,]+)+)\)/g)].map((m) => m[1]!.split(/\s\|\s/).map(num));
/** Alle Ebenen ax+by+cz=d als [a, b, c, d]. */
const planes = (t: string): number[][] => [...t.matchAll(/\\\(([-+\d{},xyz]+)=(-?[\d{},]+)\\\)/g)].filter((m) => /[xyz]/.test(m[1]!) && !/^[xyz]$/.test(m[1]!) || /^[xyz]$/.test(m[1]!)).map((m) => [...['x', 'y', 'z'].map((a) => { const q = new RegExp(`([-+]?)([\\d{},]*)${a}`).exec(m[1]!); return q ? (q[1] === '-' ? -1 : 1) * (q[2] ? num(q[2]) : 1) : 0; }), num(m[2]!)]);
const nums = (t: string): number[] => (t.replaceAll('{,}', ',').match(/−?\d+(?:,\d+)?/g) ?? []).map(num);
const dot = (a: V, b: V) => a.reduce((s, x, i) => s + x * b[i]!, 0);
const sub = (a: V, b: V) => a.map((x, i) => x - b[i]!);
const go = (a: V, t: number, u: V) => a.map((x, i) => x + t * u[i]!);
const len = (a: V) => Math.sqrt(dot(a, a));
const det3 = (a: V, b: V, c: V) => a[0]! * (b[1]! * c[2]! - b[2]! * c[1]!) - a[1]! * (b[0]! * c[2]! - b[2]! * c[0]!) + a[2]! * (b[0]! * c[1]! - b[1]! * c[0]!);
const near = (a: number, b: number, tol: number, why: string) => expect(Math.abs(a - b), `${why}: ${a} statt ${b}`).toBeLessThanOrEqual(tol + 1e-9);
const nearV = (a: V, b: V, tol: number, why: string) => a.forEach((x, i) => near(x, b[i]!, tol, why));
/** Kleinster Abstand zweier Geraden durch Ausprobieren: abwechselnd für beide den besten Parameter wählen. */
function closest(a: V, u: V, b: V, v: V): number { let [r, s] = [0, 0]; for (let i = 0; i < 4000; i++) { r = dot(sub(go(b, s, v), a), u) / dot(u, u); s = dot(sub(go(a, r, u), b), v) / dot(v, v); } return len(sub(go(a, r, u), go(b, s, v))); }
/** Kleinster Abstand eines Punkts von einer Geraden: das Tal der Entfernung einkreisen. */
function reach(P: V, a: V, u: V): number { let [lo, hi] = [-500, 500]; const f = (t: number) => len(sub(go(a, t, u), P)); for (let i = 0; i < 200; i++) { const [m, n] = [lo + (hi - lo) / 3, hi - (hi - lo) / 3]; if (f(m) < f(n)) hi = n; else lo = m; } return f((lo + hi) / 2); }
const each = (slug: string, levels: readonly number[], run: (t: string, v: [V, V, V], e: ScratchpadExercise, d: number) => void) => {
  for (const d of levels) for (let i = 0; i < 60; i++) { const e = make(slug, d, i * 137 + d); const c = e.table!.cells; run(e.instruction, c[0]!.map((_, j) => c.map((r) => { const x = r[j]!; if (!('answer' in x)) throw new Error('leer'); return x.answer.num / x.answer.den; })) as [V, V, V], e, d); }
};
const right = (e: ScratchpadExercise) => e.choice!.options.find((o) => o.correct)!.text;
const choices = (slug: string, levels: readonly number[], run: (t: string, answer: string, d: number) => void) => { for (const d of levels) for (let i = 0; i < 80; i++) { const e = make(slug, d, i * 91 + d); run(e.instruction, right(e), d); } };
const R = Math.PI / 180;

describe('Dreiecke', () => {
  it('Pythagoras', () => {
    each('pythag', [1, 2, 3, 4], (t, [[x]], _e, l) => { const n = nums(t); if (l === 4) return near(x!, len(n), 1e-9, t); const [a, b] = n as [number, number]; const q = /mm breit/.test(t) ? 0.1 : 1; const known = [a * q, b * q].sort((u, v) => u - v) as [number, number]; near(x!, l === 1 || /überbrückt/.test(t) ? len(known) : Math.sqrt(known[1] ** 2 - known[0] ** 2), 0.006, t); });
    each('pythag', [5], (t, [[h, A]]) => { const [w, s] = nums(t) as [number, number]; near(len([w / 2, h!]), s, 1e-9, t); near(A!, (w * h!) / 2, 1e-9, t); });
  });
  it('Verhältnisse und Seiten', () => {
    each('trig-ratio', [1, 2], (_t, [v]) => { const [s, c, tn] = v!.slice(-3) as [number, number, number]; near(s * s + c * c, 1, 1e-9, 'sin² + cos²'); near(tn, s / c, 1e-9, 'tan'); });
    each('trig-ratio', [1], (t, [v]) => { const [g, , h] = nums(t) as [number, number, number]; near(v![0]!, g / h, 1e-9, t); });
    each('trig-side', [2, 3], (t, [[x]], _e, l) => { const [s, w] = nums(t) as [number, number]; near(x!, l === 2 ? s * (/hoch/.test(t) ? Math.sin(w * R) : Math.cos(w * R)) : /Fahrbahn/.test(t) ? s / Math.sin(w * R) : s / Math.tan(w * R), 0.006, t); });
    each('trig-side', [5], (t, [[a, h]]) => { const [x, u, d] = nums(t) as [number, number, number]; near(Math.atan2(a!, x) / R, u, 0.1, t); near(Math.atan2(h! - a!, x) / R, d, 0.15, t); });
  });
  it('Sinussatz und Kosinussatz: Das Dreieck schließt sich', () => {
    each('sine-rule', [1], (t, [[b]]) => { const [a, al, be] = nums(t.replaceAll('^{\\circ}', '')) as [number, number, number]; const c = (a * Math.sin((180 - al - be) * R)) / Math.sin(al * R); near(c * c, a * a + b! * b! - 2 * a * b! * Math.cos((180 - al - be) * R), 0.9, t); });
    each('sine-rule', [2], (t, [[be]]) => { const [a, b, al] = nums(t.replaceAll('^{\\circ}', '')) as [number, number, number]; near(Math.sin(be! * R) * a, Math.sin(al * R) * b, 0.06, t); expect(be! + al).toBeLessThan(180); });
    each('cosine-rule', [2, 3], (t, [[c]]) => { const [a, b, g] = nums(t) as [number, number, number]; near(c!, len([a - b * Math.cos(g * R), b * Math.sin(g * R)]), 0.006, t); });
    each('cosine-rule', [4], (t, [[g]]) => { const [a, b, c] = nums(t) as [number, number, number]; near(len([a - b * Math.cos(g! * R), b * Math.sin(g! * R)]), c, 0.03, t); });
    each('cosine-rule', [5], (t, [[c, al]]) => { const [b, a, g] = nums(t) as [number, number, number]; const A = [b, 0]; const B = [a * Math.cos(g * R), a * Math.sin(g * R)]; near(c!, len(sub(A, B)), 0.006, t); near(al!, Math.acos(dot(sub([0, 0], A), sub(B, A)) / (b * len(sub(B, A)))) / R, 0.06, t); });
  });
});

describe('Pfeile', () => {
  it('Verbindungsvektor', () => {
    each('connect', [1, 2], (t, [v]) => { const [A, B] = pts(t) as [V, V]; nearV(go(A, 1, v!), B, 1e-9, t); });
    each('connect', [3], (t, [x]) => { const [P] = pts(t) as [V]; const [w] = cols(t) as [V]; nearV(/Wo ist B/.test(t) ? go(P, 1, w) : go(x!, 1, w), /Wo ist B/.test(t) ? x! : P, 1e-9, t); });
    each('connect', [4], (t, [T]) => { const [A, B] = pts(t) as [V, V]; near(len(sub(T!, A)) + len(sub(B, T!)), len(sub(B, A)), 1e-9, t); });
    each('connect', [5], (t, [D]) => { const [A, B, C] = pts(t) as [V, V, V]; nearV(go(A, 1, C), go(B, 1, D!), 1e-9, t); });
  });
  it('Addieren, strecken, Seilkräfte', () => {
    each('combine', [4], (t, [x]) => { const [a, b] = cols(t) as [V, V]; const k = num(/mit \\\((\d)/.exec(t)![1]!); nearV(go(a, k, x!), b, 1e-9, t); });
    each('mix', [4], (t, [[r, s]]) => { const [u, v, c] = cols(t) as [V, V, V]; nearV(go(go([0, 0], r!, u), s!, v), c, 1e-9, t); });
    each('mix', [5], (t, [[f, g]]) => { const [u, v] = cols(t) as [V, V]; const load = nums(t)[0]!; nearV(go(go([0, 0], f! / len(u), u), g! / len(v), v), [0, load], 1e-6, t); });
  });
  it('Länge und Richtung', () => {
    each('length', [1, 2], (t, [[x]]) => near(x!, len(cols(t)[0]!), 1e-9, t));
    each('length', [3], (t, [[x]]) => { const [A, B] = pts(t) as [V, V]; near(x!, len(sub(A, B)), 1e-9, t); });
    each('unit', [2, 3, 4, 5], (t, [f], _e, l) => { const w = l === 5 ? sub(pts(t)[1]!, pts(t)[0]!) : cols(t)[0]!; const L = l === 2 ? 1 : l === 3 ? num(/mit (\d+) kN/.exec(t)![1]!) : l === 4 ? num(/Länge (\d+)/.exec(t)![1]!) : num(/mit (\d+) kN/.exec(t)![1]!); near(len(f!), L, 1e-9, t); near(dot(f!, w), (l === 4 ? -1 : 1) * L * len(w), 1e-6, t); });
  });
});

describe('Produkte', () => {
  it('Skalarprodukt und Winkel', () => {
    each('dot', [1, 2], (t, [[x]]) => near(x!, dot(cols(t)[0]!, cols(t)[1]!), 1e-9, t));
    each('dot', [3], (t, [[k]]) => near(dot(cols(t)[0]!, cols(t)[1]!.map((x) => (Number.isNaN(x) ? k! : x))), 0, 1e-9, t));
    // Winkel über den Kosinussatz aus drei Längen
    const ang = (a: V, b: V) => Math.acos((dot(a, a) + dot(b, b) - dot(sub(a, b), sub(a, b))) / (2 * len(a) * len(b))) / R;
    each('vec-angle', [3, 4], (t, [[w]]) => near(w!, ang(cols(t)[0]!, cols(t)[1]!), 0.06, t));
    each('vec-angle', [5], (t, [[w]]) => { const [A, B, C] = pts(t) as [V, V, V]; near(w!, ang(sub(B, A), sub(C, A)), 0.06, t); });
    choices('perp', [1, 2, 3], (t, a, l) => { const [u, v] = l === 3 ? [sub(pts(t)[1]!, pts(t)[0]!), sub(pts(t)[2]!, pts(t)[0]!)] : (cols(t) as [V, V]); const w = ang(u, v); expect(a, t).toContain(w < 89.999 ? 'Spitz' : w > 90.001 ? 'Stumpf' : 'Genau'); });
  });
  it('Projektion: Rest steht senkrecht, beide zusammen ergeben a', () => each('project', [3, 4, 5], (t, [p, q]) => { const [a, b] = cols(t) as [V, V]; near(dot(sub(a, p!), b), 0, 1e-9, t); near(Math.abs(dot(p!, b)), len(p!) * len(b), 1e-6, t); if (q) nearV(go(p!, 1, q), a, 1e-9, t); }));
  it('Komponenten', () => {
    each('components', [1], (t, [[x, y]]) => { const [F, w] = nums(t) as [number, number]; near(len([x!, y!]), F, 0.02, t); near(Math.atan2(y!, x!) / R, w, 0.1, t); });
    each('components', [2], (t, [[h, n]]) => { const [G, w] = nums(t) as [number, number]; near(len([h!, n!]), G, 0.02, t); near(Math.atan2(h!, n!) / R, w, 0.1, t); });
  });
  it('Kreuzprodukt: senkrecht auf beiden, richtige Länge und Drehrichtung', () => {
    each('cross', [1, 2], (t, [n]) => { const [a, b] = cols(t) as [V, V]; near(dot(n!, a), 0, 1e-9, t); near(dot(n!, b), 0, 1e-9, t); near(det3(a, b, n!), dot(n!, n!), 1e-6, t); near(dot(n!, n!), dot(a, a) * dot(b, b) - dot(a, b) ** 2, 1e-6, t); });
    each('cross', [3], (t, [n]) => { const [A, B, C] = pts(t) as [V, V, V]; near(dot(n!, A), dot(n!, B), 1e-9, t); near(dot(n!, A), dot(n!, C), 1e-9, t); });
  });
  it('Flächen mit der Formel von Heron, Volumen mit der Determinante', () => {
    const heron = (a: V, b: V) => { const [x, y, z] = [len(a), len(b), len(sub(a, b))]; const s = (x + y + z) / 2; return Math.sqrt(s * (s - x) * (s - y) * (s - z)); };
    each('cross-area', [3], (t, [[A]]) => near(A!, heron(cols(t)[0]!, cols(t)[1]!), 1e-6, t));
    each('cross-area', [4, 5], (t, [[A, h]]) => { const [P, B, C] = pts(t) as [V, V, V]; near(A!, heron(sub(B, P), sub(C, P)), 0.006, t); if (h) near((h * len(sub(B, P))) / 2, A!, 0.06, t); });
    each('triple', [1], (t, [[s, V]]) => { near(s!, dot(cols(t)[0]!, cols(t)[1]!), 1e-9, t); near(V!, Math.abs(s!), 0, t); });
    each('triple', [2, 3], (t, [[x]]) => { const [a, b, c] = cols(t) as [V, V, V]; near(x!, Math.abs(det3(a, b, c)), 1e-9, t); });
    each('triple', [4], (t, [[k]]) => { const [a, b, c] = cols(t) as [V, V, V]; near(det3(a, b, c.map((x) => (Number.isNaN(x) ? k! : x))), 0, 1e-9, t); });
    each('tetra', [3], (t, [[x]]) => { const [a, b, c] = cols(t) as [V, V, V]; near(x!, Math.abs(det3(a, b, c)) / 6, 1e-9, t); });
    each('tetra', [4, 5], (t, [[x]]) => { const [A, B, C, D] = pts(t) as [V, V, V, V]; near(x!, Math.abs(det3(sub(B, A), sub(C, A), sub(D, A))) / 6, 1e-9, t); });
  });
});

/** Liegt X auf der Geraden p + t·u? */
const onLine = (X: V, p: V, u: V) => Math.abs(dot(sub(X, p), sub(X, p)) * dot(u, u) - dot(sub(X, p), u) ** 2) < 1e-6;
describe('Geraden und Ebenen', () => {
  it('aufgestellte Geraden gehen durch beide Punkte', () => {
    each('line-two', [1, 2], (t, [p, u]) => pts(t).forEach((X) => expect(onLine(X, p!, u!), t).toBe(true)));
    each('line-two', [3], (t, [p, u]) => { const [P, A, B] = pts(t) as [V, V, V]; expect(onLine(P, p!, u!)).toBe(true); expect(onLine(go(P, 1, sub(B, A)), p!, u!), t).toBe(true); });
    each('line-two', [5], (t, [p, u]) => { const [A, B, C] = pts(t) as [V, V, V]; expect(onLine(C, p!, u!)).toBe(true); expect(onLine(A.map((x, i) => (x + B[i]!) / 2), p!, u!), t).toBe(true); });
    each('line-point', [2], (t, [X]) => { const [a, u] = cols(t) as [V, V]; nearV(X!, go(a, num(/t=(-?\d+)/.exec(t)![1]!), u), 1e-9, t); });
    each('line-point', [3], (t, [[k]]) => { const [a, u] = cols(t) as [V, V]; nearV(go(a, k!, u), pts(t)[0]!, 1e-9, t); });
  });
  it('Lage zweier Geraden', () => choices('line-pos', [1, 2, 3, 4], (t, a) => {
    const [p, u, q, v] = cols(t) as [V, V, V, V]; const par = Math.abs(dot(u, u) * dot(v, v) - dot(u, v) ** 2) < 1e-9;
    expect(a, t).toBe(par ? (onLine(q, p, u) ? 'Es ist dieselbe Gerade' : 'Sie sind parallel und treffen sich nie') : Math.abs(det3(u, v, sub(q, p))) < 1e-9 ? 'Sie schneiden sich in einem Punkt' : 'Sie sind windschief');
  }));
  it('Schnittpunkte liegen auf beiden Geraden', () => {
    each('line-meet', [2, 3], (t, [X]) => { const [a, u, b, v] = cols(t) as [V, V, V, V]; expect(onLine(X!, a, u) && onLine(X!, b, v), t).toBe(true); });
    each('line-meet', [4], (t, [[k, r]]) => { const [a, u, b, v] = cols(t) as [V, V, V, V]; expect(onLine(go(a, r!, u), b.map((x) => (Number.isNaN(x) ? k! : x)), v), t).toBe(true); });
    each('line-meet', [5], (t, [[r, s, d]]) => { const [a, u, b, v] = cols(t) as [V, V, V, V]; nearV(go(a, r!, u), go(b, s!, v), 1e-9, t); near(d!, Math.abs(r! - s!), 0, t); });
  });
  it('aufgestellte Ebenen enthalten alle Punkte', () => {
    each('plane-three', [1, 2], (t, [p, u, v]) => { expect(det3(u!, v!, [1, Math.SQRT2, Math.PI])).not.toBe(0); pts(t).forEach((X) => near(det3(u!, v!, sub(X, p!)), 0, 1e-9, t)); });
    each('plane-three', [3], (t, [p, u, v]) => { const [a, w] = cols(t) as [V, V]; for (const X of [a, go(a, 1, w), pts(t)[0]!]) near(det3(u!, v!, sub(X, p!)), 0, 1e-9, t); });
    each('plane-in', [2], (t, [X]) => { const [a, u, v] = cols(t) as [V, V, V]; const [r, s] = [num(/r=(-?\d+)/.exec(t)![1]!), num(/s=(-?\d+)/.exec(t)![1]!)]; nearV(X!, go(go(a, r, u), s, v), 1e-9, t); });
    each('plane-in', [3], (t, [[r, s]]) => { const [a, u, v] = cols(t) as [V, V, V]; nearV(go(go(a, r!, u), s!, v), pts(t)[0]!, 1e-9, t); });
    choices('plane-in', [5], (t, a) => { const [A, B, C, D] = pts(t) as [V, V, V, V]; expect(a, t).toContain(Math.abs(det3(sub(B, A), sub(C, A), sub(D, A))) < 1e-9 ? 'steht fest' : 'wackelt'); });
  });
  it('Koordinatenform', () => {
    each('plane-coord', [1], (t, [[d]]) => near(d!, dot(cols(t)[0]!, pts(t)[0]!), 1e-9, t));
    each('plane-coord', [2], (t, [q]) => { const [a, n] = cols(t) as [V, V]; near(dot(q!.slice(0, 3), a), q![3]!, 1e-9, t); near(dot(q!.slice(0, 3), n) ** 2, dot(n, n) * dot(q!.slice(0, 3), q!.slice(0, 3)), 1e-6, t); });
    each('plane-coord', [3], (t, [q]) => { const [a, u, v] = cols(t) as [V, V, V]; for (const X of [a, go(a, 1, u), go(a, 1, v)]) near(dot(q!.slice(0, 3), X), q![3]!, 1e-9, t); });
    each('plane-coord', [4], (t, [q]) => pts(t).forEach((X) => near(dot(q!.slice(0, 3), X), q![3]!, 1e-9, t)));
    each('plane-coord', [5], (t, [p, u, v]) => { const q = planes(t)[0]!; for (const X of [p!, go(p!, 1, u!), go(p!, 1, v!)]) near(dot(q.slice(0, 3), X), q[3]!, 1e-9, t); });
    choices('normal-read', [1], (t, a) => { const q = planes(t)[0]!; const n = cols(a)[0]!; near(dot(n, q.slice(0, 3)) ** 2, dot(n, n) * dot(q.slice(0, 3), q.slice(0, 3)), 1e-6, t); });
  });
  it('Durchstoßpunkt liegt auf der Geraden und in der Ebene', () => {
    each('hit-plane', [2, 3], (t, [S]) => { const [a, u] = cols(t) as [V, V]; const q = planes(t)[0]!; expect(onLine(S!, a, u), t).toBe(true); near(dot(q.slice(0, 3), S!), q[3]!, 1e-9, t); });
    each('hit-plane', [4], (t, [S]) => { const [a, u, p, v, w] = cols(t) as [V, V, V, V, V]; expect(onLine(S!, a, u), t).toBe(true); near(det3(v, w, sub(S!, p)), 0, 1e-9, t); });
    each('hit-plane', [5], (t, [F, M]) => { const q = planes(t)[0]!; const P = pts(t)[0]!; near(dot(q.slice(0, 3), F!), q[3]!, 1e-9, t); expect(onLine(P, F!, q.slice(0, 3)), t).toBe(true); nearV(F!, P.map((x, i) => (x + M![i]!) / 2), 1e-9, t); });
    choices('line-plane-pos', [1, 2, 3], (t, a) => { const [p, u] = cols(t) as [V, V]; const q = planes(t)[0]!; const f = (X: V) => Math.abs(dot(q.slice(0, 3), X) - q[3]!) < 1e-9; expect(a, t).toContain(f(p) && f(go(p, 1, u)) ? 'ganz in der Platte' : Math.abs(dot(q.slice(0, 3), u)) < 1e-9 ? 'parallel' : 'durchstößt'); });
  });
  it('Schnittgerade erfüllt beide Gleichungen', () => {
    each('plane-cut', [2, 3, 4], (t, [p, u]) => { const qs = planes(t); expect(qs).toHaveLength(2); for (const q of qs) for (const X of [p!, go(p!, 1, u!)]) near(dot(q.slice(0, 3), X), q[3]!, 1e-9, t); });
    each('plane-cut', [5], (t, [S]) => { const qs = planes(t); expect(qs).toHaveLength(3); for (const q of qs) near(dot(q.slice(0, 3), S!), q[3]!, 1e-9, t); expect(det3(qs[0]!, qs[1]!, qs[2]!)).not.toBe(0); });
    choices('plane-pos', [1, 2, 3], (t, a) => { const [p, q] = planes(t) as [V, V]; const k = p.findIndex((x) => x !== 0); const f = q[k]! / p[k]!; const par = [0, 1, 2].every((i) => Math.abs(q[i]! - f * p[i]!) < 1e-9); expect(a, t).toContain(!par ? 'gemeinsame Gerade' : Math.abs(q[3]! - f * p[3]!) < 1e-9 ? 'dieselbe Ebene' : 'parallel'); });
  });
  it('Winkel und Abstände', () => {
    each('angle-lines', [2, 3], (t, [[w]], _e, l) => { const c = cols(t); const [u, v] = l === 2 ? [c[0]!, c[1]!] : [c[1]!, c[3]!]; expect(w!).toBeLessThanOrEqual(90); near(Math.cos(w! * R) * len(u) * len(v), Math.abs(dot(u, v)), 0.1, t); });
    each('angle-plane', [3], (t, [[w]]) => { const q = planes(t)[0]!.slice(0, 3); const u = cols(t)[0]!; near(Math.sin(w! * R) * len(q) * len(u), Math.abs(dot(q, u)), 0.1, t); });
    each('dist-plane', [1, 2], (t, [[d]]) => { const q = planes(t)[0]!; const P = pts(t)[0]!; const n = q.slice(0, 3); const F = go(P, (q[3]! - dot(n, P)) / dot(n, n), n); near(d!, len(sub(P, F)), 0.006, t); });
    each('dist-plane', [3], (t, [[d]]) => { const [p, q] = planes(t) as [V, V]; near(d!, Math.abs(p[3]! - q[3]!) / len(p.slice(0, 3)), 1e-9, t); });
    each('dist-line', [3, 4], (t, [[d]]) => { const [a, u] = cols(t) as [V, V]; const P = pts(t)[0]!; near(d!, reach(P, a, u), 0.006, t); });
    each('dist-line', [5], (t, [F]) => { const [a, u] = cols(t) as [V, V]; expect(onLine(F!, a, u), t).toBe(true); near(dot(sub(pts(t)[0]!, F!), u), 0, 1e-9, t); });
    each('skew-dist', [2, 3, 4, 5], (t, [[d]]) => { const [a, u, b, v] = cols(t) as [V, V, V, V]; near(d!, closest(a, u, b, v), 0.02, t); });
  });
});

describe('Jede gleichwertige Schreibweise zählt', () => {
  const line = { kind: 'line', cols: [0, 1] } as const; const plane = { kind: 'plane', cols: [0, 1, 2] } as const; const mult = { kind: 'multiple', cols: [0] } as const;
  it('Gerade', () => {
    const L = [[1, 0, 2], [2, 4, 0]];
    expect(checkFree(line, L, [[3, 4, 2], [-1, -2, 0]])).toBeUndefined();
    expect(checkFree(line, L, [[3, 4, 2], [3, 4, 2]])).toContain('Richtung stimmt noch nicht');
    expect(checkFree(line, L, [[0, 0, 0], [1, 2, 0]])).toContain('nicht auf der Geraden');
    expect(checkFree(line, L, [[1, 0, 2], [0, 0, 0]])).toContain('Nullen');
  });
  it('Ebene und Vielfaches', () => {
    const E = [[1, 0, 0], [2, 1, 0], [-1, 2, 4]];
    expect(checkFree(plane, E, [[3, 1, 0], [1, 3, 4], [-3, 1, 4]])).toBeUndefined();
    expect(checkFree(plane, E, [[3, 1, 0], [1, 3, 4], [2, 6, 8]])).toContain('Vielfache');
    expect(checkFree(plane, E, [[3, 1, 1], [2, 1, 0], [-1, 2, 4]])).toContain('nicht in der Ebene');
    expect(checkFree(mult, [[2, 1, -1, 4]], [[-4, -2, 2, -8]])).toBeUndefined();
    expect(checkFree(mult, [[2, 1, -1, 4]], [[2, 1, -1, 5]])).toBeDefined();
    expect(checkFree(mult, [[2, 1, -1, 4]], [[0, 0, 0, 0]])).toContain('Nullen');
  });
  it('erkennt den Ortsverwechsler auch als Vielfaches', () => {
    for (let s = 0; s < 40; s++) { const e = make('line-two', 2, s); const [A, B] = pts(e.instruction) as [V, V]; expect(freeMistake(e.table!, [A, B.map((x) => 2 * x)])?.bug).toBe('vg/points-as-direction'); expect(freeMistake(e.table!, [A, go(sub(B, A), 1, [1, 2, 4])])).toBeUndefined(); }
  });
});

describe('Labs', () => {
  it('Haken: drei Kräfte im Gleichgewicht', () => { const { rest } = forces({ f1: 5, w1: Math.atan2(4, 3) / R, f2: 5, w2: Math.atan2(4, 3) / R, load: 8 }); nearV([...rest], [0, 0], 1e-9, 'Gleichgewicht'); });
  it('Bohrer trifft die Ebene und zeigt den richtigen Winkel', () => {
    const p = { n1: 0.25, n2: 0.5, d: 3, u1: 0.5, u2: -0.25 }; const h = hit(p)!; near(p.n1 * h.at[0] + p.n2 * h.at[1] + h.at[2], p.d, 1e-9, 'Ebene'); expect(onLine([...h.at], [...START], [p.u1, p.u2, -1])).toBe(true);
    near(hit({ n1: 0.5, n2: -0.25, d: 3, u1: -0.5, u2: 0.25 })!.angle, 90, 1e-4, 'senkrecht'); near(hit({ n1: 0, n2: 0, d: 2, u1: 1, u2: 0 })!.angle, 45, 1e-9, '45');
  });
});

describe('Rechenschemata', () => {
  const walk = (id: string, raw: Record<string, number | string>) => {
    const s = schemeById(id)!; const v = Object.fromEntries(s.inputs.map((i) => [i.key, raw[i.key] === undefined ? i.empty ?? '' : String(raw[i.key])])); const stop = s.problem?.(v); if (stop) return { stop, text: stop };
    const done: string[] = []; for (;;) { const q = s.next(v, done); if (!q) break; const w = q.want!; expect(q.ask + (q.tip ?? ''), id).not.toMatch(/NaN|undefined|Infinity|\+ −|− −/); const a = typeof w === 'string' ? w : show(w); expect(answerOk(q, a), `${id}: ${q.ask} → ${w}`).toBe(true); done.push(a); if (done.length > 40) throw new Error(id); }
    const text = `${s.result(v, done)} · ${s.useOf?.(v) ?? ''}`; expect(text, id).not.toMatch(/NaN|undefined|Infinity|\+ −|− −/); return { text, done };
  };
  const key = (k: string, a: V) => Object.fromEntries(a.map((x, i) => [`${k}${i + 1}`, x]));
  let seed = 7; const rnd = (a: number, b: number) => a + ((seed = (seed * 48271) % 2147483647) % (b - a + 1)); const v3 = () => [rnd(-4, 5), rnd(-4, 5), rnd(-4, 5)];
  it('Beispiele laufen durch, jeder Skill hat eines', () => {
    const mine = SCHEMES.filter((s) => s.district === 'vg'); expect(mine).toHaveLength(17);
    for (const s of mine) expect(walk(s.id, Object.fromEntries(s.inputs.map((i) => [i.key, i.example || (i.empty ?? '')]))).text.length).toBeGreaterThan(20);
    expect(VG_SKILLS.filter((k) => !mine.some((s) => s.skills.includes(k.id))).map((k) => k.id)).toEqual([]);
  });
  it('Dreiecke und Pfeile', () => {
    expect(walk('third-side', { a: 60, b: 80, c: '?' }).text).toContain('c = 100'); expect(walk('third-side', { b: 8, c: 17, a: '?' }).text).toContain('a = 15'); expect(walk('third-side', { a: 9, c: 5, b: '?' }).stop).toBeDefined();
    expect(walk('angle-and-side', { w: 30, s: 2, kind: 'Gegenkathete' }).text).toContain('Hypotenuse 4'); expect(walk('two-sides-between', { a: 5, b: 8, g: 60 }).text).toContain('c = 7'); expect(walk('from-a-to-b', { ...key('a', [1, 2, 3]), ...key('b', [3, 5, 9]) }).text).toContain('Länge 7');
    for (let i = 0; i < 120; i++) { const [a, b, c] = [v3(), v3(), v3()]; walk('from-a-to-b', { ...key('a', a), ...key('b', b) }); walk('row-by-row', { ...key('a', a), ...key('b', b) }); walk('shadow', { ...key('a', a), ...key('b', b) }); walk('three-crosses', { ...key('a', a), ...key('b', b) }); walk('three-edges', { ...key('a', a), ...key('b', b), ...key('c', c) }); walk('timetable', { ...key('a', a), ...key('b', b), ...key('p', c) }); walk('two-sides-between', { a: rnd(1, 20), b: rnd(1, 20), g: rnd(5, 175) }); walk('pair-and-partner', { a: rnd(1, 20), al: rnd(5, 100), be: rnd(5, 70) }); }
  });
  it('Geraden und Ebenen gegen die eigene Rechnung', () => {
    for (let i = 0; i < 250; i++) {
      const [a, u, b, v] = [v3(), v3(), v3(), v3()]; const two = walk('two-questions', { ...key('a', a), ...key('u', u), ...key('b', b), ...key('v', v) });
      if (!two.stop) { const par = Math.abs(dot(u, u) * dot(v, v) - dot(u, v) ** 2) < 1e-9; expect(two.text, JSON.stringify([a, u, b, v])).toContain(par ? (onLine(b, a, u) ? 'dieselbe' : 'parallel') : Math.abs(det3(u, v, sub(b, a))) < 1e-9 ? 'Schnittpunkt' : 'windschief'); const d = walk('pipe-to-pipe', { ...key('a', a), ...key('u', u), ...key('b', b), ...key('v', v), r: 0 }); const out = num(/Mittellinien (\d+(?:,\d+)?)/.exec(d.text)![1]!); if (!par && dot(u, v) ** 2 < 0.9 * dot(u, u) * dot(v, v)) near(out, closest(a, u, b, v), 1e-3, JSON.stringify([a, u, b, v])); if (par) near(out, reach(b, a, u), 1e-3, 'parallel'); }
      const nail = walk('find-the-nail', { ...key('a', a), ...key('b', b), ...key('c', v) }); if (!nail.stop) expect(nail.done!).toHaveLength(10);
      const dr = walk('drill-hit', { ...key('a', a), ...key('u', u), ...key('n', v), d: b[0]! }); if (!dr.stop) { const S = /Treffpunkt \((.*?)\)/.exec(dr.text)![1]!.split(' | ').map(num); near(dot(v, S), b[0]!, 0.01, 'Bohrer'); }
      const e = walk('roof-edge', { ...key('n', a), d: b[0]!, ...key('m', u), e: b[1]! }); if (!e.stop) { const [P, w] = [.../\((.*?)\)/g[Symbol.matchAll](e.text)].map((m) => m[1]!.split(' | ').map(num)) as [V, V]; near(dot(a, P), b[0]!, 0.01, 'Kante'); near(dot(u, go(P, 1, w)), b[1]!, 0.01, 'Kante'); }
      const f = walk('plumb-line', { ...key('p', a), ...key('n', u), d: b[0]! }); if (!f.stop) { const F = go(a, (b[0]! - dot(u, a)) / dot(u, u), u); near(num(/Abstand (\d+(?:,\d+)?)/.exec(f.text)![1]!), len(sub(a, F)), 1e-3, 'Lot'); }
    }
    expect(walk('find-the-nail', { ...key('a', [1, 1, 1]), ...key('b', [2, 2, 2]), ...key('c', [3, 3, 3]) }).stop).toContain('einer Geraden');
  });
});

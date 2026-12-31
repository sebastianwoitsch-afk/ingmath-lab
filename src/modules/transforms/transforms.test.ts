/** Rechnet Laplace und Fourier unabhängig nach: Zahlen kommen aus dem Aufgabentext, gelöst wird mit Integralen, Simulation und komplexen Summen. */
import { describe, expect, it } from 'vitest';
import { createRng } from '@core/learning/generator/rng';
import type { DifficultyLevel, ScratchpadExercise } from '@core/learning/types';
import { DISTRICTS, SCHEMES } from '@core/city';
import { parseLatex } from '@core/cas/adapter/latex-parser';
import { evalFloat } from '@core/math/evaluate';
import { asLatex } from '@core/math/types';
import { nuNumberPolicy } from '../numerics/generators';
import { TF_GENERATORS } from './generators';
import { looksLike, toneBuilderLab, wave } from './labs/tone-builder';
import { TF_SKILLS } from './skills';
import { TF_BUG_PATTERNS } from './bugs';
import { TF_RULES } from './rules';
import { TF_TARGET_FORMS } from './target-forms';
import { createStepEngine } from '@core/cas/engine';
import { adapter } from '../../app/registry';

const make = (slug: string, d: number, seed: number): ScratchpadExercise => TF_GENERATORS.find((x) => x.id === `nu.${slug}`)!.generate({ rng: createRng(seed), mode: 'scratchpad', difficulty: d as DifficultyLevel, policy: nuNumberPolicy(d as DifficultyLevel) }) as ScratchpadExercise;
const clean = (s: string) => s.replaceAll('−', '-').replaceAll('{,}', ',');
const num = (s: string): number => Number(clean(s).replace(',', '.').replace(/^\+/, ''));
const nums = (s: string): number[] => (clean(s).match(/-?\d+(?:,\d+)?/g) ?? []).map(num);
const maths = (t: string): string[] => [...t.matchAll(/\\\((.*?)\\\)/g)].map((m) => m[1]!);
const at = (tex: string, env: Record<string, number>): number => evalFloat(parseLatex(tex.replaceAll(',', '.')), env) ?? NaN;
const near = (a: number, b: number, tol: number, why: string) => expect(Math.abs(a - b), `${why}: ${a} statt ${b}`).toBeLessThanOrEqual(tol + 1e-9);
const each = (slug: string, levels: readonly number[], run: (t: string, v: number[], d: number) => void) => {
  for (const d of levels) for (let i = 0; i < 50; i++) {
    const e = make(slug, d, i * 131 + d);
    run(clean(e.instruction), e.table!.cells.map((r) => { const c = r[0]!; if (!('answer' in c)) throw new Error('leer'); return c.answer.num / c.answer.den; }), d);
  }
};
const integral = (f: (x: number) => number, a: number, b: number, N = 4000): number => { const h = (b - a) / N; let s = 0; for (let i = 0; i < N; i++) s += f(a + (i + 0.5) * h); return s * h; };
/** y'' = f(t, y, y') mit kleinen Schritten; erste Ordnung läuft als y' mit. */
const simulate = (f: (t: number, y: number, v: number) => number, order: 1 | 2, y0: number, v0: number, end: number): number => {
  let [y, v] = [y0, v0]; const N = 4000; const h = end / N;
  const F = (t: number, a: number, b: number): [number, number] => (order === 1 ? [f(t, a, 0), 0] : [b, f(t, a, b)]);
  for (let i = 0; i < N; i++) { const t = i * h; const k1 = F(t, y, v); const k2 = F(t + h / 2, y + (h / 2) * k1[0], v + (h / 2) * k1[1]); const k3 = F(t + h / 2, y + (h / 2) * k2[0], v + (h / 2) * k2[1]); const k4 = F(t + h, y + h * k3[0], v + h * k3[1]); y += (h / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]); v += (h / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]); }
  return y;
};
/** Bild an der Stelle s: ∫ y(t)·e^(−st) dt aus der simulierten Lösung. */
const image = (f: (t: number, y: number, v: number) => number, order: 1 | 2, y0: number, v0: number, s: number): number => { let I = 0; let [y, v] = [y0, v0]; const h = 0.001; const F = (t: number, a: number, b: number): [number, number] => (order === 1 ? [f(t, a, 0), 0] : [b, f(t, a, b)]); for (let i = 0; i < 12000; i++) { const t = i * h; const k1 = F(t, y, v); const k2 = F(t + h / 2, y + (h / 2) * k1[0], v + (h / 2) * k1[1]); const [n, w] = [y + h * k2[0], v + h * k2[1]]; I += (h / 2) * (y * Math.exp(-s * t) + n * Math.exp(-s * (t + h))); [y, v] = [n, w]; } return I; };
const coef = (eq: string, name: string): number => { const m = new RegExp(`([+-]?[\\d,]*)${name}(?!')`).exec(eq); if (!m) return 0; const k = m[1]!; return k === '' || k === '+' ? 1 : k === '-' ? -1 : num(k); };

describe('Laplace', () => {
  it('Zuhalten: beide Seiten sind gleich', () => {
    each('inverse-cover', [2, 3, 4], (t, v) => { const [L, R] = maths(t)[0]!.split('=') as [string, string]; for (const s of [1.3, 2.7, -0.4]) { let r = R; ['A', 'B', 'C'].forEach((k, i) => { if (v[i] !== undefined) r = r.replace(`{${k}}`, `{${v[i]}}`); }); near(at(r, { s }), at(L, { s }), 1e-9, t); } });
    each('inverse-cover', [5], (t, [d, w]) => { for (const s of [1, 2.5]) near((s + d!) ** 2 + w! ** 2, at(maths(t)[0]!, { s }), 1e-9, t); });
  });
  it('Anfang und Ende: sehr großes und sehr kleines s', () => {
    each('laplace-ends', [3, 4], (t, [a, b]) => { const F = maths(t).find((x) => x.startsWith('F(s)='))!.slice(5); near(1e7 * at(F, { s: 1e7 }), a!, 1e-4, t); near(1e-7 * at(F, { s: 1e-7 }), b!, 1e-4, t); });
    each('laplace-ends', [5], (t, [p, q]) => { const F = maths(t)[0]!.slice(5).replace('ps+q', `${p}s+${q}`); near(1e7 * at(F, { s: 1e7 }), num(/f\(0\)=(-?[\d,]+)/.exec(t)![1]!), 1e-4, t); near(1e-7 * at(F, { s: 1e-7 }), num(/bei (-?\d+) landet/.exec(t)![1]!), 1e-4, t); });
  });
  it('Y ist wirklich das Bild der simulierten Lösung', () => {
    each('ode-image', [2, 3], (t, [p, q], l) => { const [eq] = maths(t); const [a, g] = [coef(eq!, 'y'), num(eq!.split('=')[1]!)]; const y0 = num(/y\(0\)=(-?\d+)/.exec(t)![1]!); const s = 3; const Y = l === 2 ? p! / (s * (s + q!)) : (p! * s + q!) / (s * (s + a)); near(image((_, y) => g - a * y, 1, y0, 0, s), Y, 2e-3, t); });
    each('ode-image', [4], (t, [p, q]) => { const eq = maths(t)[0]!; const [A, C] = [coef(eq.replace("y''", ''), "y'"), coef(eq.replace(/[+-]?\d*y'+/g, ''), 'y')]; const [y0, v0] = [num(/y\(0\)=(-?\d+)/.exec(t)![1]!), num(/y'\(0\)=(-?\d+)/.exec(t)![1]!)]; const s = 3; near(image((_, y, v) => -A * v - C * y, 2, y0, v0, s), (p! * s + q!) / (s * s + A * s + C), 2e-2, t); });
  });
  it('Lösungen stimmen mit der Simulation überein', () => {
    each('ode-laplace', [2, 3, 4], (t, v, l) => { const [L, R] = maths(t)[0]!.split('=') as [string, string]; const a = coef(L, 'y'); const y0 = num(/y\(0\)=(-?\d+)/.exec(t)![1]!); const T = 0.7; const y = l === 2 ? v[0]! + v[1]! * Math.exp(v[2]! * T) : l === 3 ? v[0]! + v[1]! * Math.exp(-a * T) : v[0]! * at(/e\^\{?[^}]*\}?/.exec(R)![0], { t: T }) + v[1]! * Math.exp(-a * T); near(simulate((x, u) => at(R, { t: x }) - a * u, 1, y0, 0, T), y, 1e-3, t); });
    each('ode-laplace', [5], (t, v) => { const M = maths(t); const [L, R] = M[0]!.split('=') as [string, string]; const [A, C] = [coef(L.replace("y''", ''), "y'"), coef(L.replace(/[+-]?\d*y'+/g, ''), 'y')]; const T = 0.7; let F = M.find((x) => x.startsWith('y=A'))!.slice(2); ['A', 'B', 'C'].forEach((k, i) => { F = F.replace(k, `(${v[i]})`); }); near(simulate((_, u, w) => num(R) - A * w - C * u, 2, 0, 0, T), at(F, { t: T }), 1e-3, t); });
  }, 60_000);
  it('eigene Zeilen: richtig, falsch mit Diagnose, fertig', () => {
    const engine = createStepEngine({ adapter, extraTargetForms: TF_TARGET_FORMS });
    const go = (from: string, line: string, form: string) => { const p = adapter.parse(asLatex(from)); if (!p.ok) throw new Error(from); return engine.evaluateStep({ previous: p.term, origin: p.term, current: asLatex(line), lineIndex: 1, domain: { variables: [{ name: form === 'nu/image' ? 's' : 't', set: 'R+', role: 'unknown' }] }, rules: TF_RULES, bugPatterns: TF_BUG_PATTERNS, targetForms: [{ id: form as never }] } as never); };
    const f = '\\mathcal{L}\\left\\{3+2e^{-t}\\right\\}';
    for (const good of ['\\frac{3}{s}+\\frac{2}{s+1}', 'F(s)=\\frac{3}{s}+\\frac{2}{s+1}', '\\frac{5s+3}{s(s+1)}', '\\frac{3}{s}+\\mathcal{L}\\left\\lbrace 2e^{-t}\\right\\rbrace']) expect(go(f, good, 'nu/image').verdict, good).toBe('equivalent');
    expect(go(f, '\\frac{3}{s}+\\frac{2}{s+1}', 'nu/image').targetForm.satisfied).toBe(true);
    expect(go(f, '\\frac{3}{s}+\\mathcal{L}\\left\\{2e^{-t}\\right\\}', 'nu/image').targetForm.satisfied).toBe(false);
    const bug = (from: string, line: string, form: string) => { const r = go(from, line, form); expect(r.verdict, line).toBe('not-equivalent'); return r.bugMatches.map((b) => String(b.mutation.patternId)); };
    expect(bug(f, '\\frac{3}{s}+\\frac{2}{s-1}', 'nu/image')).toContain('nu/exp-sign');
    expect(bug(f, '3+\\frac{2}{s+1}', 'nu/image')).toContain('nu/constant-kept');
    expect(bug('\\mathcal{L}\\left\\{2t^3\\right\\}', '\\frac{2}{s^4}', 'nu/image')).toContain('nu/factorial');
    expect(bug('\\mathcal{L}\\left\\{t\\cdot e^{-2t}\\right\\}', '\\frac{1}{s^2(s+2)}', 'nu/image')).toContain('nu/product-laplace');
    const B = '\\mathcal{L}^{-1}\\left\\{\\frac{5}{s(s+5)}\\right\\}';
    for (const good of ['1-e^{-5t}', 'f(t)=1-e^{-5t}', '\\mathcal{L}^{-1}\\left\\{\\frac{1}{s}-\\frac{1}{s+5}\\right\\}']) expect(go(B, good, 'nu/original').verdict, good).toBe('equivalent');
    expect(bug(B, '5e^{-5t}', 'nu/original')).toContain('nu/fraction-split');
    expect(bug('\\mathcal{L}^{-1}\\left\\{\\frac{1}{s^2+9}\\right\\}', '\\sin(3t)', 'nu/original')).toContain('nu/sine-factor');
  });
});

describe('Übertragungsfunktion', () => {
  it('RC, Endwert, Kette und Kreis nachgerechnet', () => {
    each('transfer-rc', [1], (t, [T]) => { const [R, C] = [num(/R ist ([\d,]+)/.exec(t)![1]!), num(/C ist ([\d,]+)/.exec(t)![1]!)]; near(T!, R * 1e3 * C * 1e-6 * 1e3, 1e-9, t); });
    each('transfer-rc', [2], (t, [G, U]) => { const x = at(/\\omega T=(\\frac\{\d+\}\{\d+\})/.exec(t)![1]!, {}); near(G!, Math.cos(Math.atan(x)), 1e-5, t); near(U!, num(/liegen (\d+) V/.exec(t)![1]!) * Math.cos(Math.atan(x)), 0.01, t); });
    each('transfer-rc', [3], (t, [f]) => { const [R, C] = [num(/R ist ([\d,]+)/.exec(t)![1]!), num(/C ist ([\d,]+)/.exec(t)![1]!)]; near(2 * Math.PI * f! * R * C * 1e-3, 1, 0.05 * 2 * Math.PI * R * C * 1e-3 + 1e-6, t); });
    each('transfer-read', [2], (t, [pole, end]) => { const G = maths(t)[0]!.slice(5); near(1 / at(G, { s: pole! + 1e-9 }), 0, 1e-6, t); near(end!, at(G, { s: 0 }) * num(/dauerhaft (\d+)/.exec(t)![1]!), 1e-9, t); });
    each('transfer-read', [3], (t, [y]) => { const G = maths(t)[0]!; const [, K, T] = /\\frac\{(\d+)\}\{1\+([\d,]*)s\}/.exec(G)!; const [U, x] = [num(/von 0 auf (\d+)/.exec(t)![1]!), num(/nach ([\d,]+) Sekunde/.exec(t)![1]!)]; near(y!, simulate((_, u) => (num(K!) * U - u) / num(T!), 1, 0, 0, x), 0.06, t); });
    each('transfer-read', [4], (t, [w, D]) => { for (const s of [1, 2]) near(s * s + 2 * D! * w! * s + w! * w!, at(/\}\{(s\^2.*?)\}/.exec(maths(t)[0]!)![1]!, { s }), 1e-6, t); });
    each('transfer-chain', [3], (t, [K, p, q]) => { const [a, b] = maths(t).slice(0, 2).map((x) => x.split('=')[1]!) as [string, string]; for (const s of [0.5, 2]) near(K! / (1 + p! * s + q! * s * s), at(a, { s }) * at(b, { s }), 1e-9, t); });
    each('transfer-chain', [4], (t, [K, T]) => { const G = maths(t)[0]!.split('=')[1]!; for (const s of [0, 0.5, 2]) { const g = at(G, { s }); near(K! / (1 + T! * s), g / (1 + g), 1e-5, t); } });
    each('transfer-chain', [5], (t, [K, T]) => { const e = num(/höchstens (\d+) %/.exec(t)![1]!); near(100 / (1 + K!), e, 1e-9, t); near(T! * (1 + K!), num(/allein (\d+) s/.exec(t)![1]!), 1e-6, t); });
  });
  it('Pole und Nenner passen zur richtigen Antwort', () => {
    for (let i = 0; i < 80; i++) {
      const e = make('transfer-stable', 4, i * 17); const den = maths(clean(e.instruction))[0]!; const right = e.choice!.options.find((o) => o.correct)!.text;
      const c = at(den, { s: 0 }); const b = at(den, { s: 1 }) - c - 1; const D = b * b - 4 * c;
      const want = D >= 0 ? ((-b + Math.sqrt(D)) / 2 > 0 ? 'schaukelt' : 'ohne Schwingen') : b > 0 ? 'schwingt und klingt ab' : b < 0 ? 'schaukelt' : 'ewig';
      expect(right, den).toContain(want);
    }
  });
});

describe('Fourier', () => {
  /** aₙ und bₙ als Integral über eine Periode von −π bis π. */
  const a = (f: (x: number) => number, n: number) => integral((x) => f(x) * Math.cos(n * x), -Math.PI, Math.PI, 7200) / Math.PI;
  const b = (f: (x: number) => number, n: number) => integral((x) => f(x) * Math.sin(n * x), -Math.PI, Math.PI, 7200) / Math.PI;
  it('Rechteck, Taktsignal, Sägezahn und Puls als Integral', () => {
    each('series-square', [2, 3], (t, v) => { const A = num(/[+]?(\d+)/.exec(maths(t)[0]!)![1]!); const ns = [...t.matchAll(/\\\(b_(\d)\\\)/g)].map((m) => Number(m[1])); const R = (x: number) => (x >= 0 ? A : -A); ns.forEach((n, i) => near(v[i]!, b(R, n), 0.006, t)); });
    each('series-square', [4], (t, [mean, c]) => { const H = num(/zwischen 0 und (\d+) V/.exec(t)![1]!); const n = Number(/b_(\d)/.exec(t)![1]); const R = (x: number) => (x >= 0 ? H : 0); near(mean!, a(R, 0) / 2, 1e-6, t); near(c!, b(R, n), 0.006, t); });
    each('series-square', [5], (t, [s]) => { const A = num(/pm (\d+)/.exec(t)![1]!); const ns = t.includes('ersten zwei') ? [1, 3] : [1, 3, 5]; const R = (x: number) => (x >= 0 ? A : -A); near(s!, ns.reduce((q, n) => q + b(R, n) * Math.sin((n * Math.PI) / 2), 0), 0.01, t); });
    each('series-saw', [4], (t, [x, y]) => { const A = num(/auf \\\(\+(\d+)/.exec(t)![1]!); const ns = [...t.matchAll(/\\\(b_(\d)\\\)/g)].map((m) => Number(m[1])); near(x!, b((q) => (A * q) / Math.PI, ns[0]!), 0.006, t); near(y!, b((q) => (A * q) / Math.PI, ns[1]!), 0.006, t); });
    each('series-saw', [5], (t, [mean, c]) => { const A = num(/Höhe (\d+)/.exec(t)![1]!); const w = Math.PI / (t.includes('Viertel') ? 4 : 6); const n = Number(/a_(\d)\\\)\?/.exec(t)![1]); const R = (x: number) => (Math.abs(x) < w ? A : 0); near(mean!, a(R, 0) / 2, 0.02, t); near(c!, a(R, n), 0.02, t); });
    each('series-mean', [1, 2, 3], (t, [mean, a0]) => { const [p, H, q, L] = nums(t.replace(/a_0/g, '')) as [number, number, number, number]; near(mean!, (p * H + q * L) / (p + q), 1e-5, t); near(a0!, 2 * mean!, 2e-6, t); });
  }, 60_000);
  it('Symmetrie: Die genannten Koeffizienten sind wirklich 0', () => {
    for (const d of [1, 2, 3, 4]) for (let i = 0; i < 25; i++) {
      const e = make('symmetry-pick', d, i * 53 + d); const F = maths(clean(e.instruction))[0]!.slice(5); const f = (x: number) => at(F, { x }); const right = e.choice!.options.find((o) => o.correct)!.text;
      const [A, B] = [[1, 2, 3, 4].map((n) => Math.abs(integral((x) => f(x) * Math.cos(n * x), -Math.PI, Math.PI, 200))), [1, 2, 3, 4].map((n) => Math.abs(integral((x) => f(x) * Math.sin(n * x), -Math.PI, Math.PI, 200)))];
      const a0 = Math.abs(integral(f, -Math.PI, Math.PI, 200));
      if (right.startsWith('Die')) expect(Math.max(...B), F).toBeLessThan(1e-6);
      else expect(Math.max(...A), F).toBeLessThan(1e-6);
      if (right.startsWith('Alle')) expect(a0, F).toBeLessThan(1e-6);
      if (right.startsWith('Es bleiben')) expect(a0, F).toBeGreaterThan(0.5);
    }
  });
  it('Spektrum: Welle, Klirrfaktor, Grundton', () => {
    each('spectrum-amplitude', [2, 3, 4], (t, v, l) => { const F = maths(t).find((x) => /\\cos.*\\sin/.test(x))!; let top = 0; for (let k = 0; k < 3600; k++) top = Math.max(top, at(F, { t: k / 500 })); near(v[0]!, top, 0.01 * v[0]! + 0.001, t); if (l > 2) { const w = Number(/cos\((\d+)t/.exec(F)![1]); for (const x of [0.1, 0.4]) near(v[0]! * Math.cos(w * x - (v[1]! * Math.PI) / 180), at(F, { t: x }), 0.012 * v[0]!, t); } });
    each('spectrum-read', [1, 2, 3], (t, [strong, f0]) => { const L = [...t.matchAll(/(\d+) Hz mit Stärke (\d+)/g)].map((m) => [Number(m[1]), Number(m[2])] as const); near(strong!, [...L].sort((x, y) => y[1] - x[1])[0]![0], 0, t); for (let g = f0! + 1; g <= L[0]![0]; g++) expect(L.every(([f]) => f % g === 0), t).toBe(false); expect(L.every(([f]) => f % f0! === 0)).toBe(true); });
    each('spectrum-distortion', [4], (t, [o, k]) => { const [g, p, q] = nums(/Grundton (.*?)\. Wie/.exec(t)![1]!) as [number, number, number]; near(o! ** 2, p * p + q * q, 1e-6, t); near(k!, (100 * Math.hypot(p, q)) / g, 1e-5, t); });
  });
  it('Impulse: das Fourier-Integral selbst', () => {
    const F = (A: number, T: number, f: number) => integral((x) => A * Math.cos(2 * Math.PI * f * x), -T / 2, T / 2, 2000);
    each('pulse-spectrum', [1], (t, [z, f]) => { const [A, T] = nums(t) as [number, number]; near(z!, F(A, T, 0), 1e-6, t); near(F(A, T, f!), 0, 1e-3, t); });
    each('pulse-spectrum', [2], (t, [T, A]) => { const [f, , area] = nums(t.replace('ersten Mal 0', '')) as [number, number, number]; near(A! * T!, area, 1e-6, t); near(F(A!, T!, f), 0, 1e-2, t); });
    each('pulse-spectrum', [3], (t, [v]) => { const [A, T] = nums(t) as [number, number]; const x = at(/fT=(\\frac\{\d\}\{\d\})/.exec(t)![1]!, {}); near(v!, F(A, T, x / T), 0.02, t); });
    each('pulse-spectrum', [4], (t, [z, f]) => { const [A, T, k] = nums(t.replace('-mal', ' mal')) as [number, number, number]; near(z!, F(A, T / k, 0), 1e-6, t); near(F(A, T / k, f!), 0, 1e-3, t); });
    each('decay-spectrum', [3], (t, [z, v]) => { const [A, d] = [num(/A=(\d+)/.exec(t)![1]!), num(/\\\(a=(\d+)/.exec(t)![1]!)]; const w = num(/bei \\\(\\omega=(\d+)\\\)\?/.exec(t)![1]!); const I = (g: (x: number) => number) => integral((x) => A * Math.exp(-d * x) * g(x), 0, 20 / d, 20000); near(z!, I(() => 1), 0.006, t); near(v!, Math.hypot(I((x) => Math.cos(w * x)), I((x) => Math.sin(w * x))), 0.006, t); });
  });
  it('DFT: komplexe Summe, Rückweg, Spiegelung', () => {
    const X = (x: readonly number[], k: number) => x.reduce<[number, number]>((s, v, n) => [s[0] + v * Math.cos((2 * Math.PI * k * n) / x.length), s[1] - v * Math.sin((2 * Math.PI * k * n) / x.length)], [0, 0]);
    each('dft-four', [1, 2, 3, 4], (t, v, l) => { const x = maths(t)[0]!.split(';\\ ').map(num); expect(x).toHaveLength(4); if (l === 1) { near(v[0]!, X(x, 0)[0], 1e-9, t); near(v[1]!, X(x, 2)[0], 1e-9, t); } if (l === 2) { near(v[0]!, X(x, 1)[0], 1e-9, t); near(v[1]!, X(x, 1)[1], 1e-9, t); } if (l === 3) near(v[0]!, Math.hypot(...X(x, 1)), 1e-9, t); if (l === 4) { near(v[0]!, X(x, 0)[0], 1e-9, t); near(v[1]!, X(x, 3)[0], 1e-9, t); near(v[2]!, X(x, 3)[1], 1e-9, t); } });
    each('dft-four', [5], (t, [x0, x1]) => { const M = maths(t); const X0 = num(M[0]!.slice(4)); const [, re, im] = /X_1=(-?\d+)([+-]\d*)i/.exec(M[1]!)!; const i = im === '+' ? 1 : im === '-' ? -1 : num(im!); const X2 = num(M[2]!.slice(4)); near(x0!, (X0 + X2 + 2 * num(re!)) / 4, 1e-9, t); near(x1!, (X0 - X2 - 2 * i) / 4, 1e-9, t); });
    each('dft-alias', [3, 5], (t, [f], l) => { const n = nums(t.replace(/-mal/g, ' mal')); const [fs, real] = [n[0]!, n[1]!]; for (let k = 0; k < 7; k++) near(Math.cos((2 * Math.PI * real * k) / fs), Math.cos((2 * Math.PI * f! * k) / fs), 1e-6, t); if (l === 5) for (let k = 0; k < 7; k++) near(Math.sin((2 * Math.PI * real * k) / fs), Math.sin((2 * Math.PI * f! * k) / fs), 1e-6, t); expect(Math.abs(f!)).toBeLessThanOrEqual(fs / 2); });
  });
});

describe('Labor und Schemata', () => {
  it('Kurve, Spektrum und Klangname', () => {
    expect(wave([1, 0, 0, 0, 0], 0.25)).toBeCloseTo(1); expect(wave([1, 0, 1 / 3, 0, 0], 0.25)).toBeCloseTo(2 / 3);
    expect(looksLike([1, 0, 0.33, 0, 0.2])).toContain('Rechteck'); expect(looksLike([1, 0.5, 0.33, 0.25, 0.2])).toContain('Sägezahn'); expect(looksLike([1, 0, -0.11, 0, 0.04])).toContain('Dreieck'); expect(looksLike([0, 0, 0, 0, 0])).toContain('Stille'); expect(looksLike([0, 0.5, 0.5, 0, 0])).toContain('fehlt');
    const p = { b1: 1.3, b2: -1, b3: 1, b4: -1, b5: 1 };
    for (const s of toneBuilderLab.scene(p).shapes) if (s.type === 'segment') { expect(Math.min(s.y1, s.y2)).toBeGreaterThanOrEqual(8); expect(Math.max(s.x1, s.x2)).toBeLessThanOrEqual(360); }
    expect(toneBuilderLab.sound!(p)).toEqual({ hertz: 220, waves: [1.3, -1, 1, -1, 1] });
    expect(evalFloat(toneBuilderLab.toTerm(p), { x: 0.7 })).toBeCloseTo(wave([1.3, -1, 1, -1, 1], 0.7 / (2 * Math.PI)));
  });
  it('Jeder Skill hat ein Schema, die Beispiele laufen durch', () => {
    const mine = SCHEMES.filter((s) => s.district === 'nu');
    expect(DISTRICTS.filter((d) => d.id === 'nu')).toHaveLength(1);
    for (const s of TF_SKILLS) expect(mine.some((x) => x.skills.includes(s.id)), s.id).toBe(true);
    const want: Record<string, string> = { 'word-by-word': '3/s + 2/(s + 1)', 'cover-up': '1 − 1 · e^(-5t)', 'there-and-back': '2 − 2', 'rc-gate': '30,3', 'close-the-loop': '0,9, Zeitkonstante 10', 'square-recipe': '0,4244', 'mirror-halves': '4 gerade, 3 ungerade', 'two-make-one': '5 · cos(ωt − 53,1°)', 'pulse-width': '3,8197', 'four-samples': 'Mittelwert 0, Grundwelle mit der Höhe 1', 'bin-to-hertz': '60 Hz' };
    for (const s of mine.filter((x) => want[x.id])) {
      const v = Object.fromEntries(s.inputs.map((i) => [i.key, i.example])) as Parameters<typeof s.result>[0];
      expect(s.problem?.(v), s.id).toBeUndefined();
      const done: string[] = []; for (let i = 0; i < 20; i++) { const f = s.next(v, done as never); if (!f || (Array.isArray(f) && !f.length)) break; const g = (Array.isArray(f) ? f[0] : f) as { want: number }; expect(Number.isFinite(g.want), s.id).toBe(true); done.push(String(g.want)); }
      expect(done.length, s.id).toBeGreaterThan(1); expect(s.result(v, done).replaceAll('−5t', '-5t'), s.id).toContain(want[s.id]!); expect(s.useOf!(v)!.length).toBeGreaterThan(30);
    }
    expect(mine.filter((x) => want[x.id])).toHaveLength(11);
  });
});

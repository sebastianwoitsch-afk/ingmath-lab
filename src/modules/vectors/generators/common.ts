/** Gemeinsames der Aufgabentypen Vektoren: Spaltenvektoren schreiben, Vektoren Eintrag für Eintrag abfragen. */
import { gridCore, type GridSpec } from '@core/learning/generator/grid';
import { askCore, type AskSpec } from '@core/learning/generator/ask';
import { choiceCore, shuffle } from '@core/learning/generator/choice';
import type { DifficultyLevel, NumberPolicy, Rng, TaskCore } from '@core/learning/types';
import { length, type Vec } from '@core/math/vector';
import { ALL, d, de, dp, m as tx, rd, signed, until, VALUES, type Spec } from '../../numerics/generators/common';
import { vgBug } from '../ids';

/** Formel im Fließtext, Gradzeichen als Hochzahl. */
export const m = (latex: string): string => tx(latex.replaceAll('°', '^{\\circ}'));
export { ALL, d, de, dp, rd, shuffle, signed, until, VALUES, type Spec };
export const choose = choiceCore;
export const option = (text: string, correct: boolean, feedback: string, bug?: string) => ({ text, correct, feedback, ...(bug ? { bug: vgBug(bug) } : {}) });
export const ask = (t: AskSpec): TaskCore => askCore({ decimal: true, ...t });
/** Exakte Antworten: Brüche statt Kommazahlen. */
export const askExact = (t: AskSpec): TaskCore => askCore(t);
export const col = (xs: readonly (number | string)[]): string => `\\begin{pmatrix}${xs.map((x) => (typeof x === 'number' ? d(x) : x)).join('\\\\')}\\end{pmatrix}`;
/** Spaltenvektor im Fließtext */
export const V = (xs: readonly (number | string)[]): string => m(col(xs));
/** Punkt: A(1 | 2 | 3) */
export const P = (name: string, xs: readonly (number | string)[]): string => `${name}(${xs.map((x) => (typeof x === 'number' ? de(x) : x)).join('\u00a0|\u00a0')})`;
const AXES = ['x', 'y', 'z'] as const;
export interface VecAnswer { readonly name: string; readonly value: Vec; readonly wrong?: readonly (readonly [Vec, string, string?])[]; readonly tolerance?: number }
/** Vektoren Eintrag für Eintrag; mehrere stehen nebeneinander. */
export const askVec = (t: Omit<GridSpec, 'cols' | 'rowHeads'> & { readonly vectors: readonly VecAnswer[] }): TaskCore => {
  const { vectors, ...rest } = t;
  return gridCore({ ...rest, rowHeads: AXES.slice(0, vectors[0]!.value.length), cols: vectors.map((x) => ({ head: x.name, values: x.value, ...(x.tolerance ? { tolerance: x.tolerance } : {}), wrong: (x.wrong ?? []).map(([w, text, bug]) => (bug ? ([w, text, vgBug(bug)] as const) : ([w, text] as const))) })) });
};
export const nz = (rng: Rng, lo: number, hi: number): number => until(() => rng.int(lo, hi) || null);
export const vec = (rng: Rng, n: number, lo = -6, hi = 6): number[] => until(() => { const v = Array.from({ length: n }, () => rng.int(lo, hi)); return v.filter((x) => x !== 0).length >= n - 1 ? v : null; });
export const TRIPLES = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [7, 24, 25], [12, 16, 20], [20, 21, 29]] as const;
/** Vektoren mit ganzer Länge */
export const QUADS = [[1, 2, 2, 3], [2, 3, 6, 7], [1, 4, 8, 9], [4, 4, 7, 9], [2, 4, 4, 6], [2, 6, 9, 11], [6, 6, 7, 11], [3, 4, 12, 13], [2, 5, 14, 15], [2, 10, 11, 15]] as const;
/** Vektor mit ganzer Länge, Reihenfolge und Vorzeichen gewürfelt. */
export const quad = (rng: Rng, max = 15): { v: number[]; len: number } => { const q = until(() => { const x = rng.pick(QUADS); return x[3] <= max ? x : null; }); return { v: rng.shuffle([q[0], q[1], q[2]] as number[]).map((x) => (rng.chance(0.4) ? -x : x)), len: q[3] }; };
/** a·x+b·y+c·z, Einsen und Nullen ausgelassen */
export const planeTex = (n: Vec): string => { let s = ''; n.forEach((k, i) => { if (k) s += `${k < 0 ? '-' : s ? '+' : ''}${Math.abs(k) === 1 ? '' : d(Math.abs(k))}${AXES[i]}`; }); return s || '0'; };
export const lineTex = (a: Vec, u: Vec, t = 't', name = '\\vec{x}'): string => `${name}=${col(a)}+${t}\\cdot${col(u)}`;
export const planeParTex = (a: Vec, u: Vec, v: Vec): string => `\\vec{x}=${col(a)}+r\\cdot${col(u)}+s\\cdot${col(v)}`;
/** 1·2+3·(-4) */
export const dotTex = (a: Vec, b: Vec): string => a.map((x, i) => `${dp(x)}\\cdot${dp(b[i]!)}`).join('+');
export const rootTex = (v: Vec): string => `\\sqrt{${v.map((x) => `${dp(x)}^2`).join('+')}}`;
export const isWhole = (x: number): boolean => Math.abs(x - Math.round(x)) < 1e-9;
export const lenText = (v: Vec): string => (isWhole(length(v)) ? de(length(v)) : `rund ${de(length(v), 2)}`);
export const DEG = Math.PI / 180;
export const TWO = 'Runde auf zwei Stellen nach dem Komma.';
export const ONE = 'Runde auf eine Stelle nach dem Komma.';
export function vgNumberPolicy(_d: DifficultyLevel): NumberPolicy {
  return { maxAbsCoefficient: 5000, maxAbsIntermediate: 1000000, maxDenominator: 1000000, maxExponent: 9, allowNegative: true };
}

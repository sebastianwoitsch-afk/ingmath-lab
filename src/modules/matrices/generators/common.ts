/** Gemeinsames der Aufgabentypen Matrizen: Matrizen schreiben, Eintrag für Eintrag abfragen, Gauß-Blatt anhängen. */
import { askCore, type AskSpec } from '@core/learning/generator/ask';
import { choiceCore, shuffle } from '@core/learning/generator/choice';
import { gridCore, toFraction, type GridSpec } from '@core/learning/generator/grid';
import type { DifficultyLevel, NumberPolicy, Rng, RowWork, TaskCore } from '@core/learning/types';
import { num, numR } from '@core/math/ast';
import { toLatex } from '@core/math/latex';
import type { Mat } from '@core/math/matrix';
import { ALL, d, de, dp, m, rd, until, VALUES, type Spec } from '../../numerics/generators/common';
import { mxBug } from '../ids';

export { ALL, d, de, dp, m, rd, shuffle, until, VALUES, type Spec };
type E = number | string;
/** Zahl in einer Matrix: ganze Zahl oder Bruch. */
export const q = (x: number): string => { const r = toFraction(x); return toLatex(r.den === 1 ? num(r.num) : numR(r)); };
export const M = (a: readonly (readonly E[])[]): string => `\\begin{pmatrix}${a.map((r) => r.map((x) => (typeof x === 'number' ? q(x) : x)).join('&')).join('\\\\')}\\end{pmatrix}`;
export const col = (v: readonly E[]): string => M(v.map((x) => [x]));
/** Matrix mit Strich vor der letzten Spalte, als zwei Matrizen nebeneinander geschrieben */
export const V = (v: readonly E[]): string => m(col(v));
export const MM = (a: readonly (readonly E[])[]): string => m(M(a));
export const tuple = (v: readonly number[]): string => `(${v.map((x) => de(x)).join('\u00a0|\u00a0')})`;
export const choose = choiceCore;
export const option = (text: string, correct: boolean, feedback: string, bug?: string) => ({ text, correct, feedback, ...(bug ? { bug: mxBug(bug) } : {}) });
type Extra = { readonly work?: RowWork };
export const ask = ({ work, ...t }: AskSpec & Extra): TaskCore => { const c = askCore(t); return work ? { ...c, table: { ...c.table!, work } } : c; };
export const askDec = (t: AskSpec & Extra): TaskCore => ask({ decimal: true, ...t });
export interface MatAnswer { readonly head?: string; readonly value: Mat; readonly wrong?: readonly (readonly [Mat, string, string?])[] }
/** Eine Matrix (oder ein Vektor) als Antwort. */
export const askMat = (t: Omit<GridSpec, 'cols' | 'rowHeads'> & MatAnswer & Extra): TaskCore => {
  const { head, value, wrong = [], work, more, ...rest } = t;
  return gridCore({ ...rest, rowHeads: value.map(() => ''), cols: value[0]!.map((_, j) => ({ head: j === 0 && value[0]!.length === 1 ? head ?? '' : '', values: value.map((r) => r[j]!), wrong: wrong.map(([w, text, bug]) => (bug ? ([w.map((r) => r[j]!), text, mxBug(bug)] as const) : ([w.map((r) => r[j]!), text] as const))) })), more: { ...more, ...(work ? { work } : {}) } });
};
export const nz = (rng: Rng, lo: number, hi: number): number => until(() => rng.int(lo, hi) || null);
export const mat = (rng: Rng, rows: number, cols: number, lo = -4, hi = 5): number[][] => Array.from({ length: rows }, () => Array.from({ length: cols }, () => rng.int(lo, hi)));
export const vec = (rng: Rng, n: number, lo = -4, hi = 5): number[] => until(() => { const v = Array.from({ length: n }, () => rng.int(lo, hi)); return v.some((x) => x !== 0) ? v : null; });
/** Matrix mit Determinante ±1 aus einfachen Zeilenumformungen: ganze Inverse. */
export const unimodular = (rng: Rng, n: number, moves = 4): number[][] => until(() => {
  const a: number[][] = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)));
  for (let k = 0; k < moves; k++) { const [i, j] = [rng.int(0, n - 1), rng.int(0, n - 1)]; if (i === j) continue; const f = rng.pick([1, -1, 2, -2]); a[i] = a[i]!.map((x, c) => x + f * a[j]![c]!); }
  return a.flat().every((x) => Math.abs(x) <= 7) && a.flat().filter((x) => x === 0).length <= (n === 2 ? 0 : 3) ? a : null;
});
/** x+2y−z als Text einer Gleichung */
export const lhs = (r: readonly number[], names: readonly string[] = ['x', 'y', 'z']): string => { let s = ''; r.forEach((k, i) => { if (k) s += `${k < 0 ? '-' : s ? '+' : ''}${Math.abs(k) === 1 ? '' : d(Math.abs(k))}${names[i]}`; }); return s || '0'; };
export const equations = (a: Mat): string => a.map((r) => m(`${lhs(r.slice(0, -1))}=${d(r.at(-1)!)}`)).join(', ');
export const augmented = (matrix: Mat, goal: RowWork['goal'] = 'echelon', bar = matrix[0]!.length - 1): RowWork => ({ matrix, goal, bar });
export const inner = (r: readonly number[], v: readonly number[]): string => r.map((x, k) => `${dp(x)}\\cdot ${dp(v[k]!)}`).join('+');
export const TWO = 'Runde auf zwei Stellen nach dem Komma.';
export function mxNumberPolicy(_d: DifficultyLevel): NumberPolicy {
  return { maxAbsCoefficient: 5000, maxAbsIntermediate: 1000000, maxDenominator: 1000000, maxExponent: 9, allowNegative: true };
}

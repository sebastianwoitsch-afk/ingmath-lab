/** Gemeinsames der Aufgabentypen Numerik: Alles sind Werte, meist gerundet, oder eine Auswahl. */
import { askCore, dec, type AskSpec } from '@core/learning/generator/ask';
import { choiceCore } from '@core/learning/generator/choice';
import type { DifficultyLevel, NumberPolicy, Rng, TaskCore } from '@core/learning/types';
import { nuBug } from '../ids';


export { ALL, m, nz, par, poly, signed, VALUES, type Spec } from '../../derivatives/generators/common';
export { dec };
/** Runden ohne Gleitkommareste. */
export const rd = (v: number, n = 6): number => Math.round(v * 10 ** n + Math.sign(v) * 1e-7) / 10 ** n || 0;
/** Zahl im Fließtext, mit Komma und richtigem Minus. */
export const de = (v: number, n = 6): string => String(rd(v, n)).replace('.', ',').replace('-', '−');
/** Zahl in einer Formel, auf Wunsch mit Klammer um negative. */
export const d = (v: number, n = 6): string => dec(rd(v, n));
export const dp = (v: number, n = 6): string => (rd(v, n) < 0 ? `(${d(v, n)})` : d(v, n));
/** Summe aus lauter Zahlen: 1+2-3 */
export const plus = (xs: readonly number[], n = 6): string => xs.map((x, i) => (i && x >= 0 ? `+${d(x, n)}` : d(x, n))).join('');
export const ask = (t: AskSpec): TaskCore => askCore({ decimal: true, ...t });
export const choose = choiceCore;
export const option = (text: string, correct: boolean, feedback: string, bug?: string) => ({ text, correct, feedback, ...(bug ? { bug: nuBug(bug) } : {}) });
export const until = <T>(make: () => T | null): T => { for (;;) { const x = make(); if (x !== null) return x; } };
export const flip = (rng: Rng): 1 | -1 => (rng.chance(0.5) ? 1 : -1);
export type Pt = readonly [number, number];
export const points = (ps: readonly Pt[]): string => ps.map(([x, y]) => `(${de(x)} | ${de(y)})`).join(', ');
export const sum = (xs: readonly number[]): number => rd(xs.reduce((s, x) => s + x, 0), 9);
/** y' = a·x + b·y + c */
export interface Field { readonly a: number; readonly b: number; readonly c: number }
export const slope = (f: Field, x: number, y: number): number => rd(f.a * x + f.b * y + f.c, 9);
export function fieldTex({ a, b, c }: Field): string {
  let s = '';
  for (const [k, v] of [[a, 'x'], [b, 'y']] as const) if (k) s += `${k > 0 ? (s ? '+' : '') : '-'}${Math.abs(k) === 1 ? '' : d(Math.abs(k))}${v}`;
  if (c) s += `${c > 0 ? (s ? '+' : '') : '-'}${d(Math.abs(c))}`;
  return `y'=${s || '0'}`;
}
export const STEPS = [0.5, 0.2, 0.1] as const;
export const TOL = 0.0011;
export const FOUR = 'Runde auf vier Stellen nach dem Komma.';
/** „jede Sekunde“, „alle 0,5 Sekunden“ */
export const each = (h: number, one: string, many: string): string => (h === 1 ? `jede ${one}` : `alle ${de(h)} ${many}`);
/** „doppelt“, „viermal“, „zehnmal“ */
export const fold = (k: number): string => ({ 2: 'doppelt', 4: 'viermal', 10: 'zehnmal' })[k] ?? `${k}-mal`;
/** „halb so groß“, „viermal kleiner“ */
export const shrink = (k: number): string => (k === 2 ? 'halb so groß' : `${fold(k)} kleiner`);
export function nuNumberPolicy(_d: DifficultyLevel): NumberPolicy {
  return { maxAbsCoefficient: 2000, maxAbsIntermediate: 100000, maxDenominator: 1000000, maxExponent: 20, allowNegative: true };
}

/** Gemeinsames der Aufgaben mit großen Zahlen und aus der Werkstatt. */
import type { AskSpec, Unknown } from '@core/learning/generator/ask';
import type { BugPatternId } from '@core/ids';
import type { DifficultyLevel, NumberSize, Rng, SizedParts, TaskCore } from '@core/learning/types';
import { ask, round } from '../common';

export type Sized = Readonly<Record<string, Partial<Record<Exclude<NumberSize, 'small'>, (rng: Rng, d: DifficultyLevel) => TaskCore>>>>;

/** Zahl als Formel, ab 1 000 mit schmalen Lücken. */
export const z = (x: number): string => {
  const [whole, rest] = String(Number(Math.abs(x).toFixed(6))).split('.') as [string, string?];
  return `${x < 0 ? '-' : ''}${whole.replace(/\B(?=(\d{3})+(?!\d))/g, '\\,')}${rest ? `{,}${rest}` : ''}`;
};
/** Dieselbe Zahl im Fließtext. */
export const t = (x: number): string => z(x).replaceAll('\\,', '\u00a0').replace('{,}', ',').replace('-', '−');
/** Geldbetrag mit zwei Stellen. */
export const euro = (x: number): string => {
  const [a, b] = Math.abs(x).toFixed(2).split('.') as [string, string];
  return `${x < 0 ? '−' : ''}${t(Number(a))},${b} €`;
};
export const zp = (x: number): string => (x < 0 ? `\\left(${z(x)}\\right)` : z(x));

/** Summe, bei der jeder Übertrag vergessen wurde. */
export const withoutCarry = (a: number, b: number): number => {
  let [x, y, place, out] = [a, b, 1, 0];
  while (x || y) {
    out += (((x % 10) + (y % 10)) % 10) * place;
    [x, y, place] = [Math.floor(x / 10), Math.floor(y / 10), place * 10];
  }
  return out;
};
export const hasCarry = (a: number, b: number): boolean => withoutCarry(a, b) !== a + b;

export const nine = (x: number): number => Math.abs(x) % 9;
/** Neunerprobe zu einer Malaufgabe mit ganzen Zahlen. */
export const nineProof = (a: number, b: number): string => `Neunerprobe: ${t(a)} hat den Rest ${nine(a)}, ${t(b)} hat den Rest ${nine(b)}. Malgenommen ${nine(a) * nine(b)}, also Rest ${(nine(a) * nine(b)) % 9}. Das Ergebnis ${t(a * b)} hat auch den Rest ${nine(a * b)}. Passt.`;

type Wrong = readonly [number, string, (BugPatternId | undefined)?];
interface One extends SizedParts {
  readonly text: string;
  readonly value: number;
  readonly name?: string;
  readonly wrong?: readonly Wrong[];
  /** So viel darf die Eingabe abweichen (gerundete Ergebnisse). */
  readonly tol?: number;
  readonly check?: string;
  readonly hints: readonly [string, string];
  readonly way: string;
  readonly next?: string;
  readonly noEstimate?: true;
}
/** Falsche Werte, die mit dem richtigen oder untereinander zusammenfallen, weglassen. */
const sift = (value: number, tol: number, wrong: readonly Wrong[]): Wrong[] => {
  const seen = [value];
  return wrong.filter(([x]) => Number.isFinite(x) && !seen.some((s) => Math.abs(s - round(x)) <= Math.max(tol, 1e-6)) && seen.push(round(x)) > 0).map(([x, text, bug]) => [round(x), text, bug] as const);
};
const parts = (p: SizedParts & { noEstimate?: true }): Partial<TaskCore> => ({ ...(p.help ? { help: p.help } : {}), ...(p.proof ? { proof: p.proof } : {}), ...(p.noEstimate ? { noEstimate: true } : {}) });

/** Aufgabe mit einem gesuchten Wert. */
export function one(q: One): TaskCore {
  const u: Unknown = { name: q.name ?? '\\text{Ergebnis}', value: round(q.value), wrong: sift(round(q.value), q.tol ?? 0, q.wrong ?? []) as never, ...(q.tol ? { tolerance: q.tol } : {}) };
  return { ...ask({ instruction: q.text, find: [u], hints: q.hints, solution: q.way, ...(q.check ? { check: q.check } : {}), ...(q.next ? { next: q.next } : {}) }), ...parts(q) };
}
/** Aufgabe mit mehreren gesuchten Werten. */
export const many = (q: AskSpec & SizedParts & { noEstimate?: true }): TaskCore => ({ ...ask({ ...q, find: q.find.map((u) => ({ ...u, wrong: sift(round(Number(u.value)), u.tolerance ?? 0, (u.wrong ?? []) as never) as never })) }), ...parts(q) });
/** Auf so viele Stellen runden; die Eingabe darf eine halbe Stelle danebenliegen. */
export const rounded = (x: number, places: number): { value: number; tol: number } => ({ value: round(x, places), tol: 0.5001 * 10 ** -places });

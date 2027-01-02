/**
 * Fragen nach einem fehlenden Wert statt nach einem Rechenweg: „Welche Zahl gehört für a hin?“
 * Damit prüfen die oberen Stufen, ob ein Gesetz auch rückwärts oder mit Parameter sitzt.
 */
import type { BugPatternId } from '../../ids';
import { num, numR, sym } from '../../math/ast';
import { toLatex, withDecimalDisplay } from '../../math/latex';
import * as Q from '../../math/rational';
import { asLatex, type Rational } from '../../math/types';
import type { CellMistake, Rng, TableCell, TableTask, TaskCore } from '../types';

type N = number | Rational;
const rat = (n: N): Rational => (typeof n !== 'number' ? n : Number.isInteger(n) ? Q.rat(n) : Q.rat(Math.round(n * 1e6), 1e6));

export interface Unknown {
  /** Name der gesuchten Zahl als LaTeX; ein Buchstabe, wenn `check` damit rechnet. */
  readonly name: string;
  readonly value: N;
  /** Typische falsche Werte mit Rückmeldung (Werte, die zufällig stimmen, fallen weg). */
  readonly wrong?: readonly (readonly [N, string, BugPatternId?])[];
  /** Näherungswerte: so viel darf die Eingabe abweichen. */
  readonly tolerance?: number;
}

export interface AskSpec {
  readonly instruction: string;
  readonly find: readonly Unknown[];
  /** Gleichung (LaTeX), die mit den gesuchten Werten für alle übrigen Buchstaben gilt – rechnen die Tests nach. */
  readonly check?: string;
  readonly hints: readonly [string, string];
  /** Der Weg in ein, zwei Sätzen; erscheint nach dem Lösen und im Rückblick. */
  readonly solution: string;
  /** Werte als Dezimalzahl statt als Bruch zeigen. */
  readonly decimal?: boolean;
  /** Was das Ergebnis bringt und wie es weitergeht. */
  readonly next?: string;
  /** Tafel zum Aufklappen. */
  readonly panel?: TableTask['panel'];
}

/** Vorzahl 1 weglassen: 1x² wird zu x², −1x zu −x. */
export const noOnes = (latex: string): string => latex.replace(/(?<![\d.,}^_])1(?=[a-z](?![a-z]))/g, '');
/** Formel im Fließtext. */
export const tx = (latex: string): string => `\\(${noOnes(latex)}\\)`;
/** Anzahl mit passendem Hauptwort: 1 Stunde, 3 Stunden. */
export const amount = (n: number, one: string, many: string): string => `${n} ${n === 1 ? one : many}`;
/** Zahl als LaTeX (Bruch, wenn nötig). */
export const tn = (n: N): string => {
  const r = rat(n);
  return toLatex(r.den === 1 ? num(r.num) : numR(r));
};
/** Quotient, wenn der Teiler sicher nicht 0 ist. */
export const quot = (a: Rational, b: Rational): Rational => Q.div(a, b)!;
/** Dezimalzahl mit Komma. */
export const dec = (n: number): string => String(Number(n.toFixed(6))).replace('.', '{,}');
/** Summand mit Vorzeichen: „+3“, „-3“, leer bei 0. */
export const signed = (n: number, rest = ''): string => (n === 0 ? '' : `${n < 0 ? '-' : '+'}${Math.abs(n) === 1 && rest ? '' : Math.abs(n)}${rest}`);
/** Vorzahl vor einer Variablen: 1 → „x“, −1 → „-x“. */
export const lead = (n: number, rest: string): string => (n === 1 ? rest : n === -1 ? `-${rest}` : `${n}${rest}`);

export function askCore(t: AskSpec): TaskCore {
  const show = (r: Rational) => withDecimalDisplay(!!t.decimal, () => asLatex(toLatex(r.den === 1 ? num(r.num) : numR(r))));
  const cell = (u: Unknown): TableCell => {
    const answer = rat(u.value);
    const mistakes = (u.wrong ?? []).map(([v, text, bug]): CellMistake => ({ value: rat(v), text: text, ...(bug ? { bug } : {}) })).filter((x) => !Q.eq(x.value, answer));
    return { answer, answerLatex: show(answer), ...(mistakes.length ? { mistakes } : {}), ...(u.tolerance ? { tolerance: u.tolerance } : {}) };
  };
  return {
    start: sym('W'),
    instruction: t.instruction,
    targetForms: [],
    ...(t.next ? { next: t.next } : {}),
    domain: { variables: [], ...(t.decimal ? { params: { decimals: 1 } } : {}) },
    table: {
      corner: asLatex(''),
      colHeads: [asLatex('\\text{Wert}')],
      rowHeads: t.find.map((u) => asLatex(u.name)),
      cells: t.find.map((u) => [cell(u)]),
      hints: [t.hints[0], t.hints[1]],
      solution: t.solution,
      ...(t.panel ? { panel: t.panel } : {}),
      ...(t.check ? { check: asLatex(t.check) } : {}),
    },
  };
}

/** Würfelt so lange neu, bis eine brauchbare Aufgabe herauskommt (null = nicht brauchbar). */
export const again =
  <T>(make: (rng: Rng) => T | null) =>
  (rng: Rng): T => {
    for (;;) {
      const core = make(rng);
      if (core) return core;
    }
  };

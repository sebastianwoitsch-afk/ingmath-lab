/** Vektoren und Matrizen als Antwort: ein Raster, in dem jeder Eintrag einzeln geprüft wird. */
import type { BugPatternId } from '../../ids';
import { num, numR, sym } from '../../math/ast';
import { toLatex } from '../../math/latex';
import * as Q from '../../math/rational';
import { asLatex, type Rational } from '../../math/types';
import type { CellMistake, TableCell, TableTask, TaskCore } from '../types';

type N = number | Rational;
/** Kommazahlen bis sechs Stellen; einfache Brüche wie 1/3 werden als Bruch erkannt. */
export const toFraction = (n: N): Rational => {
  if (typeof n !== 'number') return n;
  for (let d = 1; d <= 400; d++) { const k = n * d; if (Math.abs(k - Math.round(k)) < 1e-9 * d) return Q.rat(Math.round(k), d); }
  return Q.rat(Math.round(n * 1e6), 1e6);
};
const tex = (r: Rational) => asLatex(toLatex(r.den === 1 ? num(r.num) : numR(r)));

export interface GridColumn {
  /** Überschrift der Spalte als LaTeX, '' = keine. */
  readonly head: string;
  readonly values: readonly N[];
  /** Typische falsche Spalten; gemeldet wird nur, wo der Eintrag wirklich abweicht. */
  readonly wrong?: readonly (readonly [readonly N[], string, BugPatternId?])[];
  readonly tolerance?: number;
}
export interface GridSpec {
  readonly instruction: string;
  readonly cols: readonly GridColumn[];
  readonly rowHeads: readonly string[];
  /** Eine Zahl, die zusätzlich gefragt ist, als eigene Zeile in der ersten Spalte. */
  readonly hints: readonly [string, string];
  readonly solution: string;
  readonly next?: string;
  /** Klammern um das Raster, damit es wie ein Vektor oder eine Matrix aussieht. */
  readonly frame?: boolean;
  /** Strich vor dieser Spalte (rechte Seite eines Gleichungssystems). */
  readonly bar?: number;
  /** Zusätzliche Teile der Tabelle (Umformen in Zeilen). */
  readonly more?: Partial<TableTask>;
}

export function gridCore(t: GridSpec): TaskCore {
  const cell = (c: GridColumn, i: number): TableCell => {
    const answer = toFraction(c.values[i]!);
    const mistakes = (c.wrong ?? []).map(([w, text, bug]): CellMistake => ({ value: toFraction(w[i]!), text, ...(bug ? { bug } : {}) })).filter((x) => !Q.eq(x.value, answer));
    return { answer, answerLatex: tex(answer), ...(mistakes.length ? { mistakes } : {}), ...(c.tolerance ? { tolerance: c.tolerance } : {}) };
  };
  return {
    start: sym('W'),
    instruction: t.instruction,
    targetForms: [],
    ...(t.next ? { next: t.next } : {}),
    domain: { variables: [] },
    table: {
      corner: asLatex(''),
      colHeads: t.cols.map((c) => asLatex(c.head)),
      rowHeads: t.rowHeads.map(asLatex),
      cells: t.rowHeads.map((_, i) => t.cols.map((c) => cell(c, i))),
      hints: [t.hints[0], t.hints[1]],
      solution: t.solution,
      ...(t.frame !== false ? { frame: true } : {}),
      ...(t.bar !== undefined ? { bar: t.bar } : {}),
      ...t.more,
    },
  };
}

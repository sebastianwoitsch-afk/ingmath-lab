/**
 * Antworten mit vielen richtigen Schreibweisen: eine Gerade, eine Ebene, ein Normalenvektor.
 * Erst wenn die ganze Gruppe ausgefüllt ist, wird geprüft, ob sie dasselbe beschreibt wie die Musterlösung.
 */
import { cross, dot, isZero, minus, parallel, type Vec } from '../math/vector';
import type { CellMistake, FreeForm, TableTask } from './types';
import { toNumber } from '../math/rational';

export type Grid = readonly (readonly number[])[]; // Spalten

/** Spalten, die gemeinsam geprüft werden. */
export const freeCols = (f: FreeForm): readonly number[] => f.cols;
export const inFree = (t: TableTask, col: number): boolean => !!t.free?.cols.includes(col);

/** undefined = richtig, sonst was nicht stimmt. */
export function checkFree(f: FreeForm, right: Grid, mine: Grid): string | undefined {
  const zero = 'Ein Vektor aus lauter Nullen hat keine Richtung.';
  if (f.kind === 'multiple') {
    for (let i = 0; i < right.length; i++) {
      if (isZero(mine[i]!)) return f.zero ?? zero;
      if (!parallel(right[i]!, mine[i]!)) return f.text ?? 'Die Richtung stimmt noch nicht. Jedes Vielfache der Lösung würde zählen, dieses hier ist keins.';
      if (f.unit && Math.abs(dot(mine[i]!, mine[i]!) - dot(right[i]!, right[i]!)) > 1e-6) return 'Die Richtung stimmt, die Länge noch nicht. Teil durch die Länge, damit 1 herauskommt.';
    }
    return undefined;
  }
  const [A, ...span] = right as [Vec, ...Vec[]];
  const [P, ...own] = mine as [Vec, ...Vec[]];
  if (own.some(isZero)) return zero;
  const way = minus(P, A);
  if (f.kind === 'line') {
    const [onIt, along] = [parallel(span[0]!, way), parallel(span[0]!, own[0]!)];
    if (!along) return onIt ? 'Der Punkt passt, er liegt auf der Geraden. Die Richtung stimmt noch nicht.' : 'Weder der Punkt noch die Richtung passen schon.';
    return onIt ? undefined : 'Die Richtung passt. Der Punkt liegt aber nicht auf der Geraden.';
  }
  const n = cross(span[0]!, span[1]!);
  if (own.some((u) => Math.abs(dot(n, u)) > 1e-9)) return 'Mindestens eine deiner Richtungen zeigt aus der Ebene heraus.';
  if (parallel(own[0]!, own[1]!)) return 'Deine beiden Richtungen sind Vielfache voneinander. Damit kommst du nur auf einer Geraden voran.';
  return Math.abs(dot(n, way)) > 1e-9 ? 'Die Richtungen passen. Der Punkt liegt aber nicht in der Ebene.' : undefined;
}

/** Steckt hinter der falschen Gruppe ein bekannter Fehler? Die Musterlösung wird dazu an den Fehlerstellen ausgetauscht. */
export function freeMistake(t: TableTask, mine: Grid): CellMistake | undefined {
  const f = t.free!;
  const cell = (i: number, j: number) => { const c = t.cells[i]![j]!; return 'answer' in c ? c : undefined; };
  const texts = [...new Set(f.cols.flatMap((j) => t.cells.flatMap((_, i) => cell(i, j)?.mistakes?.map((x) => x.text) ?? [])))];
  for (const text of texts) {
    let found: CellMistake | undefined;
    const bad = f.cols.map((j) => t.cells.map((_, i) => { const c = cell(i, j)!; const w = c.mistakes?.find((x) => x.text === text); if (w) found = w; return toNumber(w?.value ?? c.answer); }));
    if (found && checkFree(f, bad, mine) === undefined) return found;
  }
  return undefined;
}

/** Name eines Tabellenfelds, auch wenn eine Matrix weder Zeilen- noch Spaltenköpfe hat. */
import type { TableTask } from './types';

const bare = (t: TableTask): boolean => t.rowHeads.every((h) => !h) && (t.rowHeads.length > 1 || (t.colHeads.length > 1 && t.colHeads.every((h) => !h)));
/** „Zeile 2, Spalte 3“ bei Matrizen ohne Köpfe, sonst undefined. */
export function plainCell(t: TableTask, r: number, c: number): string | undefined {
  if (!bare(t)) return undefined;
  if (t.rowHeads.length === 1) return `${c + 1}. Zahl`;
  return t.colHeads.length > 1 ? `Zeile ${r + 1}, Spalte ${c + 1}` : `Zeile ${r + 1}`;
}

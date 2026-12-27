/** Was der Rechner behält, wenn man ihn zumacht: Speicher, Ans, Einstellungen, Verlauf. Nur auf diesem Gerät, nicht in der Datensicherung. */
import { int, type AngleUnit, type Num } from '@core/calculator/exact';
import type { MemoryName } from '@core/calculator/evaluate';
import type { NumberFormat } from '@core/calculator/display';

export interface CalcState {
  readonly unit: AngleUnit;
  /** Mathe → Mathe (exakt zuerst) oder Mathe → Dezim. */
  readonly exactFirst: boolean;
  readonly format: NumberFormat;
  readonly ans: Num;
  readonly memory: Partial<Readonly<Record<MemoryName, Num>>>;
  readonly history: readonly string[];
}
export const FACTORY: CalcState = { unit: 'D', exactFirst: true, format: { kind: 'norm', n: 1 }, ans: int(0), memory: {}, history: [] };
const KEY = 'ingmath-calculator';

export function loadCalc(): CalcState {
  try {
    const raw = globalThis.localStorage?.getItem(KEY);
    return raw ? { ...FACTORY, ...(JSON.parse(raw) as Partial<CalcState>) } : FACTORY;
  } catch {
    return FACTORY;
  }
}
export function saveCalc(s: CalcState): void {
  try {
    globalThis.localStorage?.setItem(KEY, JSON.stringify(s));
  } catch {
    /* gesperrter Speicher: Dann vergisst der Rechner beim Schließen alles */
  }
}

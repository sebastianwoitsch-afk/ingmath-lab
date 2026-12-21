/**
 * Grenzwerte numerisch abschätzen (für Generatoren und die Kontrolle von Grenzwert-Zellen):
 * einseitig an einer Stelle und für x → ±∞. Ergebnis: Zahl, +∞, −∞ oder undefined (kein Grenzwert erkennbar).
 */
import { evalFloat } from './evaluate';
import type { ExprNode, VarName } from './types';

export type LimitValue = number | typeof Infinity | undefined;

function settle(values: readonly (number | undefined)[]): LimitValue {
  if (values.some((v) => v === undefined || Number.isNaN(v))) return undefined;
  const v = values as number[];
  const last = v.at(-1)!;
  const grows = v.every((x, i) => i === 0 || Math.abs(x) > Math.abs(v[i - 1]!) * 5);
  if (grows && Math.abs(last) > 1e6) return last > 0 ? Infinity : -Infinity;
  const spread = Math.abs(v.at(-1)! - v.at(-2)!);
  if (spread < 1e-6 * Math.max(1, Math.abs(last))) {
    const r = Math.round(last * 1e6) / 1e6;
    return Object.is(r, -0) ? 0 : r;
  }
  return undefined;
}

/** lim x → x₀ von links (side = −1) bzw. rechts (side = 1). */
export function limitAt(f: ExprNode, x: VarName, x0: number, side: 1 | -1): LimitValue {
  return settle([3, 4, 5, 6, 7, 8].map((k) => evalFloat(f, { [x]: x0 + side * 10 ** -k })));
}

/** lim x → +∞ (dir = 1) bzw. −∞ (dir = −1). */
export function limitAtInfinity(f: ExprNode, x: VarName, dir: 1 | -1): LimitValue {
  return settle([3, 4, 5, 6, 7].map((k) => evalFloat(f, { [x]: dir * 10 ** k })));
}

/** „\\infty“, „+\\infty“ → 1, „-\\infty“ → −1, sonst undefined. */
export function infinityOf(latex: string): 1 | -1 | undefined {
  const s = latex.replace(/\\left|\\right|\s+/g, '');
  if (/^\+?\\infty$/.test(s)) return 1;
  if (/^-\\infty$/.test(s)) return -1;
  return undefined;
}

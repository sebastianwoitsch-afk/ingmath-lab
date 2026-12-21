/**
 * Tafel der kumulierten Binomialverteilung F(n; p; k) = P(X ≤ k), auf 4 Stellen
 * gerundet wie in gedruckten Formelsammlungen. Wird beim Laden berechnet, nicht gespeichert.
 */
import * as Q from '../../math/rational';
import type { Rational } from '../../math/types';

export const TABLE_N = [5, 10, 20, 50, 100] as const;
export const TABLE_P = [0.05, 0.1, 0.2, 0.25, 0.3, 0.4, 0.5] as const;

/** Exakte Gleitkomma-Werte P(X ≤ k) für k = 0 … n (Rekursion über P(X = k)). */
export function binomialCdf(n: number, p: number): number[] {
  const pmf: number[] = [];
  let pk = (1 - p) ** n;
  for (let k = 0; k <= n; k++) {
    pmf.push(pk);
    pk = (pk * (n - k) * p) / ((k + 1) * (1 - p));
  }
  const out: number[] = [];
  pmf.reduce((s, v, k) => ((out[k] = s + v), s + v), 0);
  return out;
}

/** Tabellenwert als exakter Dezimalbruch mit 4 Stellen (Werte ab 0,99995 als 1,0000). */
export function tableValue(n: number, p: number, k: number): Rational {
  if (k < 0) return Q.ZERO;
  if (k >= n) return Q.ONE;
  const v = binomialCdf(n, p)[k]!;
  return Q.rat(Math.round(v * 10000), 10000);
}

/** Eine Tabellenspalte für die Anzeige: k mit F(k), bis der Wert 1,0000 erreicht. */
export function tableColumn(n: number, p: number): { k: number; f: string }[] {
  const out: { k: number; f: string }[] = [];
  for (let k = 0; k <= n; k++) {
    const r = tableValue(n, p, k);
    out.push({ k, f: (r.num / r.den).toFixed(4).replace('.', ',') });
    if (r.num === r.den) break;
  }
  return out;
}

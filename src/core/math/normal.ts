/**
 * Standardnormalverteilung Φ(z) wie in gedruckten Tafeln: z mit höchstens zwei
 * Nachkommastellen, Werte auf 4 Stellen gerundet. Φ(−z) = 1 − Φ(z) gilt exakt, weil
 * negative z über die Symmetrie aus dem positiven Tafelwert entstehen.
 */
import * as Q from './rational';
import type { Rational } from './types';

/** Φ(z) als Gleitkommazahl (Reihe von Marsaglia, auf |z| ≤ 8 genauer als 1e-12). */
export function phiFloat(z: number): number {
  if (z < -8) return 0;
  if (z > 8) return 1;
  let sum = z;
  let term = z;
  for (let i = 1; i < 200; i++) {
    term *= (z * z) / (2 * i + 1);
    sum += term;
    if (Math.abs(term) < 1e-17) break;
  }
  return 0.5 + sum * Math.exp(-(z * z) / 2 - 0.9189385332046728);
}

/** Größtes z der Tafel (Werte darüber sind auf 4 Stellen 1,0000 bzw. sehr nahe daran). */
export const PHI_TABLE_MAX = 3.99;

/** Hat z höchstens zwei Nachkommastellen (ein Tafel-z)? */
export const isTableZ = (z: Rational): boolean => 100 % z.den === 0;

/** Tafelwert Φ(z) für |z| mit höchstens zwei Nachkommastellen; undefined sonst. */
export function phiValue(z: Rational): Rational | undefined {
  if (!isTableZ(z)) return undefined;
  const abs = Q.abs(z);
  const x = Q.toNumber(abs);
  const pos = x > PHI_TABLE_MAX ? Q.ONE : Q.rat(Math.round(phiFloat(x) * 10000), 10000);
  return z.num < 0 ? Q.sub(Q.ONE, pos) : pos;
}

/** Tafelwert für eine Gleitkommazahl z (wird auf zwei Stellen gerundet). */
export const phiAt = (z: number): Rational => phiValue(Q.rat(Math.round(z * 100), 100))!;

/** Eine Tafelzeile z = a,b0 … a,b9 (für Anzeige). */
export function phiRow(tenths: number): { z: string; values: string[] } {
  const values = Array.from({ length: 10 }, (_, j) => {
    const r = phiValue(Q.rat(tenths * 10 + j, 100))!;
    return (r.num / r.den).toFixed(4).replace('.', ',');
  });
  return { z: (tenths / 10).toFixed(1).replace('.', ','), values };
}

/** Standardquantile: P(Z ≤ z) = p, so wie sie in Schulbüchern stehen. */
export const QUANTILES: readonly { readonly p: Rational; readonly z: Rational; readonly label: string }[] = [
  { p: Q.rat(9, 10), z: Q.rat(128, 100), label: '90 %' },
  { p: Q.rat(95, 100), z: Q.rat(164, 100), label: '95 %' },
  { p: Q.rat(975, 1000), z: Q.rat(196, 100), label: '97,5 %' },
  { p: Q.rat(99, 100), z: Q.rat(233, 100), label: '99 %' },
  { p: Q.rat(995, 1000), z: Q.rat(258, 100), label: '99,5 %' },
];

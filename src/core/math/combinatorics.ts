/**
 * Kombinatorische Grundfunktionen, exakt über BigInt gerechnet.
 * Ergebnisse jenseits der sicheren Ganzzahlen werden als „zu groß“ gemeldet
 * (der Evaluator fällt dann auf Gleitkomma zurück).
 */

/** n! für ganze n ≥ 0; undefined für negative oder nicht ganze n. */
export function factorialBig(n: number): bigint | undefined {
  if (!Number.isInteger(n) || n < 0 || n > 170) return undefined;
  let r = 1n;
  for (let i = 2n; i <= BigInt(n); i++) r *= i;
  return r;
}

/** (n über k) für ganze n ≥ 0; k < 0 oder k > n ergibt 0 (Konvention). */
export function binomialBig(n: number, k: number): bigint | undefined {
  if (!Number.isInteger(n) || !Number.isInteger(k) || n < 0) return undefined;
  if (k < 0 || k > n) return 0n;
  const kk = Math.min(k, n - k);
  let r = 1n;
  for (let i = 1; i <= kk; i++) r = (r * BigInt(n - kk + i)) / BigInt(i);
  return r;
}

const MAX = BigInt(Number.MAX_SAFE_INTEGER);
/** BigInt → number, wenn exakt darstellbar. */
export const safeNumber = (b: bigint): number | undefined => (b <= MAX && b >= -MAX ? Number(b) : undefined);

export const factorial = (n: number): number | undefined => {
  const b = factorialBig(n);
  return b === undefined ? undefined : safeNumber(b);
};

export const binomial = (n: number, k: number): number | undefined => {
  const b = binomialBig(n, k);
  return b === undefined ? undefined : safeNumber(b);
};

/** Gleitkomma-Näherung für große Argumente (log-Gamma über Summen ist hier unnötig: n ≤ 170). */
export function factorialFloat(n: number): number | undefined {
  if (!Number.isInteger(n) || n < 0 || n > 170) return undefined;
  let r = 1;
  for (let i = 2; i <= n; i++) r *= i;
  return r;
}

export function binomialFloat(n: number, k: number): number | undefined {
  if (!Number.isInteger(n) || !Number.isInteger(k) || n < 0) return undefined;
  if (k < 0 || k > n) return 0;
  const kk = Math.min(k, n - k);
  let r = 1;
  for (let i = 1; i <= kk; i++) r = (r * (n - kk + i)) / i;
  return Math.round(r);
}

/** Fallende Faktorielle n·(n−1)·…·(n−k+1) = n!/(n−k)! (Variation ohne Wiederholung). */
export function falling(n: number, k: number): number | undefined {
  if (!Number.isInteger(n) || !Number.isInteger(k) || k < 0 || k > n) return undefined;
  let r = 1;
  for (let i = 0; i < k; i++) r *= n - i;
  return Number.isSafeInteger(r) ? r : undefined;
}

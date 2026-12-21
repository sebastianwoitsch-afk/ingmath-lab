/**
 * Exakte rationale Arithmetik auf safe integers.
 * Überläufe werfen `RationalOverflowError` – Aufrufer fallen dann auf
 * Gleitkomma zurück. Undefinierte Operationen (÷0, 0^−n) liefern `undefined`.
 */
import type { Rational } from './types';

export class RationalOverflowError extends Error {
  constructor() {
    super('Rationale Zahl verlässt den Bereich sicherer Ganzzahlen');
  }
}

const safe = (n: number): number => {
  if (!Number.isSafeInteger(n)) throw new RationalOverflowError();
  return n;
};

export function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) [x, y] = [y, x % y];
  return x;
}

export function rat(num: number, den = 1): Rational {
  if (!Number.isInteger(num) || !Number.isInteger(den)) throw new TypeError(`Keine Ganzzahlen: ${num}/${den}`);
  if (den === 0) throw new RangeError('Nenner 0');
  safe(num);
  safe(den);
  const g = gcd(num, den) || 1;
  const sign = den < 0 ? -1 : 1;
  return { num: (sign * num) / g + 0, den: Math.abs(den) / g };
}

export const ZERO = rat(0);
export const ONE = rat(1);

export const isInteger = (r: Rational): boolean => r.den === 1;
export const isZero = (r: Rational): boolean => r.num === 0;
export const eq = (a: Rational, b: Rational): boolean => a.num === b.num && a.den === b.den;
export const toNumber = (r: Rational): number => r.num / r.den;
export const neg = (r: Rational): Rational => rat(-r.num, r.den);
export const abs = (r: Rational): Rational => rat(Math.abs(r.num), r.den);
export const cmp = (a: Rational, b: Rational): number => Math.sign(safe(a.num * b.den) - safe(b.num * a.den));

export const add = (a: Rational, b: Rational): Rational =>
  rat(safe(safe(a.num * b.den) + safe(b.num * a.den)), safe(a.den * b.den));
export const sub = (a: Rational, b: Rational): Rational => add(a, neg(b));
export const mul = (a: Rational, b: Rational): Rational => rat(safe(a.num * b.num), safe(a.den * b.den));

export function div(a: Rational, b: Rational): Rational | undefined {
  if (b.num === 0) return undefined;
  return rat(safe(a.num * b.den), safe(a.den * b.num));
}

/** a^n für ganzzahliges n. 0^0 = 1 (Konvention), 0^−n undefiniert. */
export function powInt(a: Rational, n: number): Rational | undefined {
  if (!Number.isInteger(n)) throw new TypeError('Exponent muss ganzzahlig sein');
  if (n < 0) {
    const p = powInt(a, -n);
    return p === undefined ? undefined : div(ONE, p);
  }
  let result = ONE;
  let base = a;
  let e = n;
  while (e > 0) {
    if (e & 1) result = mul(result, base);
    e >>= 1;
    if (e > 0) base = mul(base, base);
  }
  return result;
}

function intRoot(n: number, k: number): number | undefined {
  if (n < 0) {
    if (k % 2 === 0) return undefined;
    const r = intRoot(-n, k);
    return r === undefined ? undefined : -r;
  }
  const guess = Math.round(n ** (1 / k));
  for (const c of [guess - 1, guess, guess + 1]) {
    if (c >= 0 && c ** k === n) return c;
  }
  return undefined;
}

export type RootResult = { kind: 'exact'; value: Rational } | { kind: 'irrational' } | { kind: 'undefined' };

/** k-te Wurzel. Gerade Wurzel aus negativer Zahl ist (reell) undefiniert. */
export function nthRoot(a: Rational, k: number): RootResult {
  if (!Number.isInteger(k) || k < 1) return { kind: 'undefined' };
  if (a.num < 0 && k % 2 === 0) return { kind: 'undefined' };
  const n = intRoot(a.num, k);
  const d = intRoot(a.den, k);
  return n === undefined || d === undefined ? { kind: 'irrational' } : { kind: 'exact', value: rat(n, d) };
}

/** Exakte Umwandlung einer Dezimal-Zeichenkette ("1.25" → 5/4). */
export function fromDecimalString(s: string): Rational | undefined {
  const m = /^([+-]?)(\d*)(?:\.(\d*))?$/.exec(s.trim());
  if (!m || (m[2] === '' && (m[3] ?? '') === '')) return undefined;
  const frac = m[3] ?? '';
  const digits = `${m[2] ?? ''}${frac}` || '0';
  const n = Number(digits) * (m[1] === '-' ? -1 : 1);
  const d = 10 ** frac.length;
  if (!Number.isSafeInteger(n) || !Number.isSafeInteger(d)) return undefined;
  return rat(n, d);
}

export const fromNumber = (x: number): Rational | undefined =>
  Number.isFinite(x) ? fromDecimalString(String(x)) : undefined;

/** Größter quadratischer (k-ter Potenz-)Faktor einer natürlichen Zahl – für Wurzelvereinfachung. */
export function largestPowerFactor(n: number, k: number): number {
  let best = 1;
  for (let f = 2; f ** k <= n; f++) if (n % f ** k === 0) best = f;
  return best;
}

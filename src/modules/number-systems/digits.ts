/** Ziffern einer Zahl in einer Basis und Stellenwert-Terme. */
import { add, isNum, isOp, mul, num, op, pow } from '@core/math/ast';
import type { ExprNode } from '@core/math/types';

/** Ziffern von rechts (Einerstelle zuerst). */
export function digitsOf(n: number, base: number): number[] {
  if (n === 0) return [0];
  const out: number[] = [];
  for (let x = Math.abs(n); x > 0; x = Math.floor(x / base)) out.push(x % base);
  return out;
}

export const fromDigits = (ds: readonly number[], base: number): number => ds.reduce((s, d, i) => s + d * base ** i, 0);

/** 1·2^3 + 1·2^2 + 0·2^1 + 1·2^0 (höchste Stelle zuerst). */
export function positional(n: number, base: number): ExprNode {
  const ds = digitsOf(n, base);
  const terms = ds.map((d, i) => mul(num(d), pow(num(base), num(i)))).reverse();
  return terms.length === 1 ? terms[0]! : add(...terms);
}

/** 13 → 2^3 + 2^2 + 2^0 (nur die vorhandenen Zweierpotenzen, größte zuerst). */
export function powersOfTwo(n: number): ExprNode {
  const ds = digitsOf(n, 2);
  const terms: ExprNode[] = ds.flatMap((d, i) => (d ? [pow(num(2), num(i))] : [])).reverse();
  return terms.length === 1 ? terms[0]! : add(...terms);
}

export const inBase = (n: number, base: number): ExprNode => op('InBase', num(n), num(base));

/** Ist e eine Stellenwert-Summe Σ d·b^i mit Ziffern d < b? Liefert Wert und Basis. */
export function readPositional(e: ExprNode): { value: number; base: number } | undefined {
  const terms = isOp(e, 'Add') ? e.args : [e];
  let base: number | undefined;
  let value = 0;
  const seen = new Set<number>();
  for (const t of terms) {
    if (!isOp(t, 'Multiply') || t.args.length !== 2) return undefined;
    const [d, p] = t.args as [ExprNode, ExprNode];
    if (!isNum(d) || d.value.den !== 1 || !isOp(p, 'Power')) return undefined;
    const [b, i] = p.args as [ExprNode, ExprNode];
    if (!isNum(b) || !isNum(i) || b.value.den !== 1 || i.value.den !== 1 || i.value.num < 0) return undefined;
    if (base !== undefined && b.value.num !== base) return undefined;
    base = b.value.num;
    if (d.value.num < 0 || d.value.num >= base || seen.has(i.value.num)) return undefined;
    seen.add(i.value.num);
    value += d.value.num * base ** i.value.num;
  }
  return base === undefined ? undefined : { value, base };
}

export const BASE_NAME: Readonly<Record<number, string>> = { 2: 'Dualsystem', 8: 'Oktalsystem', 10: 'Dezimalsystem', 16: 'Hexadezimalsystem' };

/** Aufräumen beim Integrieren: Ein Summand wird zu Zahl · Potenzen, gleiche Grundzahlen werden zusammengefasst. */
import { add, div, isOp, key, mul, neg, num, numR, pow, sqrt } from '@core/math/ast';
import { expArg, numOf } from '@core/math/derive';
import { hasIntegral } from '@core/math/integrate';
import * as Q from '@core/math/rational';
import type { ExprNode, Rational } from '@core/math/types';

export interface Factors {
  readonly c: Rational;
  /** Grundzahl → Hochzahl, in der Reihenfolge des Auftretens. */
  readonly parts: Map<string, { base: ExprNode; e: Rational }>;
}
const product = (xs: readonly ExprNode[]): ExprNode => (xs.length === 0 ? num(1) : xs.length === 1 ? xs[0]! : mul(...xs));

export function factorsOf(n: ExprNode): Factors {
  let c = Q.ONE;
  const parts = new Map<string, { base: ExprNode; e: Rational }>();
  const put = (base: ExprNode, e: Rational): void => {
    const k = key(base);
    const old = parts.get(k);
    const sum = old ? Q.add(old.e, e) : e;
    if (Q.isZero(sum)) parts.delete(k);
    else parts.set(k, { base: old?.base ?? base, e: sum });
  };
  const go = (f: ExprNode, s: 1 | -1): void => {
    const v = numOf(f);
    // e⁰ = 1
    if (expArg(f) && numOf(expArg(f)!) && Q.isZero(numOf(expArg(f)!)!)) return;
    if (v && !(s < 0 && Q.isZero(v))) c = s > 0 ? Q.mul(c, v) : Q.div(c, v)!;
    else if (isOp(f, 'Negate')) { c = Q.neg(c); go(f.args[0]!, s); }
    else if (isOp(f, 'Multiply')) f.args.forEach((a) => go(a, s));
    else if (isOp(f, 'Divide')) { go(f.args[0]!, s); go(f.args[1]!, s > 0 ? -1 : 1); }
    else if (isOp(f, 'Sqrt')) put(f.args[0]!, Q.rat(s, 2));
    else if (isOp(f, 'Power') && !expArg(f) && numOf(f.args[1]!)) put(f.args[0]!, s > 0 ? numOf(f.args[1]!)! : Q.neg(numOf(f.args[1]!)!));
    else put(f, Q.rat(s));
  };
  go(n, 1);
  return { c, parts };
}
const raise = (base: ExprNode, e: Rational): ExprNode => (Q.eq(e, Q.ONE) ? base : Q.eq(e, Q.rat(1, 2)) ? sqrt(base) : pow(base, numR(e)));
const isPlainPower = (n: ExprNode): boolean => n.kind === 'sym' || (isOp(n, 'Power') && n.args[0]!.kind === 'sym') || isOp(n, 'Sqrt');

export function fromFactors({ c, parts }: Factors): ExprNode {
  if (Q.isZero(c)) return num(0);
  const all = [...parts.values()];
  const top = all.filter((p) => p.e.num > 0).map((p) => raise(p.base, p.e));
  top.sort((a, b) => Number(!isPlainPower(a)) - Number(!isPlainPower(b)));
  const low = all.filter((p) => p.e.num < 0).map((p) => raise(p.base, Q.neg(p.e)));
  const [a, d] = [Math.abs(c.num), c.den];
  const sign = (n: ExprNode): ExprNode => (c.num < 0 ? neg(n) : n);
  if (low.length) return sign(div(product(a === 1 && top.length ? top : [num(a), ...top]), product(d === 1 ? low : [num(d), ...low])));
  if (!top.length) return numR(c);
  if (d === 1) return sign(a === 1 ? product(top) : mul(num(a), ...top));
  return a === 1 && !top.some(hasIntegral) ? sign(div(product(top), num(d))) : mul(numR(c), ...top);
}
/** Integranden und fertige Summanden glätten. Integralzeichen bleiben stehen, nur ihr Inhalt und ihre Vorzahl ändern sich. */
export function neat(n: ExprNode): ExprNode {
  if (n.kind !== 'op') return n;
  if (n.op === 'Integral') return { ...n, args: [neat(n.args[0]!), n.args[1]!] };
  if (n.op === 'DefInt' || n.op === 'EvalAt' || n.op === 'Derive') return n;
  if (n.op === 'Add') {
    const xs = n.args.map(neat).flatMap((a) => (isOp(a, 'Add') ? a.args : [a]));
    const total = xs.reduce<Rational>((s, a) => (numOf(a) ? Q.add(s, numOf(a)!) : s), Q.ZERO);
    const at = xs.findIndex((a) => numOf(a));
    const kept = xs.flatMap((a, i): ExprNode[] => (!numOf(a) ? [a] : i === at && !Q.isZero(total) ? [numR(total)] : []));
    return kept.length === 0 ? num(0) : kept.length === 1 ? kept[0]! : add(...kept);
  }
  if (['Multiply', 'Negate', 'Divide', 'Power', 'Sqrt'].includes(n.op) && !expArg(n)) {
    const f = factorsOf(n);
    // 2^x bleibt sein eigener Baustein: nur innen weitermachen
    if (f.parts.size === 1 && f.parts.has(key(n))) return { ...n, args: n.args.map(neat) };
    const parts = new Map([...f.parts].map(([, p]) => { const base = neat(p.base); return [key(base), { base, e: p.e }] as const; }));
    return fromFactors({ c: f.c, parts });
  }
  return { ...n, args: n.args.map(neat) };
}

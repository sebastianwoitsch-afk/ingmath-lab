/** Bausteine zum Umformen: y' herauslösen, Potenzen von e zusammenfassen, Polynom mal e-Funktion integrieren. */
import { add, isOp, key, mul, neg, num, numR, op, pow, sym, variables } from '@core/math/ast';
import { derivative, eTo, expArg, numOf } from '@core/math/derive';
import { antiderivative } from '@core/math/integrate';
import * as Q from '@core/math/rational';
import type { ExprNode, Rational } from '@core/math/types';
import { toPoly } from '../../equations/rules/poly';
import { factorsOf, fromFactors, neat } from '../../integrals/rules/neat';

export const X = sym('x');
export const Y = sym('y');
export const C = sym('C');
export const DY = op('Derive', Y);
export const has = (n: ExprNode, v: string): boolean => variables(n).has(v);
export const contains = (n: ExprNode, o: string): boolean => n.kind === 'op' && (n.op === o || n.args.some((a) => contains(a, o)));
export const terms = (n: ExprNode): readonly ExprNode[] => (isOp(n, 'Add') ? n.args.flatMap(terms) : isOp(n, 'Negate') && isOp(n.args[0]!, 'Add') ? terms(n.args[0]).map(neg) : [n]);
export const total = (xs: readonly ExprNode[]): ExprNode => (xs.length === 0 ? num(0) : xs.length === 1 ? xs[0]! : add(...xs));
export const isZero = (n: ExprNode): boolean => !!numOf(n) && Q.isZero(numOf(n)!);

/** Gleichartige Summanden zusammenzählen: 4x − 2 + 3 wird 4x + 1. */
export function collect(n: ExprNode): ExprNode {
  const seen = new Map<string, { c: Rational; f: ReturnType<typeof factorsOf> }>();
  for (const t of terms(n)) {
    const f = factorsOf(t);
    const k = [...f.parts].map(([b, p]) => `${b}^${p.e.num}/${p.e.den}`).sort().join('·');
    const old = seen.get(k);
    seen.set(k, { c: old ? Q.add(old.c, f.c) : f.c, f });
  }
  return total([...seen.values()].filter((x) => !Q.isZero(x.c)).map((x) => fromFactors({ c: x.c, parts: x.f.parts })));
}
/** −1/(−2x² − 5) wird 1/(2x² + 5). */
export function flipSigns(n: ExprNode): ExprNode {
  const minus = isOp(n, 'Negate');
  const d = minus ? n.args[0]! : n;
  if (!isOp(d, 'Divide')) return n;
  const low = terms(d.args[1]!);
  if (low.length < 2 || factorsOf(low[0]!).c.num > 0) return n;
  const turned = op('Divide', d.args[0]!, total(low.map((t) => neat(neg(t)))));
  return minus ? turned : neg(turned);
}

/** Polynom aus Vorzahlen (kleinste Potenz zuerst) als Term, höchste Potenz vorn. */
export const polyTerm = (c: readonly Rational[]): ExprNode =>
  neat(total(c.flatMap((k, i) => (Q.isZero(k) ? [] : [i === 0 ? numR(k) : mul(numR(k), i === 1 ? X : pow(X, num(i)))])).reverse()));

/** Term mal e^u: Alle Potenzen von e kommen in eine Hochzahl. */
export function timesExp(n: ExprNode, u: ExprNode): ExprNode {
  const out = terms(n).map((t) => {
    const f = factorsOf(t);
    const parts = new Map(f.parts);
    let ups: ExprNode[] = [u];
    for (const [k, p] of f.parts) {
      const e = expArg(p.base);
      if (!e) continue;
      parts.delete(k);
      ups = [...ups, mul(numR(p.e), e)];
    }
    const sum = neat(total(ups));
    const c = toPoly(sum, 'x');
    const E = c ? polyTerm(c) : sum;
    if (!isZero(E)) { const b = eTo(E); parts.set(key(b), { base: b, e: Q.ONE }); }
    return fromFactors({ c: f.c, parts });
  });
  return collect(total(out));
}

export interface FirstOrder {
  /** Vorzahl von y'. */
  readonly k: ExprNode;
  /** k·y' + Summe der übrigen Terme = 0 */
  readonly rest: readonly ExprNode[];
}
/** Zeile mit einem einzigen y' (nicht in einer Klammer mit Strich). */
export function firstOrder(ast: ExprNode): FirstOrder | undefined {
  if (!isOp(ast, 'Equal') || contains(ast, 'Integral')) return undefined;
  const all = [...terms(ast.args[0]!), ...terms(ast.args[1]!).map(neg)];
  const own = all.filter((t) => contains(t, 'Derive'));
  if (own.length !== 1) return undefined;
  const f = factorsOf(own[0]!);
  const p = f.parts.get(key(DY));
  if (!p || !Q.eq(p.e, Q.ONE)) return undefined;
  const parts = new Map(f.parts);
  parts.delete(key(DY));
  const k = fromFactors({ c: f.c, parts });
  return contains(k, 'Derive') ? undefined : { k, rest: all.filter((t) => t !== own[0] && !isZero(t)) };
}
/** y' + a(x)·y = s(x) */
export function linearForm(ast: ExprNode): { readonly a: ExprNode; readonly s: ExprNode } | undefined {
  const f = firstOrder(ast);
  if (!f || has(f.k, 'y')) return undefined;
  const over = (t: ExprNode): ExprNode => neat(op('Divide', t, f.k));
  const [a, s]: [ExprNode[], ExprNode[]] = [[], []];
  for (const t0 of f.rest.map(over).flatMap((t) => terms(t))) {
    if (!has(t0, 'y')) { s.push(neat(neg(t0))); continue; }
    const d = derivative(t0, 'y');
    if (!d || has(d, 'y')) return undefined;
    a.push(neat(d));
    // y − 3 als Faktor bringt auch einen Teil ohne y mit
    const at0 = neat(add(t0, neg(mul(neat(d), Y))));
    if (!t0 || (isOp(at0, 'Add') && !factorsOf(t0).parts.has(key(Y)))) return undefined;
  }
  return { a: neat(total(a)), s: neat(total(s)) };
}

/** Stammfunktion ohne C, auch für Polynom mal e^(kx). */
export function anti(n: ExprNode): ExprNode | undefined {
  const parts = terms(neat(n)).map((t) => {
    const F = antiderivative(t, 'x');
    if (F) return neat(F);
    const f = factorsOf(t);
    const e = [...f.parts.values()].find((p) => expArg(p.base) && Q.eq(p.e, Q.ONE));
    if (!e) return undefined;
    const [E, up] = [expArg(e.base)!, new Map(f.parts)];
    up.delete(key(e.base));
    const [c, u] = [toPoly(fromFactors({ c: f.c, parts: up }), 'x'), toPoly(E, 'x')];
    if (!c || !u || u.length !== 2 || !Q.isZero(u[0]!)) return undefined;
    // ∫ p·e^(kx) = q·e^(kx) mit q' + k·q = p, von der höchsten Potenz abwärts
    const k = u[1]!;
    const q: Rational[] = c.map(() => Q.ZERO);
    for (let i = c.length - 1; i >= 0; i--) q[i] = Q.div(Q.sub(c[i]!, i + 1 < c.length ? Q.mul(Q.rat(i + 1), q[i + 1]!) : Q.ZERO), k)!;
    return total(q.flatMap((v, i) => (Q.isZero(v) ? [] : [neat(mul(numR(v), i === 0 ? e.base : i === 1 ? mul(X, e.base) : mul(pow(X, num(i)), e.base)))])).reverse());
  });
  return parts.every(Boolean) ? collect(total(parts as ExprNode[])) : undefined;
}

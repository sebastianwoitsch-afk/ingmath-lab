/**
 * Integrale als Rechenzeichen:
 *   Integral(w, v)      = ∫ w dv            (v ist die Variable, nach einer Substitution auch u = g(x))
 *   DefInt(w, v, a, b)  = ∫ₐᵇ w dv
 *   EvalAt(F, v, a, b)  = [F]ₐᵇ = F(b) − F(a)
 *
 * Stammfunktionen sind nur bis auf eine Zahl eindeutig. Verglichen werden deshalb die Ableitungen (`upToConstant`):
 * Aus ∫ w dv wird wieder w · v′. So darf jede halbfertige Zeile stehen, auch mit u und du.
 */
import { add, div, isNum, isOp, mul, neg, num, numR, op, pow, substitute, variables } from './ast';
import { derivative, eTo, expArg, numOf } from './derive';
import * as Q from './rational';
import type { DomainSpec, ExprNode, Rational } from './types';

export const integral = (w: ExprNode, v: ExprNode): ExprNode => op('Integral', w, v);
export const definite = (w: ExprNode, v: ExprNode, a: ExprNode, b: ExprNode): ExprNode => op('DefInt', w, v, a, b);
export const evalAt = (f: ExprNode, v: ExprNode, a: ExprNode, b: ExprNode): ExprNode => op('EvalAt', f, v, a, b);
export const hasIntegral = (n: ExprNode): boolean => n.kind === 'op' && (n.op === 'Integral' || n.op === 'DefInt' || n.op === 'EvalAt' || n.args.some(hasIntegral));
/** F(b) − F(a) ausgeschrieben. */
export const boundsOf = (f: ExprNode, v: string, a: ExprNode, b: ExprNode): ExprNode => add(substitute(f, { [v]: b }), neg(substitute(f, { [v]: a })));

/** Vergleich bis auf eine Konstante: Term → seine Ableitung. Ein u der Substitution wird vorher durch g(x) ersetzt. */
export function upToConstant(n: ExprNode, domain: DomainSpec): ExprNode {
  if (!domain.upTo) return n;
  const e = domain.sub ? substitute(n, { [domain.sub.name]: domain.sub.by }) : n;
  return derivative(e, domain.upTo) ?? op('Derive', e);
}

const NODES = (() => {
  // Doppelt-exponentielle Quadratur (tanh-sinh): verträgt auch Ränder wie √x bei 0
  const out: { x: number; w: number }[] = [];
  const h = 1 / 32;
  for (let k = -130; k <= 130; k++) {
    const t = k * h;
    const s = (Math.PI / 2) * Math.sinh(t);
    const w = (h * (Math.PI / 2) * Math.cosh(t)) / Math.cosh(s) ** 2;
    if (w > 1e-18) out.push({ x: Math.tanh(s), w });
  }
  return out;
})();
/** ∫ₐᵇ f; undefined, wenn f irgendwo dazwischen keinen Wert hat oder über alle Grenzen wächst. */
export function quadrature(f: (x: number) => number | undefined, a: number, b: number): number | undefined {
  if (a === b) return 0;
  const [m, r] = [(a + b) / 2, (b - a) / 2];
  let s = 0;
  let edge = 0;
  for (const { x, w } of NODES) {
    const p = m + r * x;
    if (p === a || p === b) continue;
    const y = f(p);
    if (y === undefined || !Number.isFinite(y)) return undefined;
    if (Math.abs(x) > 1 - 1e-12) edge = Math.max(edge, Math.abs(y * w));
    s += y * w;
  }
  return edge > 1e-4 * Math.max(1, Math.abs(s)) ? undefined : s * r;
}

/** Eigene Regel für einzelne Integranden (Fehlermuster): undefined = richtig weiterrechnen. */
export type IntegrateHook = (n: ExprNode, go: (u: ExprNode) => ExprNode, v: string) => ExprNode | undefined;
class NotIntegrable extends Error {}
const has = (n: ExprNode, v: string): boolean => variables(n).has(v);
const product = (xs: readonly ExprNode[]): ExprNode => (xs.length === 0 ? num(1) : xs.length === 1 ? xs[0]! : mul(...xs));

/** Zahl a, wenn u = a·v + b ist. */
export function slopeOf(u: ExprNode, v: string): ExprNode | undefined {
  if (u.kind === 'sym') return u.name === v ? num(1) : undefined;
  if (!has(u, v)) return undefined;
  const c = splitLinear(u, v);
  return c && !(isNum(c) && Q.isZero(c.value)) ? c : undefined;
}
function splitLinear(u: ExprNode, v: string): ExprNode | undefined {
  if (!has(u, v)) return num(0);
  if (u.kind === 'sym') return num(1);
  if (isOp(u, 'Negate')) { const a = splitLinear(u.args[0]!, v); return a && (numOf(a) ? numR(Q.neg(numOf(a)!)) : neg(a)); }
  if (isOp(u, 'Add')) {
    const xs = u.args.map((a) => splitLinear(a, v));
    if (xs.some((a) => !a)) return undefined;
    const ns = xs.map((a) => numOf(a!));
    return ns.every(Boolean) ? numR(ns.reduce((s, r) => Q.add(s!, r!), Q.ZERO)!) : add(...(xs as ExprNode[]));
  }
  if (isOp(u, 'Multiply')) {
    const [c, r] = [u.args.filter((a) => !has(a, v)), u.args.filter((a) => has(a, v))];
    const s = r.length === 1 ? splitLinear(r[0]!, v) : undefined;
    if (!s) return undefined;
    const ns = [...c, s].map(numOf);
    return ns.every(Boolean) ? numR(ns.reduce((p, x) => Q.mul(p!, x!), Q.ONE)!) : product([...c, s]);
  }
  if (isOp(u, 'Divide') && !has(u.args[1]!, v)) {
    const s = splitLinear(u.args[0]!, v);
    const [p, q] = [s && numOf(s), numOf(u.args[1]!)];
    return p && q ? numR(Q.div(p, q)!) : s && div(s, u.args[1]!);
  }
  return undefined;
}
const over = (n: ExprNode, a: ExprNode): ExprNode => {
  const r = numOf(a);
  return r ? (Q.eq(r, Q.ONE) ? n : mul(numR(Q.div(Q.ONE, r)!), n)) : div(n, a);
};
const lnAbs = (u: ExprNode): ExprNode => op('Ln', op('Abs', u));

/** Stammfunktion ohne + C; undefined, wenn die App keine kennt. */
export function antiderivative(n: ExprNode, v: string, hook?: IntegrateHook): ExprNode | undefined {
  try {
    return go(n, v, hook);
  } catch (e) {
    if (e instanceof NotIntegrable) return undefined;
    throw e;
  }
}
function go(n: ExprNode, v: string, hook?: IntegrateHook): ExprNode {
  const I = (u: ExprNode): ExprNode => go(u, v, hook);
  const own = hook?.(n, I, v);
  if (own) return own;
  const x: ExprNode = { kind: 'sym', name: v };
  if (!has(n, v)) return numOf(n) && Q.eq(numOf(n)!, Q.ONE) ? x : mul(n, x);
  if (n.kind === 'sym') return div(pow(x, num(2)), num(2));
  if (n.kind !== 'op') throw new NotIntegrable();
  const [a, b] = n.args as [ExprNode, ExprNode];
  /** ∫ uᵉ dv für lineares u. */
  const power = (u: ExprNode, e: Rational): ExprNode => {
    const s = slopeOf(u, v);
    if (!s) throw new NotIntegrable();
    if (Q.eq(e, Q.rat(-1))) return over(lnAbs(u), s);
    const up = Q.add(e, Q.ONE);
    return over(up.den === 1 ? div(pow(u, numR(up)), numR(up)) : mul(numR(Q.div(Q.ONE, up)!), pow(u, numR(up))), s);
  };
  const outer = (F: ExprNode, u: ExprNode): ExprNode => {
    const s = slopeOf(u, v);
    if (!s) throw new NotIntegrable();
    return over(F, s);
  };
  const e = expArg(n);
  if (e) return outer(eTo(e), e);
  switch (n.op) {
    case 'Add':
      return add(...n.args.map(I));
    case 'Negate':
      return neg(I(a));
    case 'Multiply': {
      const c = n.args.filter((f) => !has(f, v));
      const rest = n.args.filter((f) => has(f, v));
      if (c.length) return mul(...c, I(product(rest)));
      throw new NotIntegrable();
    }
    case 'Divide': {
      if (!has(b, v)) return over(I(a), b);
      if (has(a, v)) throw new NotIntegrable();
      const one = numOf(a) && Q.eq(numOf(a)!, Q.ONE);
      const inner = isOp(b, 'Power') && numOf(b.args[1]!) ? power(b.args[0]!, Q.neg(numOf(b.args[1]!)!)) : isOp(b, 'Sqrt') ? power(b.args[0]!, Q.rat(-1, 2)) : power(b, Q.rat(-1));
      return one ? inner : mul(a, inner);
    }
    case 'Power': {
      const r = numOf(b);
      if (!r) throw new NotIntegrable();
      return power(a, r);
    }
    case 'Sqrt':
      return power(a, Q.rat(1, 2));
    case 'Sin':
      return neg(outer(op('Cos', a), a));
    case 'Cos':
      return outer(op('Sin', a), a);
    default:
      throw new NotIntegrable();
  }
}

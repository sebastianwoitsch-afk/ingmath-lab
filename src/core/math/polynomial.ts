/**
 * Monome und Polynome: Grundlage für Ausmultiplizieren, Zusammenfassen,
 * Ausklammern, Faktorisieren und Hauptnenner.
 *
 * Ein Monom ist  Koeffizient · Π Basisᵉ  mit rationalem Koeffizienten und
 * beliebigen nicht-numerischen Basen (x, a, aber auch (x + 1)).
 */
import { add, isNum, isOp, key, neg, num, numR, pow } from './ast';
import { normalize } from './normalize';
import * as Q from './rational';
import type { ExprNode, Rational } from './types';

export interface MonoFactor {
  readonly base: ExprNode;
  readonly exp: Rational;
}

export interface Monomial {
  readonly coef: Rational;
  /** Schlüssel = key(normalize(base)) */
  readonly factors: ReadonlyMap<string, MonoFactor>;
}

const ONE_MONO: Monomial = { coef: Q.ONE, factors: new Map() };

function mulFactor(m: Map<string, MonoFactor>, base: ExprNode, exp: Rational): void {
  const k = key(normalize(base));
  const prev = m.get(k);
  const e = prev ? Q.add(prev.exp, exp) : exp;
  if (Q.isZero(e)) m.delete(k);
  else m.set(k, { base: prev?.base ?? base, exp: e });
}

export function mulMono(a: Monomial, b: Monomial): Monomial {
  const f = new Map(a.factors);
  for (const x of b.factors.values()) mulFactor(f, x.base, x.exp);
  return { coef: Q.mul(a.coef, b.coef), factors: f };
}

/** Zerlegt einen Term in ein Monom. Summen bleiben als (geklammerte) Basis erhalten. */
export function asMonomial(t: ExprNode): Monomial | undefined {
  try {
    if (isNum(t)) return { coef: t.value, factors: new Map() };
    if (isOp(t, 'Negate')) {
      const m = asMonomial(t.args[0]!);
      return m && { ...m, coef: Q.neg(m.coef) };
    }
    if (isOp(t, 'Multiply')) {
      let acc: Monomial = ONE_MONO;
      for (const a of t.args) {
        const m = asMonomial(a);
        if (!m) return undefined;
        acc = mulMono(acc, m);
      }
      return acc;
    }
    if (isOp(t, 'Power') && isNum(t.args[1]!)) {
      const e = t.args[1].value;
      const b = t.args[0]!;
      if (isNum(b)) {
        if (e.den !== 1) return { coef: Q.ONE, factors: new Map([[key(t), { base: t, exp: Q.ONE }]]) };
        const v = Q.powInt(b.value, e.num);
        return v && { coef: v, factors: new Map() };
      }
      const inner = asMonomial(b);
      // (2x)^3 → 8x^3, nur bei ganzzahligem Exponenten
      if (inner && e.den === 1 && (inner.factors.size > 0 || !Q.eq(inner.coef, Q.ONE)) && !isOp(b, 'Add')) {
        const c = Q.powInt(inner.coef, e.num);
        if (!c) return undefined;
        const f = new Map<string, MonoFactor>();
        for (const x of inner.factors.values()) mulFactor(f, x.base, Q.mul(x.exp, e));
        return { coef: c, factors: f };
      }
      const f = new Map<string, MonoFactor>();
      mulFactor(f, b, e);
      return { coef: Q.ONE, factors: f };
    }
    if (isOp(t, 'Divide') && isNum(t.args[1]!)) {
      const m = asMonomial(t.args[0]!);
      const c = m && Q.div(m.coef, t.args[1].value);
      return m && c ? { ...m, coef: c } : undefined;
    }
    const f = new Map<string, MonoFactor>();
    mulFactor(f, t, Q.ONE);
    return { coef: Q.ONE, factors: f };
  } catch {
    return undefined;
  }
}

/** Schlüssel des Variablenteils (ohne Koeffizient) – gleich ⇔ gleichartige Terme. */
export const monoKey = (m: Monomial): string =>
  [...m.factors.entries()]
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map(([k, f]) => `${k}^${f.exp.num}/${f.exp.den}`)
    .join('*');

/** Gesamtgrad (Summe der Exponenten) – zum Sortieren nach absteigender Potenz. */
export const degree = (m: Monomial): number => [...m.factors.values()].reduce((s, f) => s + Q.toNumber(f.exp), 0);

export function monomialToAst(m: Monomial): ExprNode {
  const parts = [...m.factors.values()]
    .sort((a, b) => Q.toNumber(b.exp) - Q.toNumber(a.exp) || (key(a.base) < key(b.base) ? -1 : 1))
    .map((f) => (Q.eq(f.exp, Q.ONE) ? f.base : pow(f.base, numR(f.exp))));
  if (parts.length === 0) return numR(m.coef);
  const body: ExprNode = parts.length === 1 ? parts[0]! : { kind: 'op', op: 'Multiply', args: parts };
  if (Q.eq(m.coef, Q.ONE)) return body;
  if (Q.eq(m.coef, Q.neg(Q.ONE))) return neg(body);
  return { kind: 'op', op: 'Multiply', args: [numR(m.coef), ...parts] };
}

/** Summanden (verschachtelte Summen werden flachgeklopft). */
export const termsOf = (e: ExprNode): readonly ExprNode[] => (isOp(e, 'Add') ? e.args.flatMap(termsOf) : [e]);

/** Summe aus Termen; einzelner Term ohne Hülle, leere Summe = 0. */
export const sumOf = (ts: readonly ExprNode[]): ExprNode => (ts.length === 0 ? num(0) : ts.length === 1 ? ts[0]! : add(...ts));

/** Produkt vereinfachen: Zahlen ausrechnen, gleiche Basen zusammenfassen (2·x·3·x → 6x²). */
export function simplifyProduct(e: ExprNode): ExprNode {
  const m = asMonomial(e);
  return m ? monomialToAst(m) : e;
}

/** Gleichartige Terme zusammenfassen; Reihenfolge des ersten Auftretens bleibt. */
export function collectLike(terms: readonly ExprNode[]): ExprNode[] | undefined {
  const groups = new Map<string, Monomial>();
  const order: string[] = [];
  for (const t of terms) {
    const m = asMonomial(t);
    if (!m) return undefined;
    const k = monoKey(m);
    const prev = groups.get(k);
    if (prev) groups.set(k, { ...prev, coef: Q.add(prev.coef, m.coef) });
    else {
      groups.set(k, m);
      order.push(k);
    }
  }
  return order.map((k) => groups.get(k)!).filter((m) => !Q.isZero(m.coef)).map(monomialToAst);
}

/** Ausmultiplizieren zweier Faktoren (jeder darf eine Summe sein): Terme jeder mit jedem. */
export function expandProduct(a: ExprNode, b: ExprNode): ExprNode[] {
  return termsOf(a).flatMap((s) => termsOf(b).map((t) => simplifyProduct({ kind: 'op', op: 'Multiply', args: [s, t] })));
}

/** Koeffizienten eines Polynoms in einer Variablen (Index = Exponent), nur ganze Exponenten ≥ 0. */
export function polyCoeffs(e: ExprNode, x: string): Rational[] | undefined {
  const out: Rational[] = [];
  for (const t of termsOf(e)) {
    const m = asMonomial(t);
    if (!m) return undefined;
    let deg = 0;
    for (const f of m.factors.values()) {
      if (f.base.kind !== 'sym' || f.base.name !== x || f.exp.den !== 1 || f.exp.num < 0) return undefined;
      deg = f.exp.num;
    }
    out[deg] = Q.add(out[deg] ?? Q.ZERO, m.coef);
  }
  for (let i = 0; i < out.length; i++) out[i] ??= Q.ZERO;
  return out;
}

/** Quadratwurzel eines Monoms (Koeffizient Quadratzahl, alle Exponenten gerade). */
export function sqrtMonomial(m: Monomial): Monomial | undefined {
  if (m.coef.num < 0) return undefined;
  const r = Q.nthRoot(m.coef, 2);
  if (r.kind !== 'exact') return undefined;
  const f = new Map<string, MonoFactor>();
  for (const [k, x] of m.factors) {
    const h = Q.div(x.exp, Q.rat(2))!;
    if (h.den !== 1) return undefined;
    f.set(k, { base: x.base, exp: h });
  }
  return { coef: r.value, factors: f };
}

/**
 * Ist dieser Summand schon fertig zusammengefasst, egal wie er geschrieben ist?
 * −(10·x) wie (−10)·x, x·3 wie 3x, ba wie ab, x/2 wie ½x. Offen bleiben 2·3x, x·x, 1·x, x¹ und 6x/4.
 */
export function isTidyTerm(t: ExprNode): boolean {
  if (isOp(t, 'Negate')) return !isOp(t.args[0]!, 'Negate') && isTidyTerm(t.args[0]!);
  if (isOp(t, 'Divide') && isNum(t.args[1]!)) {
    const top = asMonomial(t.args[0]!);
    const d = t.args[1].value;
    if (!top || d.den !== 1 || d.num <= 1 || !isTidyTerm(t.args[0]!)) return false;
    return top.coef.den === 1 && Q.gcd(top.coef.num, d.num) === 1;
  }
  if (isOp(t, 'Multiply')) {
    const nums = t.args.filter(isNum);
    if (nums.length > 1 || nums.some((n) => Q.isZero(n.value) || Q.eq(n.value, Q.ONE))) return false;
    const rest = t.args.filter((a) => !isNum(a));
    const bases = rest.map((a) => key(isOp(a, 'Power') ? a.args[0]! : a));
    return new Set(bases).size === bases.length && rest.every((a) => !isOp(a, 'Multiply') && !isOp(a, 'Negate') && isTidyTerm(a));
  }
  return key(simplifyProduct(t)) === key(t);
}

/** Lässt sich an dieser Summe noch etwas zusammenfassen? */
export function sumIsOpen(ts: readonly ExprNode[]): boolean {
  const c = collectLike(ts);
  return !!c && (c.length !== ts.length || !ts.every(isTidyTerm));
}

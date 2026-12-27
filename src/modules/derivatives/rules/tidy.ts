/** Aufräumen nach dem Ableiten: Zahlen malnehmen, x-Potenzen kürzen, Zähler zusammenfassen, gleiche Faktoren ausklammern. */
import { add, div, isNum, isOp, key, mul, neg, num, numR, pow, variables } from '@core/math/ast';
import { hasDerive, numOf } from '@core/math/derive';
import * as Q from '@core/math/rational';
import type { ExprNode, Rational } from '@core/math/types';
import { fromPoly, toPoly } from '../../equations/rules/poly';

const one = (r: Rational): boolean => Q.eq(r, Q.ONE);
const flat = (n: ExprNode, o: 'Add' | 'Multiply'): readonly ExprNode[] => (isOp(n, o) ? n.args.flatMap((a) => flat(a, o)) : [n]);
export const product = (xs: readonly ExprNode[]): ExprNode => (xs.length === 0 ? num(1) : xs.length === 1 ? xs[0]! : mul(...xs));
export const sum = (xs: readonly ExprNode[]): ExprNode => (xs.length === 0 ? num(0) : xs.length === 1 ? xs[0]! : add(...xs));

/** Term als Vorzahl mal Rest: −3x² → (−3, [x²]). Reine Zahlen haben einen leeren Rest. */
export function split(n: ExprNode): { c: Rational; rest: ExprNode[] } {
  let c = Q.ONE;
  const rest: ExprNode[] = [];
  const go = (f: ExprNode): void => {
    const v = numOf(f);
    if (v) c = Q.mul(c, v);
    else if (isOp(f, 'Negate')) {
      c = Q.neg(c);
      go(f.args[0]!);
    } else if (isOp(f, 'Multiply')) f.args.forEach(go);
    else rest.push(f);
  };
  go(n);
  return { c, rest };
}
export function join(c: Rational, rest: readonly ExprNode[]): ExprNode {
  if (Q.isZero(c)) return num(0);
  if (!rest.length) return numR(c);
  const p = product(rest);
  if (one(c)) return p;
  if (one(Q.neg(c))) return neg(p);
  // ⅓·(x² + 1)… bleibt als Vorzahl; steht schon ein Bruch da, kommt die Zahl in den Zähler
  if (rest.length === 1 && isOp(p, 'Divide')) {
    const top = split(p.args[0]!);
    return div(clean(join(Q.mul(c, top.c), top.rest)), p.args[1]!);
  }
  return mul(numR(c), ...flat(p, 'Multiply'));
}

/** x-Potenz: x → 1, x³ → 3, 5/x² → (5, −2). */
function xPower(f: ExprNode): { c: Rational; k: number; under: boolean } | undefined {
  if (f.kind === 'sym') return { c: Q.ONE, k: 1, under: false };
  if (isOp(f, 'Power') && f.args[0]!.kind === 'sym') {
    const e = numOf(f.args[1]!);
    return e && e.den === 1 && e.num > 0 ? { c: Q.ONE, k: e.num, under: false } : undefined;
  }
  if (isOp(f, 'Divide')) {
    const top = numOf(f.args[0]!);
    const low = split(f.args[1]!);
    const x = low.rest.length === 1 ? xPower(low.rest[0]!) : undefined;
    return top && x && !x.under ? { c: Q.div(top, low.c)!, k: -x.k, under: true } : undefined;
  }
  return undefined;
}

/** Zahlen ausrechnen und Überflüssiges streichen: ·1, +0, hoch 1, 3·4x³ → 12x³, x²·(1/x) → x. */
export function clean(n: ExprNode): ExprNode {
  if (n.kind !== 'op') return n;
  if (n.op === 'Derive') return n;
  const v = numOf(n);
  if (v && !isOp(n, 'Divide')) return numR(v);
  const args = n.args.map(clean);
  switch (n.op) {
    case 'Add': {
      const parts = args.flatMap((a) => flat(a, 'Add'));
      const nums = parts.map(numOf);
      const total = nums.reduce<Rational>((s, r) => (r ? Q.add(s, r) : s), Q.ZERO);
      const at = nums.findIndex(Boolean);
      // Die Zahl bleibt an ihrem Platz: 1 − x² wird nicht zu −x² + 1
      const kept = parts.flatMap((p, i): ExprNode[] => (!nums[i] ? [p] : i === at && !Q.isZero(total) ? [numR(total)] : []));
      return kept.length ? sum(kept) : num(0);
    }
    case 'Negate':
    case 'Multiply': {
      const { c: c0, rest: rest0 } = split({ ...n, args });
      let c = c0;
      let rest = rest0;
      const xs = rest.map(xPower);
      if (xs.filter(Boolean).length > 1) {
        const k = xs.reduce((s, p) => s + (p?.k ?? 0), 0);
        c = xs.reduce((s, p) => (p ? Q.mul(s, p.c) : s), c);
        const others = rest.filter((_, i) => !xs[i]);
        const xn: ExprNode = { kind: 'sym', name: [...variables(product(rest))][0] ?? 'x' };
        const pw = (e: number): ExprNode => (e === 1 ? xn : pow(xn, num(e)));
        rest = k > 0 ? [pw(k), ...others] : others;
        if (k < 0) return div(join(c, others), pw(-k));
      }
      // Steht ein Bruch im Produkt, kommt alles auf einen Bruchstrich: 2x·1/(x² + 1) → 2x/(x² + 1)
      const fractions = rest.filter((f): f is ExprNode & { readonly args: readonly ExprNode[] } => isOp(f, 'Divide'));
      if (fractions.length && rest.length > 1) {
        const top = [...rest.filter((f) => !isOp(f, 'Divide')), ...fractions.map((f) => f.args[0]!)];
        return clean(div(mul(numR(c), ...top), product(fractions.map((f) => f.args[1]!))));
      }
      return join(c, [...rest.filter(xPower), ...rest.filter((f) => !xPower(f))]);
    }
    case 'Divide': {
      const [a, b] = args as [ExprNode, ExprNode];
      const [na, nb] = [numOf(a), numOf(b)];
      if (na && nb && !Q.isZero(nb)) return numR(Q.div(na, nb)!);
      if (nb && one(nb)) return a;
      if (na && Q.isZero(na)) return num(0);
      // (3·…)/(2·√x) mit gemeinsamem Zahlenfaktor kürzen
      const [t, l] = [split(a), split(b)];
      if (!isOp(a, 'Add') && !isOp(b, 'Add') && l.rest.length) {
        const q = Q.div(t.c, l.c)!;
        const f = div(join(Q.rat(Math.abs(q.num)), t.rest), join(Q.rat(q.den), l.rest));
        return q.num < 0 ? neg(f) : f;
      }
      return div(a, b);
    }
    case 'Power': {
      const e = numOf(args[1]!);
      if (e && one(e)) return args[0]!;
      if (e && Q.isZero(e)) return num(1);
      const b = numOf(args[0]!);
      const v2 = b && e && e.den === 1 && Math.abs(e.num) <= 6 && !(Q.isZero(b) && e.num < 0) ? Q.powInt(b, e.num) : undefined;
      if (v2) return numR(v2);
      return pow(args[0]!, args[1]!);
    }
    default:
      return { ...n, args };
  }
}

/** Klammer mit Hochzahl wie (3x + 1)⁴: bleibt stehen und wird nicht ausmultipliziert. */
export const hasBracketPower = (n: ExprNode): boolean => n.kind === 'op' && ((n.op === 'Power' && isOp(n.args[0]!, 'Add')) || n.args.some(hasBracketPower));
const xOf = (n: ExprNode): string => [...variables(n)][0] ?? 'x';
const polyTerm = (n: ExprNode): ExprNode | undefined => {
  if (hasBracketPower(n) || hasDerive(n)) return undefined;
  const p = toPoly(n, xOf(n));
  return p ? fromPolyOr0(p, xOf(n)) : undefined;
};
const isMinus = (n: ExprNode): boolean => split(n).c.num < 0;
/** Absteigend sortiert; beginnt es mit Minus, steht ein positiver Summand vorn: 1 − x². */
export function fromPolyOr0(p: readonly Rational[], x: string): ExprNode {
  if (p.every(Q.isZero)) return num(0);
  const n = fromPoly(p, x);
  if (!isOp(n, 'Add') || !isMinus(n.args[0]!)) return n;
  const i = n.args.findIndex((a) => !isMinus(a));
  return i < 0 ? n : add(n.args[i]!, ...n.args.filter((_, j) => j !== i));
}

/** Ausmultiplizieren und zusammenfassen: ganzer Term oder Zähler eines Bruchs, wenn es ein Polynom ist. */
export function collectPoly(n: ExprNode): ExprNode | undefined {
  if (hasDerive(n)) return undefined;
  const whole = variables(n).size ? polyTerm(n) : undefined;
  if (whole) return key(whole) === key(n) ? undefined : whole;
  if (isOp(n, 'Divide') && isOp(n.args[0]!, 'Add')) {
    const top = polyTerm(n.args[0]!);
    return top && key(top) !== key(n.args[0]!) ? clean(div(top, n.args[1]!)) : undefined;
  }
  return undefined;
}

/** Gemeinsamen Faktor ausklammern, der kein Polynom ist: 2x·eˣ + x²·eˣ → (x² + 2x)·eˣ. */
export function collectFactor(n: ExprNode): ExprNode | undefined {
  const isPoly = (f: ExprNode): boolean => !hasBracketPower(f) && !!toPoly(f, xOf(n));
  const merge = (terms: readonly ExprNode[]): ExprNode | undefined => {
    const groups = new Map<string, { rest: ExprNode[]; poly: ExprNode[] }>();
    for (const t of terms) {
      const { c, rest } = split(t);
      const other = rest.filter((f) => !isPoly(f));
      const own = join(c, rest.filter(isPoly));
      const id = other.map(key).sort().join('·');
      const g = groups.get(id) ?? { rest: other, poly: [] };
      g.poly.push(own);
      groups.set(id, g);
    }
    if (groups.size === terms.length) return undefined;
    return sum(
      [...groups.values()].flatMap((g): ExprNode[] => {
        const p = toPoly(sum(g.poly), xOf(n));
        const whole = p ? fromPolyOr0(p, xOf(n)) : sum(g.poly);
        if (isNum(whole) && Q.isZero(whole.value)) return [];
        if (!g.rest.length) return [whole];
        const s = split(whole);
        return [isOp(whole, 'Add') ? mul(whole, ...g.rest) : join(s.c, [...s.rest, ...g.rest])];
      }),
    );
  };
  if (hasDerive(n)) return undefined;
  if (isOp(n, 'Add')) return merge(n.args);
  if (isOp(n, 'Divide') && isOp(n.args[0]!, 'Add')) {
    const top = merge(n.args[0]!.args);
    return top ? clean(div(top, n.args[1]!)) : undefined;
  }
  return undefined;
}

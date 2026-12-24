/** Bruchungleichungen: alles auf eine Seite, ein Bruch, dann Vorzeichen von Zähler und Nenner. */
import { and, div, isNum, isOp, num, numR, or, sym } from '@core/math/ast';
import * as Q from '@core/math/rational';
import { asLatex, type ExprNode, type Rational } from '@core/math/types';
import { eqRule, eqSkill } from '../ids';
import { atAtoms, rel, rule } from './atoms';
import { degree, FLIP, fromPoly, soleVar, toPoly } from './poly';

const SKILL = [eqSkill('ineq-rational')];
const isIneq = (o: string): boolean => o === 'Less' || o === 'LessEqual' || o === 'Greater' || o === 'GreaterEqual';

/** Zähler und Nenner linear in v; sonst undefined. */
function parts(e: ExprNode, v: string): { n: Rational[]; d: Rational[] } | undefined {
  if (!isOp(e, 'Divide')) return undefined;
  const n = toPoly(e.args[0]!, v);
  const d = toPoly(e.args[1]!, v);
  return n && d && degree(n) <= 1 && degree(d) === 1 ? { n: [...n], d: [...d] } : undefined;
}

/** Z/N < k → (Z − k·N)/N < 0. */
export const ineqOneFraction = rule(eqRule('ineq-one-fraction'), 'Alles auf eine Seite, ein Bruch', asLatex('\\frac{a}{b}<c\\iff\\frac{a-c\\cdot b}{b}<0'), SKILL, (ast) =>
  atAtoms(ast, eqRule('ineq-one-fraction'), (r) => {
    const v = soleVar(r);
    const [l, k] = r.args as [ExprNode, ExprNode];
    if (!v || !isIneq(r.op) || !isNum(k) || Q.isZero(k.value)) return undefined;
    const p = parts(l, v);
    if (!p) return undefined;
    const top = [0, 1].map((i) => Q.sub(p.n[i] ?? Q.ZERO, Q.mul(k.value, p.d[i] ?? Q.ZERO)));
    return rel(r.op, div(fromPoly(top, v), isOp(l, 'Divide') ? l.args[1]! : num(1)), num(0));
  }),
);

/** Lösung von (a·x + b)/(c·x + d) ∘ 0 über die beiden Nullstellen. */
export function solveQuotient(e: ExprNode, o: string, v: string): ExprNode | undefined {
  const p = parts(e, v);
  if (!p) return undefined;
  const x = sym(v);
  const pole = Q.neg(Q.div(p.d[0] ?? Q.ZERO, p.d[1]!)!);
  const strict = o === 'Less' || o === 'Greater';
  const less = o === 'Less' || o === 'LessEqual';
  const lead = p.n[1] ?? Q.ZERO;
  if (Q.isZero(lead)) {
    // Zähler ist eine Zahl: Nur der Nenner entscheidet
    const c = p.n[0] ?? Q.ZERO;
    if (Q.isZero(c)) return undefined;
    const wantPositive = less !== c.num > 0; // Nenner soll positiv sein
    return rel(wantPositive === p.d[1]!.num > 0 ? 'Greater' : 'Less', x, numR(pole));
  }
  const zero = Q.neg(Q.div(p.n[0] ?? Q.ZERO, lead)!);
  if (Q.eq(zero, pole)) return undefined;
  const between = less === lead.num * p.d[1]!.num > 0;
  const zeroFirst = Q.toNumber(zero) < Q.toNumber(pole);
  const [lo, hi] = zeroFirst ? [zero, pole] : [pole, zero];
  // An der Nullstelle des Zählers ist der Bruch 0 (gehört bei ≤, ≥ dazu), an der des Nenners nie
  const loose = (isZero: boolean, s: 'Less' | 'Greater') => (isZero && !strict ? `${s}Equal` : s);
  return between ? and(rel(loose(zeroFirst, 'Less'), numR(lo), x), rel(loose(!zeroFirst, 'Less'), x, numR(hi))) : or(rel(loose(zeroFirst, 'Less'), x, numR(lo)), rel(loose(!zeroFirst, 'Greater'), x, numR(hi)));
}

export const signQuotient = rule(eqRule('sign-quotient'), 'Vorzeichen von Zähler und Nenner', asLatex('\\frac{a}{b}<0\\iff a,b\\text{ verschiedene Vorzeichen}'), SKILL, (ast) =>
  atAtoms(ast, eqRule('sign-quotient'), (r) => {
    const v = soleVar(r);
    const [l, k] = r.args as [ExprNode, ExprNode];
    if (!v || !isIneq(r.op) || !isNum(k) || !Q.isZero(k.value)) return undefined;
    return solveQuotient(l, r.op, v);
  }),
);

/** Mit dem Nenner malgenommen, ohne auf sein Vorzeichen zu achten: die falsche Zeile und was daraus als Lösung käme. */
export function multipliedWithoutCases(r: Extract<ExprNode, { kind: 'op' }>, v: string): ExprNode[] {
  const [l, k] = r.args as [ExprNode, ExprNode];
  if (!isIneq(r.op) || !isNum(k)) return [];
  const p = parts(l, v);
  if (!p) return [];
  const right = p.d.map((c) => Q.mul(c, k.value));
  const out = [rel(r.op, fromPoly(p.n, v), fromPoly(right, v))];
  const lead = Q.sub(p.n[1] ?? Q.ZERO, right[1] ?? Q.ZERO);
  if (Q.isZero(lead)) return out;
  const bound = Q.div(Q.sub(right[0] ?? Q.ZERO, p.n[0] ?? Q.ZERO), lead)!;
  return [...out, rel(lead.num < 0 ? FLIP[r.op]! : r.op, sym(v), numR(bound))];
}

export const RATIONAL_INEQ_RULES = [ineqOneFraction, signQuotient];

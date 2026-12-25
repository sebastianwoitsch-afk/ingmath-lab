/** Wurzel-, Bruch- und Betragsgleichungen, Doppelungleichungen. */
import { add, and, isNum, isOp, key, mul, neg, num, numR, or, pow, sym } from '@core/math/ast';
import { termsOf } from '@core/math/polynomial';
import { tidy } from '@core/math/normalize';
import * as Q from '@core/math/rational';
import { asLatex, type ExprNode } from '@core/math/types';
import { eqRule, eqSkill } from '../ids';
import { atAtoms, atRoot, rel, rule } from './atoms';
import { degree, FLIP, fromPoly, hasOp, soleVar, toPoly } from './poly';

const RAD = eqSkill('radical');
const RATIONAL = eqSkill('rational');
const ABS = eqSkill('absolute');

const sumOf = (ts: readonly ExprNode[]): ExprNode => (ts.length === 0 ? num(0) : ts.length === 1 ? ts[0]! : add(...ts));

/** Wurzel allein auf eine Seite: √A + k = B → √A = B − k */
export const isolateRoot = rule(eqRule('isolate-root'), 'Wurzel allein stellen', asLatex('\\sqrt{A}+k=B\\iff\\sqrt{A}=B-k'), [RAD], (ast) =>
  atAtoms(ast, eqRule('isolate-root'), (r) => {
    if (r.op !== 'Equal') return undefined;
    for (const side of [0, 1] as const) {
      const s = r.args[side]!;
      const o = r.args[1 - side]!;
      if (!isOp(s, 'Add') || hasOp(o, 'Sqrt')) continue;
      const roots = s.args.filter((t) => isOp(t, 'Sqrt'));
      const rest = s.args.filter((t) => !isOp(t, 'Sqrt'));
      if (roots.length !== 1 || rest.some((t) => hasOp(t, 'Sqrt'))) continue;
      const v = soleVar(r) ?? 'x';
      const moved = tidy(add(o, ...rest.map((t) => neg(t))));
      const p = toPoly(moved, v);
      return rel('Equal', roots[0]!, p ? fromPoly(p, v) : moved);
    }
    return undefined;
  }),
);

/** k·|A| + c = B → |A| = (B − c)/k: erst die Zahl weg, dann der Faktor. */
export const isolateAbs = rule(eqRule('isolate-abs'), 'Betrag allein stellen', asLatex('k\\cdot |A|+c=B\\iff |A|=\\frac{B-c}{k}'), [ABS, eqSkill('ineq-absolute')], (ast) =>
  atAtoms(ast, eqRule('isolate-abs'), (r) => {
    const [l, right] = r.args as [ExprNode, ExprNode];
    if (!isNum(right) || r.op === 'NotEqual') return undefined;
    const isAbsTerm = (t: ExprNode) => hasOp(t, 'Abs');
    if (isOp(l, 'Add')) {
      const abs = l.args.filter(isAbsTerm);
      const rest = l.args.filter((t) => !isAbsTerm(t));
      if (abs.length !== 1 || !rest.length || rest.some((t) => soleVar(t))) return undefined;
      return rel(r.op, abs[0]!, tidy(add(right, ...rest.map((t) => neg(t)))));
    }
    if (!isOp(l, 'Multiply') || l.args.length !== 2) return undefined;
    const [k, a] = l.args as [ExprNode, ExprNode];
    if (!isNum(k) || k.value.num <= 0 || !isOp(a, 'Abs')) return undefined;
    return rel(r.op, a, numR(Q.div(right.value, k.value)!));
  }),
);

/** √A = B → A = B² (nur Folgerung – Probe nötig) */
export const squareBoth = rule(eqRule('square-both'), 'Beide Seiten quadrieren (Probe nötig)', asLatex('a=b\\implies a^2=b^2'), [RAD], (ast) =>
  atAtoms(ast, eqRule('square-both'), (r) => {
    if (r.op !== 'Equal') return undefined;
    const [l, rr] = r.args as [ExprNode, ExprNode];
    if (isOp(l, 'Sqrt') && !hasOp(rr, 'Sqrt')) return rel('Equal', l.args[0]!, pow(rr, num(2)));
    if (isOp(rr, 'Sqrt') && !hasOp(l, 'Sqrt')) return rel('Equal', pow(l, num(2)), rr.args[0]!);
    return undefined;
  }),
);

/** Mit allen Nennern multiplizieren: Bruchgleichung → Polynomgleichung (Scheinlösungen möglich). */
export const multiplyDenominators = rule(eqRule('multiply-denominators'), 'Mit dem Hauptnenner multiplizieren (D beachten)', asLatex('\\frac{a}{b}=c\\implies a=b\\cdot c'), [RATIONAL], (ast) =>
  atAtoms(ast, eqRule('multiply-denominators'), (r) => {
    if (r.op !== 'Equal') return undefined;
    const v = soleVar(r);
    if (!v) return undefined;
    const sides = r.args.map((s) => termsOf(s));
    const dens = new Map<string, ExprNode>();
    for (const t of sides.flat()) {
      const d = denominatorOf(t);
      if (d && soleVar(d) === v) dens.set(key(d), d);
    }
    if (dens.size === 0) return undefined;
    const all = [...dens.values()];
    const scale = (t: ExprNode): ExprNode => {
      const d = denominatorOf(t);
      const others = d ? all.filter((x) => key(x) !== key(d)) : all;
      const top = d ? numeratorOf(t) : t;
      return tidy(others.length ? mul(top, ...others) : top);
    };
    const [l, rr] = sides.map((ts) => {
      const e = sumOf(ts.map(scale));
      const p = toPoly(e, v);
      return p ? fromPoly(p, v) : e;
    });
    return rel('Equal', l!, rr!);
  }),
);

function denominatorOf(t: ExprNode): ExprNode | undefined {
  if (isOp(t, 'Divide')) return t.args[1];
  if (isOp(t, 'Negate')) return denominatorOf(t.args[0]!);
  return undefined;
}
function numeratorOf(t: ExprNode): ExprNode {
  if (isOp(t, 'Divide')) return t.args[0]!;
  if (isOp(t, 'Negate')) return neg(numeratorOf(t.args[0]!));
  return t;
}

/** Betrag als Abstand: |A| = c ⇔ A = c ∨ A = −c;  |A| < c ⇔ −c < A < c;  |A| > c ⇔ A < −c ∨ A > c */
export const absCases = rule(eqRule('abs-cases'), 'Betrag auflösen: zwei Fälle', asLatex('|x|=c\\iff x=c\\lor x=-c'), [ABS, eqSkill('ineq-absolute')], (ast) =>
  atAtoms(ast, eqRule('abs-cases'), (r) => {
    const [l, c] = r.args as [ExprNode, ExprNode];
    if (!isOp(l, 'Abs') || !isNum(c) || c.value.num < 0) return undefined;
    const A = l.args[0]!;
    const mc = numR(Q.neg(c.value));
    switch (r.op) {
      case 'Equal':
        return Q.isZero(c.value) ? rel('Equal', A, num(0)) : or(rel('Equal', A, c), rel('Equal', A, mc));
      case 'Less':
      case 'LessEqual':
        return and(rel(r.op, mc, A), rel(r.op, A, c));
      case 'Greater':
        return or(rel('Less', A, mc), rel('Greater', A, c));
      case 'GreaterEqual':
        return or(rel('LessEqual', A, mc), rel('GreaterEqual', A, c));
      default:
        return undefined;
    }
  }),
);

/** Doppelungleichung L < a x + b < R: erst b abziehen, dann durch a teilen. */
export const chainSolve = rule(eqRule('chain-solve'), 'Doppelungleichung: alle drei Teile gleich behandeln', asLatex('a<x+b<c\\iff a-b<x<c-b'), [eqSkill('ineq-absolute')], (ast) =>
  atRoot(ast, eqRule('chain-solve'), (n) => {
    if (!isOp(n, 'And') || n.args.length !== 2) return undefined;
    const [r1, r2] = n.args as [ExprNode, ExprNode];
    if (r1.kind !== 'op' || r2.kind !== 'op' || key(r1.args[1]!) !== key(r2.args[0]!)) return undefined;
    const L = r1.args[0]!;
    const M = r1.args[1]!;
    const R = r2.args[1]!;
    const v = soleVar(M);
    if (!v || !isNum(L) || !isNum(R)) return undefined;
    const p = toPoly(M, v);
    if (!p || degree(p) !== 1) return undefined;
    const b = p[0] ?? Q.ZERO;
    const a = p[1]!;
    if (!Q.isZero(b)) {
      return and(rel(r1.op, numR(Q.sub(L.value, b)), fromPoly([Q.ZERO, a], v)), rel(r2.op, fromPoly([Q.ZERO, a], v), numR(Q.sub(R.value, b))));
    }
    if (Q.eq(a, Q.ONE)) return undefined;
    const lo = numR(Q.div(L.value, a)!);
    const hi = numR(Q.div(R.value, a)!);
    if (a.num > 0) return and(rel(r1.op, lo, sym(v)), rel(r2.op, sym(v), hi));
    return and(rel(r2.op, hi, sym(v)), rel(r1.op, sym(v), lo));
  }),
);

/** Lineare Teilungleichung mit negativem Faktor auch in „oder“-Zweigen: −x > 3 → x < −3 (für Betrag > r). */
export const flipNegated = rule(eqRule('flip-negated'), 'Mal (−1): Zeichen umdrehen', asLatex('-a<b\\iff a>-b'), [eqSkill('ineq-linear')], (ast) =>
  atAtoms(ast, eqRule('flip-negated'), (r) => {
    const [l, rr] = r.args as [ExprNode, ExprNode];
    if (isOp(l, 'Negate') && l.args[0]!.kind === 'sym' && isNum(rr)) return rel(FLIP[r.op]!, l.args[0]!, numR(Q.neg(rr.value)));
    return undefined;
  }),
);

export const SPECIAL_RULES = [isolateRoot, squareBoth, multiplyDenominators, isolateAbs, absCases, chainSolve, flipNegated];

/** Gleichungssysteme 2×2 (Additions- und Einsetzungsverfahren) und Formeln umstellen. */
import { linearForm } from '@core/cas/solve/system';
import type { RewriteRule } from '@core/cas/types';
import { add, and, div, isNum, isOp, mul, neg, num, numR, op, pow, sqrt, substitute as subst, sym, variables } from '@core/math/ast';
import { tidy } from '@core/math/normalize';
import * as Q from '@core/math/rational';
import { asLatex, type ExprNode, type Rational } from '@core/math/types';
import { eqRule, eqSkill } from '../ids';
import { atAtoms, atRoot, rel, rule } from './atoms';

const SYS = eqSkill('system');
const FORM = eqSkill('formulas');

/** a·x + b·y = c schön gesetzt */
function line2(a: Rational, x: string, b: Rational, y: string, c: Rational): ExprNode {
  const term = (k: Rational, v: string): ExprNode[] => (Q.isZero(k) ? [] : Q.eq(k, Q.ONE) ? [sym(v)] : Q.eq(k, Q.rat(-1)) ? [neg(sym(v))] : [mul(numR(k), sym(v))]);
  const ts = [...term(a, x), ...term(b, y)];
  return rel('Equal', ts.length === 0 ? num(0) : ts.length === 1 ? ts[0]! : add(...ts), numR(c));
}

interface Row {
  a: Rational;
  b: Rational;
  c: Rational;
}

function rowOf(e: ExprNode, x: string, y: string): Row | undefined {
  if (!isOp(e, 'Equal')) return undefined;
  const l = linearForm(e.args[0]!);
  const r = linearForm(e.args[1]!);
  if (!l || !r) return undefined;
  for (const k of [...l.keys(), ...r.keys()]) if (k !== '' && k !== x && k !== y) return undefined;
  const g = (m: ReadonlyMap<string, Rational>, k: string) => m.get(k) ?? Q.ZERO;
  return { a: Q.sub(g(l, x), g(r, x)), b: Q.sub(g(l, y), g(r, y)), c: Q.sub(g(r, ''), g(l, '')) };
}

/** Additionsverfahren: zweite Gleichung durch k₁·(I) + k₂·(II) ersetzen, sodass eine Variable wegfällt. */
export const eliminate = rule(eqRule('eliminate'), 'Additionsverfahren: eine Variable eliminieren', asLatex('\\text{(II)}\\to k_1\\cdot\\text{(I)}+k_2\\cdot\\text{(II)}'), [SYS], (ast) =>
  atRoot(ast, eqRule('eliminate'), (n) => {
    if (!isOp(n, 'And') || n.args.length !== 2) return undefined;
    const vs = [...variables(n)].sort();
    if (vs.length !== 2) return undefined;
    const [x, y] = vs as [string, string];
    const r1 = rowOf(n.args[0]!, x, y);
    const r2 = rowOf(n.args[1]!, x, y);
    if (!r1 || !r2) return undefined;
    if ([r1.a, r1.b, r2.a, r2.b].some(Q.isZero)) return undefined;
    // die Variable mit dem kleineren kgV der Koeffizienten eliminieren
    const cost = (p: Rational, q: Rational) => Math.abs(p.num * q.num) / Q.gcd(p.num, q.num);
    const elimY = cost(r1.b, r2.b) <= cost(r1.a, r2.a);
    const [p, q] = (elimY ? [r1.b, r2.b] : [r1.a, r2.a]) as [Rational, Rational];
    const g = Q.gcd(p.num, q.num);
    const k1 = Q.rat(-q.num / g);
    const k2 = Q.rat(p.num / g);
    const nr = {
      a: Q.add(Q.mul(k1, r1.a), Q.mul(k2, r2.a)),
      b: Q.add(Q.mul(k1, r1.b), Q.mul(k2, r2.b)),
      c: Q.add(Q.mul(k1, r1.c), Q.mul(k2, r2.c)),
    };
    return and(n.args[0]!, line2(nr.a, x, nr.b, y, nr.c));
  }),
);

/** Einsetzungsverfahren: bekannte Variable (v = Zahl) in die andere Gleichung einsetzen. */
export const substituteKnown = rule(eqRule('substitute-known'), 'Einsetzen', asLatex('x=2\\land 2x+y=7\\iff x=2\\land 4+y=7'), [SYS], (ast) =>
  atRoot(ast, eqRule('substitute-known'), (n) => {
    if (!isOp(n, 'And')) return undefined;
    for (let i = 0; i < n.args.length; i++) {
      const k = n.args[i]!;
      const lhs = isOp(k, 'Equal') ? k.args[0] : undefined;
      if (!lhs || lhs.kind !== 'sym' || !isNum(k.kind === 'op' ? k.args[1]! : k)) continue;
      const name = lhs.name;
      const j = n.args.findIndex((o, jj) => jj !== i && variables(o).has(name) && variables(o).size > 1);
      if (j < 0) continue;
      const replaced = tidy(subst(n.args[j]!, { [name]: (k as { args: readonly ExprNode[] }).args[1]! }));
      return and(...n.args.map((a, jj) => (jj === j ? replaced : a)));
    }
    return undefined;
  }),
);

/**
 * Formel nach der Zielgröße T umstellen: die äußerste Rechenart auf der Seite
 * von T wird durch ihre Umkehrung auf beiden Seiten aufgehoben. Aus T² = O wird
 * T = ±√O – nur wenn alle Größen positiv sind (Ingenieurformeln), genügt T = √O.
 */
export function invertFor(target: string, positive = false): RewriteRule {
  const id = eqRule('invert');
  return rule(id, 'Umkehroperation auf beiden Seiten', asLatex('a\\cdot T=b\\iff T=\\frac{b}{a}'), [FORM], (ast) =>
    atAtoms(ast, id, (r) => {
      if (r.op !== 'Equal') return undefined;
      const has = (e: ExprNode) => variables(e).has(target);
      const [l, rr] = r.args as [ExprNode, ExprNode];
      if (has(l) && has(rr)) return undefined;
      if (!has(l) && !has(rr)) return undefined;
      const [S, O] = has(l) ? [l, rr] : [rr, l];
      if (S.kind === 'sym') return S === l ? undefined : rel('Equal', S, O); // nur Seiten tauschen
      if (isOp(S, 'Add')) {
        const keep = S.args.filter(has);
        if (keep.length !== 1) return undefined;
        return rel('Equal', keep[0]!, add(O, ...S.args.filter((t) => !has(t)).map((t) => neg(t))));
      }
      if (isOp(S, 'Multiply')) {
        const keep = S.args.filter(has);
        if (keep.length !== 1) return undefined;
        const others = S.args.filter((t) => !has(t));
        const only = others.length === 1 ? others[0]! : undefined;
        // Durch einen Bruch teilen heißt mal den Kehrwert, sonst entstünde ein Doppelbruch
        if (only && isNum(only) && only.value.den !== 1) return rel('Equal', keep[0]!, mul(numR(Q.div(Q.ONE, only.value)!), O));
        return rel('Equal', keep[0]!, div(O, only ?? mul(...others)));
      }
      if (isOp(S, 'Divide')) {
        const [N, D] = S.args as [ExprNode, ExprNode];
        if (has(N) && !has(D)) return rel('Equal', N, mul(O, D));
        if (has(D) && !has(N)) return rel('Equal', D, div(N, O));
        return undefined;
      }
      if (isOp(S, 'Negate')) return rel('Equal', S.args[0]!, neg(O));
      if (isOp(S, 'Sqrt')) return rel('Equal', S.args[0]!, pow(O, num(2)));
      if (isOp(S, 'Power') && isNum(S.args[1]!) && Q.eq(S.args[1].value, Q.rat(2))) return rel('Equal', S.args[0]!, positive ? sqrt(O) : op('PlusMinus', sqrt(O)));
      return undefined;
    }),
  );
}

export const SYSTEM_RULES = [eliminate, substituteKnown];

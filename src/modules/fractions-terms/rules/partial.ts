/** Partialbruchzerlegung (Phase 8a): Nenner in Linearfaktoren, dann Zähler nach Heaviside verteilen. */
import { applyEverywhere } from '@core/cas/rules/helpers';
import type { RewriteRule } from '@core/cas/types';
import { add, div, isNum, isOp, mul, neg, num, numR, pow, sym, variables } from '@core/math/ast';
import { polyCoeffs } from '@core/math/polynomial';
import * as Q from '@core/math/rational';
import { asLatex, type ExprNode, type Rational } from '@core/math/types';
import { frRule, frSkill } from '../ids';

const SKILL = [frSkill('partial-fractions'), frSkill('partial-fractions-double')];

const evalP = (p: readonly Rational[], x: Rational): Rational => p.reduceRight((acc, c) => Q.add(Q.mul(acc, x), c), Q.ZERO);
const degreeOf = (p: readonly Rational[]): number => {
  for (let i = p.length - 1; i >= 0; i--) if (!Q.isZero(p[i]!)) return i;
  return -1;
};

/** x − a als Term. */
export const linFactor = (v: string, a: Rational): ExprNode => (Q.isZero(a) ? sym(v) : add(sym(v), numR(Q.neg(a))));

/** Linearfaktor x − a erkennen. */
function rootOf(e: ExprNode, v: string): Rational | undefined {
  const p = polyCoeffs(e, v);
  if (!p || degreeOf(p) !== 1 || !Q.eq(p[1]!, Q.ONE)) return undefined;
  return Q.neg(p[0] ?? Q.ZERO);
}

/** Nenner als Liste (Nullstelle, Vielfachheit); undefined, wenn nicht in Linearfaktoren zerlegt. */
function denominatorRoots(d: ExprNode, v: string): { a: Rational; k: number }[] | undefined {
  const factors = isOp(d, 'Multiply') ? d.args : [d];
  const out: { a: Rational; k: number }[] = [];
  for (const f of factors) {
    if (isOp(f, 'Power') && isNum(f.args[1]!) && Q.eq(f.args[1].value, Q.rat(2))) {
      const a = rootOf(f.args[0]!, v);
      if (!a) return undefined;
      out.push({ a, k: 2 });
      continue;
    }
    const a = rootOf(f, v);
    if (!a) return undefined;
    out.push({ a, k: 1 });
  }
  return out;
}

/** Nenner x² + px + q mit ganzzahligen Nullstellen in Linearfaktoren zerlegen. */
export const pbzFactorDenominator: RewriteRule = {
  id: frRule('pbz-factor-denominator'),
  name: 'Nenner in Linearfaktoren zerlegen',
  law: asLatex('\\frac{5x-1}{x^2-1}=\\frac{5x-1}{(x-1)(x+1)}'),
  skills: SKILL,
  apply(ast) {
    return applyEverywhere(ast, this.id, (n) => {
      if (!isOp(n, 'Divide')) return undefined;
      const vs = [...variables(n)];
      if (vs.length !== 1) return undefined;
      const v = vs[0]!;
      const q = polyCoeffs(n.args[1]!, v);
      if (!q || degreeOf(q) !== 2 || !Q.eq(q[2]!, Q.ONE) || isOp(n.args[1]!, 'Multiply') || isOp(n.args[1]!, 'Power')) return undefined;
      const [c, b] = [q[0]!, q[1]!];
      const D = Q.sub(Q.mul(b, b), Q.mul(Q.rat(4), c));
      if (D.num < 0) return undefined;
      const s = Q.nthRoot(D, 2);
      if (s.kind !== 'exact') return undefined;
      const r1 = Q.div(Q.sub(Q.neg(b), s.value), Q.rat(2))!;
      const r2 = Q.div(Q.add(Q.neg(b), s.value), Q.rat(2))!;
      if (r1.den !== 1 || r2.den !== 1) return undefined;
      const den = Q.eq(r1, r2) ? pow(linFactor(v, r1), num(2)) : mul(linFactor(v, r1), linFactor(v, r2));
      return div(n.args[0]!, den);
    });
  },
};

/** Zähler nach Heaviside: A_i = P(a_i)/Π(a_i − a_j); bei doppelter Nullstelle B = P(a), A = P′(a). */
export const pbzSplit: RewriteRule = {
  id: frRule('pbz-split'),
  name: 'In Partialbrüche zerlegen',
  law: asLatex('\\frac{P(x)}{(x-a)(x-b)}=\\frac{A}{x-a}+\\frac{B}{x-b}'),
  skills: SKILL,
  apply(ast) {
    return applyEverywhere(ast, this.id, (n) => {
      if (!isOp(n, 'Divide')) return undefined;
      const vs = [...variables(n)];
      if (vs.length !== 1) return undefined;
      const v = vs[0]!;
      const roots = denominatorRoots(n.args[1]!, v);
      const p = polyCoeffs(n.args[0]!, v) ?? (isNum(n.args[0]!) ? [n.args[0].value] : undefined);
      if (!roots || roots.length < 1 || !p) return undefined;
      const total = roots.reduce((s, r) => s + r.k, 0);
      if (total < 2 || degreeOf(p) >= total) return undefined;
      if (roots.some((r) => r.k === 2) && roots.length > 1) return undefined; // nur (x − a)² allein
      const terms: ExprNode[] = [];
      const frac = (c: Rational, d: ExprNode): ExprNode | undefined => (Q.isZero(c) ? undefined : c.num < 0 ? neg(div(numR(Q.neg(c)), d)) : div(numR(c), d));
      if (roots.length === 1 && roots[0]!.k === 2) {
        const a = roots[0]!.a;
        const A = p[1] ?? Q.ZERO; // P(x) = A(x − a) + B für lineares P
        const B = evalP(p, a);
        const lf = linFactor(v, a);
        for (const t of [frac(A, lf), frac(B, pow(lf, num(2)))]) if (t) terms.push(t);
      } else {
        for (const { a } of roots) {
          const others = roots.filter((r) => !Q.eq(r.a, a)).reduce((acc, r) => Q.mul(acc, Q.sub(a, r.a)), Q.ONE);
          const t = frac(Q.div(evalP(p, a), others)!, linFactor(v, a));
          if (t) terms.push(t);
        }
      }
      if (terms.length === 0) return num(0);
      return terms.length === 1 ? terms[0]! : add(...terms);
    });
  },
};

export const PARTIAL_RULES: readonly RewriteRule[] = [pbzFactorDenominator, pbzSplit];

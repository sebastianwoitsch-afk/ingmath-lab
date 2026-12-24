/** Partialbruchzerlegung (Phase 8a): Nenner in Linearfaktoren, dann Zähler nach Heaviside verteilen. */
import { applyEverywhere } from '@core/cas/rules/helpers';
import type { RewriteRule } from '@core/cas/types';
import { add, div, isNum, isOp, mul, neg, num, numR, pow, sym, variables } from '@core/math/ast';
import { polyCoeffs, simplifyProduct } from '@core/math/polynomial';
import * as Q from '@core/math/rational';
import { asLatex, type ExprNode, type Rational } from '@core/math/types';
import { frRule, frSkill } from '../ids';

const SKILL = [frSkill('partial-fractions'), frSkill('partial-fractions-double'), frSkill('partial-fractions-special')];
const SPECIAL = [frSkill('partial-fractions-special')];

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

/** Koeffizienten (aufsteigend) → Polynom, höchste Potenz zuerst. */
const polyAst = (p: readonly Rational[], v: string): ExprNode => {
  const terms = p.flatMap((c, i) => (Q.isZero(c) ? [] : [simplifyProduct(i === 0 ? numR(c) : mul(numR(c), i === 1 ? sym(v) : pow(sym(v), num(i))))])).reverse();
  return terms.length === 0 ? num(0) : terms.length === 1 ? terms[0]! : add(...terms);
};
const timesP = (a: readonly Rational[], b: readonly Rational[]): Rational[] => {
  const out: Rational[] = Array.from({ length: a.length + b.length - 1 }, () => Q.ZERO);
  a.forEach((x, i) => b.forEach((y, j) => (out[i + j] = Q.add(out[i + j]!, Q.mul(x, y)))));
  return out;
};
const denominatorPoly = (d: ExprNode, v: string): Rational[] | undefined => {
  if (!isOp(d, 'Multiply')) return polyCoeffs(d, v);
  let acc: Rational[] = [Q.ONE];
  for (const f of d.args) {
    const p = isNum(f) ? [f.value] : polyCoeffs(f, v);
    if (!p) return undefined;
    acc = timesP(acc, p);
  }
  return acc;
};

/** Zählergrad ≥ Nennergrad: erst teilen, der Rest wird zerlegt. */
export const pbzDivideFirst: RewriteRule = {
  id: frRule('pbz-divide-first'),
  name: 'Erst Polynomdivision',
  law: asLatex('\\frac{x^2+1}{x^2-1}=1+\\frac{2}{x^2-1}'),
  skills: SPECIAL,
  apply(ast) {
    return applyEverywhere(ast, this.id, (n) => {
      if (!isOp(n, 'Divide')) return undefined;
      const vs = [...variables(n.args[1]!)];
      if (vs.length !== 1) return undefined;
      const v = vs[0]!;
      const p = polyCoeffs(n.args[0]!, v);
      const q = denominatorPoly(n.args[1]!, v);
      if (!p || !q) return undefined;
      const [dp, dq] = [degreeOf(p), degreeOf(q)];
      if (dq < 2 || dp < dq) return undefined;
      const rest = [...p];
      const quot: Rational[] = Array.from({ length: dp - dq + 1 }, () => Q.ZERO);
      for (let i = dp - dq; i >= 0; i--) {
        const c = Q.div(rest[i + dq] ?? Q.ZERO, q[dq]!)!;
        quot[i] = c;
        for (let j = 0; j <= dq; j++) rest[i + j] = Q.sub(rest[i + j] ?? Q.ZERO, Q.mul(c, q[j] ?? Q.ZERO));
      }
      if (degreeOf(rest) < 0) return polyAst(quot, v);
      const whole = polyAst(quot, v);
      return add(...(isOp(whole, 'Add') ? whole.args : [whole]), div(polyAst(rest, v), n.args[1]!));
    });
  },
};

/** P/((x − a)(x² + e)) = A/(x − a) + (Bx + C)/(x² + e). */
export const pbzQuadraticFactor: RewriteRule = {
  id: frRule('pbz-quadratic-factor'),
  name: 'Ansatz mit Bx + C über x² + e',
  law: asLatex('\\frac{P(x)}{(x-a)(x^2+e)}=\\frac{A}{x-a}+\\frac{Bx+C}{x^2+e}'),
  skills: SPECIAL,
  apply(ast) {
    return applyEverywhere(ast, this.id, (n) => {
      if (!isOp(n, 'Divide') || !isOp(n.args[1]!, 'Multiply') || n.args[1].args.length !== 2) return undefined;
      const vs = [...variables(n)];
      if (vs.length !== 1) return undefined;
      const v = vs[0]!;
      const [f1, f2] = n.args[1].args as [ExprNode, ExprNode];
      const [lf, qf] = rootOf(f1, v) ? [f1, f2] : [f2, f1];
      const a = rootOf(lf, v);
      const q = polyCoeffs(qf, v);
      const p = polyCoeffs(n.args[0]!, v);
      if (!a || !q || !p || degreeOf(q) !== 2 || !Q.eq(q[2]!, Q.ONE) || !Q.isZero(q[1] ?? Q.ZERO) || (q[0] ?? Q.ZERO).num <= 0 || degreeOf(p) > 2) return undefined;
      const A = Q.div(evalP(p, a), evalP(q, a))!;
      const B = Q.sub(p[2] ?? Q.ZERO, A);
      const C = Q.add(p[1] ?? Q.ZERO, Q.mul(a, B));
      const first = A.num < 0 ? neg(div(numR(Q.neg(A)), lf)) : div(numR(A), lf);
      const second = div(polyAst([C, B], v), qf);
      const parts = [...(Q.isZero(A) ? [] : [first]), ...(Q.isZero(B) && Q.isZero(C) ? [] : [second])];
      return parts.length > 1 ? add(...parts) : parts[0];
    });
  },
};

export const PARTIAL_RULES: readonly RewriteRule[] = [pbzFactorDenominator, pbzSplit, pbzDivideFirst, pbzQuadraticFactor];

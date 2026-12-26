/** Faktorisieren (Ausklammern, Binome rückwärts, Vieta) und Kürzen von Bruchtermen. */
import { applyEverywhere } from '@core/cas/rules/helpers';
import { middleAid } from '@core/cas/hints/middle';
import type { RewriteRule } from '@core/cas/types';
import { add, isOp, num, pow, sym, variables } from '@core/math/ast';
import { asMonomial, monoKey, monomialToAst, mulMono, polyCoeffs, sqrtMonomial, sumOf, termsOf, type Monomial } from '@core/math/polynomial';
import * as Q from '@core/math/rational';
import { asLatex, type ExprNode } from '@core/math/types';
import { frRule, frSkill } from '../ids';
import { factorsOf, frac, productOf } from './util';

type Factor = Monomial['factors'] extends ReadonlyMap<string, infer F> ? F : never;

const negMono = (m: Monomial): Monomial => ({ ...m, coef: Q.neg(m.coef) });

/** Größter gemeinsamer Faktor einer Summe (ganzzahlige Koeffizienten). */
export function commonFactor(terms: readonly ExprNode[]): { gcf: Monomial; inner: Monomial[] } | undefined {
  if (terms.length < 2) return undefined;
  const ms = terms.map(asMonomial);
  if (ms.some((m) => !m || m.coef.den !== 1)) return undefined;
  const mm = ms as Monomial[];
  let g = mm.reduce((acc, m) => Q.gcd(acc, m.coef.num), 0);
  if (g === 0) return undefined; // nur Nullen: nichts auszuklammern
  if (mm.every((m) => m.coef.num < 0)) g = -g;
  const common = new Map<string, Factor>();
  for (const [k, f] of mm[0]!.factors) {
    let e = f.exp;
    if (!mm.every((m) => m.factors.has(k))) continue;
    for (const m of mm) e = Q.cmp(m.factors.get(k)!.exp, e) < 0 ? m.factors.get(k)!.exp : e;
    if (e.den === 1 && e.num > 0) common.set(k, { base: f.base, exp: e });
  }
  if (Math.abs(g) === 1 && g > 0 && common.size === 0) return undefined;
  const gcf: Monomial = { coef: Q.rat(g), factors: common };
  const inner = mm.map((m) => {
    const f = new Map(m.factors);
    for (const [k, c] of common) {
      const e = Q.sub(f.get(k)!.exp, c.exp);
      if (Q.isZero(e)) f.delete(k);
      else f.set(k, { base: c.base, exp: e });
    }
    return { coef: Q.div(m.coef, gcf.coef)!, factors: f };
  });
  return { gcf, inner };
}

export const factorCommon: RewriteRule = {
  id: frRule('factor-common'),
  name: 'Gemeinsamen Faktor ausklammern',
  law: asLatex('a\\cdot b+a\\cdot c=a\\cdot(b+c)'),
  skills: [frSkill('factor-common')],
  apply(ast) {
    return applyEverywhere(ast, this.id, (n) => {
      if (!isOp(n, 'Add')) return undefined;
      const r = commonFactor(termsOf(n));
      if (!r) return undefined;
      return productOf([...factorsOf(monomialToAst(r.gcf)), sumOf(r.inner.map(monomialToAst))]);
    });
  },
};

export const factorBinomial: RewriteRule = {
  id: frRule('factor-binomial'),
  name: 'Binomische Formel rückwärts',
  law: asLatex('a^2-b^2=(a-b)(a+b)'),
  skills: [frSkill('factor-binomial')],
  apply(ast) {
    return applyEverywhere(ast, this.id, (n) => {
      if (!isOp(n, 'Add')) return undefined;
      const ts = termsOf(n);
      const ms = ts.map(asMonomial);
      if (ms.some((m) => !m)) return undefined;
      const mm = ms as Monomial[];
      if (mm.length === 2) {
        const pos = mm.find((m) => m.coef.num > 0);
        const neg = mm.find((m) => m.coef.num < 0);
        const A = pos && sqrtMonomial(pos);
        const B = neg && sqrtMonomial(negMono(neg));
        if (!A || !B) return undefined;
        const a = monomialToAst(A);
        return productOf([add(a, monomialToAst(negMono(B))), add(a, monomialToAst(B))]);
      }
      if (mm.length === 3) {
        for (let i = 0; i < 3; i++)
          for (let j = 0; j < 3; j++) {
            if (i === j) continue;
            const A = sqrtMonomial(mm[i]!);
            const B = sqrtMonomial(mm[j]!);
            const k = 3 - i - j;
            if (!A || !B || i > j) continue;
            const twoAB = mulMono({ coef: Q.rat(2), factors: new Map() }, mulMono(A, B));
            const mid = mm[k]!;
            if (monoKey(mid) !== monoKey(twoAB) || Q.cmp(Q.abs(mid.coef), Q.abs(twoAB.coef)) !== 0) continue;
            const b = mid.coef.num < 0 ? monomialToAst(negMono(B)) : monomialToAst(B);
            return pow(add(monomialToAst(A), b), num(2));
          }
      }
      return undefined;
    });
  },
};

/** Ganzzahlige Nullstellen r₁, r₂ von x² + px + q (falls vorhanden). */
export function integerRoots(p: number, q: number): [number, number] | undefined {
  if (q === 0) return [0, -p];
  for (let r = -Math.abs(q); r <= Math.abs(q); r++) {
    if (r === 0 || q % r !== 0) continue;
    const s = q / r;
    if (r + s === -p && r <= s) return [r, s];
  }
  return undefined;
}

const linear = (x: string, r: number): ExprNode => (r === 0 ? sym(x) : add(sym(x), num(-r)));

export const factorVieta: RewriteRule = {
  id: frRule('factor-vieta'),
  name: 'Faktorisieren mit Vieta',
  law: asLatex('x^2+px+q=(x-x_1)(x-x_2)'),
  skills: [frSkill('factor-vieta')],
  apply(ast) {
    return applyEverywhere(ast, this.id, (n) => {
      if (!isOp(n, 'Add')) return undefined;
      const vars = [...variables(n)];
      if (vars.length !== 1) return undefined;
      const x = vars[0]!;
      const c = polyCoeffs(n, x);
      if (!c || c.length !== 3 || !Q.eq(c[2]!, Q.ONE) || c[1]!.den !== 1 || c[0]!.den !== 1) return undefined;
      const roots = integerRoots(c[1]!.num, c[0]!.num);
      if (!roots) return undefined;
      const [r, s] = roots;
      return r === s ? pow(linear(x, r), num(2)) : productOf([linear(x, r), linear(x, s)]);
    });
  },
  aid(n) {
    const c = polyCoeffs(n, [...variables(n)][0] ?? 'x');
    return c?.length === 3 ? middleAid(c[1]!, c[0]!) : undefined;
  },
};

export const cancelFactors: RewriteRule = {
  id: frRule('cancel-factors'),
  name: 'Gemeinsame Faktoren kürzen',
  law: asLatex('\\frac{a\\cdot c}{b\\cdot c}=\\frac{a}{b}'),
  skills: [frSkill('rational-reduce')],
  apply(ast) {
    return applyEverywhere(ast, this.id, (n) => {
      if (!isOp(n, 'Divide')) return undefined;
      const T = asMonomial(n.args[0]!);
      const B = asMonomial(n.args[1]!);
      if (!T || !B || T.coef.den !== 1 || B.coef.den !== 1) return undefined;
      const g = Q.gcd(T.coef.num, B.coef.num) || 1;
      const tf = new Map(T.factors);
      const bf = new Map(B.factors);
      let changed = g > 1;
      for (const [k, f] of T.factors) {
        const other = B.factors.get(k);
        if (!other) continue;
        const e = Q.cmp(f.exp, other.exp) < 0 ? f.exp : other.exp;
        const reduce = (m: Map<string, Factor>, x: Factor) => {
          const r = Q.sub(x.exp, e);
          if (Q.isZero(r)) m.delete(k);
          else m.set(k, { base: x.base, exp: r });
        };
        reduce(tf, f);
        reduce(bf, other);
        changed = true;
      }
      if (!changed) return undefined;
      return frac(monomialToAst({ coef: Q.rat(T.coef.num / g), factors: tf }), monomialToAst({ coef: Q.rat(B.coef.num / g), factors: bf }));
    });
  },
};

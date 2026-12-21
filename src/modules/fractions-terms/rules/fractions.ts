/** Bruchrechnung als Rewrite-Regeln (B1–B6). */
import { makeEvaluateAll } from '@core/cas/rules/common';
import { applyEverywhere } from '@core/cas/rules/helpers';
import type { RewriteRule } from '@core/cas/types';
import { div, isOp, num } from '@core/math/ast';
import { asMonomial, monomialToAst, sumOf, termsOf, type Monomial } from '@core/math/polynomial';
import * as Q from '@core/math/rational';
import { asLatex, type ExprNode } from '@core/math/types';
import { frRule, frSkill } from '../ids';
import { asSignedFraction, frac, isIntNum, isOneNum, productOf, sameExpr, signed } from './util';

export const evaluateAll = makeEvaluateAll(frRule('evaluate'), asLatex('2\\cdot 4=8,\\;8+3=11'), [frSkill('fraction-add')], { foldDivide: false });

export const reduceNumberFraction: RewriteRule = {
  id: frRule('reduce-number-fraction'),
  name: 'Kürzen mit dem ggT',
  law: asLatex('\\frac{a\\cdot k}{b\\cdot k}=\\frac{a}{b}'),
  skills: [frSkill('fraction-reduce')],
  apply(ast) {
    return applyEverywhere(ast, this.id, (n) => {
      if (!isOp(n, 'Divide') || !isIntNum(n.args[0]!) || !isIntNum(n.args[1]!)) return undefined;
      const a = n.args[0].value.num;
      const b = n.args[1].value.num;
      if (b === 0) return undefined;
      const g = Q.gcd(a, b) * Math.sign(b);
      if (g === 1) return undefined;
      return frac(num(a / g), num(b / g));
    });
  },
};

export const multiplyFractions: RewriteRule = {
  id: frRule('multiply-fractions'),
  name: 'Zähler mal Zähler, Nenner mal Nenner',
  law: asLatex('\\frac{a}{b}\\cdot\\frac{c}{d}=\\frac{a\\cdot c}{b\\cdot d}'),
  skills: [frSkill('fraction-multiply')],
  apply(ast) {
    return applyEverywhere(ast, this.id, (n) => {
      if (!isOp(n, 'Multiply') || !n.args.some((f) => isOp(f, 'Divide'))) return undefined;
      const tops = n.args.map((f) => (isOp(f, 'Divide') ? f.args[0]! : f));
      const bottoms = n.args.filter((f) => isOp(f, 'Divide')).map((f) => (f as { args: readonly ExprNode[] }).args[1]!);
      return div(productOf(tops), productOf(bottoms));
    });
  },
};

export const nestedFraction: RewriteRule = {
  id: frRule('nested-fraction'),
  name: 'Doppelbruch auflösen (mit dem Kehrwert)',
  law: asLatex('\\frac{\\frac{a}{b}}{\\frac{c}{d}}=\\frac{a\\cdot d}{b\\cdot c}'),
  skills: [frSkill('nested-fraction')],
  apply(ast) {
    return applyEverywhere(ast, this.id, (n) => {
      if (!isOp(n, 'Divide')) return undefined;
      const [t, b] = n.args as [ExprNode, ExprNode];
      const T = isOp(t, 'Divide') ? t : undefined;
      const B = isOp(b, 'Divide') ? b : undefined;
      if (T && B) return div(productOf([T.args[0]!, B.args[1]!]), productOf([T.args[1]!, B.args[0]!]));
      if (T) return div(T.args[0]!, productOf([T.args[1]!, b]));
      if (B) return div(productOf([t, B.args[1]!]), B.args[0]!);
      return undefined;
    });
  },
};

export const addSameDenominator: RewriteRule = {
  id: frRule('add-same-denominator'),
  name: 'Gleichnamige Brüche addieren',
  law: asLatex('\\frac{a}{c}+\\frac{b}{c}=\\frac{a+b}{c}'),
  skills: [frSkill('fraction-add')],
  apply(ast) {
    return applyEverywhere(ast, this.id, (n) => {
      if (!isOp(n, 'Add')) return undefined;
      const parts = n.args.map(asSignedFraction);
      for (let i = 0; i < parts.length; i++) {
        if (!parts[i]!.isFraction) continue;
        const group = parts.map((p, j) => (p.isFraction && sameExpr(p.bottom, parts[i]!.bottom) ? j : -1)).filter((j) => j >= 0);
        if (group.length < 2) continue;
        const merged = div(sumOf(group.map((j) => signed(parts[j]!.sign, parts[j]!.top))), parts[i]!.bottom);
        const rest = n.args.map((t, j) => (j === i ? merged : group.includes(j) ? undefined : t)).filter((t): t is ExprNode => !!t);
        return sumOf(rest);
      }
      return undefined;
    });
  },
};

/** Hauptnenner aus den Faktoren aller Nenner (kgV der Zahlen, jede Basis in höchster Potenz). */
function lcd(ms: readonly Monomial[]): Monomial | undefined {
  let coef = 1;
  const factors = new Map<string, Monomial['factors'] extends ReadonlyMap<string, infer F> ? F : never>();
  for (const m of ms) {
    if (m.coef.den !== 1 || m.coef.num === 0) return undefined;
    const c = Math.abs(m.coef.num);
    coef = (coef * c) / Q.gcd(coef, c);
    for (const [k, f] of m.factors) {
      const prev = factors.get(k);
      if (!prev || Q.cmp(f.exp, prev.exp) > 0) factors.set(k, f);
    }
  }
  return { coef: Q.rat(coef), factors };
}

function quotient(a: Monomial, b: Monomial): Monomial {
  const factors = new Map(a.factors);
  for (const [k, f] of b.factors) {
    const prev = factors.get(k)!;
    const e = Q.sub(prev.exp, f.exp);
    if (Q.isZero(e)) factors.delete(k);
    else factors.set(k, { base: prev.base, exp: e });
  }
  return { coef: Q.div(a.coef, b.coef)!, factors };
}

export const commonDenominator: RewriteRule = {
  id: frRule('common-denominator'),
  name: 'Auf den Hauptnenner erweitern',
  law: asLatex('\\frac{a}{b}+\\frac{c}{d}=\\frac{a\\cdot d}{b\\cdot d}+\\frac{c\\cdot b}{d\\cdot b}'),
  skills: [frSkill('fraction-add'), frSkill('rational-add')],
  apply(ast) {
    return applyEverywhere(ast, this.id, (n) => {
      if (!isOp(n, 'Add')) return undefined;
      const parts = termsOf(n).map(asSignedFraction);
      if (!parts.some((p) => p.isFraction)) return undefined;
      if (parts.every((p) => sameExpr(p.bottom, parts[0]!.bottom))) return undefined;
      const ms = parts.map((p) => asMonomial(p.bottom));
      if (ms.some((m) => !m)) return undefined;
      const L = lcd(ms as Monomial[]);
      if (!L) return undefined;
      const terms = parts.map((p, i) => {
        const E = quotient(L, ms[i]!);
        const eAst = monomialToAst(E);
        if (isOneNum(eAst)) return signed(p.sign, frac(p.top, p.bottom));
        const top = isOp(p.top, 'Add') ? productOf([eAst, p.top]) : productOf([p.top, eAst]);
        const bottom = isOneNum(p.bottom) ? eAst : productOf([p.bottom, eAst]);
        return signed(p.sign, div(top, bottom));
      });
      return sumOf(terms);
    });
  },
};

/** Ausmultiplizieren und Zusammenfassen (T1, T3, T4, Binome). */
import { applyEverywhere } from '@core/cas/rules/helpers';
import type { RewriteRule } from '@core/cas/types';
import { div, isNum, isOp, key, mul, neg, num, pow } from '@core/math/ast';
import { collectLike, expandProduct, simplifyProduct, sumOf, termsOf } from '@core/math/polynomial';
import { asLatex, type ExprNode } from '@core/math/types';
import { frRule, frSkill } from '../ids';
import { productOf } from './util';

/** Ein Faktor-Produkt mit Summen ausmultiplizieren (zwei Summen auf einmal, oder Faktor · Summe). */
function expandMultiply(n: ExprNode): ExprNode | undefined {
  if (isOp(n, 'Negate') && isOp(n.args[0]!, 'Add')) return sumOf(termsOf(n.args[0]).map((t) => simplifyProduct(neg(t))));
  if (isOp(n, 'Negate') && isOp(n.args[0]!, 'Multiply')) {
    const inner = expandMultiply(n.args[0]);
    return inner && sumOf(termsOf(inner).map((t) => simplifyProduct(neg(t))));
  }
  if (!isOp(n, 'Multiply')) return undefined;
  const adds = n.args.map((a, i) => (isOp(a, 'Add') ? i : -1)).filter((i) => i >= 0);
  if (adds.length === 0) return undefined;
  if (adds.length >= 2) {
    const [i, j] = adds as [number, number];
    const expanded = sumOf(expandProduct(n.args[i]!, n.args[j]!));
    const rest = n.args.filter((_, k) => k !== i && k !== j);
    return rest.length ? productOf([...rest, expanded]) : expanded;
  }
  const i = adds[0]!;
  const others = n.args.filter((_, k) => k !== i);
  return sumOf(termsOf(n.args[i]!).map((t) => simplifyProduct(productOf([...others, t]))));
}

export const distribute: RewriteRule = {
  id: frRule('distribute'),
  name: 'Ausmultiplizieren',
  law: asLatex('a\\cdot(b+c)=a\\cdot b+a\\cdot c'),
  skills: [frSkill('distribute')],
  apply(ast) {
    return applyEverywhere(ast, this.id, expandMultiply);
  },
};

export const expandNumerator: RewriteRule = {
  id: frRule('expand-numerator'),
  name: 'Zähler ausmultiplizieren',
  law: asLatex('\\frac{a(b+c)}{d}=\\frac{ab+ac}{d}'),
  skills: [frSkill('rational-add')],
  apply(ast) {
    return applyEverywhere(ast, this.id, (n) => {
      if (!isOp(n, 'Divide')) return undefined;
      const terms = termsOf(n.args[0]!);
      let changed = false;
      const expanded = terms.flatMap((t) => {
        const e = expandMultiply(t);
        if (!e) return [t];
        changed = true;
        return termsOf(e);
      });
      return changed ? div(sumOf(expanded), n.args[1]!) : undefined;
    });
  },
};

export const binomialExpand: RewriteRule = {
  id: frRule('binomial-expand'),
  name: 'Binomische Formel anwenden',
  law: asLatex('(a\\pm b)^2=a^2\\pm 2ab+b^2'),
  skills: [frSkill('binomial')],
  apply(ast) {
    return applyEverywhere(ast, this.id, (n) => {
      if (!isOp(n, 'Power') || !isOp(n.args[0]!, 'Add') || !isNum(n.args[1]!) || n.args[1].value.num !== 2 || n.args[1].value.den !== 1) return undefined;
      const ts = termsOf(n.args[0]);
      if (ts.length !== 2) return undefined;
      const [a, b] = ts as [ExprNode, ExprNode];
      return sumOf([simplifyProduct(pow(a, num(2))), simplifyProduct(mul(num(2), a, b)), simplifyProduct(pow(b, num(2)))]);
    });
  },
};

export const collectLikeTerms: RewriteRule = {
  id: frRule('collect-like'),
  name: 'Gleichartige Terme zusammenfassen',
  law: asLatex('2x+3x=(2+3)x=5x'),
  skills: [frSkill('distribute')],
  apply(ast) {
    return applyEverywhere(ast, this.id, (n) => {
      if (!isOp(n, 'Add')) return undefined;
      const ts = termsOf(n);
      const c = collectLike(ts);
      if (!c) return undefined;
      const same = c.length === ts.length && c.every((t, i) => key(t) === key(ts[i]!));
      return same ? undefined : sumOf(c);
    });
  },
};

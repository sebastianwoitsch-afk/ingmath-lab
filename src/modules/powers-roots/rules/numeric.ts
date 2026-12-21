/** Zahlen-Regeln: ausrechnen, gleiche Exponenten bündeln, Brüche kürzen. */
import { applyEverywhere } from '@core/cas/rules/helpers';
import type { RewriteRule } from '@core/cas/types';
import { ruleId } from '@core/ids';
import { isNum, isOp, numR, pow } from '@core/math/ast';
import { evalExact } from '@core/math/evaluate';
import * as Q from '@core/math/rational';
import { asLatex, type ExprNode } from '@core/math/types';
import { PR, prSkill as S } from '../ids';
import { factorsOf, fraction, productOf } from './util';

/** Rein numerischer Knoten, exakt ausrechenbar? (Potenzen mit Bruch-Exponent bewusst NICHT – dafür gibt es eine eigene Regel.) */
function foldable(n: ExprNode): boolean {
  if (!isOp(n) || !n.args.every(isNum)) return false;
  if (isOp(n, 'Power') && isNum(n.args[1]!) && n.args[1].value.den !== 1) return false;
  return typeof evalExact(n, {}) !== 'string';
}

export const evaluateNumeric: RewriteRule = {
  id: ruleId(PR, 'evaluate-numeric'),
  name: 'Zahlen ausrechnen',
  law: asLatex('2^3=8,\\;\\sqrt{25}=5'),
  skills: [S('power-definition'), S('root-definition')],
  apply(ast) {
    return applyEverywhere(ast, this.id, (n) => {
      if (foldable(n)) {
        const v = evalExact(n, {});
        return typeof v === 'string' ? undefined : numR(v);
      }
      // Zahlfaktoren eines gemischten Produkts zusammenfassen: 2·x·3 → 6x
      if (isOp(n, 'Multiply')) {
        const nums = n.args.filter(isNum);
        if (nums.length < 2 && !nums.some((x) => x.value.num === 1 && x.value.den === 1)) return undefined;
        const c = nums.reduce((acc, x) => Q.mul(acc, x.value), Q.ONE);
        const rest = n.args.filter((x) => !isNum(x));
        return productOf(Q.eq(c, Q.ONE) ? rest : [numR(c), ...rest]);
      }
      return undefined;
    });
  },
};

export const productSameExponent: RewriteRule = {
  id: ruleId(PR, 'product-same-exponent'),
  name: 'Gleiche Exponenten bündeln',
  law: asLatex('a^n\\cdot b^n=(ab)^n'),
  skills: [S('same-exponent')],
  apply(ast) {
    return applyEverywhere(ast, this.id, (n) => {
      if (!isOp(n, 'Multiply')) return undefined;
      const fs = n.args;
      for (let i = 0; i < fs.length; i++)
        for (let j = i + 1; j < fs.length; j++) {
          const f = fs[i]!;
          const g = fs[j]!;
          if (!isOp(f, 'Power') || !isOp(g, 'Power')) continue;
          const [b1, e1] = f.args as [ExprNode, ExprNode];
          const [b2, e2] = g.args as [ExprNode, ExprNode];
          if (!isNum(b1) || !isNum(b2) || !isNum(e1) || !isNum(e2) || !Q.eq(e1.value, e2.value)) continue;
          const merged = pow(numR(Q.mul(b1.value, b2.value)), e1);
          return productOf(fs.map((x, k) => (k === i ? merged : x)).filter((_, k) => k !== j));
        }
      return undefined;
    });
  },
};

export const reduceFraction: RewriteRule = {
  id: ruleId(PR, 'reduce-fraction'),
  name: 'Zahlfaktoren kürzen',
  law: asLatex('\\frac{6\\sqrt{3}}{3}=2\\sqrt{3}'),
  skills: [S('rationalize-denominator')],
  apply(ast) {
    return applyEverywhere(ast, this.id, (n) => {
      if (!isOp(n, 'Divide')) return undefined;
      const top = factorsOf(n.args[0]!);
      const bottom = factorsOf(n.args[1]!);
      const ct = top.find(isNum);
      const cb = bottom.find(isNum);
      if (!ct || !cb || ct.value.den !== 1 || cb.value.den !== 1) return undefined;
      if (top.length === 1 && bottom.length === 1) return undefined; // reine Zahl: evaluate-numeric
      const g = Q.gcd(ct.value.num, cb.value.num);
      if (g <= 1) return undefined;
      const swap = (fs: readonly ExprNode[], c: typeof ct) =>
        fs.map((f) => (f === c ? numR(Q.rat(c.value.num / g)) : f)).filter((f) => !(isNum(f) && f.value.num === 1 && f.value.den === 1 && fs.length > 1));
      return fraction(productOf(swap(top, ct)), productOf(swap(bottom, cb)));
    });
  },
};

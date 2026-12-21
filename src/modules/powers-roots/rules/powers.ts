/** Korrekte Potenzgesetze als Rewrite-Regeln. */
import { applyEverywhere } from '@core/cas/rules/helpers';
import type { RewriteRule } from '@core/cas/types';
import { ruleId } from '@core/ids';
import { add, div, equals, isNum, isOp, mul, neg, num } from '@core/math/ast';
import { tidy } from '@core/math/normalize';
import { asLatex, type ExprNode } from '@core/math/types';
import { PR, prSkill as S } from '../ids';
import { baseOf, expOf, factorsOf, flipExponent, fraction, isNegativeExponentPower, powFolded, productOf } from './util';

export const productSameBase: RewriteRule = {
  id: ruleId(PR, 'product-same-base'),
  name: 'Gleiche Basis multiplizieren',
  law: asLatex('a^m\\cdot a^n=a^{m+n}'),
  skills: [S('product-same-base')],
  apply(ast) {
    return applyEverywhere(ast, this.id, (n) => {
      if (!isOp(n, 'Multiply')) return undefined;
      const fs = n.args;
      for (let i = 0; i < fs.length; i++)
        for (let j = i + 1; j < fs.length; j++) {
          const f = fs[i]!;
          const g = fs[j]!;
          if (isNum(f) || isNum(g) || !equals(baseOf(f), baseOf(g))) continue;
          if (isNum(baseOf(f)) && !(isOp(f, 'Power') && isOp(g, 'Power'))) continue;
          const merged = powFolded(baseOf(f), add(expOf(f), expOf(g)));
          const rest = fs.map((x, k) => (k === i ? merged : x)).filter((_, k) => k !== j);
          return productOf(rest.filter((x) => !(isNum(x) && x.value.num === 1 && x.value.den === 1 && rest.length > 1)));
        }
      return undefined;
    });
  },
};

export const quotientSameBase: RewriteRule = {
  id: ruleId(PR, 'quotient-same-base'),
  name: 'Gleiche Basis dividieren',
  law: asLatex('\\frac{a^m}{a^n}=a^{m-n}'),
  skills: [S('quotient-same-base')],
  apply(ast) {
    return applyEverywhere(ast, this.id, (n) => {
      if (!isOp(n, 'Divide')) return undefined;
      const top = factorsOf(n.args[0]!);
      const bottom = factorsOf(n.args[1]!);
      for (let i = 0; i < top.length; i++)
        for (let j = 0; j < bottom.length; j++) {
          const f = top[i]!;
          const g = bottom[j]!;
          if (isNum(f) || isNum(g) || !equals(baseOf(f), baseOf(g))) continue;
          const merged = powFolded(baseOf(f), add(expOf(f), neg(expOf(g))));
          const newTop = top.map((x, k) => (k === i ? merged : x)).filter((x) => !(isNum(x) && x.value.num === 1 && top.length > 1));
          return fraction(productOf(newTop), productOf(bottom.filter((_, k) => k !== j)));
        }
      return undefined;
    });
  },
};

export const powerOfPower: RewriteRule = {
  id: ruleId(PR, 'power-of-power'),
  name: 'Potenz einer Potenz',
  law: asLatex('\\left(a^m\\right)^n=a^{m\\cdot n}'),
  skills: [S('power-of-power')],
  apply(ast) {
    return applyEverywhere(ast, this.id, (n) =>
      isOp(n, 'Power') && isOp(n.args[0]!, 'Power') ? powFolded(n.args[0].args[0]!, mul(n.args[0].args[1]!, n.args[1]!)) : undefined,
    );
  },
};

export const powerOfProduct: RewriteRule = {
  id: ruleId(PR, 'power-of-product'),
  name: 'Produkt bzw. Quotient potenzieren',
  law: asLatex('(ab)^n=a^n b^n'),
  skills: [S('same-exponent')],
  apply(ast) {
    return applyEverywhere(ast, this.id, (n) => {
      if (!isOp(n, 'Power')) return undefined;
      const [b, e] = n.args as [ExprNode, ExprNode];
      const raise = (f: ExprNode): ExprNode => (isNum(f) ? tidy({ kind: 'op', op: 'Power', args: [f, e] }) : { kind: 'op', op: 'Power', args: [f, e] });
      if (isOp(b, 'Multiply')) return productOf(b.args.map(raise));
      if (isOp(b, 'Divide')) return div(raise(b.args[0]!), raise(b.args[1]!));
      return undefined;
    });
  },
};

export const negativeExponent: RewriteRule = {
  id: ruleId(PR, 'negative-exponent'),
  name: 'Negativer Exponent als Kehrwert',
  law: asLatex('a^{-n}=\\frac{1}{a^n}'),
  skills: [S('zero-negative-exponent')],
  apply(ast) {
    return applyEverywhere(ast, this.id, (n) => {
      if (isOp(n, 'Divide')) {
        const top = factorsOf(n.args[0]!);
        const bottom = factorsOf(n.args[1]!);
        if (!top.some(isNegativeExponentPower) && !bottom.some(isNegativeExponentPower)) return undefined;
        const newTop = [...top.filter((f) => !isNegativeExponentPower(f)), ...bottom.filter(isNegativeExponentPower).map(flipExponent)];
        const newBottom = [...bottom.filter((f) => !isNegativeExponentPower(f)), ...top.filter(isNegativeExponentPower).map(flipExponent)];
        return fraction(productOf(newTop), productOf(newBottom));
      }
      if (isOp(n, 'Multiply') && n.args.some(isNegativeExponentPower)) {
        return fraction(productOf(n.args.filter((f) => !isNegativeExponentPower(f))), productOf(n.args.filter(isNegativeExponentPower).map(flipExponent)));
      }
      if (isNegativeExponentPower(n)) return fraction(num(1), flipExponent(n));
      return undefined;
    });
  },
};

export const trivialExponent: RewriteRule = {
  id: ruleId(PR, 'trivial-exponent'),
  name: 'Exponent 0 oder 1',
  law: asLatex('a^0=1,\\; a^1=a'),
  skills: [S('zero-negative-exponent')],
  apply(ast) {
    return applyEverywhere(ast, this.id, (n) => {
      if (!isOp(n, 'Power') || !isNum(n.args[1]!)) return undefined;
      const e = n.args[1].value;
      if (e.num === 0) return num(1);
      if (e.num === 1 && e.den === 1) return n.args[0];
      return undefined;
    });
  },
};

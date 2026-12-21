/** Wurzelgesetze und rationale Exponenten als Rewrite-Regeln. */
import { applyEverywhere } from '@core/cas/rules/helpers';
import type { RewriteRule } from '@core/cas/types';
import { ruleId } from '@core/ids';
import { div, isNum, isOp, mul, num, numR, pow, root, sqrt } from '@core/math/ast';
import { tidy } from '@core/math/normalize';
import * as Q from '@core/math/rational';
import { asLatex, type ExprNode } from '@core/math/types';
import { PR, prSkill as S } from '../ids';
import { productOf } from './util';

const rootOf = (x: ExprNode, k: number): ExprNode => (k === 2 ? sqrt(x) : root(x, num(k)));
const rootIndex = (n: ExprNode): number => {
  if (isOp(n, 'Sqrt')) return 2;
  if (isOp(n, 'Root') && isNum(n.args[1]!) && n.args[1].value.den === 1) return n.args[1].value.num;
  return 0;
};

export const rootToPower: RewriteRule = {
  id: ruleId(PR, 'root-to-power'),
  name: 'Wurzel als Potenz schreiben',
  law: asLatex('\\sqrt[n]{a}=a^{\\frac{1}{n}}'),
  skills: [S('rational-exponent')],
  apply(ast) {
    return applyEverywhere(ast, this.id, (n) => {
      const k = rootIndex(n);
      return k >= 2 && isOp(n) ? pow(n.args[0]!, num(1, k)) : undefined;
    });
  },
};

export const powerToRoot: RewriteRule = {
  id: ruleId(PR, 'power-to-root'),
  name: 'Bruch-Exponent als Wurzel schreiben',
  law: asLatex('a^{\\frac{m}{n}}=\\sqrt[n]{a^m}'),
  skills: [S('rational-exponent')],
  apply(ast) {
    return applyEverywhere(ast, this.id, (n) => {
      if (!isOp(n, 'Power') || !isNum(n.args[1]!) || n.args[1].value.den === 1 || n.args[1].value.num < 0) return undefined;
      const { num: p, den: q } = n.args[1].value;
      const b = n.args[0]!;
      return rootOf(p === 1 ? b : pow(b, num(p)), q);
    });
  },
};

export const rationalExponentNumeric: RewriteRule = {
  id: ruleId(PR, 'rational-exponent-numeric'),
  name: 'Erst die Wurzel, dann die Potenz',
  law: asLatex('a^{\\frac{m}{n}}=\\left(\\sqrt[n]{a}\\right)^m'),
  skills: [S('rational-exponent')],
  apply(ast) {
    return applyEverywhere(ast, this.id, (n) => {
      if (!isOp(n, 'Power') || !isNum(n.args[0]!) || !isNum(n.args[1]!) || n.args[1].value.den === 1) return undefined;
      const { num: p, den: q } = n.args[1].value;
      if (Q.nthRoot(n.args[0].value, q).kind !== 'exact') return undefined;
      const r = rootOf(n.args[0], q);
      return p === 1 ? r : pow(r, num(p));
    });
  },
};

export const partialRoot: RewriteRule = {
  id: ruleId(PR, 'partial-root'),
  name: 'Teilweise Wurzel ziehen',
  law: asLatex('\\sqrt{k^2 m}=k\\sqrt{m}'),
  skills: [S('root-laws')],
  apply(ast) {
    return applyEverywhere(ast, this.id, (n) => {
      const k = rootIndex(n);
      if (k < 2 || !isOp(n) || !isNum(n.args[0]!) || n.args[0].value.den !== 1) return undefined;
      const v = n.args[0].value.num;
      const f = Q.largestPowerFactor(v, k);
      if (f <= 1 || f ** k === v) return undefined; // ganz aufgehend → ausrechnen
      return mul(num(f), rootOf(num(v / f ** k), k));
    });
  },
};

export const rootProduct: RewriteRule = {
  id: ruleId(PR, 'root-product'),
  name: 'Wurzeln multiplizieren',
  law: asLatex('\\sqrt{a}\\cdot\\sqrt{b}=\\sqrt{ab}'),
  skills: [S('root-laws')],
  apply(ast) {
    return applyEverywhere(ast, this.id, (n) => {
      if (!isOp(n, 'Multiply')) return undefined;
      const radicands = n.args.flatMap((f, i) => (isOp(f, 'Sqrt') ? [{ i, r: f.args[0]! }] : []));
      if (radicands.length < 2) return undefined;
      const [a, b] = radicands as [{ i: number; r: ExprNode }, { i: number; r: ExprNode }];
      const [i, j] = [a.i, b.i];
      const merged = sqrt(tidy(mul(a.r, b.r)));
      return productOf(n.args.map((f, k) => (k === i ? merged : f)).filter((_, k) => k !== j));
    });
  },
};

export const rationalize: RewriteRule = {
  id: ruleId(PR, 'rationalize'),
  name: 'Mit der Wurzel erweitern',
  law: asLatex('\\frac{a}{\\sqrt{m}}=\\frac{a\\sqrt{m}}{m}'),
  skills: [S('rationalize-denominator')],
  apply(ast) {
    return applyEverywhere(ast, this.id, (n) => {
      if (!isOp(n, 'Divide')) return undefined;
      const [top, bottom] = n.args as [ExprNode, ExprNode];
      let c = Q.ONE;
      let r: ExprNode | undefined;
      if (isOp(bottom, 'Sqrt')) r = bottom;
      else if (isOp(bottom, 'Multiply') && bottom.args.length === 2 && isNum(bottom.args[0]!) && isOp(bottom.args[1]!, 'Sqrt')) {
        c = bottom.args[0].value;
        r = bottom.args[1];
      }
      if (!r || !isOp(r, 'Sqrt') || !isNum(r.args[0]!)) return undefined;
      const m = r.args[0].value;
      const newTop = isNum(top) && top.value.num === 1 && top.value.den === 1 ? r : productOf([...(isOp(top, 'Multiply') ? top.args : [top]), r]);
      return div(newTop, numR(Q.mul(c, m)));
    });
  },
};

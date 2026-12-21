import { isNum, isOp, num, pow } from '@core/math/ast';
import { tidy } from '@core/math/normalize';
import type { ExprNode } from '@core/math/types';

export const factorsOf = (n: ExprNode): readonly ExprNode[] => (isOp(n, 'Multiply') ? n.args : [n]);

export const productOf = (fs: readonly ExprNode[]): ExprNode =>
  fs.length === 0 ? num(1) : fs.length === 1 ? fs[0]! : { kind: 'op', op: 'Multiply', args: fs };

export const baseOf = (f: ExprNode): ExprNode => (isOp(f, 'Power') ? f.args[0]! : f);
export const expOf = (f: ExprNode): ExprNode => (isOp(f, 'Power') ? f.args[1]! : num(1));

export const isOne = (n: ExprNode): boolean => isNum(n) && n.value.num === 1 && n.value.den === 1;
export const isZero = (n: ExprNode): boolean => isNum(n) && n.value.num === 0;

/** Potenz mit ausgerechnetem Exponenten; x^1 → x, x^0 → 1. */
export function powFolded(base: ExprNode, exponent: ExprNode): ExprNode {
  const e = tidy(exponent);
  if (isOne(e)) return base;
  if (isZero(e)) return num(1);
  return pow(base, e);
}

export const isNegativeExponentPower = (f: ExprNode): boolean => isOp(f, 'Power') && isNum(f.args[1]!) && f.args[1].value.num < 0;

/** a^{-k} → a^k (bzw. a) */
export function flipExponent(f: ExprNode): ExprNode {
  if (!isOp(f, 'Power') || !isNum(f.args[1]!)) return f;
  const e = f.args[1].value;
  return powFolded(f.args[0]!, { kind: 'num', value: { num: -e.num, den: e.den } });
}

export const fraction = (top: ExprNode, bottom: ExprNode): ExprNode =>
  isOne(bottom) ? top : { kind: 'op', op: 'Divide', args: [top, bottom] };

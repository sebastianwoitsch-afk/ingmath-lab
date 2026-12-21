import { div, isNum, isOp, key, neg, num } from '@core/math/ast';
import { normalize } from '@core/math/normalize';
import type { ExprNode } from '@core/math/types';

/** Bruch-Summand mit Vorzeichen: a/b → {+, a, b}; −(a/b) → {−, a, b}; Zahl/Term t → {+, t, 1}. */
export interface SignedFraction {
  readonly sign: 1 | -1;
  readonly top: ExprNode;
  readonly bottom: ExprNode;
  readonly isFraction: boolean;
}

export function asSignedFraction(t: ExprNode): SignedFraction {
  if (isOp(t, 'Divide')) return { sign: 1, top: t.args[0]!, bottom: t.args[1]!, isFraction: true };
  if (isOp(t, 'Negate') && isOp(t.args[0]!, 'Divide')) return { sign: -1, top: t.args[0].args[0]!, bottom: t.args[0].args[1]!, isFraction: true };
  return { sign: 1, top: t, bottom: num(1), isFraction: false };
}

export const signed = (sign: 1 | -1, e: ExprNode): ExprNode => (sign === 1 ? e : isNum(e) ? { kind: 'num', value: { num: -e.value.num, den: e.value.den } } : neg(e));

export const sameExpr = (a: ExprNode, b: ExprNode): boolean => key(normalize(a)) === key(normalize(b));

export const isOneNum = (e: ExprNode): boolean => isNum(e) && e.value.num === 1 && e.value.den === 1;

/** Bruch bauen, Nenner 1 weglassen. */
export const frac = (top: ExprNode, bottom: ExprNode): ExprNode => (isOneNum(bottom) ? top : div(top, bottom));

export const productOf = (fs: readonly ExprNode[]): ExprNode =>
  fs.length === 0 ? num(1) : fs.length === 1 ? fs[0]! : { kind: 'op', op: 'Multiply', args: fs };

export const factorsOf = (e: ExprNode): readonly ExprNode[] => (isOp(e, 'Multiply') ? e.args : [e]);

export const isIntNum = (e: ExprNode): e is Extract<ExprNode, { kind: 'num' }> => isNum(e) && e.value.den === 1;

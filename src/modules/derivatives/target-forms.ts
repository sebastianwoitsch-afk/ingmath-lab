/** Zielform „abgeleitet“: kein Strich mehr, Zahlen ausgerechnet. Ob ausgeklammert ist, spielt keine Rolle. */
import type { TargetFormChecker } from '@core/cas/types';
import { isOp } from '@core/math/ast';
import { hasDerive, numOf } from '@core/math/derive';
import * as Q from '@core/math/rational';
import type { ExprNode } from '@core/math/types';

const isOne = (n: ExprNode): boolean => { const v = numOf(n); return !!v && Q.eq(v, Q.ONE); };
const isZero = (n: ExprNode): boolean => { const v = numOf(n); return !!v && Q.isZero(v); };
/** Zahl hinter einem Minus oder in einem verschachtelten Produkt mitzählen. */
const numbersIn = (n: ExprNode): number => (numOf(n) ? 1 : isOp(n, 'Multiply') ? n.args.reduce((s, a) => s + numbersIn(a), 0) : isOp(n, 'Negate') ? numbersIn(n.args[0]!) : 0);
function untidy(n: ExprNode): boolean {
  if (n.kind !== 'op' || numOf(n)) return false;
  if (n.op === 'Multiply' && (numbersIn(n) > 1 || n.args.some((a) => isOne(a) || isZero(a)))) return true;
  if (n.op === 'Add' && (n.args.filter((a) => numOf(a)).length > 1 || n.args.some(isZero))) return true;
  if (n.op === 'Power' && (isOne(n.args[1]!) || isZero(n.args[1]!) || (!!numOf(n.args[0]!) && !!numOf(n.args[1]!)))) return true;
  return n.args.some(untidy);
}

export const derivedTarget: TargetFormChecker = {
  id: 'df/derived',
  label: 'abgeleitet',
  check(ast) {
    if (hasDerive(ast)) return [{ formId: 'df/derived', message: 'Es steht noch ein Ableitungsstrich da. Leite auch diesen Teil ab.' }];
    return untidy(ast) ? [{ formId: 'df/derived', message: 'Rechne die Zahlen noch zusammen und lass Überflüssiges wie mal 1 oder plus 0 weg.' }] : [];
  },
};
export const DF_TARGET_FORMS: readonly TargetFormChecker[] = [derivedTarget];

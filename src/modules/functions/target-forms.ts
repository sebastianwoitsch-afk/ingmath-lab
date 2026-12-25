/** Zielform Scheitelpunktform: a(x − d)² + e mit Zahlen a, d, e. */
import type { TargetFormChecker } from '@core/cas/types';
import { isNum, isOp } from '@core/math/ast';
import type { ExprNode } from '@core/math/types';

/** In beliebiger Reihenfolge: x − 3 wie −3 + x, a(x − d)² + e wie e + a(x − d)². */
const isNumber = (n: ExprNode): boolean => isNum(n) || (isOp(n, 'Negate') && isNumber(n.args[0]!)) || (isOp(n, 'Divide') && n.args.every(isNum)); // −9 steht oft als −(9) im Baum, 5/2 als Quotient
const pair = (n: ExprNode, op: 'Add' | 'Multiply', p: (e: ExprNode) => boolean): boolean => isOp(n, op) && n.args.length === 2 && ((p(n.args[0]!) && isNumber(n.args[1]!)) || (p(n.args[1]!) && isNumber(n.args[0]!)));
const isShift = (b: ExprNode): boolean => b.kind === 'sym' || pair(b, 'Add', (e) => e.kind === 'sym');
const isSquare = (n: ExprNode): boolean => isOp(n, 'Power') && isNum(n.args[1]!) && n.args[1].value.num === 2 && n.args[1].value.den === 1 && isShift(n.args[0]!);
const scaledSquare = (n: ExprNode): boolean => isSquare(n) || pair(n, 'Multiply', isSquare) || (isOp(n, 'Negate') && scaledSquare(n.args[0]!));

export const vertexFormTarget: TargetFormChecker = {
  id: 'fn/vertex-form',
  label: 'Scheitelpunktform',
  check(ast) {
    const ok = scaledSquare(ast) || pair(ast, 'Add', scaledSquare);
    return ok ? [] : [{ formId: 'fn/vertex-form', message: 'Schreibe den Term als \\(a(x-d)^2+e\\) – eine Klammer im Quadrat und eine Zahl.' }];
  },
};

const hasApply = (n: ExprNode): boolean => n.kind === 'op' && (n.op === 'Apply' || n.args.some(hasApply));

/** Kein f(…) mehr im Term. */
export const substitutedTarget: TargetFormChecker = {
  id: 'fn/substituted',
  label: 'eingesetzt',
  check(ast) {
    return hasApply(ast) ? [{ formId: 'fn/substituted', message: 'Setze den Funktionsterm ein, bis kein f(…) oder g(…) mehr dasteht.' }] : [];
  },
};

export const FN_TARGET_FORMS: readonly TargetFormChecker[] = [vertexFormTarget, substitutedTarget];

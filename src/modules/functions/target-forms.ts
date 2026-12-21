/** Zielform Scheitelpunktform: a(x − d)² + e mit Zahlen a, d, e. */
import type { TargetFormChecker } from '@core/cas/types';
import { isNum, isOp } from '@core/math/ast';
import type { ExprNode } from '@core/math/types';

const isShift = (b: ExprNode): boolean => b.kind === 'sym' || (isOp(b, 'Add') && b.args.length === 2 && b.args[0]?.kind === 'sym' && isNum(b.args[1]!));
const isSquare = (n: ExprNode): boolean => isOp(n, 'Power') && isNum(n.args[1]!) && n.args[1].value.num === 2 && n.args[1].value.den === 1 && isShift(n.args[0]!);
const scaledSquare = (n: ExprNode): boolean => isSquare(n) || (isOp(n, 'Multiply') && n.args.length === 2 && isNum(n.args[0]!) && isSquare(n.args[1]!)) || (isOp(n, 'Negate') && scaledSquare(n.args[0]!));

export const vertexFormTarget: TargetFormChecker = {
  id: 'fn/vertex-form',
  label: 'Scheitelpunktform',
  check(ast) {
    const ok = scaledSquare(ast) || (isOp(ast, 'Add') && ast.args.length === 2 && scaledSquare(ast.args[0]!) && isNum(ast.args[1]!));
    return ok ? [] : [{ formId: 'fn/vertex-form', message: 'Schreibe den Term als \\(a(x-d)^2+e\\) – eine Klammer im Quadrat und eine Zahl.' }];
  },
};

export const FN_TARGET_FORMS: readonly TargetFormChecker[] = [vertexFormTarget];

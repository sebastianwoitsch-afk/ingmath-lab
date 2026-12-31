/** Zielformen: a + b·i ausgerechnet, und alle Lösungen einer Gleichung in dieser Form. */
import type { TargetFormChecker, TargetFormId } from '@core/cas/types';
import { isOp, key, variables } from '@core/math/ast';
import * as Q from '@core/math/rational';
import type { ExprNode } from '@core/math/types';
import { I, Z } from './rules';

const inner = (n: ExprNode): ExprNode => (isOp(n, 'Negate') || isOp(n, 'PlusMinus') || isOp(n, 'MinusPlus') ? n.args[0]! : n);
const int = (n: ExprNode): boolean => n.kind === 'num' && Q.isInteger(n.value);
/** Gekürzte Zahl: 3, 3/4, 0,75 */
const plain = (n: ExprNode): boolean => n.kind === 'num' || (isOp(n, 'Divide') && n.args.every(int) && Q.gcd((n.args[0] as { value: { num: number } }).value.num, (n.args[1] as { value: { num: number } }).value.num) === 1);
/** i, 3i, (3/4)i, i/2, 3i/2 */
const imaginary = (n: ExprNode): boolean => key(n) === key(I) || (isOp(n, 'Multiply') && n.args.length === 2 && n.args.some((a) => key(a) === key(I)) && n.args.some((a) => plain(inner(a)))) || (isOp(n, 'Divide') && imaginary(n.args[0]!) && int(n.args[1]!));
/** Was an der Form a + b·i noch fehlt. */
export function untidy(n: ExprNode): string | undefined {
  const ts = (isOp(n, 'Add') ? n.args : [n]).map(inner);
  if (isOp(n, 'Divide') && isOp(n.args[0]!, 'Add')) return 'Teil noch beide Teile einzeln, dann steht a + b · i da.';
  if (!ts.every((t) => plain(t) || imaginary(t))) return variables(n).has('i') ? 'Rechne weiter, bis nur noch eine Zahl und ein Teil mit i dastehen.' : 'Rechne die Zahlen noch aus.';
  if (ts.filter(plain).length > 1 || ts.filter(imaginary).length > 1) return 'Fass noch zusammen: Zahl zu Zahl und i zu i.';
  return undefined;
}
const checker = (slug: string, label: string, find: (n: ExprNode) => string | undefined): TargetFormChecker => {
  const formId = `cx/${slug}` as TargetFormId;
  return { id: formId, label, check: (ast) => { const message = find(ast); return message ? [{ formId, message }] : []; } };
};
export const cartesianTarget = checker('cartesian', 'a + b · i', untidy);
export const solutionsTarget = checker('solutions', 'z = … mit a + b · i', (n) => {
  for (const l of isOp(n, 'Or') ? n.args : [n]) {
    if (!isOp(l, 'Equal') || key(l.args[0]!) !== key(Z) || variables(l.args[1]!).has('z')) return 'Lös noch nach z auf.';
    const u = untidy(l.args[1]!);
    if (u) return u;
  }
  return undefined;
});
export const CX_TARGET_FORMS: readonly TargetFormChecker[] = [cartesianTarget, solutionsTarget];

/** Zielformen: fertige Stammfunktion mit + C und ausgerechnetes bestimmtes Integral. */
import type { TargetFormChecker, TargetFormId } from '@core/cas/types';
import { isOp, variables, walk } from '@core/math/ast';
import { numOf } from '@core/math/derive';
import { evalExact } from '@core/math/evaluate';
import { hasIntegral } from '@core/math/integrate';
import type { ExprNode } from '@core/math/types';
import { derivedTarget } from '../derivatives/target-forms';
import { hasConstant } from './rules';

const one = (formId: TargetFormId, message: string) => [{ formId, message }];
const A = 'it/antiderivative' as TargetFormId;
export const antiderivativeTarget: TargetFormChecker = {
  id: A,
  label: 'Stammfunktion mit + C',
  check(ast, ...rest) {
    if (hasIntegral(ast)) return one(A, 'Es steht noch ein Integralzeichen da. Integriere auch diesen Teil.');
    if (variables(ast).has('u')) return one(A, 'Ersetze u wieder durch den Term mit x.');
    if (!hasConstant(ast)) return one(A, 'Fast fertig: Es fehlt noch + C. Jede Verschiebung nach oben oder unten hat dieselbe Ableitung.');
    return derivedTarget.check(ast, ...rest).length ? one(A, 'Rechne die Zahlen noch zusammen und lass Überflüssiges wie mal 1 weg.') : [];
  },
};
const coprime = (a: number, b: number): boolean => (b ? coprime(b, a % b) : Math.abs(a) === 1);
/** Zahl, −Zahl oder gekürzter Bruch: weiter geht es nicht. */
const isPlain = (n: ExprNode): boolean =>
  n.kind === 'num' || (isOp(n, 'Negate') && isPlain(n.args[0]!)) || (isOp(n, 'Divide') && n.args.every((a) => a.kind === 'num' && a.value.den === 1) && (() => { const [a, b] = n.args.map((x) => (x.kind === 'num' ? x.value.num : 1)) as [number, number]; return b > 1 && coprime(a, b); })());
const V = 'it/value' as TargetFormId;
export const valueTarget: TargetFormChecker = {
  id: V,
  label: 'ausgerechnet',
  check(ast) {
    if (hasIntegral(ast)) return one(V, 'Setz die Grenzen noch ein: obere minus untere.');
    for (const [n] of walk(ast)) if (n.kind === 'op' && !isPlain(n) && (typeof evalExact(n, {}) !== 'string' || (isOp(n, 'Multiply') && n.args.filter((a) => numOf(a)).length > 1))) return one(V, 'Rechne die Zahlen noch aus.');
    return [];
  },
};
export const IT_TARGET_FORMS: readonly TargetFormChecker[] = [antiderivativeTarget, valueTarget];

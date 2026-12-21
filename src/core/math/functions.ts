/** Funktionen als Objekte: f(a) und f⁻¹(a) mit den Definitionen der Aufgabe einsetzen. */
import { substitute } from './ast';
import type { ExprNode, FunctionDef } from './types';

export function expandFunctions(n: ExprNode, defs: Readonly<Record<string, FunctionDef>> | undefined): ExprNode {
  if (!defs || n.kind !== 'op') return n;
  if ((n.op === 'Apply' || n.op === 'ApplyInverse') && n.args[0]?.kind === 'sym') {
    const def = defs[n.args[0].name];
    const arg = expandFunctions(n.args[1]!, defs);
    const target = n.op === 'Apply' ? def : def?.inverse;
    if (target) return expandFunctions(substitute(target.body, { [target.param]: arg }), defs);
    return { ...n, args: [n.args[0], arg] };
  }
  return { ...n, args: n.args.map((a) => expandFunctions(a, defs)) };
}

export const hasApply = (n: ExprNode): boolean => n.kind === 'op' && (n.op === 'Apply' || n.op === 'ApplyInverse' || n.args.some(hasApply));

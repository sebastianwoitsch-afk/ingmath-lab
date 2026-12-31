/** Funktionen als Objekte: f(a) und f⁻¹(a) mit den Definitionen der Aufgabe einsetzen. */
import { substitute } from './ast';
import { resolveDerive } from './derive';
import { upToConstant } from './integrate';
import { resolveLaplace } from './laplace';
import type { DomainSpec, ExprNode, FunctionDef } from './types';

/** Funktionen einsetzen und Ableitungsstriche ausrechnen. */
export const expandFunctions = (n: ExprNode, defs: Readonly<Record<string, FunctionDef>> | undefined): ExprNode => resolveDerive(expand(n, defs));

/** So wie `expandFunctions`; bei Stammfunktionen werden zusätzlich die Ableitungen verglichen. */
export const comparable = (n: ExprNode, domain: DomainSpec): ExprNode => resolveDerive(upToConstant(resolveLaplace(expand(n, domain.functions)), domain));

function expand(n: ExprNode, defs: Readonly<Record<string, FunctionDef>> | undefined): ExprNode {
  if (!defs || n.kind !== 'op') return n;
  if ((n.op === 'Apply' || n.op === 'ApplyInverse') && n.args[0]?.kind === 'sym') {
    const def = defs[n.args[0].name];
    const arg = expand(n.args[1]!, defs);
    const target = n.op === 'Apply' ? def : def?.inverse;
    if (target) return expand(substitute(target.body, { [target.param]: arg }), defs);
    return { ...n, args: [n.args[0], arg] };
  }
  return { ...n, args: n.args.map((a) => expand(a, defs)) };
}

export const hasApply = (n: ExprNode): boolean => n.kind === 'op' && (n.op === 'Apply' || n.op === 'ApplyInverse' || n.args.some(hasApply));

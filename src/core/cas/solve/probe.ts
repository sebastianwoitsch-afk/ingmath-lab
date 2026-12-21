/**
 * Probe nach Folgerungsumformungen: Hat Quadrieren oder Multiplizieren mit einem
 * Term Scheinlösungen erzeugt, endet der Weg mit „x = a ∨ x = b“, obwohl nur a die
 * Ausgangsaussage erfüllt. Dann liefert probeLine die bereinigte Zeile.
 */
import { isOp, isStatement, or, variables } from '../../math/ast';
import type { DomainSpec, ExprNode } from '../../math/types';
import { allowedSet, unknownOf } from '../equivalence/statement';
import { contains, intersect } from './intervals';
import { solutionSet } from './solve';

export function probeLine(start: ExprNode, final: ExprNode, domain: DomainSpec): ExprNode | undefined {
  if (!isStatement(start) || !isStatement(final)) return undefined;
  const pieces = isOp(final, 'Or') ? final.args : [final];
  if (!pieces.every((p) => isOp(p, 'Equal') && p.args[0]!.kind === 'sym' && variables(p.args[1]!).size === 0)) return undefined;
  const x = unknownOf(variables(start), domain);
  if (!x || variables(start).size !== 1) return undefined;
  const truth = intersect(solutionSet(start, x), allowedSet(domain.variables.find((v) => v.name === x)));
  const keep = pieces.filter((p) => {
    const s = solutionSet(p, x);
    return s.length === 1 && contains(truth, s[0]!.lo.value);
  });
  if (keep.length === pieces.length || keep.length === 0) return undefined;
  return or(...keep);
}

/** Werkzeuge zum Schreiben korrekter Rewrite-Regeln (analog zu den Bug-Helpers). */
import { replaceAt, walk } from '../../math/ast';
import { flatten } from '../../math/normalize';
import type { ExprNode } from '../../math/types';
import type { RuleApplication, RewriteRule } from '../types';

/** Wendet eine lokale Regel an jeder passenden Stelle an (auf flachgeklopftem Ausdruck). */
export function applyEverywhere(
  ast: ExprNode,
  ruleId: RewriteRule['id'],
  local: (node: ExprNode) => ExprNode | undefined,
): RuleApplication[] {
  const flat = flatten(ast);
  const out: RuleApplication[] = [];
  for (const [node, at] of walk(flat)) {
    const after = local(node);
    if (after) out.push({ ruleId, at, before: node, after, result: flatten(replaceAt(flat, at, after)) });
  }
  return out;
}

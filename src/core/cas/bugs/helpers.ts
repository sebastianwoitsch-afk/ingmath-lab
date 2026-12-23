import { isNum, isOp, num, replaceAt, walk } from '../../math/ast';
import { flatten } from '../../math/normalize';
import type { ExprNode } from '../../math/types';
import type { BugMutation, BugPattern } from '../types';

export interface LocalMutation {
  readonly buggy: ExprNode;
  readonly correct?: ExprNode;
  readonly exact?: boolean;
}

/** Wendet eine lokale Fehlregel an jeder passenden Stelle des Ausdrucks an. */
export function mutateEverywhere(
  ast: ExprNode,
  patternId: BugPattern['id'],
  local: (node: ExprNode) => readonly LocalMutation[],
): BugMutation[] {
  const out: BugMutation[] = [];
  const flat = flatten(ast);
  for (const [node, at] of walk(flat)) {
    for (const m of local(node)) {
      out.push({
        patternId,
        at,
        before: node,
        buggy: m.buggy,
        ...(m.correct ? { correct: m.correct } : {}),
        ...(m.exact ? { exact: true } : {}),
        result: replaceAt(flat, at, m.buggy),
      });
    }
  }
  return out;
}

/** Baut Summe/Produkt, ohne einelementige Hüllen zu erzeugen. */
export const sumOf = (terms: readonly ExprNode[]): ExprNode =>
  terms.length === 0 ? num(0) : terms.length === 1 ? terms[0]! : { kind: 'op', op: 'Add', args: terms };
export const productOf = (factors: readonly ExprNode[]): ExprNode =>
  factors.length === 0 ? num(1) : factors.length === 1 ? factors[0]! : { kind: 'op', op: 'Multiply', args: factors };

/** Exponent einer Potenz als Knoten: x → 1, x^n → n */
export const exponentOf = (f: ExprNode): ExprNode => (isOp(f, 'Power') ? f.args[1]! : num(1));
export const baseOf = (f: ExprNode): ExprNode => (isOp(f, 'Power') ? f.args[0]! : f);

export const isNegativeNumber = (n: ExprNode): boolean => isNum(n) && n.value.num < 0;

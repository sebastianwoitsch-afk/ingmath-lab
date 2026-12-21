/**
 * ± in Termen und Zeilen: Eine Zeile mit ± steht für zwei Zeilen. Alle ± einer Zeile nehmen
 * dasselbe Vorzeichen, ∓ jeweils das andere – so wie man x₁,₂ = −p/2 ± √D liest.
 */
import { neg, op } from './ast';
import type { ExprNode } from './types';

export const hasPlusMinus = (n: ExprNode): boolean => n.kind === 'op' && (n.op === 'PlusMinus' || n.op === 'MinusPlus' || n.args.some(hasPlusMinus));

/** Ein Zweig: sign = +1 setzt ± zu + und ∓ zu −, sign = −1 umgekehrt. */
export function branch(n: ExprNode, sign: 1 | -1): ExprNode {
  if (n.kind !== 'op') return n;
  const args = n.args.map((a) => branch(a, sign));
  if (n.op === 'PlusMinus') return sign === 1 ? args[0]! : neg(args[0]!);
  if (n.op === 'MinusPlus') return sign === 1 ? neg(args[0]!) : args[0]!;
  return op(n.op, ...args);
}

/** Beide Zweige [+, −]; ohne ± zweimal derselbe Ausdruck. */
export const branches = (n: ExprNode): [ExprNode, ExprNode] => (hasPlusMinus(n) ? [branch(n, 1), branch(n, -1)] : [n, n]);

/** Aussage mit ±: x = a ± b → x = a + b ∨ x = a − b (ein Zweig, wenn beide gleich aussehen). */
export function expandStatement(n: ExprNode): ExprNode {
  if (!hasPlusMinus(n)) return n;
  const [p, m] = branches(n);
  return JSON.stringify(p) === JSON.stringify(m) ? p : op('Or', p, m);
}

/**
 * Didaktisches Komplexitätsmaß einer Zeile. Kleiner = „aufgeräumter“.
 * Gewichtet, was Lernende als unfertig empfinden: Bruch-in-Bruch,
 * negative Exponenten, Wurzeln im Nenner, unausgerechnete Zahlen.
 */
import { isNum, isOp, walk } from './ast';
import type { ExprNode } from './types';

export function complexity(n: ExprNode): number {
  let score = 0;
  for (const [x, path] of walk(n)) {
    score += 1;
    if (x.kind !== 'op') continue;
    if (x.args.every(isNum) && x.op !== 'Divide' && x.op !== 'Sqrt' && x.op !== 'Root') score += 2; // ausrechenbar
    if (x.op === 'Divide') {
      score += 1;
      if (isOp(x.args[0]!, 'Divide') || isOp(x.args[1]!, 'Divide')) score += 3; // Doppelbruch
      for (const [y] of walk(x.args[1]!)) if (isOp(y, 'Sqrt') || isOp(y, 'Root')) score += 2; // Wurzel im Nenner
    }
    if (x.op === 'Power') {
      const e = x.args[1]!;
      if ((isNum(e) && e.value.num < 0) || isOp(e, 'Negate')) score += 2;
      if (isOp(x.args[0]!, 'Power')) score += 2; // Potenz einer Potenz
    }
    if (x.op === 'Negate' && path.length > 0 && isOp(x.args[0]!, 'Negate')) score += 2;
  }
  return score;
}

/** √(a+b) → √a+√b   ·   √(a²+b²) → a+b   ·   ³√(a+b) → ³√a+³√b */
import { bugPatternId } from '../../../ids';
import { isNum, isOp, numR, root, sqrt } from '../../../math/ast';
import { nthRoot } from '../../../math/rational';
import { asLatex, type ExprNode } from '../../../math/types';
import type { BugPattern } from '../../types';
import { mutateEverywhere, sumOf, type LocalMutation } from '../helpers';

const id = bugPatternId('core', 'root-of-sum');

/** So „zieht“ der Lernende die Wurzel aus einem Summanden: x² → x, 9 → 3, sonst √t. */
function naiveRoot(t: ExprNode, k: number): ExprNode {
  if (isOp(t, 'Power') && isNum(t.args[1]!) && t.args[1].value.num === k && t.args[1].value.den === 1) return t.args[0]!;
  if (isNum(t)) {
    const r = nthRoot(t.value, k);
    if (r.kind === 'exact') return numR(r.value);
  }
  return k === 2 ? sqrt(t) : root(t, { kind: 'num', value: { num: k, den: 1 } });
}

function local(n: ExprNode): LocalMutation[] {
  const k = isOp(n, 'Sqrt') ? 2 : isOp(n, 'Root') && isNum(n.args[1]!) && n.args[1].value.den === 1 ? n.args[1].value.num : 0;
  if (k < 2 || n.kind !== 'op' || !isOp(n.args[0]!, 'Add')) return [];
  return [{ buggy: sumOf(n.args[0].args.map((t) => naiveRoot(t, k))) }];
}

export const rootOfSum: BugPattern = {
  id,
  title: 'Wurzel aus einer Summe gliedweise gezogen',
  category: 'roots',
  misconception: 'Wurzelgesetze gelten nur für Produkte und Quotienten: √(ab) = √a·√b, aber √(a+b) ≠ √a+√b.',
  wrongLaw: asLatex('\\sqrt{a+b}=\\sqrt{a}+\\sqrt{b}'),
  correctLaw: asLatex('\\sqrt{ab}=\\sqrt{a}\\sqrt{b}'),
  applicableTo: ['expression', 'equation'],
  remediationSkills: [],
  mutate: (ast) => mutateEverywhere(ast, id, local),
};

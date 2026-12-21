/** (a+b)² → a²+b²   ·   (a−b)² → a²−b² */
import { bugPatternId } from '../../../ids';
import { add, isNum, isOp, mul, neg, num, pow } from '../../../math/ast';
import { asLatex, type ExprNode } from '../../../math/types';
import type { BugPattern } from '../../types';
import { mutateEverywhere, type LocalMutation } from '../helpers';

const id = bugPatternId('core', 'binomial-missing-cross-term');
const two = num(2);

function local(n: ExprNode): LocalMutation[] {
  if (!isOp(n, 'Power') || !isOp(n.args[0]!, 'Add') || n.args[0].args.length !== 2) return [];
  const e = n.args[1]!;
  if (!isNum(e) || e.value.num !== 2 || e.value.den !== 1) return [];
  const [a, b] = n.args[0].args as [ExprNode, ExprNode];
  const correct = add(pow(a, two), mul(two, a, b), pow(b, two));
  const out: LocalMutation[] = [{ buggy: add(pow(a, two), pow(b, two)), correct }];
  if (isOp(b, 'Negate')) out.push({ buggy: add(pow(a, two), neg(pow(b.args[0]!, two))), correct });
  return out;
}

export const binomialMissingCrossTerm: BugPattern = {
  id,
  title: 'Binomische Formel: Mischterm vergessen',
  category: 'binomial',
  misconception: 'Beim Quadrieren einer Summe entsteht immer der Mischterm 2ab – Quadrieren ist nicht „gliedweise“.',
  wrongLaw: asLatex('(a+b)^2=a^2+b^2'),
  correctLaw: asLatex('(a+b)^2=a^2+2ab+b^2'),
  applicableTo: ['expression', 'equation'],
  remediationSkills: [],
  mutate: (ast) => mutateEverywhere(ast, id, local),
};

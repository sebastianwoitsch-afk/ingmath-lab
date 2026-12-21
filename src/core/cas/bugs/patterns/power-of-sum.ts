/** (a+b)ⁿ → aⁿ+bⁿ für n ≠ 2 (n = 2 deckt binomial-missing-cross-term ab), inkl. (a+b)⁻¹ → a⁻¹+b⁻¹ */
import { bugPatternId } from '../../../ids';
import { isNum, isOp, pow } from '../../../math/ast';
import { asLatex, type ExprNode } from '../../../math/types';
import type { BugPattern } from '../../types';
import { mutateEverywhere, sumOf, type LocalMutation } from '../helpers';

const id = bugPatternId('core', 'power-of-sum');

function local(n: ExprNode): LocalMutation[] {
  if (!isOp(n, 'Power') || !isOp(n.args[0]!, 'Add')) return [];
  const e = n.args[1]!;
  if (isNum(e) && e.value.num === 2 && e.value.den === 1) return [];
  return [{ buggy: sumOf(n.args[0].args.map((t) => pow(t, e))) }];
}

export const powerOfSum: BugPattern = {
  id,
  title: 'Potenz einer Summe gliedweise',
  category: 'power-laws',
  misconception: 'Potenzgesetze gelten für Produkte, nicht für Summen: (ab)ⁿ = aⁿbⁿ, aber (a+b)ⁿ ≠ aⁿ+bⁿ.',
  wrongLaw: asLatex('(a+b)^n=a^n+b^n'),
  correctLaw: asLatex('(ab)^n=a^n b^n'),
  applicableTo: ['expression', 'equation'],
  remediationSkills: [],
  mutate: (ast) => mutateEverywhere(ast, id, local),
};

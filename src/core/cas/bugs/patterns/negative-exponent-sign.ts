/** a⁻ⁿ → −aⁿ  (negativer Exponent als negatives Vorzeichen missverstanden) */
import { bugPatternId } from '../../../ids';
import { div, isNum, isOp, neg, num, numR, pow } from '../../../math/ast';
import * as Q from '../../../math/rational';
import { asLatex, type ExprNode } from '../../../math/types';
import type { BugPattern } from '../../types';
import { mutateEverywhere, type LocalMutation } from '../helpers';

const id = bugPatternId('core', 'negative-exponent-sign');

function positiveExponent(e: ExprNode): ExprNode | undefined {
  if (isNum(e) && e.value.num < 0) return numR(Q.neg(e.value));
  if (isOp(e, 'Negate')) return e.args[0];
  return undefined;
}

function local(n: ExprNode): LocalMutation[] {
  if (!isOp(n, 'Power')) return [];
  const m = positiveExponent(n.args[1]!);
  if (!m) return [];
  const base = n.args[0]!;
  const powM = isNum(m) && m.value.num === 1 && m.value.den === 1 ? base : pow(base, m);
  return [{ buggy: neg(powM), correct: div(num(1), powM) }];
}

export const negativeExponentSign: BugPattern = {
  id,
  title: 'Negativer Exponent als Minuszeichen',
  category: 'power-laws',
  misconception: 'Ein negativer Exponent bedeutet „Kehrwert“, nicht „negativ“: a⁻ⁿ = 1/aⁿ.',
  wrongLaw: asLatex('a^{-n}=-a^n'),
  correctLaw: asLatex('a^{-n}=\\frac{1}{a^n}'),
  applicableTo: ['expression', 'equation'],
  remediationSkills: [],
  mutate: (ast) => mutateEverywhere(ast, id, local),
};

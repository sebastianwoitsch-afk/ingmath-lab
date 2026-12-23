/** aⁿ + bⁿ → (a·b)ⁿ: die Regel „gleiche Hochzahl“ gilt nur bei Mal. */
import { bugPatternId } from '../../../ids';
import { equals, isNum, isOp, mul, pow } from '../../../math/ast';
import { asLatex, type ExprNode } from '../../../math/types';
import type { BugPattern } from '../../types';
import { mutateEverywhere, type LocalMutation } from '../helpers';

const id = bugPatternId('core', 'power-product-from-sum');

function local(n: ExprNode): LocalMutation[] {
  if (!isOp(n, 'Add') || n.args.length !== 2) return [];
  const [a, b] = n.args as [ExprNode, ExprNode];
  if (!isOp(a, 'Power') || !isOp(b, 'Power')) return [];
  const e = a.args[1]!;
  if (!isNum(e) || !equals(e, b.args[1]!)) return [];
  return [{ buggy: pow(mul(a.args[0]!, b.args[0]!), e) }];
}

export const powerProductFromSum: BugPattern = {
  id,
  title: 'Gleiche Hochzahl bei Plus zusammengefasst',
  category: 'power-laws',
  misconception: 'Gleiche Hochzahlen fasst du nur bei Mal zusammen: aⁿ · bⁿ = (a · b)ⁿ. Bei Plus geht das nicht. Probe: 4² + 3² = 25, aber (4 · 3)² = 144.',
  wrongLaw: asLatex('a^n+b^n=(a\\cdot b)^n'),
  correctLaw: asLatex('a^n\\cdot b^n=(a\\cdot b)^n'),
  applicableTo: ['expression', 'equation'],
  remediationSkills: [],
  mutate: (ast) => mutateEverywhere(ast, id, local),
};

/** aᵐ·aⁿ → a^{m·n}  (Exponenten multipliziert statt addiert) */
import { bugPatternId } from '../../../ids';
import { add, equals, isNum, isOp, mul, pow } from '../../../math/ast';
import { tidy } from '../../../math/normalize';
import { asLatex, type ExprNode } from '../../../math/types';
import type { BugPattern } from '../../types';
import { baseOf, exponentOf, mutateEverywhere, productOf, type LocalMutation } from '../helpers';

const id = bugPatternId('core', 'product-multiplies-exponents');

function local(n: ExprNode): LocalMutation[] {
  if (!isOp(n, 'Multiply')) return [];
  const out: LocalMutation[] = [];
  for (let i = 0; i < n.args.length; i++)
    for (let j = i + 1; j < n.args.length; j++) {
      const f = n.args[i]!;
      const g = n.args[j]!;
      if (isNum(f) || isNum(g) || !equals(baseOf(f), baseOf(g))) continue;
      if (!isOp(f, 'Power') && !isOp(g, 'Power')) continue; // x·x → x¹ wäre kein typischer Fehler
      const base = baseOf(f);
      const rebuild = (e: ExprNode): ExprNode => productOf(n.args.map((x, k) => (k === i ? pow(base, tidy(e)) : x)).filter((_, k) => k !== j));
      out.push({ buggy: rebuild(mul(exponentOf(f), exponentOf(g))), correct: rebuild(add(exponentOf(f), exponentOf(g))) });
    }
  return out;
}

export const productMultipliesExponents: BugPattern = {
  id,
  title: 'Exponenten bei gleicher Basis multipliziert',
  category: 'power-laws',
  misconception: 'Bei gleicher Basis werden Exponenten beim Multiplizieren ADDIERT. Multipliziert wird nur bei (aᵐ)ⁿ.',
  wrongLaw: asLatex('a^m\\cdot a^n=a^{m\\cdot n}'),
  correctLaw: asLatex('a^m\\cdot a^n=a^{m+n}'),
  applicableTo: ['expression', 'equation'],
  remediationSkills: [],
  mutate: (ast) => mutateEverywhere(ast, id, local),
};

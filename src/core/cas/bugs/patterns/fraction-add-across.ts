/** a/b + c/d → (a+c)/(b+d)   ·   a/b − c/d → (a−c)/(b−d) */
import { bugPatternId } from '../../../ids';
import { add, div, isOp, mul, neg } from '../../../math/ast';
import { asLatex, type ExprNode } from '../../../math/types';
import type { BugPattern } from '../../types';
import { mutateEverywhere, sumOf, type LocalMutation } from '../helpers';

const id = bugPatternId('core', 'fraction-add-across');

/** Bruch-Summand mit Vorzeichen: a/b → {+, a, b}, −(a/b) → {−, a, b} */
function asFraction(t: ExprNode): { sign: 1 | -1; top: ExprNode; bottom: ExprNode } | undefined {
  if (isOp(t, 'Divide')) return { sign: 1, top: t.args[0]!, bottom: t.args[1]! };
  if (isOp(t, 'Negate') && isOp(t.args[0]!, 'Divide')) return { sign: -1, top: t.args[0].args[0]!, bottom: t.args[0].args[1]! };
  return undefined;
}

function local(n: ExprNode): LocalMutation[] {
  if (!isOp(n, 'Add')) return [];
  const out: LocalMutation[] = [];
  for (let i = 0; i < n.args.length; i++)
    for (let j = i + 1; j < n.args.length; j++) {
      const f = asFraction(n.args[i]!);
      const g = asFraction(n.args[j]!);
      if (!f || !g || f.sign !== 1) continue;
      const signed = (x: ExprNode): ExprNode => (g.sign === 1 ? x : neg(x));
      const merged = div(add(f.top, signed(g.top)), add(f.bottom, signed(g.bottom)));
      const correct = div(add(mul(f.top, g.bottom), signed(mul(g.top, f.bottom))), mul(f.bottom, g.bottom));
      const rest = n.args.filter((_, k) => k !== i && k !== j);
      out.push({ buggy: sumOf([merged, ...rest]), correct: sumOf([correct, ...rest]) });
    }
  return out;
}

export const fractionAddAcross: BugPattern = {
  id,
  title: 'Brüche addiert: Zähler + Zähler, Nenner + Nenner',
  category: 'fractions',
  misconception: 'Brüche addiert man erst nach dem Gleichnamig-Machen; Nenner werden nie addiert.',
  wrongLaw: asLatex('\\frac{a}{b}+\\frac{c}{d}=\\frac{a+c}{b+d}'),
  correctLaw: asLatex('\\frac{a}{b}+\\frac{c}{d}=\\frac{ad+bc}{bd}'),
  applicableTo: ['expression', 'equation'],
  remediationSkills: [],
  mutate: (ast) => mutateEverywhere(ast, id, local),
};

/** (a+b)/a → b   ·   (2x+3)/2 → x+3   ·   a/(a+b) → 1/b */
import { bugPatternId } from '../../../ids';
import { div, equals, isOp, num } from '../../../math/ast';
import { asLatex, type ExprNode } from '../../../math/types';
import type { BugPattern } from '../../types';
import { mutateEverywhere, productOf, sumOf, type LocalMutation } from '../helpers';

const id = bugPatternId('core', 'cancel-across-sum');

/** Entfernt Faktor d aus Summand t, falls vorhanden (t = d·r → r). */
function removeFactor(t: ExprNode, d: ExprNode): ExprNode | undefined {
  if (equals(t, d)) return num(1);
  if (!isOp(t, 'Multiply')) return undefined;
  const i = t.args.findIndex((f) => equals(f, d));
  return i < 0 ? undefined : productOf(t.args.filter((_, j) => j !== i));
}

function local(n: ExprNode): LocalMutation[] {
  if (!isOp(n, 'Divide')) return [];
  const [top, bottom] = n.args as [ExprNode, ExprNode];
  const out: LocalMutation[] = [];
  if (isOp(top, 'Add')) {
    top.args.forEach((t, i) => {
      const reduced = removeFactor(t, bottom);
      if (!reduced) return;
      const rest = top.args.map((s, j) => (j === i ? reduced : s));
      // Variante 1: Summand komplett „weggekürzt“: (a+b)/a → b
      if (equals(t, bottom)) out.push({ buggy: sumOf(top.args.filter((_, j) => j !== i)) });
      // Variante 2: nur aus einem Summanden gekürzt: (2x+3)/2 → x+3
      else out.push({ buggy: sumOf(rest) });
    });
  }
  if (isOp(bottom, 'Add')) {
    bottom.args.forEach((t, i) => {
      if (equals(t, top)) out.push({ buggy: div(num(1), sumOf(bottom.args.filter((_, j) => j !== i))) });
    });
  }
  return out;
}

export const cancelAcrossSum: BugPattern = {
  id,
  title: 'Kürzen aus Summen',
  category: 'cancellation',
  misconception: 'Kürzen darf man nur Faktoren, nie einzelne Summanden. Aus Summen kürzen nur die Dummen.',
  wrongLaw: asLatex('\\frac{a+b}{a}=b'),
  correctLaw: asLatex('\\frac{a+b}{a}=1+\\frac{b}{a}'),
  applicableTo: ['expression', 'equation'],
  remediationSkills: [],
  mutate: (ast) => mutateEverywhere(ast, id, local),
};

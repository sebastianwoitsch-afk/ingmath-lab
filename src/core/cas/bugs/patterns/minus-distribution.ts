/** −(a−b) → −a−b   ·   −2(a−b) → −2a−2b  (Vorzeichen nur beim ersten Summanden umgedreht) */
import { bugPatternId } from '../../../ids';
import { isNum, isOp, mul, neg, numR } from '../../../math/ast';
import { collectLike, expandProduct } from '../../../math/polynomial';
import * as Q from '../../../math/rational';
import { asLatex, type ExprNode } from '../../../math/types';
import type { BugPattern } from '../../types';
import { isNegativeNumber, mutateEverywhere, sumOf, type LocalMutation } from '../helpers';

const id = bugPatternId('core', 'minus-distribution');

function local(n: ExprNode): LocalMutation[] {
  // −(t1 + t2 + …) → −t1 + t2 + …
  if (isOp(n, 'Negate') && isOp(n.args[0]!, 'Add')) {
    const terms = n.args[0].args;
    return [{ buggy: sumOf([neg(terms[0]!), ...terms.slice(1)]), correct: sumOf(terms.map((t) => neg(t))) }];
  }
  // −(a + b)² und −(a + b)(c + d): richtig ausmultipliziert, aber die Klammer um das Ergebnis vergessen
  if (isOp(n, 'Negate')) {
    const p = n.args[0]!;
    const factors = isOp(p, 'Power') && isNum(p.args[1]!) && p.args[1].value.num === 2 && p.args[1].value.den === 1 ? [p.args[0]!, p.args[0]!] : isOp(p, 'Multiply') ? p.args : [];
    if (factors.length === 2 && factors.every((f) => isOp(f, 'Add'))) {
      const product = expandProduct(factors[0]!, factors[1]!);
      const terms = collectLike(product) ?? product;
      if (terms.length > 1) return [{ buggy: sumOf([neg(terms[0]!), ...terms.slice(1)]), correct: sumOf(terms.map((t) => neg(t))) }];
    }
  }
  // c·(t1 + t2 + …) mit c < 0 → c·t1 − c·t2 − …   (auch als −(|c|·(…)) geparst)
  const inner = isOp(n, 'Negate') && isOp(n.args[0]!, 'Multiply') ? n.args[0] : undefined;
  const prod = inner ?? (isOp(n, 'Multiply') ? n : undefined);
  if (prod && prod.args.length === 2 && isNum(prod.args[0]!) && isOp(prod.args[1]!, 'Add')) {
    const raw = prod.args[0];
    const c = inner ? numR(Q.neg(raw.value)) : raw;
    if (!isNegativeNumber(c)) return [];
    const minusC = numR(Q.neg(c.value));
    const terms = prod.args[1].args;
    return [
      {
        buggy: sumOf([mul(c, terms[0]!), ...terms.slice(1).map((t) => mul(minusC, t))]),
        correct: sumOf(terms.map((t) => mul(c, t))),
      },
    ];
  }
  return [];
}

export const minusDistribution: BugPattern = {
  id,
  title: 'Vorzeichenfehler beim Auflösen einer Minusklammer',
  category: 'sign',
  misconception: 'Ein Minus vor der Klammer dreht das Vorzeichen JEDES Summanden in der Klammer um.',
  wrongLaw: asLatex('-(a-b)=-a-b'),
  correctLaw: asLatex('-(a-b)=-a+b'),
  applicableTo: ['expression', 'equation'],
  remediationSkills: [],
  mutate: (ast) => mutateEverywhere(ast, id, local),
};

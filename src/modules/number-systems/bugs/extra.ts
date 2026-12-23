/** Vorzeichenbit im Zweierkomplement übersehen (Nebelwesen, p15). */
import { mutateEverywhere } from '@core/cas/bugs/helpers';
import type { BugPattern } from '@core/cas/types';
import { isNum, isOp, type OpNode } from '@core/math/ast';
import { asLatex, type ExprNode } from '@core/math/types';
import { nsBug, nsSkill } from '../ids';

const isTop = (n: ExprNode): boolean => (isOp(n, 'Power') && isNum(n.args[1]!) && n.args[1].value.num === 7) || (isOp(n, 'Multiply') && (n as OpNode).args.some(isTop));

export const signBitIgnored: BugPattern = {
  id: nsBug('sign-bit-ignored'),
  title: 'Vorzeichenbit wie eine normale Stelle gelesen',
  category: 'counting',
  misconception: 'Im Zweierkomplement zählt die Stelle ganz links negativ: Bei 8 Bit steht sie für −128. Beginnt das Muster mit 1, ist die Zahl also negativ.',
  wrongLaw: asLatex('10000000_2=+128'),
  correctLaw: asLatex('10000000_2=-128'),
  applicableTo: ['expression'],
  remediationSkills: [nsSkill('twos-complement')],
  mutate: (ast) => mutateEverywhere(ast, nsBug('sign-bit-ignored'), (n) => (isOp(n, 'Negate') && isTop(n.args[0]!) ? [{ buggy: n.args[0]!, correct: n }] : [])),
};

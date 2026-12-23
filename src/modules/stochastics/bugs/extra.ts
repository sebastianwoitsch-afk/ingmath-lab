/** Weitere Fehlermuster zur Stochastik (Nebelwesen, p15). */
import { mutateEverywhere } from '@core/cas/bugs/helpers';
import type { BugPattern } from '@core/cas/types';
import { div, isNum, isOp, num } from '@core/math/ast';
import { asLatex, type ExprNode } from '@core/math/types';
import { stBug, stSkill } from '../ids';

const isZeroNum = (n: ExprNode): boolean => isNum(n) && n.value.num === 0;

export const falseLaplace: BugPattern = {
  id: stBug('false-laplace'),
  title: 'Ungleiche Ergebnisse als gleich wahrscheinlich gezählt',
  category: 'probability',
  misconception: '„Günstige durch mögliche“ gilt nur, wenn alle Ergebnisse gleich wahrscheinlich sind. Augensummen sind das nicht: Die 7 entsteht auf 6 Wegen, die 2 nur auf einem. Zähle deshalb die 36 Würfelpaare.',
  wrongLaw: asLatex('P(\\text{Summe }7)=\\frac{1}{11}'),
  correctLaw: asLatex('P(\\text{Summe }7)=\\frac{6}{36}'),
  applicableTo: ['expression'],
  remediationSkills: [stSkill('laplace')],
  // Zwei Würfel: g/36 richtig, 1/11 zählt nur die Summen 2 bis 12
  mutate: (ast) => mutateEverywhere(ast, stBug('false-laplace'), (n) => (isOp(n, 'Divide') && isNum(n.args[0]!) && isNum(n.args[1]!) && n.args[1].value.num === 36 ? [{ buggy: div(num(1), num(11)), correct: n }] : [])),
};

export const zeroFactorial: BugPattern = {
  id: stBug('zero-factorial'),
  title: '0! oder n über 0 als 0 gerechnet',
  category: 'counting',
  misconception: '0! ist 1. Nichts anzuordnen geht auf genau eine Weise. Genauso ist n über 0 gleich 1: Nichts auszuwählen geht auf genau eine Weise.',
  wrongLaw: asLatex('0!=0'),
  correctLaw: asLatex('0!=1'),
  applicableTo: ['expression', 'equation'],
  remediationSkills: [stSkill('permutation')],
  mutate: (ast) => mutateEverywhere(ast, stBug('zero-factorial'), (n) => ((isOp(n, 'Factorial') && isZeroNum(n.args[0]!)) || (isOp(n, 'Binomial') && isZeroNum(n.args[1]!)) ? [{ buggy: num(0), correct: num(1) }] : [])),
};

export const varianceFactor: BugPattern = {
  id: stBug('variance-factor'),
  title: 'Varianz falsch umgerechnet',
  category: 'probability',
  misconception: 'Die Varianz misst quadrierte Abstände. Verdoppelst du alle Werte, verdoppeln sich die Abstände und die Varianz wird viermal so groß: V(aX) = a² · V(X). Verschieben um b ändert keinen Abstand: V(X + b) = V(X).',
  wrongLaw: asLatex('V(aX)=a\\cdot V(X)'),
  correctLaw: asLatex('V(aX)=a^2\\cdot V(X)'),
  applicableTo: ['expression'],
  remediationSkills: [stSkill('expectation')],
  mutate: () => [],
};

export const ST_EXTRA_PATTERNS: readonly BugPattern[] = [falseLaplace, zeroFactorial, varianceFactor];

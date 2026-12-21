/** Löser-Rezepte Brüche & Terme: Bruchrechnen, Ausmultiplizieren, Faktorisieren, Bruchterme. */
import type { SolverInput, SolverRecipe } from '@core/cas/solve/custom';
import { isOp, variables } from '@core/math/ast';
import type { ExprNode } from '@core/math/types';
import { FR_STRATEGY } from './rules';
import { collectLikeTerms } from './rules/algebra';
import { evaluateAll } from './rules/fractions';

const any = (e: ExprNode, p: (n: ExprNode) => boolean): boolean => p(e) || (e.kind === 'op' && e.args.some((a) => any(a, p)));
const withVars = (i: SolverInput) => variables(i.ast).size > 0;
const unwrap = (n: ExprNode): ExprNode => (isOp(n, 'Negate') ? unwrap(n.args[0]!) : n);
/** Klammer, die ausmultipliziert werden kann: a(b+c), (a+b)^2, −(a+b) */
const hasBracket = (e: ExprNode) =>
  any(
    e,
    (n) =>
      (isOp(n, 'Multiply') && n.args.some((a) => isOp(unwrap(a), 'Add'))) ||
      (isOp(n, 'Power') && isOp(n.args[0]!, 'Add')) ||
      (isOp(n, 'Negate') && isOp(n.args[0]!, 'Add')),
  );
const varDenominator = (e: ExprNode) => any(e, (n) => isOp(n, 'Divide') && variables(n.args[1]!).size > 0);

export const FR_SOLVERS: readonly SolverRecipe[] = [
  {
    id: 'fr/partial-fractions',
    label: 'Partialbruchzerlegung',
    goals: ['simplify'],
    accepts: (i) => variables(i.ast).size === 1 && isOp(i.ast, 'Divide') && varDenominator(i.ast),
    rules: () => FR_STRATEGY.partialFractions,
    targetForms: () => [{ id: 'fr/partial-fractions' }],
    priority: 4,
  },
  {
    id: 'fr/fractions',
    label: 'Schrittweise ausrechnen',
    goals: ['evaluate'],
    accepts: (i) => any(i.ast, (n) => isOp(n, 'Divide') || isOp(n, 'Add') || isOp(n, 'Multiply')),
    rules: () => FR_STRATEGY.fractions,
    targetForms: () => [{ id: 'numeric-value' }, { id: 'fully-reduced' }],
    priority: 1,
  },
  {
    id: 'fr/expand',
    label: 'Ausmultiplizieren und zusammenfassen',
    goals: ['expand', 'simplify'],
    accepts: (i) => withVars(i) && (hasBracket(i.ast) || isOp(i.ast, 'Add')),
    rules: () => FR_STRATEGY.expand,
    targetForms: () => [{ id: 'expanded' }, { id: 'fr/collected' }],
    priority: 1,
  },
  {
    id: 'fr/factor',
    label: 'Ausklammern, binomische Formeln, Vieta',
    goals: ['factor'],
    accepts: withVars,
    rules: () => [collectLikeTerms, evaluateAll, ...FR_STRATEGY.factor],
    targetForms: () => [{ id: 'fr/fully-factored' }],
    priority: 1,
  },
  {
    id: 'fr/factor-partial',
    label: 'Ausklammern',
    goals: ['factor'],
    accepts: withVars,
    rules: () => FR_STRATEGY.factor,
    targetForms: () => [{ id: 'factored' }],
    priority: 2,
  },
  {
    id: 'fr/rational-reduce',
    label: 'Bruchterm kürzen',
    goals: ['simplify', 'factor'],
    accepts: (i) => isOp(i.ast, 'Divide') && varDenominator(i.ast),
    rules: () => FR_STRATEGY.rationalReduce,
    targetForms: () => [{ id: 'fully-reduced' }],
    priority: 1,
  },
  {
    id: 'fr/rational-add',
    label: 'Bruchterme auf einen Nenner',
    goals: ['simplify'],
    accepts: (i) => isOp(i.ast, 'Add') && varDenominator(i.ast),
    rules: () => FR_STRATEGY.rationalAdd,
    targetForms: () => [{ id: 'single-fraction' }],
    priority: 1,
  },
];

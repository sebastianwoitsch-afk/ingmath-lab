/** Löser-Rezept Stochastik: Zahlenterme mit Fakultät, Binomialkoeffizient, Φ (Tafel) und Brüchen ausrechnen. */
import type { SolverRecipe } from '@core/cas/solve/custom';
import { variables } from '@core/math/ast';
import type { ExprNode } from '@core/math/types';
import { ARITHMETIC } from './rules';

const has = (e: ExprNode, ...ops: string[]): boolean => e.kind === 'op' && (ops.includes(e.op) || e.args.some((a) => has(a, ...ops)));

export const ST_SOLVERS: readonly SolverRecipe[] = [
  {
    id: 'st/arithmetic',
    label: 'Fakultät, Binomialkoeffizient, Φ-Tafel, Bruchrechnung',
    goals: ['evaluate'],
    accepts: (i) => variables(i.ast).size === 0 && has(i.ast, 'Factorial', 'Binomial', 'Phi'),
    rules: () => ARITHMETIC,
    targetForms: () => [{ id: 'numeric-value' }],
    priority: 1,
  },
];

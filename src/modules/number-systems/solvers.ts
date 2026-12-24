/** Löser-Rezept Zahlensysteme: über den Stellenwert von jeder Basis in jede. */
import { isBasedSum, sourceBase, type SolverRecipe } from '@core/cas/solve/custom';
import { addBased, strategyFor } from './rules';

const params = (i: Parameters<SolverRecipe['rules']>[0]) => {
  const from = sourceBase(i.ast);
  return { from, to: i.base ?? (from === 10 ? 2 : 10) };
};

export const NS_SOLVERS: readonly SolverRecipe[] = [
  {
    id: 'ns/convert',
    label: 'Über den Stellenwert umrechnen',
    goals: ['convert'],
    accepts: (i) => isBasedSum(i.ast) || params(i).from !== params(i).to,
    rules: (i) => [...(isBasedSum(i.ast) ? [addBased] : []), ...(params(i).from === params(i).to ? [] : strategyFor({ variables: [], params: params(i) }))],
    targetForms: (i) => [{ id: 'ns/in-base', params: { base: params(i).to } }],
    domain: (i) => ({ variables: [], params: params(i) }),
    priority: 1,
  },
];

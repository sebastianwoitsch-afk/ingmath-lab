/** Löser-Rezepte Potenzen & Wurzeln: dieselben Strategien wie die Generatoren. */
import type { SolverInput, SolverRecipe } from '@core/cas/solve/custom';
import { variables } from '@core/math/ast';
import type { DomainSpec, ExprNode } from '@core/math/types';
import { STRATEGY } from './rules';

const has = (e: ExprNode, ...ops: string[]): boolean => e.kind === 'op' && (ops.includes(e.op) || e.args.some((a) => has(a, ...ops)));
/** Wurzel oder gebrochener Exponent im Nenner? */
const rootInDenominator = (e: ExprNode): boolean => e.kind === 'op' && ((e.op === 'Divide' && has(e.args[1]!, 'Sqrt', 'Root')) || e.args.some(rootInDenominator));

/** Wie im Modul: alle Variablen positiv – dann sind Wurzeln und Bruchexponenten eindeutig. */
const positiveDomain = (i: SolverInput): DomainSpec => ({
  variables: [...variables(i.ast)].sort().map((name) => ({ name, set: 'R+' as const, role: 'parameter' as const })),
});
const POSITIVE = 'Alle Variablen > 0 (wie im Modul Potenzen)';
const withVars = (i: SolverInput) => variables(i.ast).size > 0;

export const PR_SOLVERS: readonly SolverRecipe[] = [
  {
    id: 'pr/log-value',
    label: 'Logarithmengesetze, Wert ablesen',
    goals: ['evaluate'],
    accepts: (i) => !withVars(i) && has(i.ast, 'Log', 'Ln'),
    rules: () => STRATEGY.logCombine,
    targetForms: () => [{ id: 'numeric-value' }],
    priority: 1,
  },
  {
    id: 'pr/log-base-change',
    label: 'Basiswechsel',
    goals: ['evaluate'],
    accepts: (i) => !withVars(i) && has(i.ast, 'Log'),
    rules: () => STRATEGY.baseChange,
    targetForms: () => [{ id: 'numeric-value' }],
    priority: 2,
  },
  {
    id: 'pr/log-split',
    label: 'Logarithmus zerlegen',
    goals: ['simplify'],
    accepts: (i) => withVars(i) && has(i.ast, 'Log', 'Ln'),
    rules: () => STRATEGY.logSplit,
    targetForms: () => [{ id: 'pr/log-expanded' }],
    domain: positiveDomain,
    assumption: POSITIVE,
    priority: 1,
  },
  {
    id: 'pr/powers',
    label: 'Potenzgesetze',
    goals: ['simplify'],
    accepts: (i) => withVars(i) && has(i.ast, 'Power'),
    rules: () => STRATEGY.powers,
    targetForms: () => [{ id: 'single-power' }, { id: 'no-negative-exponents' }],
    domain: positiveDomain,
    assumption: POSITIVE,
    priority: 2,
  },
  {
    id: 'pr/to-power',
    label: 'Wurzeln als Potenzen',
    goals: ['simplify'],
    accepts: (i) => withVars(i) && has(i.ast, 'Sqrt', 'Root'),
    rules: () => STRATEGY.toPowerNotation,
    targetForms: () => [{ id: 'power-notation' }, { id: 'single-power' }],
    domain: positiveDomain,
    assumption: POSITIVE,
    priority: 3,
  },
  {
    id: 'pr/numeric',
    label: 'Potenzen ausrechnen',
    goals: ['evaluate'],
    accepts: (i) => has(i.ast, 'Power', 'Sqrt', 'Root'),
    rules: () => STRATEGY.numeric,
    targetForms: () => [{ id: 'numeric-value' }],
    priority: 2,
  },
  {
    id: 'pr/roots',
    label: 'Wurzelgesetze',
    goals: ['evaluate', 'simplify'],
    accepts: (i) => has(i.ast, 'Sqrt', 'Root'),
    rules: () => STRATEGY.roots,
    targetForms: () => [{ id: 'simplified-radical' }],
    domain: positiveDomain,
    priority: 3,
  },
  {
    id: 'pr/rationalize',
    label: 'Nenner rational machen',
    goals: ['evaluate', 'simplify'],
    accepts: (i) => rootInDenominator(i.ast),
    rules: () => STRATEGY.rationalize,
    targetForms: () => [{ id: 'rational-denominator' }, { id: 'fully-reduced' }],
    domain: positiveDomain,
    priority: 3,
  },
];

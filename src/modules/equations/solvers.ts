/**
 * Löser-Rezepte Gleichungen: Jede Modul-Strategie ist ein Rezept. Die Kennregeln
 * (signature) sorgen dafür, dass z. B. „pq-Formel“ nur dann so heißt, wenn sie
 * tatsächlich vorkommt – lineare Gleichungen löst sonst das lineare Rezept.
 */
import type { SolverInput, SolverRecipe } from '@core/cas/solve/custom';
import { isOp, variables } from '@core/math/ast';
import type { RewriteRule } from '@core/cas/types';
import { eqRule } from './ids';
import { EQ_STRATEGY } from './rules';

const isolated = (i: SolverInput) => [{ id: 'isolated-variable' as const, params: { variable: i.variable ?? [...variables(i.ast)][0] ?? 'x' } }];
const has = (i: SolverInput, ...ops: string[]) => {
  const go = (n: SolverInput['ast']): boolean => n.kind === 'op' && (ops.includes(n.op) || n.args.some(go));
  return go(i.ast);
};

/** Steht x in einem Exponenten? */
const expInX = (i: SolverInput): boolean => {
  const go = (n: SolverInput['ast']): boolean => n.kind === 'op' && ((n.op === 'Power' && variables(n.args[1]!).size > 0) || n.args.some(go));
  return go(i.ast);
};

const solver = (slug: string, label: string, rules: readonly RewriteRule[], signature: readonly string[] | undefined, priority: number, accepts?: (i: SolverInput) => boolean): SolverRecipe => ({
  id: `eq/${slug}`,
  label,
  goals: ['solve'],
  rules: () => rules,
  targetForms: isolated,
  ...(signature ? { signature: signature.map(eqRule) } : {}),
  ...(accepts ? { accepts } : {}),
  priority,
});

export const EQ_SOLVERS: readonly SolverRecipe[] = [
  solver('linear', 'Äquivalenzumformungen', EQ_STRATEGY.linear, undefined, 1),
  solver('pure', 'Faktorisieren bzw. Wurzel ziehen', EQ_STRATEGY.pure, ['sqrt-both', 'zero-product', 'factor-out-x', 'factor-vieta'], 2, (i) => has(i, 'Power', 'Multiply')),
  solver('pq', 'pq-Formel', EQ_STRATEGY.pq, ['pq'], 3, (i) => has(i, 'Power', 'Multiply')),
  solver('complete-square', 'Quadratische Ergänzung', EQ_STRATEGY.completeSquare, ['complete-square'], 4, (i) => has(i, 'Power', 'Multiply')),
  solver('substitution', 'Substitution', EQ_STRATEGY.substitution, ['substitute'], 2, (i) => has(i, 'Power')),
  solver('radical', 'Wurzel allein, quadrieren, Probe', EQ_STRATEGY.radical, ['square-both'], 2, (i) => has(i, 'Sqrt', 'Root')),
  solver('rational', 'Mit dem Hauptnenner multiplizieren', EQ_STRATEGY.rational, ['multiply-denominators'], 2, (i) => has(i, 'Divide')),
  solver('absolute', 'Betrag: Fallunterscheidung', EQ_STRATEGY.absolute, ['abs-cases'], 2, (i) => has(i, 'Abs')),
  solver('abs-inequality', 'Betragsungleichung', EQ_STRATEGY.absIneq, ['abs-cases', 'chain-solve'], 2, (i) => has(i, 'Abs')),
  solver('quad-inequality', 'Vorzeichen der Faktoren', EQ_STRATEGY.quadIneq, ['sign-rule'], 2, (i) => !isOp(i.ast, 'Equal') && has(i, 'Power', 'Multiply')),
  solver('rational-inequality', 'Alles auf eine Seite, Vorzeichen prüfen', EQ_STRATEGY.rationalIneq, ['sign-quotient'], 3, (i) => !isOp(i.ast, 'Equal') && has(i, 'Divide')),
  solver('chain', 'Doppelungleichung', EQ_STRATEGY.absIneq, ['chain-solve'], 2, (i) => isOp(i.ast, 'And')),
  solver('exponential', 'Isolieren, gleiche Basis oder logarithmieren', EQ_STRATEGY.exponential, ['exp-isolate', 'exp-same-base', 'exp-take-log', 'exp-log-both', 'exp-factor'], 1, expInX),
  solver('polynomial', 'Nullstelle raten, Horner, Rest lösen', EQ_STRATEGY.polynomial, ['factor-by-root'], 1, (i) => has(i, 'Power')),
  solver('abs-multiple', 'Fallunterscheidung an allen Knickstellen', EQ_STRATEGY.absMultiple, ['abs-regions'], 1, (i) => has(i, 'Abs')),
  {
    id: 'eq/gauss',
    label: 'Gauß-Verfahren',
    goals: ['system'],
    accepts: (i) => variables(i.ast).size >= 3,
    rules: () => EQ_STRATEGY.gauss,
    targetForms: () => [{ id: 'isolated-variable' as const }],
    priority: 0,
  },
  {
    id: 'eq/system',
    label: 'Additions- und Einsetzungsverfahren',
    goals: ['system'],
    rules: () => EQ_STRATEGY.system,
    // jede Gleichung nach einer Variablen aufgelöst; die Werte prüft solveSystem
    targetForms: () => [{ id: 'isolated-variable' as const }],
    priority: 1,
  },
  {
    id: 'eq/formula',
    label: 'Formel umstellen',
    goals: ['rearrange'],
    rules: (i) => EQ_STRATEGY.formula(i.variable ?? 'x'),
    targetForms: isolated,
    priority: 1,
  },
];

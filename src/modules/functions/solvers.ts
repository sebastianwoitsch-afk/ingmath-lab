/**
 * Löser-Rezepte Funktionen: Scheitelpunktform, Umkehrfunktion, Werte am Einheitskreis und mit
 * Additionstheorem, sinh/cosh exakt, Polynomdivision für Asymptoten. Die Definitionsmenge liefert
 * der Löser selbst (Ziel „Definitionsmenge“), den Graphen zeigt die Löser-Ansicht.
 */
import type { SolverInput, SolverRecipe } from '@core/cas/solve/custom';
import type { RewriteRule } from '@core/cas/types';
import { isOp, variables } from '@core/math/ast';
import { degree, toPoly } from '../equations/rules/poly';
import { fnRule } from './ids';
import { additionTheorem, cancelFactor, combineConstants, evaluateFn, expOfLn, foldExactProducts, foldExactSums, hyperbolicDef, rationalDivide, solveForX, trigValue, vertexForm } from './rules';

const has = (i: SolverInput, ...ops: string[]) => {
  const go = (n: SolverInput['ast']): boolean => n.kind === 'op' && (ops.includes(n.op) || n.args.some(go));
  return go(i.ast);
};
const NUMBER = () => [{ id: 'numeric-value' as const }];

const isQuadratic = (i: SolverInput): boolean => {
  const vars = [...variables(i.ast)];
  if (vars.length !== 1 || isOp(i.ast, 'Equal') || has(i, 'Divide', 'Sqrt')) return false;
  const p = toPoly(i.ast, vars[0]!);
  return !!p && degree(p) === 2 && !!p[1] && p[1].num !== 0;
};

const isImproperRational = (i: SolverInput): boolean => {
  if (!isOp(i.ast, 'Divide')) return false;
  const vars = [...variables(i.ast)];
  if (vars.length !== 1) return false;
  const p = toPoly(i.ast.args[0]!, vars[0]!);
  const q = toPoly(i.ast.args[1]!, vars[0]!);
  return !!p && !!q && degree(q) >= 1 && degree(p) >= degree(q);
};

const recipe = (slug: string, label: string, goals: SolverRecipe['goals'], rules: readonly RewriteRule[], extra: Partial<SolverRecipe>): SolverRecipe => ({
  id: `fn/${slug}`,
  label,
  goals,
  rules: () => rules,
  targetForms: NUMBER,
  ...extra,
});

export const FN_SOLVERS: readonly SolverRecipe[] = [
  recipe('vertex-form', 'Scheitelpunktform (quadratische Ergänzung)', ['simplify'], [vertexForm, combineConstants, evaluateFn], {
    accepts: isQuadratic,
    targetForms: () => [{ id: 'fn/vertex-form' as const }],
    signature: [fnRule('vertex-form')],
    priority: 4,
  }),
  recipe('inverse', 'Umkehrfunktion: nach x auflösen', ['rearrange'], [solveForX], {
    accepts: (i) => isOp(i.ast, 'Equal') && i.ast.args[0]?.kind === 'sym' && i.ast.args[0].name === 'y' && (i.variable ?? 'x') === 'x',
    targetForms: () => [{ id: 'isolated-variable' as const, params: { variable: 'x' } }],
    signature: [fnRule('solve-for-x')],
    priority: 2,
  }),
  recipe('trig-values', 'Werte am Einheitskreis', ['evaluate'], [trigValue, foldExactProducts, combineConstants, evaluateFn, foldExactSums], {
    accepts: (i) => has(i, 'Sin', 'Cos', 'Tan'),
    signature: [fnRule('trig-value')],
    priority: 2,
  }),
  recipe('addition', 'Additionstheorem', ['evaluate'], [additionTheorem, trigValue, foldExactProducts, combineConstants, evaluateFn, foldExactSums], {
    accepts: (i) => has(i, 'Sin', 'Cos'),
    signature: [fnRule('addition')],
    priority: 3,
  }),
  recipe('hyperbolic', 'sinh und cosh über e-Terme', ['evaluate'], [hyperbolicDef, expOfLn, combineConstants, evaluateFn], {
    accepts: (i) => has(i, 'Sinh', 'Cosh'),
    signature: [fnRule('hyperbolic-def')],
    priority: 2,
  }),
  recipe('asymptote', 'Polynomdivision (Asymptote ablesen)', ['simplify'], [cancelFactor, rationalDivide, combineConstants, evaluateFn], {
    accepts: isImproperRational,
    targetForms: () => [],
    signature: [fnRule('poly-divide'), fnRule('cancel-factor')],
    priority: 3,
  }),
];

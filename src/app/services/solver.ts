/** „Eigene Aufgabe lösen“: Eingabe parsen, Rezepte aller Module sammeln, lösen. */
import { goalOptions, solveCustom, type CustomSolution, type GoalOptions, type SolverInput, type SolverRecipe } from '@core/cas/solve/custom';
import { normalizeDecimalComma } from '@core/cas/value-line';
import { asLatex, type ExprNode } from '@core/math/types';
import { adapter, lookupTargetForm, registry } from '../registry';

export type ParsedInput = { ok: true; ast: ExprNode; options: GoalOptions } | { ok: false; message: string };

let recipes: readonly SolverRecipe[] | undefined;
export const allRecipes = (): readonly SolverRecipe[] => (recipes ??= registry.modules().flatMap((m) => [...(m.solvers ?? [])]));

/** Die Gleichungen eines Systems werden mit ∧ verbunden (leere Felder fallen weg). */
export function joinSystem(...parts: string[]): string {
  return parts
    .map((p) => p.trim())
    .filter(Boolean)
    .join('\\land ');
}

export function parseInput(latex: string): ParsedInput {
  const trimmed = latex.trim();
  if (!trimmed) return { ok: false, message: 'Gib zuerst eine Formel ein.' };
  // Komma zwischen Ziffern ist hier immer ein Dezimalkomma (Tastatur)
  const res = adapter.parse(asLatex(normalizeDecimalComma(trimmed)));
  if (!res.ok) return { ok: false, message: res.error.message };
  if (res.term.ast.kind === 'op' && res.term.ast.op === 'Approx') return { ok: false, message: '≈ kann der Löser nicht verarbeiten – schreibe = oder lass es weg.' };
  return { ok: true, ast: res.term.ast, options: goalOptions(res.term.ast) };
}

export function solveInput(input: SolverInput): CustomSolution {
  return solveCustom(input, allRecipes(), lookupTargetForm);
}

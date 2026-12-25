/** Definitions- und Lösungsmenge einer Gleichungsaufgabe in der gewählten Schreibweise. */
import { unknownOf } from '@core/cas/equivalence/statement';
import { setToLatex, withExactPoints } from '@core/cas/solve/notation';
import { definitionSet, solutionSet } from '@core/cas/solve/solve';
import type { ScratchpadExercise, TargetChallengeExercise } from '@core/learning/types';
import { variables } from '@core/math/ast';
import type { Settings } from '@core/persistence/schema';

export function referenceSets(e: ScratchpadExercise | TargetChallengeExercise, style: Settings['intervalStyle'] = 'paren'): { readonly domain: string; readonly solution: string } | undefined {
  if (!e.askSolutionSet && !e.requireDomain) return undefined;
  const x = unknownOf(variables(e.start.ast), e.domain) ?? 'x';
  return { domain: setToLatex(definitionSet(e.start.ast, x), style), solution: setToLatex(withExactPoints(solutionSet(e.start.ast, x), e.reference.at(-1)?.term.ast ?? e.start.ast), style) };
}

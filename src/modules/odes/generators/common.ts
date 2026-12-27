/** Gemeinsames der Aufgabentypen Differenzialgleichungen. */
import { parseLatex } from '@core/cas/adapter/latex-parser';
import type { DifficultyLevel, NumberPolicy, TaskCore } from '@core/learning/types';
import type { DomainSpec } from '@core/math/types';
import { dgStrategy } from '../rules';
import { LINES, m, type Spec } from '../../derivatives/generators/common';

export { ALL, frac, lead, m, nz, par, poly, q, signed, unit, VALUES, type Spec } from '../../derivatives/generators/common';
export const lines: Pick<Spec, 'modes' | 'strategy' | 'strategyFor'> = { modes: LINES, strategy: dgStrategy({ variables: [] }), strategyFor: dgStrategy };

export interface OdeTask {
  /** Aufgabe, wie sie dasteht. */
  readonly start: string;
  /** Dasselbe nach y' aufgelöst. */
  readonly rhs: string;
  readonly at?: readonly [x: string | number, y: string | number];
  readonly vary?: string;
  readonly ask?: string;
}
export function odeCore({ start, rhs, at, vary, ask }: OdeTask): TaskCore {
  const domain: DomainSpec = {
    variables: [{ name: 'x', set: 'R', role: 'parameter' }, { name: 'y', set: 'R', role: 'unknown' }],
    ode: { rhs: parseLatex(rhs), ...(at ? { at: { x: parseLatex(String(at[0])), y: parseLatex(String(at[1])) } } : {}), ...(vary ? { vary } : {}) },
  };
  return {
    start: parseLatex(start),
    instruction: ask ?? (at ? `Finde die Lösung mit ${m(`y(${at[0]})=${at[1]}`)}. Erst die allgemeine Lösung mit C, dann den Anfangswert einsetzen.` : 'Finde alle Lösungen. Am Ende steht y allein da, mit der Konstanten C.'),
    targetForms: [{ id: at ? 'dg/particular' : 'dg/general' }],
    domain,
  };
}
export function dgNumberPolicy(_d: DifficultyLevel): NumberPolicy {
  return { maxAbsCoefficient: 400, maxAbsIntermediate: 3000, maxDenominator: 60, maxExponent: 9, allowNegative: true };
}
/** e^(kx) als LaTeX, 1 fällt weg. */
export const ex = (k: number, x = 'x'): string => (k === 0 ? '1' : `e^{${k === 1 ? '' : k === -1 ? '-' : k}${x}}`);

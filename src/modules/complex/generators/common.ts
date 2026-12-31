/** Gemeinsames der Aufgabentypen Komplexe Zahlen und Schwingungen. */
import { parseLatex } from '@core/cas/adapter/latex-parser';
import { askCore, type AskSpec } from '@core/learning/generator/ask';
import { choiceCore } from '@core/learning/generator/choice';
import type { DifficultyLevel, NumberPolicy, Rng, TaskCore } from '@core/learning/types';
import { LINES, m, type Spec } from '../../derivatives/generators/common';
import { ARITH, complexDomain, QUADRATIC } from '../rules';

export { ALL, frac, lead, m, nz, par, poly, q, signed, VALUES, type Spec } from '../../derivatives/generators/common';
export const termLines: Pick<Spec, 'modes' | 'strategy'> = { modes: LINES, strategy: ARITH };
export const equationLines: Pick<Spec, 'modes' | 'strategy'> = { modes: LINES, strategy: QUADRATIC };
/** Auch in Werte- und Auswahlaufgaben ist i die imaginäre Einheit (freies Schmierblatt). */
const marked = (c: TaskCore): TaskCore => ({ ...c, domain: { ...c.domain, complex: {} } });
export const ask = (t: AskSpec): TaskCore => marked(askCore(t));
export const choose = (c: Parameters<typeof choiceCore>[0]): TaskCore => marked(choiceCore(c));
export const termCore = (start: string, instruction = `Rechne aus und schreib das Ergebnis als ${m('a+bi')}.`): TaskCore => ({ start: parseLatex(start), instruction, targetForms: [{ id: 'cx/cartesian' }], domain: complexDomain() });
export const equationCore = (start: string): TaskCore => ({ start: parseLatex(start), instruction: `Finde alle Lösungen, auch die komplexen. Du darfst ${m('\\pm')} benutzen oder die Lösungen mit ${m('\\lor')} verbinden.`, targetForms: [{ id: 'cx/solutions' }], domain: complexDomain(true) });
/** a + b·i als LaTeX. */
export const z = (a: number, b: number): string => {
  const i = b === 1 ? 'i' : b === -1 ? '-i' : `${b}i`;
  return b === 0 ? String(a) : a === 0 ? i : `${a}${b > 0 ? '+' : ''}${i}`;
};
export const zp = (a: number, b: number): string => (a !== 0 && b !== 0 ? `(${z(a, b)})` : b === 0 && a >= 0 ? z(a, b) : a === 0 && b > 0 ? z(a, b) : `(${z(a, b)})`);
export const TRIPLES = [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17], [9, 12, 15], [12, 9, 15], [12, 16, 20], [16, 12, 20], [20, 21, 29], [7, 24, 25]] as const;
export const flip = (rng: Rng): 1 | -1 => (rng.chance(0.5) ? 1 : -1);
export const until = <T>(make: () => T | null): T => { for (;;) { const x = make(); if (x !== null) return x; } };
export const deg = (a: number): string => `${a}^{\\circ}`;
export function cxNumberPolicy(_d: DifficultyLevel): NumberPolicy {
  return { maxAbsCoefficient: 900, maxAbsIntermediate: 5000, maxDenominator: 200, maxExponent: 60, allowNegative: true };
}

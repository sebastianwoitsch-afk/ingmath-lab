import type { StepVerdict } from './types';

/** Zeile wird als gültiger Schritt übernommen (Folgerungen mit Probe-Hinweis). */
export const isAcceptedVerdict = (v: StepVerdict): boolean => v === 'equivalent' || v === 'equivalent-restricted' || v === 'implied' || v === 'rounded';
/** Zeile ist ein Fehler (zählt als falscher Schritt). */
export const isWrongVerdict = (v: StepVerdict): boolean => v === 'not-equivalent' || v === 'lost-solutions';

/** Die „falsche Regel“ eines Fehlermusters als durchgestrichene Aussage: = → ≠, ⇔ → ⇎, ⇒ → ⇏. */
export function negatedLaw(latex: string): string {
  if (latex.includes('\\iff')) return latex.replace('\\iff', '\\not\\Leftrightarrow ');
  if (latex.includes('\\implies')) return latex.replace('\\implies', '\\not\\Rightarrow ');
  return latex.replace('=', '\\neq ');
}

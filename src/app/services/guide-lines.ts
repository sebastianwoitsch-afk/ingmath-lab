/** Versuchszeilen geführter Aufgaben: Wahl, Ansatz und Antwort stehen zwischen den gerechneten Zeilen. */
import { asLatex, type Latex } from '@core/math/types';

const PICK = { before: 'Gesucht', after: 'Antwort' } as const;
const SETUP = '\\text{Ansatz:}\\;';

export const pickLine = (at: 'before' | 'after', i: number): Latex => asLatex(`\\text{${PICK[at]} ${i + 1}}`);
export const setupLine = (latex: string): Latex => asLatex(`${SETUP}${latex}`);

export type GuideStep = { readonly at: 'before' | 'after'; readonly pick: number } | { readonly at: 'setup'; readonly latex: Latex };

/** Zu welchem Schritt eine Zeile gehört; undefined bei gerechneten Zeilen. */
export function guideStep(line: string): GuideStep | undefined {
  if (line.startsWith(SETUP)) return { at: 'setup', latex: asLatex(line.slice(SETUP.length)) };
  const m = /^\\text\{(Gesucht|Antwort) (\d+)\}$/.exec(line);
  return m ? { at: m[1] === PICK.before ? 'before' : 'after', pick: Number(m[2]) - 1 } : undefined;
}

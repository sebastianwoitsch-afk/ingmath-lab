/** Anfangswert einer Differenzialgleichung als LaTeX, falls die Aufgabe einen hat. */
export const startPoint = (d: DomainSpec): string | undefined => (d.ode?.at ? `y(${toLatex(d.ode.at.x)})=${toLatex(d.ode.at.y)}` : undefined);

/** Frage über einer Blitz-Aufgabe. */
import type { BlitzExercise } from '@core/learning/types';
import { toLatex } from '@core/math/latex';
import type { DomainSpec } from '@core/math/types';

export function blitzPrompt(e: BlitzExercise): string {
  const q = e.question;
  // Sachaufgaben (Stochastik): Werte statt Terme
  if (e.domain.bindings) return { 'which-equivalent': 'Welcher Wert ist richtig?', 'true-false': 'Stimmt dieser Wert?', 'which-law': 'Welcher Ansatz bzw. welche Regel wurde benutzt?' }[q.kind];
  const ode = e.domain.ode;
  if (ode && q.kind !== 'which-law') return q.kind === 'which-equivalent' ? (ode.at ? 'Welche Lösung geht durch den Startpunkt?' : 'Welche Zeile nennt alle Lösungen?') : ode.at ? 'Ist das die Lösung durch den Startpunkt?' : 'Sind das alle Lösungen dieser Gleichung?';
  if (q.kind === 'which-equivalent') return q.stem.kind === 'expression' ? 'Welcher Term ist äquivalent?' : 'Welche Aussage hat dieselbe Lösungsmenge?';
  if (q.kind === 'which-law') return 'Welches Gesetz wurde angewandt?';
  return q.equivalence ? 'Haben beide Aussagen dieselbe Lösungsmenge?' : 'Stimmt diese Gleichung?';
}

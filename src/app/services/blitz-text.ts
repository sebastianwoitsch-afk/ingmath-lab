/** Frage über einer Blitz-Aufgabe. */
import type { BlitzExercise } from '@core/learning/types';

export function blitzPrompt(e: BlitzExercise): string {
  const q = e.question;
  // Sachaufgaben (Stochastik): Werte statt Terme
  if (e.domain.bindings) return { 'which-equivalent': 'Welcher Wert ist richtig?', 'true-false': 'Stimmt dieser Wert?', 'which-law': 'Welcher Ansatz bzw. welche Regel wurde benutzt?' }[q.kind];
  if (q.kind === 'which-equivalent') return q.stem.kind === 'expression' ? 'Welcher Term ist äquivalent?' : 'Welche Aussage hat dieselbe Lösungsmenge?';
  if (q.kind === 'which-law') return 'Welches Gesetz wurde angewandt?';
  return q.equivalence ? 'Haben beide Aussagen dieselbe Lösungsmenge?' : 'Stimmt diese Gleichung?';
}

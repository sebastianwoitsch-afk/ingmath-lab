/** Der Einstieg eines Skills in Worten. */
import { entryTasksLeft, learnDay } from '@core/learning/entry/entry';
import type { FSRSState } from '@core/learning/types';

/** „heute“, „morgen“ oder „in 3 Tagen“, gezählt in Lerntagen (ab 4 Uhr). */
function entryDay(due: number, now: number): string {
  const days = Math.round((learnDay(due) - learnDay(now)) / 86_400_000);
  return days <= 0 ? 'heute' : days === 1 ? 'morgen' : `in ${days} Tagen`;
}

/** „Termin 2 von 3: heute, 2 Aufgaben“ – undefined, wenn kein Einstieg läuft. */
export function entryText(state: FSRSState | undefined, now: number): string | undefined {
  if (!state?.entry) return undefined;
  const left = entryTasksLeft(state, now);
  return `Termin ${state.entry.step + 1} von 3: ${left > 0 ? `heute, ${left} ${left === 1 ? 'Aufgabe' : 'Aufgaben'}` : entryDay(state.due, now)}`;
}

/** Beschriftungen einer Sitzung. */
import { isNewSkill } from '@core/learning/entry/entry';
import type { FSRSState, PlannedItem, Rating } from '@core/learning/types';

export const MODE_LABEL = {
  scratchpad: 'Schmierblatt',
  'bug-hunt': 'Bug-Hunt',
  blitz: 'Blitz-Diagnose',
  'target-challenge': 'Zielform-Challenge',
  'gap-fill': 'Lückentext',
} as const;

const REASON_LABEL = {
  due: 'fällig',
  'shaky-foundation': 'Fundament festigen',
  'bug-focus': 'dein Fehlermuster',
  'new-skill': 'neu',
  practice: 'Übung',
  entry: 'Einstieg',
  retry: 'zweiter Versuch',
  check: 'Kann ich schon',
} as const;

/** Warum diese Aufgabe dran ist; im Einstieg mit der Nummer des Termins. */
export function reasonLabel(item: PlannedItem, state: FSRSState | undefined): string {
  if (item.reason === 'new-skill' || item.reason === 'entry') return `Einstieg ${isNewSkill(state) ? 1 : (state!.entry?.step ?? 2) + 1} von 3`;
  return REASON_LABEL[item.reason];
}

export const RATING_LABEL: Record<Rating, string> = {
  1: 'Nochmal üben',
  2: 'Schwer',
  3: 'Gut',
  4: 'Leicht',
};

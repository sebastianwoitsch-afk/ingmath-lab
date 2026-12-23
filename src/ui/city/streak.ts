/** Serie richtiger Aufgaben: reine Anzeige, kein Lohn. Lebt nur, solange die App offen ist. */
let streak = 0;
export function bumpStreak(solved: boolean): number {
  streak = solved ? streak + 1 : 0;
  return streak;
}

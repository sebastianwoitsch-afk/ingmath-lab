/** Erkennt Lösungen, die nur gerundet richtig sind: x = 1,099 statt x = ln 3. */
import type { IntervalSet } from './intervals';

const isPt = (s: IntervalSet): boolean => s.every((i) => i.lo.value === i.hi.value);

/** Jede eingegebene Zahl liegt dicht neben einer krummen Lösung (oder ist selbst eine richtige), mindestens eine ist gerundet. */
export function onlyRounded(truth: IntervalSet, given: IntervalSet): boolean {
  if (!truth.length || truth.length !== given.length || !isPt(truth) || !isPt(given)) return false;
  let rounded = 0;
  for (const g of given) {
    const t = truth.reduce((a, b) => (Math.abs(b.lo.value - g.lo.value) < Math.abs(a.lo.value - g.lo.value) ? b : a));
    const d = Math.abs(t.lo.value - g.lo.value);
    if (d < 1e-9) continue;
    if (t.lo.exact || d > 0.006) return false;
    rounded++;
  }
  return rounded > 0;
}

export const ROUNDED_NOTE = 'Das ist nur gerundet. Hier zählt der genaue Wert – lass \\(\\ln\\), Wurzel oder Bruch einfach stehen.';

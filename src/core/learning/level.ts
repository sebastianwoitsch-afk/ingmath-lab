/**
 * Aufgabenstufe eines Skills. Die Stabilität gibt vor, wie hoch es höchstens gehen darf;
 * hinauf geht es trotzdem nur eine Stufe je Wiederholung, nach einem Misserfolg eine hinunter.
 */
import type { DifficultyLevel, ExerciseGenerator, FSRSState, Rating } from './types';

/** Stufe, die allein aus der Stabilität folgt (auch: höchste Hausstufe in der Rechenstadt). */
export function stabilityLevel(state: FSRSState | undefined): DifficultyLevel {
  if (!state || state.phase === 'new') return 1;
  if (state.phase !== 'review') return 2;
  const s = state.stability;
  return s < 3 ? 2 : s < 10 ? 3 : s < 30 ? 4 : 5;
}

/** Lernstände aus der Zeit vor den Einzelschritten steigen höchstens hier ein. */
const RESUME_LEVEL = 3;

/** Stufe der nächsten Aufgabe. */
export function taskLevel(state: FSRSState | undefined): DifficultyLevel {
  if (!state || state.phase === 'new') return 1;
  if (state.entry) return (state.entry.step + 1) as DifficultyLevel;
  return state.level ?? (Math.min(RESUME_LEVEL, stabilityLevel(state)) as DifficultyLevel);
}

/** Neue Stufe nach einer Wiederholung; `days` = volle Tage seit der letzten. */
export function nextLevel(before: FSRSState, after: FSRSState, rating: Rating, days: number): DifficultyLevel {
  const cur = taskLevel(before);
  if (rating === 1) return before.phase === 'review' || days >= 1 ? (Math.max(1, cur - 1) as DifficultyLevel) : cur;
  // Noch einmal am selben Tag ist Übung, kein Beweis, dass es hängen geblieben ist
  if (rating === 2 || days < 1) return cur;
  return Math.max(cur, Math.min(cur + 1, stabilityLevel(after))) as DifficultyLevel;
}

type Offers = Pick<ExerciseGenerator, 'difficulties'>;

/** Angebotene Stufe, die der gewünschten am nächsten liegt; bei Gleichstand die leichtere. */
export const closestLevel = (gen: Offers, want: number): DifficultyLevel =>
  gen.difficulties.reduce((a, b) => (Math.abs(b - want) < Math.abs(a - want) ? b : a));

/** Anteil der Aufgaben aus den Typen, die die Stufe am besten treffen. Der Rest hält alle Typen wach. */
const FIT_SHARE = 0.75;

/** Aufgabentyp zu einer Stufe: meist einer, der sie anbietet, manchmal irgendeiner des Skills. */
export function pickForLevel<T extends Offers>(gens: readonly T[], want: number, rand: () => number): T | undefined {
  const gap = (g: T) => Math.abs(closestLevel(g, want) - want);
  const best = Math.min(...gens.map(gap));
  const pool = rand() < FIT_SHARE ? gens.filter((g) => gap(g) === best) : gens;
  return pool[Math.floor(rand() * pool.length)];
}

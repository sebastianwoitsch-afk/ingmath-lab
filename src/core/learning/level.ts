/**
 * Aufgabenstufe eines Skills. Die Stabilität gibt vor, wie hoch es höchstens gehen darf;
 * hinauf geht es trotzdem nur eine Stufe je Wiederholung, nach einem Misserfolg eine hinunter.
 */
import type { DifficultyLevel, FSRSState, Rating } from './types';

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

/**
 * Leitet das FSRS-Rating automatisch aus dem Versuch ab – ohne Selbstbewertung.
 *
 *  Again: nicht gelöst ODER Stufe-3-Hinweis (Schritt wurde verraten)
 *  Hard : gelöst, aber ≥ 1 falscher Schritt, Hinweis Stufe 1–2 oder > 2,5× Erwartungszeit
 *  Easy : fehlerfrei, ohne Hinweis und ≤ 60 % der Erwartungszeit
 *  Good : sonst
 */
import type { PerformanceSignal, Rating, RatingPolicy } from '../types';

export const EASY_TIME_FACTOR = 0.6;
export const HARD_TIME_FACTOR = 2.5;

export const defaultRatingPolicy: RatingPolicy = (s: PerformanceSignal): Rating => {
  if (!s.solved || s.maxHintLevel === 3) return 1;
  const time = s.expectedDurationMs > 0 ? s.durationMs / s.expectedDurationMs : 1;
  if (s.wrongSteps > 0 || s.maxHintLevel > 0 || time > HARD_TIME_FACTOR) return 2;
  if (time <= EASY_TIME_FACTOR) return 4;
  return 3;
};

/**
 * FSRS-5 – reine Formeln (Free Spaced Repetition Scheduler, J. Ye et al.).
 * Benennung folgt der Referenzimplementierung ts-fsrs 4.x; die Tests
 * vergleichen jede Formel numerisch gegen ts-fsrs.
 */
import type { Rating } from '../types';

export const DECAY = -0.5;
export const FACTOR = 19 / 81; // so gewählt, dass R(S, S) = 0,9
export const MIN_DIFFICULTY = 1;
export const MAX_DIFFICULTY = 10;
export const MIN_STABILITY = 0.01;

type W = readonly number[];
const w = (ws: W, i: number): number => {
  const v = ws[i];
  if (v === undefined) throw new Error(`FSRS-Gewicht w${i} fehlt`);
  return v;
};

export const clampDifficulty = (d: number): number => Math.min(Math.max(d, MIN_DIFFICULTY), MAX_DIFFICULTY);
const clampStability = (s: number): number => Math.max(s, MIN_STABILITY);

/** Abrufwahrscheinlichkeit nach t Tagen bei Stabilität S. */
export const retrievability = (elapsedDays: number, stability: number): number =>
  (1 + (FACTOR * elapsedDays) / stability) ** DECAY;

/** Intervall (Tage, ungerundet), nach dem R auf requestRetention fällt. */
export const rawInterval = (stability: number, requestRetention: number): number =>
  (stability / FACTOR) * (requestRetention ** (1 / DECAY) - 1);

export const initStability = (ws: W, g: Rating): number => clampStability(w(ws, g - 1));

/** Unbegrenzte Anfangsschwierigkeit (für Mean Reversion benötigt). */
export const initDifficultyRaw = (ws: W, g: Rating): number => w(ws, 4) - Math.exp((g - 1) * w(ws, 5)) + 1;
export const initDifficulty = (ws: W, g: Rating): number => clampDifficulty(initDifficultyRaw(ws, g));

export function nextDifficulty(ws: W, d: number, g: Rating): number {
  const delta = -w(ws, 6) * (g - 3);
  const damped = d + (delta * (10 - d)) / 9; // lineare Dämpfung (FSRS-5)
  const reverted = w(ws, 7) * initDifficultyRaw(ws, 4) + (1 - w(ws, 7)) * damped; // Mean Reversion
  return clampDifficulty(reverted);
}

export function nextRecallStability(ws: W, d: number, s: number, r: number, g: Rating): number {
  const hardPenalty = g === 2 ? w(ws, 15) : 1;
  const easyBonus = g === 4 ? w(ws, 16) : 1;
  return clampStability(
    s * (1 + Math.exp(w(ws, 8)) * (11 - d) * s ** -w(ws, 9) * (Math.exp((1 - r) * w(ws, 10)) - 1) * hardPenalty * easyBonus),
  );
}

export function nextForgetStability(ws: W, d: number, s: number, r: number): number {
  return clampStability(w(ws, 11) * d ** -w(ws, 12) * ((s + 1) ** w(ws, 13) - 1) * Math.exp((1 - r) * w(ws, 14)));
}

/** Kurzzeit-Stabilität für Wiederholungen am selben Tag (FSRS-5). */
export const nextShortTermStability = (ws: W, s: number, g: Rating): number =>
  clampStability(s * Math.exp(w(ws, 17) * (g - 3 + w(ws, 18))));

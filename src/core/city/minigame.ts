/**
 * Minispiele „Wahr oder falsch“ und „Paare finden“: Eine Runde ist ein Nebenauftrag und zahlt höchstens
 * den halben Lohn der Stufe 1. Jede falsche Antwort hebt eine richtige auf, damit Raten nichts einbringt.
 * Lernstand, Nebel, Übungstage und Nebelwesen bleiben unberührt.
 */
import { accrue } from './income';
import { PRICES } from './prices';
import { dayKey } from './time';
import type { CityState, CityWorld } from './types';
import { isHalfWage, wageFor } from './wage';

export const MINI = { claims: 8, pairs: 5, minPairs: 3 } as const;

export interface MiniRound {
  /** Skills, die in der Runde vorkamen. */
  readonly skills: readonly string[];
  readonly right: number;
  readonly wrong: number;
  /** Zahl der Fragen oder Paare. */
  readonly total: number;
}

/** Voller Lohn einer Runde; wie bei Aufgaben halbiert er sich für Skills, die heute schon oft dran waren. */
export function miniWage(city: CityState, world: CityWorld, skills: readonly string[], now: number): number {
  const ids = [...new Set(skills)];
  const half = ids.length ? ids.filter((s) => isHalfWage(city, s, now)).length / ids.length : 0;
  return Math.max(1, Math.round(wageFor(city, world, 1, now) * PRICES.halfWageFactor * (1 - half * (1 - PRICES.halfWageFactor))));
}

/** Anteil des Lohns nach Abzug der Fehler, 0 bis 1. */
export const miniScore = (r: MiniRound): number => (r.total ? Math.min(1, Math.max(0, (r.right - r.wrong) / r.total)) : 0);

/** Runde abrechnen. Sie zählt für den Schutz vor Münzenjagd (je Skill einmal), aber nicht als Übungstag. */
export function payMini(city: CityState, world: CityWorld, r: MiniRound, now: number): { readonly city: CityState; readonly pay: number } {
  const c = accrue(city, world, now);
  const score = miniScore(r);
  const pay = score > 0 ? Math.max(1, Math.round(miniWage(c, world, r.skills, now) * score)) : 0;
  const day = dayKey(now);
  const skills: Record<string, number> = c.today.day === day ? { ...c.today.skills } : {};
  for (const s of new Set(r.skills)) skills[s] = (skills[s] ?? 0) + 1;
  return { pay, city: { ...c, coins: c.coins + pay, today: { day, skills } } };
}

/** Löhne, Hinweispreise und Schutz vor Münzenjagd. */
import { cityHour } from './income';
import { PRICES } from './prices';
import { dayKey } from './time';
import type { CityState, CityWorld } from './types';

/** Normaler Lohn einer Aufgabe dieser Stufe, in Münzen. */
export const wageFor = (city: CityState, world: CityWorld, level: number, now: number): number =>
  Math.max(1, Math.round(PRICES.wageHours[Math.min(5, Math.max(1, level))]! * cityHour(city, world, now)));

const countToday = (city: CityState, skillId: string, now: number): number => (city.today.day === dayKey(now) ? (city.today.skills[skillId] ?? 0) : 0);

/** Gilt für die nächste Aufgabe zu diesem Skill schon der halbe Lohn? */
export const isHalfWage = (city: CityState, skillId: string, now: number): boolean => countToday(city, skillId, now) + 1 >= PRICES.halfWageFrom;

/** Preis eines Hinweises in einem Auftrag. */
export const hintPrice = (city: CityState, world: CityWorld, taskLevel: number, hint: 1 | 2 | 3, now: number): number => Math.max(1, Math.round(PRICES.hint[hint]! * wageFor(city, world, taskLevel, now)));

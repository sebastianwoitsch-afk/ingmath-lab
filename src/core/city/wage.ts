/** Löhne, Hinweispreise und Schutz vor Münzenjagd. */
import { hintCut, halfWageFrom, orderBonus } from './bonus';
import { cityHour } from './income';
import { PRICES } from './prices';
import { dayKey } from './time';
import type { CityState, CityWorld } from './types';

/** Normaler Lohn einer Aufgabe dieser Stufe, in Münzen. */
export const wageFor = (city: CityState, world: CityWorld, level: number, now: number): number =>
  Math.max(1, Math.round(PRICES.wageHours[Math.min(5, Math.max(1, level))]! * cityHour(city, world, now)));

/** Lohn einer Aufgabe in einem Auftrag, mit Eisenbrücke und Forschung. */
export const orderWage = (city: CityState, world: CityWorld, level: number, now: number, kind: 'small' | 'build'): number => Math.max(1, Math.round(wageFor(city, world, level, now) * orderBonus(city, kind)));

const countToday = (city: CityState, skillId: string, now: number): number => (city.today.day === dayKey(now) ? (city.today.skills[skillId] ?? 0) : 0);

/** Gilt für die nächste Aufgabe zu diesem Skill schon der halbe Lohn? */
export const isHalfWage = (city: CityState, skillId: string, now: number): boolean => countToday(city, skillId, now) + 1 >= halfWageFrom(city);

/** Preis eines Hinweises in einem Auftrag. */
export const hintPrice = (city: CityState, world: CityWorld, taskLevel: number, hint: 1 | 2 | 3, now: number): number => Math.max(1, Math.round(PRICES.hint[hint]! * wageFor(city, world, taskLevel, now) * (1 - hintCut(city))));

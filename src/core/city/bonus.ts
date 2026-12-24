/** Alle dauerhaften Vorteile aus Wahrzeichen und Universität an einer Stelle. */
import { LANDMARK, PRICES, STAGE, TRIP, type Age } from './prices';
import { weekKey } from './time';
import type { CityState } from './types';

/** Steht das Wahrzeichen dieses Zeitalters ganz? */
export const landmarkDone = (city: CityState, age: Age): boolean => (city.landmarks?.[age] ?? 0) >= LANDMARK.parts;
/** Ist dieser Weg gerade erforscht? */
export const hasResearch = (city: CityState, id: string): boolean => Object.values(city.research ?? {}).includes(id);

const when = (yes: boolean, n: number): number => (yes ? n : 0);

export const storageHours = (city: CityState): number => PRICES.storageHours + when(landmarkDone(city, 0), LANDMARK.storageHours) + when(hasResearch(city, 'granary'), 12) + when(hasResearch(city, 'caravanserai'), 12);
export const chainBonus = (city: CityState): number => (landmarkDone(city, 5) ? LANDMARK.chainBonus : PRICES.chainBonus);
export const incomeBonus = (city: CityState): number => when(hasResearch(city, 'steam'), 0.05);

export const researchCut = (city: CityState): number => when(landmarkDone(city, 1), LANDMARK.researchCut);
/** Haus der Weisheit gilt für das ganze Archiv: Schemata und Hinweise. Mehrere Rabatte werden nacheinander abgezogen. */
const archive = (city: CityState): number => 1 - when(landmarkDone(city, 2), LANDMARK.archiveCut);
export const schemeCut = (city: CityState): number => 1 - archive(city) * (1 - when(hasResearch(city, 'scribes'), 0.1));
export const hintCut = (city: CityState): number => 1 - archive(city) * (1 - when(hasResearch(city, 'signs'), 0.1)) * (1 - when(hasResearch(city, 'encyclopedia'), 0.1));
export const insuranceCut = (city: CityState): number => when(hasResearch(city, 'actuary'), 0.2);
export const gearCut = (city: CityState): number => when(hasResearch(city, 'provisions'), 0.1);
export const buildCut = (city: CityState, level: number): number => when(level <= 3 && hasResearch(city, 'masons'), 0.1) + when(level >= 4 && hasResearch(city, 'crane'), 0.1) + when(hasResearch(city, 'printing'), 0.1);

/** Lohnbonus für Aufträge. Er zählt nicht zum Deckel für das stündliche Einkommen. */
export const orderBonus = (city: CityState, kind: 'small' | 'build'): number => 1 + when(landmarkDone(city, 4), LANDMARK.orderBonus) + when(kind === 'small' && hasResearch(city, 'payroll'), 0.1);
export const masterFactor = (city: CityState): number => PRICES.masterBonus + when(hasResearch(city, 'academy'), 0.05);
export const finishFactor = (city: CityState): number => PRICES.finishBonusWages + when(hasResearch(city, 'piecework'), 0.5);
export const creatureHours = (city: CityState): number => PRICES.creatureHours + when(hasResearch(city, 'fables'), 1);
export const halfWageFrom = (city: CityState): number => PRICES.halfWageFrom + when(hasResearch(city, 'astrolabe'), STAGE.tasks);
export const tripsPerWeek = (city: CityState): number => TRIP.perWeek + when(hasResearch(city, 'radio'), 1);
/** „Dritter Versuch“: einmal je Woche, nur in einer Abnahme. */
export const thirdTryOpen = (city: CityState, now: number): boolean => hasResearch(city, 'third-try') && city.thirdTry !== weekKey(now);

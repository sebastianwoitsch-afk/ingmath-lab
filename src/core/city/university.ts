/** Universität: in jedem Zeitalter einer von drei Wegen, Umlernen einmal je Woche. */
import { researchCut } from './bonus';
import { accrue, cityHour } from './income';
import { PRICES, type Age } from './prices';
import { weekKey } from './time';
import type { CityState, CityWorld } from './types';

export interface ResearchPath {
  readonly id: string;
  readonly age: Age;
  readonly icon: string;
  readonly title: string;
  readonly effect: string;
}

const p = (age: Age, id: string, icon: string, title: string, effect: string): ResearchPath => ({ id, age, icon, title, effect });

export const RESEARCH: readonly ResearchPath[] = [
  p(0, 'granary', '🌾', 'Zweiter Kornspeicher', 'Das Lager fasst 12 Stunden mehr.'),
  p(0, 'signs', '🪧', 'Zeichen im Ton', 'Hinweise in Aufträgen kosten 10 % weniger.'),
  p(0, 'provisions', '🎒', 'Reiseproviant', 'Ausrüstung für Expeditionen kostet 10 % weniger.'),
  p(1, 'academy', '🏺', 'Akademie', 'Der Meisterbonus steigt von 25 auf 30 %.'),
  p(1, 'masons', '🧱', 'Steinmetzschule', 'Ausbauten bis Stufe 3 kosten 10 % weniger.'),
  p(1, 'fables', '📖', 'Fabelkunde', 'Ein gefangenes Nebelwesen bringt 3 statt 2 Stadtstunden.'),
  p(2, 'scribes', '🖋️', 'Abschreibstube', 'Schemata kosten 10 % weniger.'),
  p(2, 'astrolabe', '🧿', 'Astrolabium', 'Halber Lohn gilt erst ab der siebten statt der vierten Aufgabe zum selben Skill am Tag.'),
  p(2, 'caravanserai', '🐪', 'Karawanenlager', 'Das Lager fasst 12 Stunden mehr.'),
  p(3, 'third-try', '🎯', 'Dritter Versuch', 'Einmal pro Woche hast du bei einer Aufgabe einer Abnahme drei statt zwei Versuche.'),
  p(3, 'actuary', '☂️', 'Versicherungslehre', 'Versicherungen kosten 20 % weniger.'),
  p(3, 'encyclopedia', '📚', 'Enzyklopädie', 'Hinweise in Aufträgen kosten 10 % weniger.'),
  p(4, 'steam', '♨️', 'Dampfkraft', 'Alle Häuser verdienen 5 % mehr je Stunde.'),
  p(4, 'crane', '🏗️', 'Baukran', 'Ausbauten auf Stufe 4 und 5 kosten 10 % weniger.'),
  p(4, 'piecework', '⏱️', 'Akkordlohn', 'Der Abschlussbonus beträgt 1½ statt 1 Aufgabenlohn.'),
  p(5, 'radio', '📡', 'Funknetz', 'Drei statt zwei Expeditionen pro Woche.'),
  p(5, 'payroll', '🧮', 'Lohnrechner', '10 % mehr Lohn bei Kleinaufträgen.'),
  p(5, 'printing', '🖨️', '3D-Druck', 'Alle Ausbauten kosten 10 % weniger.'),
];

export const pathsOf = (age: Age): readonly ResearchPath[] => RESEARCH.filter((r) => r.age === age);
export const pathById = (id: string): ResearchPath | undefined => RESEARCH.find((r) => r.id === id);

/** Rabatt durch ausprobierte Labs, z. B. 0,22 bei 22 Labs. */
export const labCut = (world: CityWorld): number => Math.min(0.5, (world.labs ?? 0) * PRICES.labDiscount);

export const researchCost = (city: CityState, world: CityWorld, age: Age): number => Math.round(PRICES.research[age]! * (1 - labCut(world)) * (1 - researchCut(city)));
export const relearnCost = (city: CityState, world: CityWorld, now: number): number => Math.round(PRICES.relearnHours * cityHour(city, world, now));
export const canRelearn = (city: CityState, now: number): boolean => city.relearnWeek !== weekKey(now);

/** Erforscht einen Weg; ist in diesem Zeitalter schon einer gewählt, wird umgelernt. */
export function learnPath(city: CityState, world: CityWorld, id: string, now: number): CityState {
  const path = pathById(id);
  if (!path || path.age > city.age || city.research?.[path.age] === id) return city;
  const change = city.research?.[path.age] !== undefined;
  if (change && !canRelearn(city, now)) return city;
  const cost = change ? relearnCost(city, world, now) : researchCost(city, world, path.age);
  if (city.coins < cost) return city;
  const c = accrue(city, world, now); // Lager und Einkommen gelten bis hierher nach dem alten Stand
  return { ...c, coins: c.coins - cost, research: { ...c.research, [path.age]: id }, ...(change ? { relearnWeek: weekKey(now) } : {}) };
}

/** Wann ein Lab als ausprobiert zählt. */
export const LAB_TRY = { seconds: 30, settings: 3 } as const;

/** Blaupausen und Wahrzeichen. */
import { landmarkDone } from './bonus';
import { accrue, fogStart } from './income';
import { BLUEPRINT, HOUR_MS, LANDMARK, PRICES, type Age } from './prices';
import { dayKey, ms, weekKey } from './time';
import type { CityState, CityWorld } from './types';

export interface LandmarkInfo {
  readonly age: Age;
  readonly name: string;
  readonly benefit: string;
  readonly fact: string;
  /** Die 8 Teile in Baureihenfolge. */
  readonly parts: readonly string[];
}

export const LANDMARKS: readonly LandmarkInfo[] = [
  { age: 0, name: 'Tontafelhaus', benefit: 'Das Lager fasst 12 Stunden mehr.', fact: 'In babylonischen Schreibschulen übten Schüler das Einmaleins auf feuchten Tontafeln.', parts: ['Ziegelsockel', 'Südflügel', 'Nordflügel', 'Eingangshof', 'Schreibersaal', 'Dachterrasse', 'Tafelregale', 'Stufenturm'] },
  { age: 1, name: 'Säulenhalle', benefit: 'Forschung kostet 10 % weniger.', fact: 'Die Stoiker heißen nach ihrem Treffpunkt: Stoa ist das griechische Wort für Säulenhalle.', parts: ['Stufenbau', 'Rückwand', 'Hintere Säulen', 'Vordere Säulen', 'Gebälk', 'Ziegeldach', 'Giebelfeld', 'Eulenstatue'] },
  { age: 2, name: 'Haus der Weisheit', benefit: 'Das Archiv ist 15 % günstiger, Schemata wie Hinweise.', fact: 'In Bagdad übersetzten Gelehrte griechische und indische Werke ins Arabische.', parts: ['Grundmauer', 'Lesesaal', 'Übersetzerflügel', 'Torbogen', 'Tambour', 'Große Kuppel', 'Kleine Kuppeln', 'Minarett'] },
  { age: 3, name: 'Sternwarte', benefit: 'Du siehst, welche Häuser in den nächsten 3 Tagen in den Nebel geraten.', fact: 'Astronomen gehörten zu den Ersten, die mit Logarithmen rechneten.', parts: ['Fundament', 'Unterbau', 'Treppe', 'Rundturm', 'Rundgang', 'Kuppel', 'Fernrohr', 'Wetterfahne'] },
  { age: 4, name: 'Eisenbrücke', benefit: '10 % mehr Lohn bei Klein- und Bauaufträgen.', fact: 'Die erste große Brücke aus Gusseisen steht seit 1779 in England über dem Severn.', parts: ['Linkes Widerlager', 'Rechtes Widerlager', 'Hinterer Bogen', 'Vorderer Bogen', 'Streben', 'Fahrbahn', 'Geländer', 'Laternen'] },
  { age: 5, name: 'Rechenzentrum', benefit: 'Der Kettenbonus steigt von 15 auf 20 %.', fact: 'Alles darin besteht aus Nullen und Einsen, genau wie im Botenviertel.', parts: ['Bodenplatte', 'Serverhalle', 'Glasfront', 'Zweites Stockwerk', 'Kühltürme', 'Solardach', 'Antennenmast', 'Lichtband'] },
];

/** Preis des nächsten Teils; die 8 Teile ergeben zusammen genau den Preis des Wahrzeichens. */
export const partCost = (age: Age, part: number): number => Math.round(PRICES.landmark[age]! * (PRICES.landmarkShare[part] ?? 0));

export interface PartCheck {
  readonly built: number;
  readonly done: boolean;
  readonly locked: boolean;
  readonly cost: number;
  readonly missingCoins: number;
  readonly missingPrint: boolean;
  readonly ok: boolean;
}

export function partCheck(city: CityState, age: Age): PartCheck {
  const built = city.landmarks?.[age] ?? 0;
  const done = landmarkDone(city, age);
  const locked = city.age < age;
  const cost = done ? 0 : partCost(age, built);
  const missingCoins = Math.max(0, cost - city.coins);
  const missingPrint = !(city.blueprints ?? 0);
  return { built, done, locked, cost, missingCoins, missingPrint, ok: !done && !locked && !missingCoins && !missingPrint };
}

export function buildPart(city: CityState, world: CityWorld, age: Age, now: number): CityState {
  const p = partCheck(city, age);
  if (!p.ok) return city;
  const c = accrue(city, world, now); // der letzte Teil kann Lager und Einkommen ändern
  return { ...c, coins: c.coins - p.cost, blueprints: (c.blueprints ?? 0) - 1, landmarks: { ...c.landmarks, [age]: p.built + 1 } };
}

const addPrints = (city: CityState, n: number): CityState => (n ? { ...city, blueprints: (city.blueprints ?? 0) + n } : city);

/** Zwei Blaupausen je erreichtem Zeitalter, auch nachträglich für früher bestandene Prüfungen. */
export function creditAges(city: CityState): { readonly city: CityState; readonly prints: number } {
  const have = city.printedAges ?? [];
  const open = Array.from({ length: city.age }, (_, i) => i + 1).filter((a) => !have.includes(a));
  if (!open.length) return { city, prints: 0 };
  const prints = open.length * BLUEPRINT.age;
  return { prints, city: { ...addPrints(city, prints), printedAges: [...have, ...open] } };
}

/** Eine wiederholte Gesetzeskarte. Nur fällige zählen, jede höchstens einmal am Tag. */
export function noteLawCard(city: CityState, lawId: string, due: boolean, now: number): { readonly city: CityState; readonly prints: number } {
  const day = dayKey(now);
  const ids = city.lawCards?.day === day ? city.lawCards.ids : [];
  if (!due || ids.includes(lawId)) return { city, prints: 0 };
  const count = (city.lawCards?.count ?? 0) + 1;
  const prints = count >= BLUEPRINT.lawCards ? 1 : 0;
  return { prints, city: { ...addPrints(city, prints), lawCards: { count: prints ? 0 : count, day, ids: [...ids, lawId] } } };
}

export const inspectionPrints = (percent: number): number => BLUEPRINT.inspection + (percent >= BLUEPRINT.inspectionGood ? 1 : 0) + (percent >= BLUEPRINT.inspectionVeryGood ? 1 : 0);
export const inspectionOpen = (city: CityState, now: number): boolean => city.inspection?.week !== weekKey(now);

export interface InspectionAnswer {
  /** null = übersprungen oder Zeit abgelaufen */
  readonly solved: boolean | null;
  readonly ms: number;
  /** Bewusst übersprungen (nicht: Zeit abgelaufen). */
  readonly skipped?: boolean;
}

/** Bearbeitet heißt: gelöst oder mindestens eine Minute versucht. Wer an einer Aufgabe scheitert, hat trotzdem durchgehalten. */
const tried = (a: InspectionAnswer): boolean => a.solved !== null || a.ms >= BLUEPRINT.inspectionTryMs;

/** Durchgehalten: nicht vorzeitig abgegeben, etwas bearbeitet und höchstens die Hälfte einfach übersprungen. */
export const inspectionHeld = (answers: readonly InspectionAnswer[], early: boolean): boolean => !early && answers.some(tried) && answers.filter((a) => a.skipped && !tried(a)).length <= answers.length / 2;

/** Belohnt höchstens einmal je Woche, und nur wer durchgehalten hat. */
export function noteInspection(city: CityState, held: boolean, percent: number, now: number): { readonly city: CityState; readonly prints: number } {
  if (!held || !inspectionOpen(city, now)) return { city, prints: 0 };
  const prints = inspectionPrints(percent);
  const old = city.inspection;
  return { prints, city: { ...addPrints(city, prints), inspection: { week: weekKey(now), at: ms(now), percent, best: Math.max(percent, old?.best ?? 0), count: (old?.count ?? 0) + 1 } } };
}

/** Sternwarte: Häuser, die in den nächsten Tagen in dichten Nebel geraten, das früheste zuerst. */
export function fogForecast(city: CityState, world: CityWorld, now: number): readonly { readonly id: string; readonly at: number }[] {
  if (!landmarkDone(city, 3)) return [];
  const until = now + LANDMARK.forecastDays * 24 * HOUR_MS;
  return Object.keys(city.houses)
    .flatMap((id) => {
      const s = world.daily(id) ? world.state(id) : undefined;
      if (!s || s.phase === 'new') return [];
      const at = fogStart(s.due);
      return at > now && at <= until ? [{ id, at }] : [];
    })
    .sort((a, b) => a.at - b.at);
}

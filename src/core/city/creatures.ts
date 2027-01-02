/** Nebelwesen: auftauchen, treffen, fangen, ausbüxen. */
import { creatureHours } from './bonus';
import { CREATURES, creatureById, isGiant } from './bestiary';
import { cityHour } from './income';
import { CREATURE } from './prices';
import { dayKey, ms, weekKey } from './time';
import type { CityState, CityWorld, CreatureState } from './types';

/** Wesen, die gerade auf einem Haus der täglichen Übung sitzen. Bei herausgenommenen Skills ziehen sie sich zurück. */
export const creaturesInTown = (city: CityState, world: CityWorld): readonly { readonly id: string; readonly at: string; readonly state: CreatureState }[] =>
  Object.entries(city.creatures ?? {}).flatMap(([id, state]) => (state.at && !state.waiting && world.daily(state.at) && creatureById(id) ? [{ id, at: state.at, state }] : []));

const freeSeats = (city: CityState, world: CityWorld): number => CREATURE.max - creaturesInTown(city, world).length;

const put = (city: CityState, id: string, s: CreatureState): CityState => ({ ...city, creatures: { ...city.creatures, [id]: s } });

/** Setzt ein Wesen auf ein Haus; ist die Stadt voll, wartet es im Nebel. */
function settle(city: CityState, world: CityWorld, id: string, at: string, now: number): CityState {
  const { waiting: _w, ...old } = city.creatures?.[id] ?? { seen: ms(now), hits: 0 };
  return put(city, id, { ...old, at, hits: 0, ...(freeSeats(city, world) > 0 ? {} : { waiting: true }) });
}

const hash = (s: string): number => [...s].reduce((h, ch) => Math.imul(h ^ ch.charCodeAt(0), 0x01000193) >>> 0, 0x811c9dc5);

/** Haus für ein Wesen: am liebsten eines, das schon steht. */
const lairOf = (city: CityState, world: CityWorld, id: string, seed: string): string | undefined => {
  const all = world.lairs?.(id) ?? [];
  const built = all.filter((s) => city.houses[s]);
  const pool = built.length ? built : all;
  return pool.length ? pool[hash(seed + id) % pool.length] : undefined;
};

/**
 * Beim Öffnen der Stadt: Anfangsbesetzung aus den häufigsten Fehlern, zwei neue Wesen je Woche
 * (das zweite ab Donnerstag) und Nachrücken aus dem Nebel.
 */
export function tickCreatures(city: CityState, world: CityWorld, recent: readonly string[], now: number): CityState {
  let c = city;
  if (!c.creatures) {
    c = { ...c, creatures: {} };
    let left: number = CREATURE.starters;
    for (const id of recent) {
      const at = left > 0 && creatureById(id) ? lairOf(c, world, id, 'start') : undefined;
      if (!at) continue;
      c = settle(c, world, id, at, now);
      left--;
    }
  }
  const week = weekKey(now);
  let count = c.spawn?.week === week ? c.spawn.count : 0;
  const due = (new Date(now).getDay() + 6) % 7 >= 3 ? CREATURE.perWeek : 1;
  while (count < due) {
    count++;
    // Noch nie gesehene zuerst; gefangene kommen nur durch eigene Fehler zurück
    const pool = CREATURES.filter((x) => !c.creatures?.[x.id] && (world.lairs?.(x.id).length ?? 0) > 0);
    const pick = pool.length ? pool[hash(`${week}/${count}`) % pool.length]! : undefined;
    const at = pick && lairOf(c, world, pick.id, week);
    if (pick && at) c = settle(c, world, pick.id, at, now);
  }
  if (c.spawn?.week !== week || c.spawn.count !== count) c = { ...c, spawn: { week, count } };
  return promote(c, world);
}

/** Lässt wartende Wesen nachrücken, solange Platz ist. */
function promote(city: CityState, world: CityWorld): CityState {
  let c = city;
  for (const [id, s] of Object.entries(c.creatures ?? {})) {
    if (!s.waiting || !s.at || !world.daily(s.at) || freeSeats(c, world) <= 0) continue;
    const { waiting: _w, ...rest } = s;
    c = put(c, id, rest);
  }
  return c;
}

export interface CreatureEvent {
  readonly id: string;
  readonly kind: 'appeared' | 'hit' | 'slip' | 'caught' | 'gold' | 'escaped';
  readonly hits: number;
  readonly coins?: number;
}

export interface CreatureTask {
  readonly skillId: string;
  /** Erkannte eigene Fehler. */
  readonly slips: readonly string[];
  /** Fehler, die in dieser Aufgabe möglich waren (nur bei gelösten Aufgaben ohne „Nächste Zeile“). */
  readonly dodged: readonly string[];
}

/** Eine gewertete Aufgabe: Treffer und Fehler verbuchen. */
export function creatureTask(city: CityState, world: CityWorld, t: CreatureTask, now: number): { readonly city: CityState; readonly events: readonly CreatureEvent[] } {
  if (!city.creatures) return { city, events: [] };
  let c = city;
  const events: CreatureEvent[] = [];
  const day = dayKey(now);
  const present = new Set(creaturesInTown(city, world).map((x) => x.id));

  for (const id of new Set(t.slips)) {
    if (!creatureById(id)) continue;
    const old: CreatureState = c.creatures![id] ?? { seen: ms(now), hits: 0 };
    const slips = [...(old.slips ?? []).filter((at) => now - at < CREATURE.escapeDays * 86_400_000), ms(now)];
    const s: CreatureState = { ...old, slips, total: (old.total ?? 0) + 1 };
    if (present.has(id)) {
      c = put(c, id, { ...s, hits: Math.max(0, s.hits - 1) });
      events.push({ id, kind: 'slip', hits: Math.max(0, s.hits - 1) });
    } else if (s.caught && !s.at) {
      if (slips.length < CREATURE.escapeSlips) c = put(c, id, s);
      else {
        c = settle(put(c, id, { ...s, slips: [] }), world, id, t.skillId, now);
        events.push({ id, kind: 'escaped', hits: 0 });
      }
    } else if (s.at) c = put(c, id, s);
    else {
      c = settle(put(c, id, s), world, id, t.skillId, now);
      if (!c.creatures![id]!.waiting) events.push({ id, kind: 'appeared', hits: 0 });
    }
  }

  for (const id of new Set(t.dodged)) {
    if (!present.has(id) || t.slips.includes(id)) continue;
    const s = c.creatures![id]!;
    const today = s.day === day ? (s.dayHits ?? 0) : 0;
    if (today >= CREATURE.hitsPerDay) continue;
    const hits = s.hits + 1;
    if (hits < CREATURE.hits) {
      c = put(c, id, { ...s, hits, day, dayHits: today + 1 });
      events.push({ id, kind: 'hit', hits });
      continue;
    }
    const { at: _a, ...gone } = s;
    if (s.caught) {
      c = put(c, id, { ...gone, hits: 0, day, dayHits: today + 1, slips: [], gold: s.gold ?? ms(now) });
      events.push({ id, kind: 'gold', hits });
    } else {
      const coins = Math.max(1, Math.round(creatureHours(c) * cityHour(c, world, now)));
      c = put({ ...c, coins: c.coins + coins }, id, { ...gone, hits: 0, day, dayHits: today + 1, slips: [], caught: ms(now), ...(isGiant(id) ? { big: ms(now) } : {}) });
      events.push({ id, kind: 'caught', hits, coins });
    }
  }
  return { city: promote(c, world), events };
}

export const caughtCount = (city: CityState): number => Object.values(city.creatures ?? {}).filter((s) => s.caught).length;

/** Statue eines Viertels: das frechste Wesen, sobald alle seiner Seite gefangen sind. */
export function statueOf(city: CityState, home: string): string | undefined {
  const all = CREATURES.filter((x) => x.home === home && !isGiant(x.id));
  if (!all.length || !all.every((x) => city.creatures?.[x.id]?.caught)) return undefined;
  return [...all].sort((a, b) => (city.creatures![b.id]!.total ?? 0) - (city.creatures![a.id]!.total ?? 0))[0]!.id;
}

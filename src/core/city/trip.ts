/** Expedition in den Nebel: drei Stationen, Truhen mit vorher bekanntem Inhalt, Rabatte. */
import type { SkillId } from '../ids';
import { gearCut, tripsPerWeek } from './bonus';
import { cityHour } from './income';
import { CHEST_DECOR, RARE_DECOR, RARE_ROOFS, addStock } from './design';
import { FINDS, PAGES, nextFind, setOf, type MuseumSet } from './museum';
import { TRIP, VOUCHER_HOURS } from './prices';
import { SCHEMES, schemeById } from './schemes';
import { ms, weekKey } from './time';
import type { CityState, CityWorld, Gear, Voucher } from './types';

export const STATIONS = ['Waldrand', 'Ruine', 'Herz des Nebels'] as const;

export type Reward =
  | { readonly kind: 'decor'; readonly id: string }
  | { readonly kind: 'roof'; readonly id: string }
  | { readonly kind: 'voucher'; readonly percent: number; readonly coins: number }
  | { readonly kind: 'coins'; readonly coins: number }
  | { readonly kind: 'find'; readonly id: string };

export interface ChestResult {
  readonly reward: Reward;
  /** Nummer der gefundenen Chronik-Seite (ab 1). */
  readonly page?: number;
  readonly set?: MuseumSet;
  /** Expedition zu Ende. */
  readonly last: boolean;
}

const ownsAll = (city: CityState): boolean => SCHEMES.every((s) => schemeById(s.id)!.price === 0 || city.schemes?.[s.id] !== undefined);
const rareDecor = (city: CityState): Reward => ({ kind: 'decor', id: RARE_DECOR[(city.chestRare ?? 0) % RARE_DECOR.length]!.id });

function voucher(city: CityState, world: CityWorld, percent: number, now: number): Reward {
  const coins = Math.max(1, Math.round(VOUCHER_HOURS[percent]! * cityHour(city, world, now)));
  return ownsAll(city) ? { kind: 'coins', coins } : { kind: 'voucher', percent, coins };
}

/** Inhalt der Truhe an einer Station. Er steht vorher fest und wird so auch angezeigt. */
export function chestAt(city: CityState, world: CityWorld, gear: Gear, stage: number, now: number): Reward {
  if (stage === 0) return { kind: 'decor', id: CHEST_DECOR[(city.chestDecor ?? 0) % CHEST_DECOR.length]!.id };
  if (stage === 1) return voucher(city, world, gear === 12 ? 25 : 10, now);
  if (gear === 8) return voucher(city, world, 50, now);
  if (gear === 4) {
    const roof = RARE_ROOFS.find((r) => !city.roofs?.includes(r.id));
    return roof ? { kind: 'roof', id: roof.id } : rareDecor(city);
  }
  const find = nextFind(city);
  return find ? { kind: 'find', id: find.id } : rareDecor(city);
}

export const gearCost = (city: CityState, world: CityWorld, gear: Gear, now: number): number => Math.round(gear * cityHour(city, world, now) * (1 - gearCut(city)));
export const tripsLeft = (city: CityState, now: number): number => Math.max(0, tripsPerWeek(city) - (city.trips?.week === weekKey(now) ? city.trips.count : 0));

/** Häuser, die gebaut und in der täglichen Übung sind. */
const houses = (city: CityState, world: CityWorld): number => world.skills.filter((s) => city.houses[s.id] && world.daily(s.id)).length;
export const tripReady = (city: CityState, world: CityWorld): boolean => houses(city, world) >= TRIP.minHouses;

export function startTrip(city: CityState, world: CityWorld, gear: Gear, now: number): CityState {
  const cost = gearCost(city, world, gear, now);
  if (city.trip || !tripsLeft(city, now) || !tripReady(city, world) || city.coins < cost) return city;
  const week = weekKey(now);
  const count = (city.trips?.week === week ? city.trips.count : 0) + 1;
  return { ...city, coins: city.coins - cost, trip: { id: `${week}/${count}/${now}`, gear, done: 0, used: [] }, trips: { week, count } };
}

/** Öffnet die Truhe der aktuellen Station; mit drei richtigen liegt eine Chronik-Seite dabei. */
export function openChest(city: CityState, world: CityWorld, used: readonly SkillId[], perfect: boolean, now: number): { readonly city: CityState; readonly chest: ChestResult } {
  const trip = city.trip!;
  const reward = chestAt(city, world, trip.gear, trip.done, now);
  const last = trip.done + 1 >= TRIP.stages;
  const { trip: _t, ...rest } = city;
  let c: CityState = last ? rest : { ...city, trip: { ...trip, done: trip.done + 1, used: [...trip.used, ...used] } };
  let set: MuseumSet | undefined;
  if (reward.kind === 'decor') {
    const rare = RARE_DECOR.some((d) => d.id === reward.id);
    c = { ...addStock(c, reward.id, 1), ...(rare ? { chestRare: (c.chestRare ?? 0) + 1 } : { chestDecor: (c.chestDecor ?? 0) + 1 }) };
  } else if (reward.kind === 'roof') c = { ...c, roofs: [...(c.roofs ?? []), reward.id] };
  else if (reward.kind === 'voucher') c = { ...c, vouchers: [...(c.vouchers ?? []), { percent: reward.percent, coins: reward.coins }] };
  else if (reward.kind === 'coins') c = { ...c, coins: c.coins + reward.coins };
  else {
    c = { ...c, finds: { ...c.finds, [reward.id]: ms(now) } };
    const s = setOf(reward.id);
    if (s && FINDS.filter((f) => f.set === s.id).every((f) => c.finds![f.id] !== undefined)) set = s;
  }
  const pages = c.pages ?? 0;
  const page = perfect && pages < PAGES.length ? pages + 1 : undefined;
  if (page) c = { ...c, pages: page };
  return { city: c, chest: { reward, last, ...(page ? { page } : {}), ...(set ? { set } : {}) } };
}

/** Rabatt gegen Münzen tauschen. Der Betrag steht seit dem Fund fest, Liegenlassen lohnt also nicht. */
export function cashVoucher(city: CityState, v: Voucher): CityState {
  const list = city.vouchers ?? [];
  const k = list.findIndex((x) => x.percent === v.percent && x.coins === v.coins);
  return k < 0 ? city : { ...city, coins: city.coins + v.coins, vouchers: list.filter((_, i) => i !== k) };
}

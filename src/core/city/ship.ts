/** Handelsschiff am Kontor: zweimal je Woche drei Angebote, eines günstig, eines zu teuer. */
import { hintCut, insuranceCut } from './bonus';
import { SHOP_DECOR, addStock, decorById } from './design';
import { cityHour } from './income';
import { PRICES, SHIP } from './prices';
import { hash, seeded } from './seed';
import { startOfDay, weekKey } from './time';
import type { CityState, CityWorld, PassKind } from './types';

export interface Ship {
  readonly id: string;
  /** Legt zu diesem Zeitpunkt ab. */
  readonly leaves: number;
}

/** Montag bis Mittwoch liegt das eine Schiff da, Donnerstag bis Sonntag das andere. */
export function shipAt(now: number): Ship {
  const d = new Date(startOfDay(now));
  const day = (d.getDay() + 6) % 7; // Montag = 0
  const first = day < 3;
  d.setDate(d.getDate() + (first ? 3 : 7) - day);
  return { id: `${weekKey(now)}/${first ? 'a' : 'b'}`, leaves: d.getTime() };
}

export type Ware = { readonly kind: PassKind; readonly level: number } | { readonly kind: 'decor'; readonly id: string };

export interface ShipOffer {
  readonly ware: Ware;
  readonly count: number;
  /** Normaler Preis für ein Stück. */
  readonly unit: number;
  readonly price: number;
  readonly deal: 'cheap' | 'normal' | 'dear';
}

const NAMES = ['Die Gute Hoffnung', 'Die Schnelle Primzahl', 'Die Runde Null', 'Die Große Wurzel', 'Die Treue Hypotenuse', 'Der Flinke Nenner'] as const;
export const shipName = (ship: Ship): string => NAMES[hash(ship.id) % NAMES.length]!;

const topLevel = (city: CityState): number => Object.values(city.houses).reduce((m, h) => Math.max(m, h.level), 1);

function unitPrice(city: CityState, world: CityWorld, w: Ware, now: number): number {
  const hour = cityHour(city, world, now);
  if (w.kind === 'decor') return Math.max(2, Math.round((decorById(w.id)?.hours ?? 1) * hour));
  const wage = PRICES.wageHours[w.level]! * hour;
  const part = w.kind === 'insurance' ? PRICES.insuranceWages * (1 - insuranceCut(city)) : PRICES.hint[Number(w.kind[4])]! * (1 - hintCut(city));
  return Math.max(2, Math.round(wage * part));
}

/** Angebote des Schiffs. Sorten, Mengen und Faktoren stehen fest, die Preise wachsen mit der Stadt mit. */
export function shipOffers(city: CityState, world: CityWorld, now: number): readonly ShipOffer[] {
  const rng = seeded(`ship/${shipAt(now).id}`);
  const top = topLevel(city);
  // Ein Hinweis-Paket ist immer dabei; Versicherungen erst, wenn ein Haus überhaupt fallen kann
  const kinds = rng.shuffle<PassKind | 'decor'>(['hint1', 'hint2', 'hint3', 'insurance', 'decor']);
  const wanted = kinds.filter((k) => k !== 'insurance' || top >= 2).slice(0, 3);
  const deals = rng.shuffle(['cheap', 'normal', 'dear'] as const);
  return wanted.map((kind, i) => {
    const ware: Ware = kind === 'decor' ? { kind, id: rng.pick(SHOP_DECOR.filter((d) => (d.hours ?? 0) <= 2)).id } : { kind, level: Math.max(kind === 'insurance' ? 2 : 1, top - rng.int(0, 1)) };
    const count = rng.int(2, 4);
    const deal = deals[i]!;
    const factor = rng.pick<number>(SHIP[deal]);
    const unit = unitPrice(city, world, ware, now);
    const full = unit * count;
    // Bei kleinen Beträgen darf das Runden das Urteil nicht umdrehen
    const price = deal === 'cheap' ? Math.min(full - 1, Math.round(full * factor)) : deal === 'dear' ? Math.max(full + 1, Math.round(full * factor)) : Math.round(full * factor);
    return { ware, count, unit, price, deal };
  });
}

export const passesOf = (city: CityState, kind: PassKind): readonly number[] => city.passes?.[kind] ?? [];
export const addPass = (city: CityState, kind: PassKind, level: number, count = 1): CityState => ({ ...city, passes: { ...city.passes, [kind]: [...passesOf(city, kind), ...Array.from({ length: count }, () => level)].sort((a, b) => a - b) } });
export function dropPass(city: CityState, kind: PassKind, level: number): CityState {
  const list = [...passesOf(city, kind)];
  const k = list.indexOf(level);
  if (k < 0) return city;
  list.splice(k, 1);
  return { ...city, passes: { ...city.passes, [kind]: list } };
}
/** Kleinster Schein, der für diese Stufe reicht. */
export const bestPass = (city: CityState, kind: PassKind, level: number): number | undefined => passesOf(city, kind).find((l) => l >= level);

export const isBought = (city: CityState, index: number, now: number): boolean => city.ship?.id === shipAt(now).id && city.ship.bought.includes(index);
/** Passt die Menge noch ins Lager? Schmuck hat dort immer Platz. */
export const fits = (city: CityState, o: ShipOffer): boolean => o.ware.kind === 'decor' || passesOf(city, o.ware.kind).length + o.count <= SHIP.slots;

export function buyOffer(city: CityState, world: CityWorld, index: number, now: number): CityState {
  const o = shipOffers(city, world, now)[index];
  if (!o || isBought(city, index, now) || !fits(city, o) || city.coins < o.price) return city;
  const id = shipAt(now).id;
  const paid: CityState = { ...city, coins: city.coins - o.price, ship: { id, bought: [...(city.ship?.id === id ? city.ship.bought : []), index] } };
  return o.ware.kind === 'decor' ? addStock(paid, o.ware.id, o.count) : addPass(paid, o.ware.kind, o.ware.level, o.count);
}

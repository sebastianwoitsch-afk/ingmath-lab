/** Gestaltung: Farben, Dächer, Schmuck und Umziehen. Alles nur fürs Auge, ohne Rechenvorteil. */
import { cityHour } from './income';
import { PRICES } from './prices';
import type { CityState, CityWorld, HouseLook } from './types';

export interface Paint {
  readonly id: string;
  readonly name: string;
  readonly color: string;
}

export const WALLS: readonly Paint[] = [
  { id: 'white', name: 'Kalkweiß', color: '#f3efe6' },
  { id: 'rose', name: 'Rosé', color: '#e8b7b0' },
  { id: 'sky', name: 'Himmelblau', color: '#a9cbe6' },
  { id: 'mint', name: 'Mint', color: '#b4dcc4' },
  { id: 'sun', name: 'Sonnengelb', color: '#f0d27c' },
  { id: 'lilac', name: 'Flieder', color: '#cbb8e0' },
];
export const ROOFS: readonly Paint[] = [
  { id: 'brick', name: 'Ziegelrot', color: '#c4553c' },
  { id: 'slate', name: 'Schieferblau', color: '#4d6280' },
  { id: 'moss', name: 'Moosgrün', color: '#5f8550' },
  { id: 'straw', name: 'Strohgelb', color: '#d9b45a' },
  { id: 'wine', name: 'Weinrot', color: '#7d3348' },
];
/** Seltene Dächer aus Expeditionen: einmal gefunden, für alle Häuser gratis. */
export const RARE_ROOFS: readonly Paint[] = [
  { id: 'copper', name: 'Kupferdach', color: '#4fae97' },
  { id: 'night', name: 'Sternennacht', color: '#2b2f63' },
  { id: 'silver', name: 'Nebelsilber', color: '#c3ccd6' },
  { id: 'ruby', name: 'Rubinglas', color: '#d0305a' },
  { id: 'violet', name: 'Dämmerviolett', color: '#7a4fb5' },
  { id: 'gold', name: 'Golddach', color: '#f0b429' },
];
export const roofById = (id: string | undefined): Paint | undefined => [...ROOFS, ...RARE_ROOFS].find((r) => r.id === id);
export const wallById = (id: string | undefined): Paint | undefined => WALLS.find((w) => w.id === id);

export interface Decor {
  readonly id: string;
  readonly name: string;
  /** Preis in Stadtstunden; fehlt bei Schmuck aus Truhen. */
  readonly hours?: number;
}
export const SHOP_DECOR: readonly Decor[] = [
  { id: 'tree', name: 'Baum', hours: 1 },
  { id: 'flowers', name: 'Blumenbeet', hours: 1 },
  { id: 'lantern', name: 'Laterne', hours: 1 },
  { id: 'bench', name: 'Parkbank', hours: 2 },
  { id: 'hedge', name: 'Hecke', hours: 2 },
  { id: 'fountain', name: 'Brunnen', hours: 4 },
  { id: 'pond', name: 'Teich', hours: 6 },
  { id: 'park', name: 'Park mit Pavillon', hours: 10 },
];
export const CHEST_DECOR: readonly Decor[] = [
  { id: 'milestone', name: 'Alter Wegstein' },
  { id: 'mushrooms', name: 'Nebelpilze' },
  { id: 'bell', name: 'Nebelglocke' },
  { id: 'arch', name: 'Ruinenbogen' },
  { id: 'crystal', name: 'Nebelkristall' },
  { id: 'signpost', name: 'Wegweiser' },
];
export const RARE_DECOR: readonly Decor[] = [
  { id: 'obelisk', name: 'Goldener Obelisk' },
  { id: 'sundial', name: 'Sonnenuhr' },
  { id: 'lighthouse', name: 'Kleiner Leuchtturm' },
];
export const DECOR: readonly Decor[] = [...SHOP_DECOR, ...CHEST_DECOR, ...RARE_DECOR];
export const decorById = (id: string | undefined): Decor | undefined => DECOR.find((d) => d.id === id);

const price = (city: CityState, world: CityWorld, hours: number, now: number): number => Math.max(1, Math.round(hours * cityHour(city, world, now)));
export const paintCost = (city: CityState, world: CityWorld, part: keyof HouseLook, id: string | undefined, now: number): number =>
  id === undefined || RARE_ROOFS.some((r) => r.id === id) ? 0 : price(city, world, part === 'wall' ? PRICES.wallHours : PRICES.roofHours, now);
export const decorCost = (city: CityState, world: CityWorld, id: string, now: number): number => ((city.stock?.[id] ?? 0) > 0 ? 0 : price(city, world, decorById(id)?.hours ?? 0, now));

/** Streicht Wand oder Dach; `undefined` stellt das Aussehen des Zeitalters kostenlos wieder her. */
export function paint(city: CityState, world: CityWorld, skillId: string, part: keyof HouseLook, id: string | undefined, now: number): CityState {
  const known = id === undefined || (part === 'wall' ? !!wallById(id) : ROOFS.some((r) => r.id === id) || !!city.roofs?.includes(id));
  const old = city.looks?.[skillId] ?? {};
  const cost = paintCost(city, world, part, id, now);
  if (!known || !city.houses[skillId] || old[part] === id || city.coins < cost) return city;
  const { [part]: _p, ...rest } = old;
  return { ...city, coins: city.coins - cost, looks: { ...city.looks, [skillId]: id === undefined ? rest : { ...rest, [part]: id } } };
}

export const addStock = (city: CityState, id: string, n: number): CityState => ({ ...city, stock: { ...city.stock, [id]: Math.max(0, (city.stock?.[id] ?? 0) + n) } });

/** Räumt einen Schmuckplatz; das Teil kommt ins Lager zurück. */
export function clearDecor(city: CityState, slot: string): CityState {
  const { [slot]: old, ...decor } = city.decor ?? {};
  return old ? addStock({ ...city, decor }, old, 1) : city;
}

/** Stellt Schmuck auf: zuerst aus dem Lager, sonst gekauft. Schmuck aus Truhen gibt es nicht zu kaufen. */
export function placeDecor(city: CityState, world: CityWorld, slot: string, id: string, now: number): CityState {
  const d = decorById(id);
  const free = (city.stock?.[id] ?? 0) > 0;
  const cost = decorCost(city, world, id, now);
  if (!d || (!free && (d.hours === undefined || city.coins < cost)) || city.decor?.[slot] === id) return city;
  const c = clearDecor(city, slot);
  const paid = free ? addStock(c, id, -1) : { ...c, coins: c.coins - cost };
  return { ...paid, decor: { ...paid.decor, [slot]: id } };
}

/**
 * Wer steht wo? Plätze heißen nach dem Skill, der dort ursprünglich wohnt. Umgezogene Häuser kommen
 * zuerst, alle übrigen auf ihren eigenen oder den nächsten freien Platz. So geht nie ein Haus verloren,
 * auch wenn später Skills ausgeblendet werden oder neue dazukommen.
 */
export function arrange(ids: readonly string[], places: CityState['places'] = {}): ReadonlyMap<string, string> {
  const at = new Map<string, string>();
  const placed = new Set<string>();
  const put = (slot: string, id: string | undefined) => {
    if (!id || at.has(slot) || placed.has(id) || !ids.includes(id)) return;
    at.set(slot, id);
    placed.add(id);
  };
  for (const slot of ids) put(slot, places[slot]);
  for (const slot of ids) put(slot, slot);
  const rest = ids.filter((id) => !placed.has(id));
  for (const slot of ids) if (!at.has(slot)) put(slot, rest.shift());
  return at;
}

/** Tauscht zwei Grundstücke desselben Viertels. */
export function swapPlaces(city: CityState, ids: readonly string[], a: string, b: string): CityState {
  const at = new Map(arrange(ids, city.places));
  const [x, y] = [at.get(a), at.get(b)];
  if (!x || !y || a === b) return city;
  at.set(a, y);
  at.set(b, x);
  const others = Object.entries(city.places ?? {}).filter(([slot]) => !ids.includes(slot));
  return { ...city, places: Object.fromEntries([...others, ...[...at].filter(([slot, id]) => slot !== id)]) };
}

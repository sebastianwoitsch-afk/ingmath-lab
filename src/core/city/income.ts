/** Nebel, Stadtstunde und Einkommen aus Zeitstempeln – im Hintergrund läuft nichts. */
import { chainBonus, incomeBonus, storageHours } from './bonus';
import { HOUR_MS, PRICES } from './prices';
import { ms, nextDay } from './time';
import type { CityState, CityWorld } from './types';

export type Weather = 'clear' | 'haze' | 'fog';

/** Beginn des dichten Nebels: der Tag nach der Fälligkeit. */
export const fogStart = (due: number): number => nextDay(due);

/** Ein Haus ruht, wenn sein Skill nicht (mehr) in der täglichen Übung ist. */
export const isResting = (city: CityState, world: CityWorld, id: string): boolean => !!city.houses[id] && !world.daily(id);

export function weatherOf(world: CityWorld, id: string, now: number): Weather {
  const s = world.daily(id) ? world.state(id) : undefined;
  if (!s || s.phase === 'new' || s.due > now) return 'clear';
  return now >= fogStart(s.due) ? 'fog' : 'haze';
}

const inFog = (world: CityWorld, id: string, now: number): boolean => weatherOf(world, id, now) === 'fog';

export type Chain = 'ok' | 'fog' | 'missing';

/** Zustand der Lieferkette. Voraussetzungen, die nicht gelernt werden, gelten als erfüllt. */
export function chainOf(city: CityState, world: CityWorld, id: string, now: number): { readonly state: Chain; readonly by: readonly string[] } {
  const suppliers = (world.skill(id)?.prerequisites ?? []).filter((p) => world.learning(p));
  const missing = suppliers.filter((p) => !city.houses[p]);
  if (missing.length) return { state: 'missing', by: missing };
  const foggy = suppliers.filter((p) => inFog(world, p, now));
  return foggy.length ? { state: 'fog', by: foggy } : { state: 'ok', by: [] };
}

/** Einkommen eines Hauses je Stunde. */
export function houseIncome(city: CityState, world: CityWorld, id: string, now: number): number {
  const h = city.houses[id];
  if (!h || isResting(city, world, id)) return 0;
  const base = PRICES.houseIncome[h.level]!;
  const fog = inFog(world, id, now);
  const chain = !fog && chainOf(city, world, id, now).state === 'ok' ? chainBonus(city) : 0;
  return base * (fog ? PRICES.fogFactor : 1) * (1 + Math.min(chain + incomeBonus(city), PRICES.incomeBonusCap));
}

/** Eine Stadtstunde: was die Stadt samt Rathaus gerade in einer Stunde verdient. */
export const cityHour = (city: CityState, world: CityWorld, now: number): number =>
  PRICES.townHall[city.age]! + Object.keys(city.houses).reduce((sum, id) => sum + houseIncome(city, world, id, now), 0);

/** Einkommen zwischen zwei Zeitpunkten; Nebel, der unterwegs aufzieht, zählt ab seinem Beginn. */
export function incomeBetween(city: CityState, world: CityWorld, from: number, to: number): number {
  if (to <= from) return 0;
  const cuts = new Set<number>([from, to]);
  for (const id of Object.keys(city.houses)) {
    const s = world.daily(id) ? world.state(id) : undefined;
    if (!s || s.phase === 'new') continue;
    const f = fogStart(s.due);
    if (f > from && f < to) cuts.add(f);
  }
  const at = [...cuts].sort((a, b) => a - b);
  let sum = 0;
  for (let i = 1; i < at.length; i++) sum += (cityHour(city, world, at[i - 1]!) * (at[i]! - at[i - 1]!)) / HOUR_MS;
  return sum;
}

/**
 * Bucht das Einkommen bis jetzt ins Lager. Muss vor jeder Änderung an Stadt oder Lernstand laufen,
 * damit die Zeit davor mit dem alten Stand zählt.
 */
export function accrue(city: CityState, world: CityWorld, now: number): CityState {
  // Uhr wurde zurückgestellt: neu ansetzen, nichts abziehen
  if (now < city.accruedAt) return { ...city, accruedAt: ms(now), collectedAt: ms(Math.min(now, city.collectedAt)) };
  const full = storageFullAt(city);
  const gain = incomeBetween(city, world, city.accruedAt, Math.min(now, full));
  return { ...city, pending: city.pending + gain, accruedAt: ms(now) };
}

/** Lager voll? Dann verfällt weiteres Einkommen, bis eingesammelt wird. */
export const storageFullAt = (city: CityState): number => city.collectedAt + storageHours(city) * HOUR_MS;

export function collect(city: CityState, world: CityWorld, now: number): { readonly city: CityState; readonly coins: number } {
  const c = accrue(city, world, now);
  const coins = Math.floor(c.pending);
  return { coins, city: { ...c, coins: c.coins + coins, pending: c.pending - coins, collectedAt: ms(now) } };
}

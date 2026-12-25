/** Ausbau, Startstadt und Zeitalter. */
import type { SkillId } from '../ids';
import { stabilityLevel, taskLevel } from '../learning/level';
import type { FSRSState } from '../learning/types';
import { buildCut } from './bonus';
import { accrue } from './income';
import { AGE_MIN_HOUSES, AGE_PERCENT, PRICES, type Age, type HouseLevel } from './prices';
import { dayKey, ms, weekKey } from './time';
import type { CityHouse, CityState, CityWorld } from './types';

/** Höchste Hausstufe, die der Lernstand erlaubt (0 = noch nie geübt); im Einstieg wächst sie mit den Terminen. */
export const learnLevel = (s: FSRSState | undefined): number => (!s || s.phase === 'new' ? 0 : s.entry ? taskLevel(s) : stabilityLevel(s));

/** Voraussetzungen, deren Haus für diese Stufe noch zu klein ist. Nicht gelernte und ruhende gelten als erfüllt. */
export function weakFoundation(houses: CityState['houses'], world: CityWorld, id: string, level: number): readonly SkillId[] {
  const need = PRICES.foundation[level] ?? 0;
  if (!need) return [];
  return (world.skill(id)?.prerequisites ?? []).filter((p) => world.learning(p) && (houses[p]?.level ?? 0) < need);
}

export interface BuildCheck {
  readonly next: HouseLevel | undefined;
  readonly cost: number;
  readonly ok: boolean;
  /** Skill ist nicht in der täglichen Übung. */
  readonly notDaily: boolean;
  /** Lernstand reicht noch nicht. */
  readonly learn: boolean;
  readonly foundation: readonly SkillId[];
  readonly missingCoins: number;
  /** Der Baugutschein dieses Hauses bezahlt den Ausbau. */
  readonly coupon: boolean;
  /** Erst muss die Baustelle fertig werden. */
  readonly site: boolean;
}

export function buildCheck(city: CityState, world: CityWorld, id: string): BuildCheck {
  const level = city.houses[id]?.level ?? 0;
  const next = level < 5 ? ((level + 1) as HouseLevel) : undefined;
  const coupon = !!next && level > 0 && city.coupons?.[id] !== undefined;
  const site = city.sites?.[id] !== undefined;
  const cost = next && !coupon ? Math.round(PRICES.houseCost[next]! * (1 - buildCut(city, next))) : 0;
  const notDaily = !world.daily(id);
  const learn = !!next && learnLevel(world.state(id)) < next;
  const foundation = next ? weakFoundation(city.houses, world, id, next) : [];
  const missingCoins = Math.max(0, cost - city.coins);
  return { next, cost, notDaily, learn, foundation, missingCoins, coupon, site, ok: !!next && !site && !notDaily && !learn && !foundation.length && !missingCoins };
}

export function build(city: CityState, world: CityWorld, id: string, now: number): CityState {
  const check = buildCheck(city, world, id);
  if (!check.ok || !check.next) return city;
  const c = accrue(city, world, now);
  const { [id]: _used, ...coupons } = c.coupons ?? {};
  return { ...c, ...(check.coupon ? { coupons } : {}), coins: c.coins - check.cost, houses: { ...c.houses, [id]: { level: check.next, builtAt: ms(now) } } };
}

/** Startstadt: Was schon täglich geübt wird, steht kostenlos da; ohne Fundament höchstens Stufe 3. */
export function startHouses(world: CityWorld, now: number): Record<string, CityHouse> {
  const houses: Record<string, CityHouse> = {};
  for (const s of world.skills) {
    if (!world.daily(s.id)) continue;
    let level = learnLevel(world.state(s.id));
    while (level > 3 && weakFoundation(houses, world, s.id, level).length) level--;
    if (level > 0) houses[s.id] = { level: level as HouseLevel, builtAt: ms(now) };
  }
  return houses;
}

export function newCity(world: CityWorld, now: number): CityState {
  const t = ms(now);
  return {
    key: 'city',
    v: 1,
    name: 'Numera',
    createdAt: t,
    updatedAt: t,
    coins: PRICES.startCoins,
    pending: 0,
    accruedAt: t,
    collectedAt: t,
    age: 0,
    ages: {},
    houses: startHouses(world, now),
    tents: [],
    orders: [],
    offersTaken: { day: dayKey(now), ids: [] },
    milestones: {},
    today: { day: dayKey(now), skills: {} },
    week: { key: weekKey(now), days: [] },
    pennants: 0,
    dialogs: true,
    seen: [],
  };
}

export interface AgeProgress {
  readonly next: Age | undefined;
  /** Aktive Skills mit Haus und alle aktiven Skills (ruhende zählen in keinem von beiden). */
  readonly housed: number;
  readonly active: number;
  readonly neededShare: number;
  /** Alle gebauten Häuser (auch ruhende) gegen die Mindestzahl. */
  readonly built: number;
  readonly neededBuilt: number;
  readonly ready: boolean;
}

export function ageProgress(city: CityState, world: CityWorld): AgeProgress {
  const active = world.skills.filter((s) => world.learning(s.id));
  const housed = active.filter((s) => city.houses[s.id]).length;
  const built = Object.keys(city.houses).length;
  const next = city.age < 5 ? ((city.age + 1) as Age) : undefined;
  if (next === undefined) return { next, housed, active: active.length, neededShare: 0, built, neededBuilt: 0, ready: false };
  const neededShare = Math.ceil((AGE_PERCENT[next]! / 100) * active.length);
  const neededBuilt = AGE_MIN_HOUSES[next]!;
  return { next, housed, active: active.length, neededShare, built, neededBuilt, ready: housed >= neededShare && built >= neededBuilt };
}

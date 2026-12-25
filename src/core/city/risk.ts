/** Abnahme mit Risiko, Rückschlag, Baustelle, Baugutschein, Versicherung und Einspruch. */
import type { SkillId } from '../ids';
import { insuranceCut } from './bonus';
import { accrue, weatherOf } from './income';
import { PRICES, PROTOCOL_MAX, SITE, STAGE, type HouseLevel } from './prices';
import { addPass, bestPass, dropPass } from './ship';
import { dayKey, ms } from './time';
import type { BuildOrder, CityState, CityWorld, JobEntry, ProtocolEntry, Risk } from './types';
import { orderWage, wageFor } from './wage';

export interface RiskOption {
  readonly risk: Risk;
  /** Stufe der Aufgaben. */
  readonly level: number;
  /** So viele der drei Aufgaben müssen stimmen. */
  readonly need: number;
  /** Aufgaben gemischt mit Nachbar-Skills. */
  readonly mixed: boolean;
  /** Lohn je richtiger Aufgabe. */
  readonly pay: number;
  /** Stufen, die bei Misserfolg verloren gehen. */
  readonly loss: number;
}

/** Aufgabenstufe, nötige richtige und Mischung je Hausstufe (Tabelle im Konzept). */
const MATRIX: Readonly<Record<number, Partial<Record<1 | 2, Pick<RiskOption, 'level' | 'need' | 'mixed'>>>>> = {
  1: {},
  2: { 1: { level: 3, need: 2, mixed: false } },
  3: { 1: { level: 4, need: 2, mixed: false }, 2: { level: 5, need: 2, mixed: false } },
  4: { 1: { level: 5, need: 2, mixed: false }, 2: { level: 5, need: 3, mixed: false } },
  5: { 1: { level: 5, need: 3, mixed: false }, 2: { level: 5, need: 3, mixed: true } },
};

/** Kleinste angebotene Stufe ab der gewünschten; gibt es keine höhere, die höchste. */
function reachable(world: CityWorld, skillId: string, want: number): number {
  const levels = world.offers?.(skillId) ?? [];
  return levels.find((l) => l >= want) ?? levels.at(-1) ?? want;
}

export function riskOption(city: CityState, world: CityWorld, skillId: string, risk: Risk, now: number): RiskOption | undefined {
  const level = city.houses[skillId]?.level ?? 1;
  const wage = orderWage(city, world, level, now, 'build');
  if (risk === 0) return { risk, level, need: STAGE.pass, mixed: false, pay: wage, loss: 0 };
  const m = MATRIX[level]?.[risk];
  return m && { risk, ...m, level: reachable(world, skillId, m.level), pay: wage * PRICES.riskFactor[risk]!, loss: risk };
}

export interface RiskOffer {
  readonly options: readonly RiskOption[];
  readonly insurance: number;
  /** Riskieren geht gerade nicht: Haus im Dunst oder Nebel. */
  readonly foggy: boolean;
}

export const riskOffer = (city: CityState, world: CityWorld, skillId: string, now: number): RiskOffer => ({
  options: ([0, 1, 2] as const).map((r) => riskOption(city, world, skillId, r, now)).filter((o): o is RiskOption => !!o),
  insurance: insuranceFee(city, world, skillId, now),
  foggy: weatherOf(world, skillId, now) !== 'clear',
});

export const insuranceFee = (city: CityState, world: CityWorld, skillId: string, now: number): number => Math.round(PRICES.insuranceWages * wageFor(city, world, city.houses[skillId]?.level ?? 1, now) * (1 - insuranceCut(city)));

/** Risiko einer laufenden Abnahme (0 = eigene Stufe). */
export const riskOf = (order: BuildOrder | undefined): Risk => order?.attempt?.risk ?? 0;

/** Legt Risiko und Versicherung fest. Danach steht beides, auch wenn die Sitzung verlassen wird. */
export function startRisk(city: CityState, world: CityWorld, orderId: string, risk: Risk, insured: boolean, now: number, usePass = false): CityState {
  const order = city.orders.find((o) => o.id === orderId);
  const stage = order?.stages[order.done];
  if (!order || !stage?.final || order.attempt || risk === 0 || city.sites?.[stage.skillId]) return city;
  const offer = riskOffer(city, world, stage.skillId, now);
  const pass = insured && usePass ? bestPass(city, 'insurance', city.houses[stage.skillId]?.level ?? 1) : undefined;
  const fee = insured && pass === undefined ? offer.insurance : 0;
  if (offer.foggy || !offer.options.some((o) => o.risk === risk) || city.coins < fee) return city;
  const attempt = { risk, insured, fee, ...(pass !== undefined ? { pass } : {}), log: [], ...(city.creatures ? { creatures: city.creatures } : {}) };
  const c = pass !== undefined ? dropPass(city, 'insurance', pass) : city;
  return { ...c, coins: c.coins - fee, orders: city.orders.map((o) => (o.id === orderId ? { ...o, attempt } : o)) };
}

/** Rückschlag: Das Haus fällt, daraus wird eine Baustelle. Ruft man nur mit laufender Abnahme auf. */
export function applyFall(city: CityState, order: BuildOrder, log: readonly JobEntry[], now: number): { readonly city: CityState; readonly lost: number } {
  const skillId = order.stages.at(-1)!.skillId;
  const { attempt, ...open } = order;
  const orders = city.orders.map((o) => (o.id === order.id ? open : o));
  const house = city.houses[skillId];
  const level = house?.level ?? 1;
  const after = Math.max(1, level - Math.max(0, (attempt?.risk ?? 0) - (attempt?.insured ? 1 : 0))) as HouseLevel;
  const lost = level - after;
  if (!house || !lost) return { lost: 0, city: { ...city, orders } };
  const failed = log.filter((e) => !e.passed);
  const bug = failed.map((e) => e.bug).find((b) => !!b);
  return {
    lost,
    city: {
      ...city,
      orders,
      houses: { ...city.houses, [skillId]: { ...house, level: after } },
      sites: { ...city.sites, [skillId]: { lost, done: 0, since: ms(now), ...(bug ? { bug } : {}) } },
      fall: { at: ms(now), skillId, level, fee: attempt?.fee ?? 0, ...(attempt?.pass !== undefined ? { pass: attempt.pass } : {}), ...(attempt?.creatures ? { creatures: attempt.creatures } : {}), protocol: failed.flatMap((e) => (e.protocol ? [e.protocol] : [])) },
    },
  };
}

/** Ein Einspruch am Tag, solange der Wiederaufbau noch nicht begonnen hat. */
export function canAppeal(city: CityState, now: number): boolean {
  const f = city.fall;
  const site = f && city.sites?.[f.skillId];
  return !!f && !!site && site.done === 0 && dayKey(f.at) === dayKey(now) && city.appealDay !== dayKey(now);
}

/** Nimmt den letzten Rückschlag zurück: Stufen, Versicherungsbeitrag und Nebelwesen. Die Abnahme bleibt offen. */
export function appeal(city: CityState, world: CityWorld, now: number): CityState {
  const f = city.fall;
  if (!f || !canAppeal(city, now)) return city;
  const c = accrue(city, world, now);
  const { fall: _f, sites, ...rest } = c;
  const { [f.skillId]: _site, ...others } = sites ?? {};
  const back = f.pass !== undefined ? addPass(rest, 'insurance', f.pass) : rest;
  return {
    ...back,
    coins: rest.coins + f.fee,
    houses: { ...rest.houses, [f.skillId]: { ...rest.houses[f.skillId]!, level: f.level } },
    sites: others,
    appealDay: dayKey(now),
    protocol: [...(rest.protocol ?? []), ...f.protocol].slice(-PROTOCOL_MAX),
    ...(f.creatures ? { creatures: f.creatures } : {}),
  };
}

/** Text zum Kopieren: Aufgabe, Eingaben und Urteile. */
export const protocolText = (entries: readonly ProtocolEntry[], version: string): string =>
  [
    `IngMath Lab ${version} – Fehlerprotokoll`,
    ...entries.map((e) => [`\n${new Date(e.at).toLocaleString('de-DE')} · ${e.generator} · Stufe ${e.level}`, `Aufgabe: ${e.instruction}`, `Start: ${e.start}`, ...e.lines.map((l, i) => `${i + 1}. ${l.latex}  [${l.verdict}]`)].join('\n')),
  ].join('\n');

/** Eine Etappe des Wiederaufbaus geschafft: eine Stufe zurück. */
export function rebuild(city: CityState, skillId: SkillId, solved: number): { readonly city: CityState; readonly ok: boolean; readonly finished: boolean } {
  const site = city.sites?.[skillId];
  const house = city.houses[skillId];
  if (!site || !house || solved < SITE.pass) return { city, ok: false, finished: false };
  const done = site.done + 1;
  const finished = done >= site.lost;
  const { [skillId]: _x, ...others } = city.sites!;
  return {
    ok: true,
    finished,
    city: {
      ...city,
      houses: { ...city.houses, [skillId]: { ...house, level: Math.min(5, house.level + 1) as HouseLevel } },
      sites: finished ? others : { ...others, [skillId]: { ...site, done } },
      rebuilt: (city.rebuilt ?? 0) + 1,
    },
  };
}

/** Gutschein für den nächsten Ausbau; auf Stufe 5 oder mit vorhandenem Gutschein etwas anderes bzw. nichts. */
export function grantCoupon(city: CityState, skillId: string, now: number): { readonly city: CityState; readonly gift?: 'coupon' | 'blueprint' } {
  if ((city.houses[skillId]?.level ?? 0) >= 5) return { city: { ...city, blueprints: (city.blueprints ?? 0) + 1 }, gift: 'blueprint' };
  if (city.coupons?.[skillId]) return { city };
  return { city: { ...city, coupons: { ...city.coupons, [skillId]: ms(now) } }, gift: 'coupon' };
}

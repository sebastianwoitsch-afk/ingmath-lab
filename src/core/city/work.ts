/** Aufträge, Schnuppern und Zeitalter-Prüfung: Zusammenstellung und Bezahlung. */
import type { SkillId } from '../ids';
import type { Rng } from '../learning/types';
import { ageProgress } from './build';
import { putOnSale } from './archive';
import { chainBonus, finishFactor, masterFactor, orderBonus, thirdTryOpen } from './bonus';
import { creditAges } from './blueprints';
import { openChest, type ChestResult } from './trip';
import { creaturesInTown } from './creatures';
import { accrue, chainOf, weatherOf } from './income';
import { hash } from './seed';
import { BIG, COMEBACK, EXAM_STAGES, PARTY_HOUSES, PENNANTS_PER_BANNER, PRICES, SITE, SIZE_BONUS, STAGE, WEEK_DAYS, type Age } from './prices';
import { applyFall, grantCoupon, rebuild, riskOf, riskOption } from './risk';
import { dayKey, ms, weekKey } from './time';
import type { BuildOrder, CityState, CityWorld, JobEntry, Risk } from './types';
import { isHalfWage, orderWage, wageFor } from './wage';

/** Womit eine Sitzung verbunden ist (fehlt = normales Training). */
export type CityJob =
  | { readonly kind: 'small'; readonly skillId: SkillId; /** Kurze Aufgaben für zwischendurch. */ readonly quick?: boolean }
  | { readonly kind: 'trial'; readonly skillId: SkillId }
  | { readonly kind: 'build'; readonly orderId: string; readonly stage: number }
  | { readonly kind: 'exam'; readonly age: Age; readonly stage: number }
  | { readonly kind: 'site'; readonly skillId: SkillId; readonly stage: number }
  | { readonly kind: 'trip'; readonly id: string; readonly stage: number }
  | { readonly kind: 'hunt'; readonly creature: string; readonly skillId: SkillId; /** Zweite Jagdstufe: dieselbe Falle mit großen Zahlen. */ readonly big?: boolean };

/** Ergebnis einer Aufgabe, so weit es die Stadt angeht. */
export interface TaskResult {
  readonly skillId: SkillId;
  readonly level: number;
  readonly solved: boolean;
  readonly wrongSteps: number;
  readonly hint: 0 | 1 | 2 | 3;
  /** War der Skill vor der Aufgabe fällig? */
  readonly due: boolean;
}

/** Abnahme und Prüfung: nur Denkanstoß erlaubt, Lohn erst beim Bestehen. */
export const isStrict = (city: CityState | undefined, job: CityJob | undefined): boolean =>
  job?.kind === 'exam' || (job?.kind === 'build' && !!city?.orders.find((o) => o.id === job.orderId)?.stages[job.stage]?.final);

export const taskPassed = (r: TaskResult, wrongAllowed: number = STAGE.wrongAllowed): boolean => r.solved && r.wrongSteps <= wrongAllowed && r.hint <= 1;

/** Erlaubte falsche Zeilen: eine – mit „Dritter Versuch“ aus der Universität einmal je Woche zwei, nur in Abnahmen. */
export const wrongAllowed = (city: CityState | undefined, mode: Pick<PayMode, 'acceptance'>, now: number): number => STAGE.wrongAllowed + (city && mode.acceptance && thirdTryOpen(city, now) ? 1 : 0);

/** Hinweise kosten in Aufträgen; beim Schnuppern, auf der Baustelle und in der Zeitalter-Prüfung sind sie gratis. */
export const hintsCost = (job: CityJob | undefined): boolean => !!job && (job.kind === 'small' || job.kind === 'build' || job.kind === 'hunt' || job.kind === 'trip');

/** Wofür eine Aufgabe bezahlt wird. */
export interface PayMode {
  readonly strict?: boolean;
  /** Risiko der Abnahme und Haus, um das es geht. */
  readonly risk?: { readonly level: Risk; readonly skillId: string };
  /** Hinweise wurden einzeln bezahlt, darum kein halber Lohn nach „Nächste Zeile“. */
  readonly paidHints?: boolean;
  /** Baustelle: kein Lohn. */
  readonly unpaid?: boolean;
  /** Abnahme eines Bauauftrags (nicht Zeitalter-Prüfung). */
  readonly acceptance?: boolean;
  /** Lohnbonus für Aufträge, 1 = keiner. */
  readonly bonus?: number;
}

export const payMode = (city: CityState | undefined, job: CityJob | undefined): PayMode => {
  const order = job?.kind === 'build' ? city?.orders.find((o) => o.id === job.orderId) : undefined;
  const risk = riskOf(order);
  const strict = isStrict(city, job);
  const bonus = city && (job?.kind === 'small' || job?.kind === 'build') ? orderBonus(city, job.kind) * (order?.size ? SIZE_BONUS[order.size] : 1) : job?.kind === 'hunt' && job.big ? SIZE_BONUS.big : 1;
  return { strict, paidHints: hintsCost(job), unpaid: job?.kind === 'site', acceptance: strict && job?.kind === 'build', bonus, ...(risk && order ? { risk: { level: risk, skillId: order.stages.at(-1)!.skillId } } : {}) };
};

/** Aufgabenlohn mit allen Abzügen. Fällige Aufgaben und Abnahmen sind vom Schutz vor Münzenjagd ausgenommen. */
export function taskPay(city: CityState, world: CityWorld, r: TaskResult, mode: PayMode, now: number): number {
  if (mode.unpaid || !r.solved || (mode.strict && !taskPassed(r, wrongAllowed(city, mode, now)))) return 0;
  // Mit Risiko zählt der Lohn der eigenen Hausstufe, auch bei schwereren Aufgaben
  if (mode.risk) return riskOption(city, world, mode.risk.skillId, mode.risk.level, now)?.pay ?? 0;
  let pay = wageFor(city, world, r.level, now) * (mode.bonus ?? 1);
  if (r.hint === 3 && !mode.paidHints) pay *= PRICES.nextLineFactor;
  if (!r.due && !mode.strict && isHalfWage(city, r.skillId, now)) pay *= PRICES.halfWageFactor;
  return Math.max(1, Math.round(pay));
}

/** Übungstag und Aufgabenzähler fortschreiben; am 4. Tag der Woche gibt es einen Wimpel. */
export function noteTask(city: CityState, skillId: string, now: number): CityState {
  const day = dayKey(now);
  const skills = city.today.day === day ? city.today.skills : {};
  const week = city.week.key === weekKey(now) ? city.week : { key: weekKey(now), days: [] };
  const newDay = !week.days.includes(day);
  const days = newDay ? [...week.days, day] : week.days;
  return {
    ...city,
    today: { day, skills: { ...skills, [skillId]: (skills[skillId] ?? 0) + 1 } },
    week: { key: week.key, days },
    pennants: city.pennants + (newDay && days.length === WEEK_DAYS ? 1 : 0),
  };
}

export const banners = (city: CityState): { readonly banners: number; readonly pennants: number } => ({
  banners: Math.floor(city.pennants / PENNANTS_PER_BANNER),
  pennants: city.pennants % PENNANTS_PER_BANNER,
});

/**
 * Eine gelöste (oder nicht gelöste) Aufgabe. Muss mit dem Lernstand VOR der Aufgabe aufgerufen werden.
 * Bei Abnahme und Prüfung wird der Lohn nur vorgemerkt.
 */
export function payTask(city: CityState, world: CityWorld, r: TaskResult, mode: PayMode, now: number): { readonly city: CityState; readonly pay: number } {
  const c = accrue(city, world, now);
  const pay = taskPay(c, world, r, mode, now);
  const third = r.wrongSteps > STAGE.wrongAllowed && mode.strict === true && taskPassed(r, wrongAllowed(c, mode, now));
  const next = { ...noteTask(c, r.skillId, now), ...(third ? { thirdTry: weekKey(now) } : {}) };
  return { pay, city: mode.strict ? next : { ...next, coins: next.coins + pay } };
}

export interface JobSummary {
  readonly job: CityJob;
  readonly passed: boolean;
  readonly correct: number;
  readonly total: number;
  /** Lohn der Aufgaben, Abschluss- und Meisterbonus. */
  readonly wage: number;
  readonly finishBonus: number;
  readonly masterBonus: number;
  /** Bauauftrag ganz fertig. */
  readonly orderDone?: BuildOrder;
  /** Neu erreichtes Zeitalter. */
  readonly newAge?: Age;
  /** Nötige richtige Aufgaben. */
  readonly need?: number;
  /** Abnahme mit Risiko: verlorene Stufen oder Belohnung. */
  readonly risk?: Risk;
  readonly lost?: number;
  readonly gift?: 'coupon' | 'blueprint';
  /** Baustelle ganz fertig. */
  readonly rebuilt?: boolean;
  /** Blaupausen für ein neues Zeitalter oder ein Großprojekt. */
  readonly prints?: number;
  /** Truhe der Expedition. */
  readonly chest?: ChestResult;
}

/** Schließt eine Etappe ab: Boni, Fortschritt von Auftrag oder Prüfung, Zelt nach dem Schnuppern. */
export function finishJob(city: CityState, world: CityWorld, job: CityJob, log: readonly JobEntry[], now: number): { readonly city: CityState; readonly summary: JobSummary } {
  const c = accrue(city, world, now);
  const strict = isStrict(c, job);
  const correct = log.filter((e) => e.passed).length;
  const enough = correct >= STAGE.pass;
  const clean = log.every((e) => e.hint === 0 && !e.scheme);
  const wage = log.reduce((s, e) => s + e.pay, 0);
  const base = { job, correct, total: log.length, finishBonus: 0, masterBonus: 0 };

  if (job.kind === 'trial') {
    const tents = c.tents.includes(job.skillId) || c.houses[job.skillId] ? c.tents : [...c.tents, job.skillId];
    return { city: { ...c, tents }, summary: { ...base, wage, passed: enough } };
  }

  if (job.kind === 'site') {
    // Nur die Grundlage zu können reicht nicht: Mindestens eine Aufgabe zum Skill selbst muss stimmen
    const own = log.slice(-SITE.own).filter((e) => e.passed).length;
    const solved = own >= SITE.ownPass ? correct : 0;
    const r = c.sites?.[job.skillId]?.done === job.stage ? rebuild(c, job.skillId, solved) : { city: c, ok: false, finished: false };
    return { city: r.city, summary: { ...base, wage: 0, passed: r.ok, need: SITE.pass, rebuilt: r.finished } };
  }

  if (job.kind === 'hunt') {
    const beast = c.creatures?.[job.creature];
    const moved = job.big && enough && beast && !beast.big ? { ...c, creatures: { ...c.creatures, [job.creature]: { ...beast, big: ms(now) } } } : c;
    return { city: moved, summary: { ...base, wage, passed: enough } };
  }

  if (job.kind === 'trip') {
    const open = c.trip?.id === job.id && c.trip.done === job.stage;
    if (!enough || !open) return { city: c, summary: { ...base, wage, passed: false } };
    const r = openChest(c, world, log.map((e) => e.skillId), correct === log.length, now);
    return { city: r.city, summary: { ...base, wage, passed: true, chest: r.chest } };
  }

  if (job.kind === 'small') {
    // Ohne 2 richtige Aufgaben kein Abschlussbonus – sonst ließe er sich durch Überspringen verdienen
    const finishBonus = enough ? Math.round(Math.max(...log.map((e) => e.pay)) * finishFactor(c)) : 0;
    const masterBonus = clean && correct === log.length ? Math.round(wage * masterFactor(c)) : 0;
    return { city: { ...c, coins: c.coins + finishBonus + masterBonus }, summary: { ...base, wage, passed: enough, finishBonus, masterBonus } };
  }

  if (job.kind === 'exam') {
    const exam = c.exam;
    if (!enough || !exam || exam.age !== job.age || exam.passed !== job.stage) return { city: c, summary: { ...base, wage: 0, passed: false } };
    const passed = exam.passed + 1;
    const paid = { ...c, coins: c.coins + wage };
    if (passed < EXAM_STAGES) {
      return { city: { ...paid, exam: { ...exam, passed, used: [...exam.used, ...log.map((e) => e.skillId)] } }, summary: { ...base, wage, passed: true } };
    }
    const { exam: _done, ...rest } = paid;
    const credit = creditAges({ ...rest, age: exam.age, ages: { ...rest.ages, [exam.age]: ms(now) } });
    return { city: credit.city, summary: { ...base, wage, passed: true, newAge: exam.age, prints: credit.prints } };
  }

  const order = c.orders.find((o) => o.id === job.orderId);
  if (!order || order.done !== job.stage) return { city: c, summary: { ...base, wage: 0, passed: false } };
  const target = order.stages.at(-1)!.skillId;
  const risk = strict ? riskOf(order) : 0;
  const need = risk ? riskOption(c, world, target, risk, now)?.need ?? STAGE.pass : STAGE.pass;
  if (strict && correct < need) {
    if (!risk) return { city: c, summary: { ...base, wage: 0, passed: false, need } };
    const f = applyFall(c, order, log, now);
    return { city: f.lost ? putOnSale(f.city, target) : f.city, summary: { ...base, wage: 0, passed: false, need, risk, lost: f.lost } };
  }
  const { attempt: _a, ...open } = order;
  // Boni rechnen mit dem normalen Lohn, nicht mit dem vervielfachten
  const normal = Math.round(wage / PRICES.riskFactor[risk]!);
  const next: BuildOrder = { ...open, done: order.done + 1, clean: order.clean && clean, earned: order.earned + normal };
  const paid = strict ? { ...c, coins: c.coins + wage } : c;
  if (next.done < next.stages.length) {
    // Großprojekte zahlen den Abschlussbonus nach jeder Etappe, sonst wären sie schlechter als Kleinaufträge
    const stageBonus = order.big && enough ? Math.round(orderWage(c, world, c.houses[order.stages[order.done]!.skillId]?.level ?? 1, now, 'build') * finishFactor(c)) : 0;
    return { city: { ...paid, coins: paid.coins + stageBonus, orders: paid.orders.map((o) => (o.id === next.id ? next : o)) }, summary: { ...base, wage, passed: true, finishBonus: stageBonus } };
  }
  const finishBonus = Math.round(orderWage(c, world, c.houses[target]?.level ?? 1, now, 'build') * finishFactor(c));
  const masterBonus = next.clean ? Math.round(next.earned * masterFactor(c)) : 0;
  const done = { ...paid, coins: paid.coins + finishBonus + masterBonus, orders: paid.orders.filter((o) => o.id !== next.id), ...(order.big ? { bigDone: (paid.bigDone ?? 0) + 1, blueprints: (paid.blueprints ?? 0) + BIG.prints } : {}) };
  const g = risk === 2 ? grantCoupon(done, target, now) : { city: done };
  return {
    city: g.city,
    summary: { ...base, wage, passed: true, need, finishBonus, masterBonus, orderDone: next, ...(order.big ? { prints: BIG.prints } : {}), ...(risk ? { risk } : {}), ...('gift' in g && g.gift ? { gift: g.gift } : {}) },
  };
}

/** Hält bei einer Abnahme mit Risiko jede Aufgabe fest: Abbrechen macht nichts ungeschehen. */
export function noteAttempt(city: CityState, job: CityJob | undefined, entry: JobEntry): CityState {
  if (job?.kind !== 'build') return city;
  const order = city.orders.find((o) => o.id === job.orderId);
  if (!order?.attempt) return city;
  return { ...city, orders: city.orders.map((o) => (o.id === order.id ? { ...o, attempt: { ...order.attempt!, log: [...order.attempt!.log, entry] } } : o)) };
}

/** Läuft dieser Auftrag noch? (Vor dem Öffnen einer vorgemerkten Etappe) */
export function jobOpen(city: CityState, world: CityWorld, job: CityJob): boolean {
  if (job.kind === 'build') return city.orders.some((o) => o.id === job.orderId && o.done === job.stage && !(o.stages[o.done]!.final && city.sites?.[o.stages[o.done]!.skillId]));
  if (job.kind === 'site') return city.sites?.[job.skillId]?.done === job.stage;
  if (job.kind === 'trip') return city.trip?.id === job.id && city.trip.done === job.stage;
  // Die zweite Jagdstufe beginnt erst nach dem Fang, das Wesen sitzt dann auf keinem Haus mehr
  if (job.kind === 'hunt' && job.big) return !!city.creatures?.[job.creature]?.caught;
  if (job.kind === 'hunt') return creaturesInTown(city, world).some((x) => x.id === job.creature);
  return true;
}

/** „Ich habe 2, 5 oder 15 Minuten“: die passenden Etappen, die dringendste zuerst. */
export function planVisit(city: CityState, world: CityWorld, minutes: 2 | 5 | 15, now: number): readonly CityJob[] {
  const houses = byUrgency(world, workHouses(city, world), now);
  const foggy = houses.filter((id) => weatherOf(world, id, now) !== 'clear');
  const small = (id: SkillId | undefined, quick = false): CityJob[] => (id ? [{ kind: 'small', skillId: id, ...(quick ? { quick: true } : {}) }] : []);
  if (minutes === 2) return small(houses[0], true);
  const sites: CityJob[] = Object.entries(city.sites ?? {}).filter(([id]) => world.daily(id)).map(([id, x]) => ({ kind: 'site', skillId: id as SkillId, stage: x.done }));
  // Abnahmen bleiben eine bewusste Entscheidung und werden hier nicht vorgeschlagen
  const stages: CityJob[] = city.orders.filter((o) => !o.stages[o.done]!.final).map((o) => ({ kind: 'build', orderId: o.id, stage: o.done }));
  const hunts: CityJob[] = creaturesInTown(city, world).map((x) => ({ kind: 'hunt', creature: x.id, skillId: x.at as SkillId }));
  const trip: CityJob[] = city.trip ? [{ kind: 'trip', id: city.trip.id, stage: city.trip.done }] : [];
  const calm = houses.filter((id) => !foggy.includes(id)).sort((a, b) => off(world, a) - off(world, b));
  const all = [...small(foggy[0]), ...sites.slice(0, 1), ...stages.slice(0, 1), ...trip, ...hunts.slice(0, 1), ...foggy.slice(1).flatMap((id) => small(id)), ...calm.flatMap((id) => small(id))];
  return all.slice(0, minutes === 5 ? 1 : 3);
}

/** Stadtfest: genug Häuser, alles frei von Dunst und Nebel, höchstens einmal am Tag. */
export const partyReady = (city: CityState, world: CityWorld, now: number): boolean => {
  const houses = workHouses(city, world);
  return city.party !== dayKey(now) && houses.length >= PARTY_HOUSES && houses.every((id) => weatherOf(world, id, now) === 'clear');
};

/* ───────────────────────── Auftragsbrett ───────────────────────── */

/** Häuser, mit denen Aufträge arbeiten: gebaut und in der täglichen Übung. */
export const workHouses = (city: CityState, world: CityWorld): readonly SkillId[] => world.skills.filter((s) => city.houses[s.id] && world.daily(s.id)).map((s) => s.id);

const URGENCY = { fog: 0, haze: 1, clear: 2 } as const;

/** Dringendste Häuser zuerst: Nebel, Dunst, dann am längsten nicht geübt. */
export const byUrgency = (world: CityWorld, ids: readonly SkillId[], now: number): SkillId[] =>
  [...ids].sort((a, b) => URGENCY[weatherOf(world, a, now)] - URGENCY[weatherOf(world, b, now)] || (world.state(a)?.due ?? 0) - (world.state(b)?.due ?? 0));

/**
 * Bauaufträge des Tages: Zulieferer zuerst, am Ende die Abnahme am Zielhaus.
 * `titles` liefert die Namen je Viertel. Gleicher Tag und gleiche Stadt ergeben dieselben Angebote.
 */
/** Häuser aus den Vierteln der nächsten Klausur zuerst. */
const off = (world: CityWorld, id: string): number => (world.focus?.length && !world.focus.includes(world.skill(id)!.district) ? 1 : 0);

export function orderOffers(city: CityState, world: CityWorld, titles: (district: string) => readonly string[], now: number, count = 2): readonly BuildOrder[] {
  const day = dayKey(now);
  const taken = city.offersTaken.day === day ? city.offersTaken.ids : [];
  const houses = workHouses(city, world);
  if (houses.length < 2) return [];
  const pool = [...houses].sort((a, b) => off(world, a) - off(world, b) || hash(day + a) - hash(day + b));
  const offers: BuildOrder[] = [];
  const districts = new Set<string>();
  for (const target of pool) {
    if (offers.length >= count) break;
    const skill = world.skill(target)!;
    // Vor einer Klausur dürfen beide Angebote aus demselben Viertel kommen
    if (districts.has(skill.district) && !world.focus?.includes(skill.district)) continue;
    const suppliers = skill.prerequisites.filter((p) => houses.includes(p));
    const neighbours = houses.filter((h) => h !== target && !suppliers.includes(h) && world.skill(h)!.district === skill.district);
    const before = byUrgency(world, [...new Set([...suppliers, ...neighbours])], now).slice(0, 2);
    if (!before.length) continue;
    districts.add(skill.district);
    const id = `${day}/${target}`;
    if (taken.includes(id)) continue;
    const names = titles(skill.district);
    // Steht ein Kran davor, geht es um große Zahlen – nur, wenn das Zielhaus sie schon kennt
    const sizes = world.sizes?.(target) ?? [];
    const size = sizes.length && !offers.some((o) => o.size) ? sizes[hash(`${id}/Kran`) % sizes.length] : undefined;
    offers.push({
      id,
      title: names[hash(id) % names.length] ?? 'Bauauftrag',
      district: skill.district,
      stages: [...before.map((skillId) => ({ skillId, final: false })), { skillId: target, final: true }],
      done: 0,
      clean: true,
      earned: 0,
      ...(size ? { size } : {}),
    });
  }
  return offers;
}

/** Offene Bauaufträge ohne das Großprojekt; nur sie sind begrenzt. */
export const openOrders = (city: CityState): number => city.orders.filter((o) => !o.big).length;

/** Namen der Etappen eines Großprojekts; die letzte ist immer die Abnahme. */
export const BIG_STEPS = ['Vermessen', 'Fundament', 'Rohbau', 'Innenausbau', 'Abnahme'] as const;
export const bigStep = (order: BuildOrder, i: number): string => (i === order.stages.length - 1 ? BIG_STEPS[4] : BIG_STEPS[i]!);

/** Großprojekt der Woche: vier bis fünf Etappen rund um ein Haus, vom Zulieferer bis zur Abnahme. */
export function bigOffer(city: CityState, world: CityWorld, titles: (district: string) => readonly string[], now: number): BuildOrder | undefined {
  const week = weekKey(now);
  const houses = workHouses(city, world);
  if (city.bigWeek === week || city.orders.some((o) => o.big) || houses.length < BIG.minHouses) return undefined;
  const target = [...houses].sort((a, b) => off(world, a) - off(world, b) || hash(week + a) - hash(week + b))[0]!;
  const skill = world.skill(target)!;
  const near = (id: SkillId): number => {
    const s = world.skill(id)!;
    return skill.prerequisites.includes(id) ? 0 : s.lane === skill.lane ? 1 : s.district === skill.district ? 2 : 3;
  };
  const before = byUrgency(world, houses.filter((h) => h !== target), now).sort((a, b) => near(a) - near(b)).slice(0, BIG.maxStages - 1);
  // In Lernreihenfolge bauen: Grundlagen zuerst
  const order = world.skills.map((s) => s.id).filter((id) => before.includes(id));
  const names = titles(skill.district);
  return { id: `big/${week}`, big: true, title: names[hash(week + target) % names.length] ?? 'Großprojekt', district: skill.district, stages: [...order.map((skillId) => ({ skillId, final: false })), { skillId: target, final: true }], done: 0, clean: true, earned: 0 };
}

/**
 * Rückkehr nach einer Pause: Liegt vieles im Nebel, die Häuser, bei denen eine Aufgabe am meisten bringt.
 * Gezählt wird das verlorene Einkommen am Haus selbst und der Kettenbonus bei allem, was es beliefert.
 */
export function comeback(city: CityState, world: CityWorld, now: number): { readonly houses: readonly SkillId[]; readonly more: number } | undefined {
  const foggy = workHouses(city, world).filter((id) => weatherOf(world, id, now) === 'fog');
  if (foggy.length < COMEBACK.fog) return undefined;
  const base = (id: string): number => PRICES.houseIncome[city.houses[id]?.level ?? 0]!;
  const gain = (id: SkillId): number =>
    base(id) * PRICES.fogFactor +
    world.skills.filter((s) => s.prerequisites.includes(id) && city.houses[s.id] && world.daily(s.id) && chainOf(city, world, s.id, now).state === 'fog').reduce((sum, s) => sum + base(s.id) * chainBonus(city), 0);
  const houses = [...foggy].sort((a, b) => gain(b) - gain(a) || (world.state(a)?.due ?? 0) - (world.state(b)?.due ?? 0)).slice(0, COMEBACK.show);
  return { houses, more: foggy.length - houses.length };
}

export function takeOrder(city: CityState, offer: BuildOrder, now: number): CityState {
  if (offer.big) return city.bigWeek === weekKey(now) || city.orders.some((o) => o.big) ? city : { ...city, orders: [...city.orders, offer], bigWeek: weekKey(now) };
  if (openOrders(city) >= STAGE.maxOpenOrders || city.orders.some((o) => o.id === offer.id)) return city;
  const day = dayKey(now);
  const ids = city.offersTaken.day === day ? city.offersTaken.ids : [];
  return { ...city, orders: [...city.orders, offer], offersTaken: { day, ids: [...ids, offer.id] } };
}

/* ───────────────────────── Zeitalter-Prüfung ───────────────────────── */

export function startExam(city: CityState, world: CityWorld): CityState {
  const p = ageProgress(city, world);
  if (city.exam || !p.ready || p.next === undefined) return city;
  return { ...city, exam: { age: p.next, passed: 0, used: [] } };
}

/** Drei Häuser für die nächste Etappe: möglichst neue, möglichst aus verschiedenen Vierteln. */
export function examSkills(city: CityState, world: CityWorld, rng: Rng, usable: (id: SkillId) => boolean = () => true, before: readonly SkillId[] = city.exam?.used ?? []): readonly SkillId[] {
  const pool = rng.shuffle(workHouses(city, world).filter(usable));
  const used = new Set(before);
  const picked: SkillId[] = [];
  const districts = new Set<string>();
  const take = (ok: (id: SkillId) => boolean) => {
    for (const id of pool) {
      if (picked.length >= STAGE.tasks) return;
      if (picked.includes(id) || !ok(id)) continue;
      picked.push(id);
      districts.add(world.skill(id)!.district);
    }
  };
  take((id) => !used.has(id) && !districts.has(world.skill(id)!.district));
  take((id) => !used.has(id));
  take(() => true);
  for (let i = 0; picked.length && picked.length < STAGE.tasks; i++) picked.push(picked[i]!);
  return picked;
}

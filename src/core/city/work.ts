/** Aufträge, Schnuppern und Zeitalter-Prüfung: Zusammenstellung und Bezahlung. */
import type { SkillId } from '../ids';
import type { Rng } from '../learning/types';
import { ageProgress } from './build';
import { accrue, cityHour, weatherOf } from './income';
import { EXAM_STAGES, PENNANTS_PER_BANNER, PRICES, STAGE, WEEK_DAYS, type Age } from './prices';
import { dayKey, ms, weekKey } from './time';
import type { BuildOrder, CityState, CityWorld } from './types';

/** Womit eine Sitzung verbunden ist (fehlt = normales Training). */
export type CityJob =
  | { readonly kind: 'small'; readonly skillId: SkillId }
  | { readonly kind: 'trial'; readonly skillId: SkillId }
  | { readonly kind: 'build'; readonly orderId: string; readonly stage: number }
  | { readonly kind: 'exam'; readonly age: Age; readonly stage: number };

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

export interface JobEntry {
  readonly skillId: SkillId;
  readonly passed: boolean;
  readonly hint: 0 | 1 | 2 | 3;
  readonly pay: number;
}

/** Abnahme und Prüfung: nur Denkanstoß erlaubt, Lohn erst beim Bestehen. */
export const isStrict = (city: CityState | undefined, job: CityJob | undefined): boolean =>
  job?.kind === 'exam' || (job?.kind === 'build' && !!city?.orders.find((o) => o.id === job.orderId)?.stages[job.stage]?.final);

export const taskPassed = (r: TaskResult): boolean => r.solved && r.wrongSteps <= STAGE.wrongAllowed && r.hint <= 1;

/** Normaler Lohn einer Aufgabe dieser Stufe, in Münzen. */
export const wageFor = (city: CityState, world: CityWorld, level: number, now: number): number =>
  Math.max(1, Math.round(PRICES.wageHours[Math.min(5, Math.max(1, level))]! * cityHour(city, world, now)));

const countToday = (city: CityState, skillId: string, now: number): number => (city.today.day === dayKey(now) ? (city.today.skills[skillId] ?? 0) : 0);

/** Gilt für die nächste Aufgabe zu diesem Skill schon der halbe Lohn? */
export const isHalfWage = (city: CityState, skillId: string, now: number): boolean => countToday(city, skillId, now) + 1 >= PRICES.halfWageFrom;

/** Aufgabenlohn mit allen Abzügen. Fällige Aufgaben und Abnahmen sind vom Schutz vor Münzenjagd ausgenommen. */
export function taskPay(city: CityState, world: CityWorld, r: TaskResult, strict: boolean, now: number): number {
  if (!r.solved || (strict && !taskPassed(r))) return 0;
  let pay = wageFor(city, world, r.level, now);
  if (r.hint === 3) pay *= PRICES.nextLineFactor;
  if (!r.due && !strict && isHalfWage(city, r.skillId, now)) pay *= PRICES.halfWageFactor;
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
export function payTask(city: CityState, world: CityWorld, r: TaskResult, strict: boolean, now: number): { readonly city: CityState; readonly pay: number } {
  const c = accrue(city, world, now);
  const pay = taskPay(c, world, r, strict, now);
  const next = noteTask(c, r.skillId, now);
  return { pay, city: strict ? next : { ...next, coins: next.coins + pay } };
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
}

/** Schließt eine Etappe ab: Boni, Fortschritt von Auftrag oder Prüfung, Zelt nach dem Schnuppern. */
export function finishJob(city: CityState, world: CityWorld, job: CityJob, log: readonly JobEntry[], now: number): { readonly city: CityState; readonly summary: JobSummary } {
  const c = accrue(city, world, now);
  const strict = isStrict(c, job);
  const correct = log.filter((e) => e.passed).length;
  const enough = correct >= STAGE.pass;
  const clean = log.every((e) => e.hint === 0);
  const wage = log.reduce((s, e) => s + e.pay, 0);
  const base = { job, correct, total: log.length, finishBonus: 0, masterBonus: 0 };

  if (job.kind === 'trial') {
    const tents = c.tents.includes(job.skillId) || c.houses[job.skillId] ? c.tents : [...c.tents, job.skillId];
    return { city: { ...c, tents }, summary: { ...base, wage, passed: enough } };
  }

  if (job.kind === 'small') {
    // Ohne 2 richtige Aufgaben kein Abschlussbonus – sonst ließe er sich durch Überspringen verdienen
    const finishBonus = enough ? Math.max(...log.map((e) => e.pay)) * PRICES.finishBonusWages : 0;
    const masterBonus = clean && correct === log.length ? Math.round(wage * PRICES.masterBonus) : 0;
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
    return { city: { ...rest, age: exam.age, ages: { ...rest.ages, [exam.age]: ms(now) } }, summary: { ...base, wage, passed: true, newAge: exam.age } };
  }

  const order = c.orders.find((o) => o.id === job.orderId);
  if (!order || order.done !== job.stage || (strict && !enough)) return { city: c, summary: { ...base, wage: strict ? 0 : wage, passed: false } };
  const next: BuildOrder = { ...order, done: order.done + 1, clean: order.clean && clean, earned: order.earned + wage };
  const paid = strict ? { ...c, coins: c.coins + wage } : c;
  if (next.done < next.stages.length) return { city: { ...paid, orders: paid.orders.map((o) => (o.id === next.id ? next : o)) }, summary: { ...base, wage, passed: true } };
  const target = next.stages.at(-1)!.skillId;
  const finishBonus = wageFor(c, world, c.houses[target]?.level ?? 1, now) * PRICES.finishBonusWages;
  const masterBonus = next.clean ? Math.round(next.earned * PRICES.masterBonus) : 0;
  return {
    city: { ...paid, coins: paid.coins + finishBonus + masterBonus, orders: paid.orders.filter((o) => o.id !== next.id) },
    summary: { ...base, wage, passed: true, finishBonus, masterBonus, orderDone: next },
  };
}

/* ───────────────────────── Auftragsbrett ───────────────────────── */

/** Häuser, mit denen Aufträge arbeiten: gebaut und in der täglichen Übung. */
export const workHouses = (city: CityState, world: CityWorld): readonly SkillId[] => world.skills.filter((s) => city.houses[s.id] && world.daily(s.id)).map((s) => s.id);

const URGENCY = { fog: 0, haze: 1, clear: 2 } as const;

/** Dringendste Häuser zuerst: Nebel, Dunst, dann am längsten nicht geübt. */
export const byUrgency = (world: CityWorld, ids: readonly SkillId[], now: number): SkillId[] =>
  [...ids].sort((a, b) => URGENCY[weatherOf(world, a, now)] - URGENCY[weatherOf(world, b, now)] || (world.state(a)?.due ?? 0) - (world.state(b)?.due ?? 0));

const hash = (s: string): number => [...s].reduce((h, ch) => (Math.imul(h ^ ch.charCodeAt(0), 0x01000193) >>> 0), 0x811c9dc5);

/**
 * Bauaufträge des Tages: Zulieferer zuerst, am Ende die Abnahme am Zielhaus.
 * `titles` liefert die Namen je Viertel. Gleicher Tag und gleiche Stadt ergeben dieselben Angebote.
 */
export function orderOffers(city: CityState, world: CityWorld, titles: (district: string) => readonly string[], now: number, count = 2): readonly BuildOrder[] {
  const day = dayKey(now);
  const taken = city.offersTaken.day === day ? city.offersTaken.ids : [];
  const houses = workHouses(city, world);
  if (houses.length < 2) return [];
  const pool = [...houses].sort((a, b) => hash(day + a) - hash(day + b));
  const offers: BuildOrder[] = [];
  const districts = new Set<string>();
  for (const target of pool) {
    if (offers.length >= count) break;
    const skill = world.skill(target)!;
    if (districts.has(skill.district)) continue;
    const suppliers = skill.prerequisites.filter((p) => houses.includes(p));
    const neighbours = houses.filter((h) => h !== target && !suppliers.includes(h) && world.skill(h)!.district === skill.district);
    const before = byUrgency(world, [...new Set([...suppliers, ...neighbours])], now).slice(0, 2);
    if (!before.length) continue;
    districts.add(skill.district);
    const id = `${day}/${target}`;
    if (taken.includes(id)) continue;
    const names = titles(skill.district);
    offers.push({
      id,
      title: names[hash(id) % names.length] ?? 'Bauauftrag',
      district: skill.district,
      stages: [...before.map((skillId) => ({ skillId, final: false })), { skillId: target, final: true }],
      done: 0,
      clean: true,
      earned: 0,
    });
  }
  return offers;
}

export function takeOrder(city: CityState, offer: BuildOrder, now: number): CityState {
  if (city.orders.length >= STAGE.maxOpenOrders || city.orders.some((o) => o.id === offer.id)) return city;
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
export function examSkills(city: CityState, world: CityWorld, rng: Rng, usable: (id: SkillId) => boolean = () => true): readonly SkillId[] {
  const pool = rng.shuffle(workHouses(city, world).filter(usable));
  const used = new Set(city.exam?.used ?? []);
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

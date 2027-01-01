import { describe, expect, it } from 'vitest';
import type { EpochMs, SkillId } from '../ids';
import { createRng } from '../learning/generator/rng';
import type { FSRSState } from '../learning/types';
import * as C from './index';

const T0 = new Date(2026, 11, 1, 12, 0, 0).getTime();
const H = C.HOUR_MS;
const DAY = 24 * H;

const st = (stability: number, due: number): FSRSState => ({ phase: 'review', stability, difficulty: 5, due: due as EpochMs, lastReview: T0 as EpochMs, reps: 1, lapses: 0, learningStep: 0 });

interface Opt {
  status?: Record<string, 'learn' | 'off'>;
  states?: Record<string, FSRSState>;
  skills?: C.CitySkill[];
}
const skill = (id: string, pre: string[] = [], district = 'pr', lane = 'l1'): C.CitySkill => ({ id: id as SkillId, prerequisites: pre as SkillId[], district, lane });
const SK = [skill('a'), skill('b', ['a']), skill('c', ['a', 'b'], 'fr', 'l2'), skill('d', ['c'], 'fr', 'l2')];

function world(o: Opt = {}): C.CityWorld {
  const skills = o.skills ?? SK;
  const learning = (id: string) => o.status?.[id] !== 'off';
  return { skills, skill: (id) => skills.find((s) => s.id === id), learning, daily: (id) => learning(id) && !!o.states?.[id], state: (id) => o.states?.[id] };
}
const far = T0 + 100 * DAY;
const city = (w: C.CityWorld, p: Partial<C.CityState> = {}): C.CityState => ({ ...C.newCity(w, T0), ...p });
const houses = (x: Record<string, number>): C.CityState['houses'] => Object.fromEntries(Object.entries(x).map(([k, l]) => [k, { level: l as C.HouseLevel, builtAt: T0 as EpochMs }]));

describe('Preisdatei', () => {
  it('ist in sich stimmig', () => {
    expect(C.PRICES.houseIncome).toHaveLength(6);
    expect(C.PRICES.houseCost).toHaveLength(6);
    expect(C.PRICES.wageHours).toHaveLength(6);
    expect(C.PRICES.townHall).toHaveLength(6);
    for (const xs of [C.PRICES.houseIncome, C.PRICES.houseCost, C.PRICES.wageHours, C.PRICES.townHall, C.AGE_PERCENT, C.AGE_MIN_HOUSES]) for (let i = 1; i < xs.length; i++) expect(xs[i]!).toBeGreaterThan(xs[i - 1]!);
    // Startkapital reicht für die ersten beiden Hütten
    expect(C.PRICES.startCoins).toBeGreaterThanOrEqual(2 * C.PRICES.houseCost[1]);
    // Kettenbonus allein bleibt unter dem Deckel
    expect(C.PRICES.chainBonus).toBeLessThan(C.PRICES.incomeBonusCap);
  });
});

describe('Kalender', () => {
  it('Tageswechsel und ISO-Wochen, auch über Zeitumstellung und Jahreswechsel', () => {
    const before = new Date(2027, 2, 27, 15).getTime();
    expect(new Date(C.nextDay(before)).getHours()).toBe(0);
    expect(new Date(C.nextDay(C.nextDay(before))).getDate()).toBe(29);
    expect(C.weekKey(new Date(2026, 11, 23).getTime())).toBe('2026-W52');
    expect(C.weekKey(new Date(2027, 0, 1).getTime())).toBe('2026-W53');
    expect(C.weekKey(new Date(2027, 0, 4).getTime())).toBe('2027-W01');
    expect(C.weekKey(new Date(2025, 11, 29).getTime())).toBe('2026-W01');
  });
});

describe('Nebel und Einkommen', () => {
  const due = T0 + 2 * H; // heute 14 Uhr
  it('Dunst am Tag der Fälligkeit, dichter Nebel ab dem nächsten Tag', () => {
    const w = world({ states: { a: st(5, due) } });
    expect(C.weatherOf(w, 'a', T0)).toBe('clear');
    expect(C.weatherOf(w, 'a', T0 + 3 * H)).toBe('haze');
    expect(C.weatherOf(w, 'a', C.nextDay(T0) - 1)).toBe('haze');
    expect(C.weatherOf(w, 'a', C.nextDay(T0))).toBe('fog');
  });
  it('Dunst kostet nichts, Nebel halbiert, auch der Kettenbonus entfällt', () => {
    const w = world({ states: { a: st(5, due) } });
    const c = city(w, { houses: houses({ a: 3 }) });
    expect(C.houseIncome(c, w, 'a', T0 + 3 * H)).toBeCloseTo(4 * 1.15);
    expect(C.houseIncome(c, w, 'a', T0 + 3 * DAY)).toBeCloseTo(2);
  });
  it('Lieferkette: Nebel beim Zulieferer nimmt nur den Bonus, Dunst stört nicht, abgeschaltete gelten als erfüllt', () => {
    const states = { a: st(5, due), b: st(5, far) };
    const w = world({ states });
    const c = city(w, { houses: houses({ a: 1, b: 3 }) });
    expect(C.chainOf(c, w, 'b', T0 + 3 * H).state).toBe('ok');
    expect(C.chainOf(c, w, 'b', T0 + 2 * DAY)).toEqual({ state: 'fog', by: ['a'] });
    expect(C.houseIncome(c, w, 'b', T0 + 2 * DAY)).toBe(4);
    expect(C.chainOf(city(w, { houses: houses({ b: 3 }) }), w, 'b', T0).state).toBe('missing');
    const off = world({ states, status: { a: 'off' } });
    expect(C.chainOf(c, off, 'b', T0 + 2 * DAY).state).toBe('ok');
  });
  it('ein ruhendes Haus verdient nichts und bekommt keinen Nebel', () => {
    const w = world({ states: { a: st(5, due) }, status: { a: 'off' } });
    const c = city(w, { houses: houses({ a: 5 }) });
    expect(C.isResting(c, w, 'a')).toBe(true);
    expect(C.houseIncome(c, w, 'a', T0)).toBe(0);
    expect(C.weatherOf(w, 'a', far)).toBe('clear');
    expect(C.cityHour(c, w, T0)).toBe(15);
  });
  it('rechnet Nebel, der unterwegs aufzieht, ab seinem Beginn', () => {
    const w = world({ states: { a: st(5, due) } });
    const c = city(w, { houses: houses({ a: 3 }) });
    const midnight = C.nextDay(T0);
    const to = midnight + 6 * H;
    const expected = ((midnight - T0) / H) * (15 + 4.6) + 6 * (15 + 2);
    expect(C.incomeBetween(c, w, T0, to)).toBeCloseTo(expected);
    // in Teilschritten dasselbe
    let x = c;
    for (let t = T0 + H; t <= to; t += H) x = C.accrue(x, w, t);
    expect(x.pending).toBeCloseTo(expected);
  });
  it('das Lager fasst 48 Stunden seit dem letzten Einsammeln', () => {
    const w = world();
    const c = city(w);
    expect(C.accrue(c, w, T0 + 48 * H).pending).toBeCloseTo(48 * 15);
    expect(C.accrue(c, w, T0 + 500 * H).pending).toBeCloseTo(48 * 15);
    const { city: after, coins } = C.collect(c, w, T0 + 500 * H);
    expect(coins).toBe(720);
    expect(after.coins).toBe(820);
    expect(C.accrue(after, w, T0 + 501 * H).pending).toBeCloseTo(15);
  });
  it('Einsammeln verliert keine Bruchteile und nichts beim Zurückstellen der Uhr', () => {
    const w = world();
    let c = city(w);
    for (let i = 1; i <= 60; i++) c = C.collect(c, w, T0 + i * 60_000).city;
    expect(c.coins + c.pending).toBeCloseTo(100 + 15);
    const back = C.accrue({ ...c, pending: 7 }, w, T0 - DAY);
    expect(back.pending).toBe(7);
    expect(C.accrue(back, w, T0 - DAY + H).pending).toBeCloseTo(22);
  });
});

describe('Ausbau', () => {
  it('verlangt Lernstand, Münzen, Fundament und tägliche Übung', () => {
    const w = world({ states: { a: st(50, far), b: st(50, far) } });
    const c = city(w, { coins: 10_000, houses: houses({ a: 1, b: 3 }) });
    expect(C.buildCheck(c, w, 'b')).toMatchObject({ next: 4, cost: 6000, ok: false, foundation: ['a'] });
    expect(C.buildCheck({ ...c, houses: houses({ a: 2, b: 3 }) }, w, 'b').ok).toBe(true);
    expect(C.buildCheck({ ...c, houses: houses({ a: 2, b: 3 }), coins: 5999 }, w, 'b')).toMatchObject({ ok: false, missingCoins: 1 });
    expect(C.buildCheck(c, w, 'c')).toMatchObject({ ok: false, notDaily: true });
    const weak = world({ states: { a: st(2, far) } });
    expect(C.buildCheck(city(weak, { coins: 1e6, houses: houses({ a: 2 }) }), weak, 'a')).toMatchObject({ learn: true, ok: false });
  });
  it('abgeschaltete und ruhende Voraussetzungen blockieren nicht', () => {
    const w = world({ states: { a: st(50, far), b: st(50, far) }, status: { a: 'off' } });
    expect(C.buildCheck(city(w, { coins: 1e5, houses: houses({ a: 1, b: 4 }) }), w, 'b')).toMatchObject({ next: 5, ok: true });
  });
  it('zieht genau den Preis ab und bucht vorher das alte Einkommen', () => {
    const w = world({ states: { a: st(50, far) } });
    const c = C.build(city(w, { houses: {} }), w, 'a', T0 + H);
    expect(c.coins).toBe(50);
    expect(c.houses.a!.level).toBe(1);
    expect(c.pending).toBeCloseTo(15);
    expect(C.build({ ...c, coins: 0 }, w, 'a', T0 + H).houses.a!.level).toBe(1);
  });
  it('Startstadt: aus dem Lernstand, ohne Fundament höchstens Stufe 3', () => {
    const w = world({ states: { a: st(50, far), b: st(50, far), d: st(50, far) } });
    const h = C.startHouses(w, T0);
    expect(h.a!.level).toBe(5);
    expect(h.b!.level).toBe(5);
    expect(h.c).toBeUndefined();
    expect(h.d!.level).toBe(3);
    expect(C.startHouses(world(), T0)).toEqual({});
  });
});

describe('Zeitalter', () => {
  const many = Array.from({ length: 40 }, (_, i) => skill(`s${i}`, [], ['pr', 'fr', 'eq', 'st'][i % 4], `l${i % 5}`));
  const states = (n: number) => Object.fromEntries(many.slice(0, n).map((s) => [s.id, st(5, far)]));
  it('braucht Anteil und Mindestzahl', () => {
    const w = world({ skills: many, states: states(4) });
    expect(C.ageProgress(city(w), w)).toMatchObject({ housed: 4, active: 40, neededShare: 4, neededBuilt: 5, ready: false });
    const w5 = world({ skills: many, states: states(5) });
    expect(C.ageProgress(city(w5), w5).ready).toBe(true);
  });
  it('abschalten hebelt die Schwelle nicht aus: ruhende zählen nur für die Mindestzahl', () => {
    const only = Object.fromEntries(many.slice(1).map((s) => [s.id, 'off' as const]));
    const one = world({ skills: many, states: states(1), status: only });
    expect(C.ageProgress(city(one), one).ready).toBe(false);
    const all = world({ skills: many, states: states(6) });
    const c = city(all);
    const rest = world({ skills: many, states: states(6), status: only });
    expect(C.ageProgress(c, rest)).toMatchObject({ housed: 1, active: 1, built: 6, ready: true });
  });
  it('Prüfung: bestandene Etappen bleiben, Lohn je Etappe genau einmal, Aufstieg nach der dritten', () => {
    const w = world({ skills: many, states: states(6) });
    let c = C.startExam(city(w, { coins: 0 }), w);
    const log = (ok: number): C.JobEntry[] => [0, 1, 2].map((i) => ({ skillId: `s${i}` as SkillId, passed: i < ok, hint: 0, pay: i < ok ? 10 : 0 }));
    const job = (stage: number): C.CityJob => ({ kind: 'exam', age: 1, stage });
    const fail = C.finishJob(c, w, job(0), log(1), T0);
    expect(fail.summary).toMatchObject({ passed: false, wage: 0 });
    expect(fail.city.coins).toBe(0);
    expect(fail.city.exam!.passed).toBe(0);
    for (const s of [0, 1]) c = C.finishJob(c, w, job(s), log(2), T0).city;
    expect(c.exam!.passed).toBe(2);
    // dieselbe Etappe noch einmal abgeben zahlt nicht noch einmal
    expect(C.finishJob(c, w, job(0), log(3), T0).city.coins).toBe(c.coins);
    const end = C.finishJob(c, w, job(2), log(3), T0);
    expect(end.summary.newAge).toBe(1);
    expect(end.city).toMatchObject({ age: 1, coins: 70 });
    expect(end.city.exam).toBeUndefined();
    expect(end.city.ages[1]).toBe(T0);
  });
  it('Prüfungsaufgaben: drei verschiedene Häuser, neue vor schon geprüften', () => {
    const w = world({ skills: many, states: states(9) });
    let c = C.startExam(city(w), w);
    const seen = new Set<string>();
    for (let s = 0; s < 3; s++) {
      const ids = C.examSkills(c, w, createRng(s + 1));
      expect(new Set(ids).size).toBe(3);
      for (const id of ids) seen.add(id);
      c = { ...c, exam: { ...c.exam!, passed: s + 1, used: [...c.exam!.used, ...ids] } };
    }
    expect(seen.size).toBe(9);
    const w5 = world({ skills: many, states: states(5) });
    expect(C.examSkills({ ...C.startExam(city(w5), w5), exam: { age: 1, passed: 2, used: many.slice(0, 5).map((x) => x.id) } }, w5, createRng(3))).toHaveLength(3);
  });
});

describe('Lohn', () => {
  const w = world({ states: { a: st(5, far) } });
  const base: C.TaskResult = { skillId: 'a' as SkillId, level: 2, solved: true, wrongSteps: 0, hint: 0, due: false };
  const c = city(w, { houses: {}, coins: 0 });
  it('nach Stufe in Stadtstunden, „Nächste Zeile“ nur die Hälfte, ungelöst nichts', () => {
    expect([1, 2, 3, 4, 5].map((l) => C.wageFor(c, w, l, T0))).toEqual([11, 15, 23, 30, 45]);
    expect(C.taskPay(c, w, { ...base, hint: 3 }, { strict: false }, T0)).toBe(8);
    expect(C.taskPay(c, w, { ...base, hint: 2 }, { strict: false }, T0)).toBe(15);
    expect(C.taskPay(c, w, { ...base, solved: false }, { strict: false }, T0)).toBe(0);
  });
  it('ab der vierten Aufgabe zum selben Skill halber Lohn; Fälliges, Abnahmen und der nächste Tag ausgenommen', () => {
    let x = c;
    const pays: number[] = [];
    for (let i = 0; i < 5; i++) {
      const r = C.payTask(x, w, base, { strict: false }, T0);
      x = r.city;
      pays.push(r.pay);
    }
    expect(pays).toEqual([15, 15, 15, 8, 8]);
    expect(C.taskPay(x, w, { ...base, due: true }, { strict: false }, T0)).toBe(15);
    expect(C.taskPay(x, w, base, { strict: true }, T0)).toBe(15);
    expect(C.taskPay(x, w, { ...base, skillId: 'b' as SkillId }, { strict: false }, T0)).toBe(15);
    expect(C.taskPay(x, w, base, { strict: false }, T0 + DAY)).toBe(15);
  });
  it('strenge Etappen zahlen erst beim Bestehen und nur mit Denkanstoß und höchstens einem Fehler', () => {
    expect(C.payTask(c, w, base, { strict: true }, T0)).toMatchObject({ pay: 15, city: { coins: 0 } });
    expect(C.taskPay(c, w, { ...base, hint: 2 }, { strict: true }, T0)).toBe(0);
    expect(C.taskPay(c, w, { ...base, wrongSteps: 1, hint: 1 }, { strict: true }, T0)).toBe(15);
    expect(C.taskPay(c, w, { ...base, wrongSteps: 2 }, { strict: true }, T0)).toBe(0);
  });
  it('Kleinauftrag: Abschlussbonus nur mit 2 richtigen, Meisterbonus nur ganz ohne Hilfe', () => {
    const job: C.CityJob = { kind: 'small', skillId: 'a' as SkillId };
    const e = (passed: boolean, hint: 0 | 1 | 2 | 3 = 0): C.JobEntry => ({ skillId: 'a' as SkillId, passed, hint, pay: passed ? 20 : 0 });
    expect(C.finishJob(c, w, job, [e(true), e(true), e(true)], T0).summary).toMatchObject({ wage: 60, finishBonus: 20, masterBonus: 15 });
    expect(C.finishJob(c, w, job, [e(true), e(true, 1), e(true)], T0).summary).toMatchObject({ finishBonus: 20, masterBonus: 0 });
    expect(C.finishJob(c, w, job, [e(false), e(false), e(false)], T0)).toMatchObject({ summary: { finishBonus: 0, masterBonus: 0 }, city: { coins: 0 } });
  });
  it('Schnuppern stellt ein Zelt auf, aber kein Haus', () => {
    const r = C.finishJob(c, w, { kind: 'trial', skillId: 'b' as SkillId }, [], T0);
    expect(r.city.tents).toEqual(['b']);
    expect(r.city.houses.b).toBeUndefined();
    expect(C.finishJob(r.city, w, { kind: 'trial', skillId: 'b' as SkillId }, [], T0).city.tents).toEqual(['b']);
  });
});

describe('Bauauftrag', () => {
  const w = world({ states: { a: st(5, T0 - 3 * DAY), b: st(5, far), c: st(5, far) } });
  const titles = () => ['Die Kettenbrücke'];
  const c = city(w, { coins: 0 });
  const e = (id: string, passed = true, hint: 0 | 1 | 2 | 3 = 0): C.JobEntry => ({ skillId: id as SkillId, passed, hint, pay: passed ? 10 : 0 });
  it('Angebote: gebaute Häuser, Abnahme am Schluss, am selben Tag gleich, angenommen verschwinden sie', () => {
    const offers = C.orderOffers(c, w, titles, T0);
    expect(offers.length).toBeGreaterThan(0);
    for (const o of offers) {
      expect(o.stages.length).toBeGreaterThanOrEqual(2);
      expect(o.stages.length).toBeLessThanOrEqual(3);
      expect(o.stages.map((s) => s.final)).toEqual(o.stages.map((_, i) => i === o.stages.length - 1));
      expect(new Set(o.stages.map((s) => s.skillId)).size).toBe(o.stages.length);
    }
    expect(C.orderOffers(c, w, titles, T0 + H)).toEqual(offers);
    const taken = C.takeOrder(c, offers[0]!, T0);
    expect(taken.orders).toHaveLength(1);
    expect(C.orderOffers(taken, w, titles, T0).some((o) => o.id === offers[0]!.id)).toBe(false);
    expect(C.orderOffers(city(world()), world(), titles, T0)).toEqual([]);
  });
  it('Etappen, Abnahme ohne Lohn bei Misserfolg, Boni am Ende', () => {
    const order: C.BuildOrder = { id: 'o', title: 't', district: 'fr', stages: [{ skillId: 'a' as SkillId, final: false }, { skillId: 'c' as SkillId, final: true }], done: 0, clean: true, earned: 0 };
    let x = C.takeOrder(c, order, T0);
    const job = (stage: number): C.CityJob => ({ kind: 'build', orderId: 'o', stage });
    expect(C.isStrict(x, job(0))).toBe(false);
    expect(C.isStrict(x, job(1))).toBe(true);
    x = C.finishJob(x, w, job(0), [e('a'), e('a'), e('a', false)], T0).city;
    expect(x.orders[0]).toMatchObject({ done: 1, earned: 20, clean: true });
    const fail = C.finishJob(x, w, job(1), [e('c'), e('c', false), e('c', false)], T0);
    expect(fail.summary).toMatchObject({ passed: false, wage: 0 });
    expect(fail.city.orders[0]!.done).toBe(1);
    const ok = C.finishJob(x, w, job(1), [e('c'), e('c'), e('c')], T0);
    expect(ok.city.orders).toHaveLength(0);
    const wage = C.wageFor(x, w, x.houses.c!.level, T0);
    expect(ok.summary).toMatchObject({ passed: true, wage: 30, finishBonus: wage, masterBonus: Math.round(50 * 0.25) });
    expect(ok.city.coins).toBe(30 + wage + 13);
  });
});

describe('Woche und Meilensteine', () => {
  const w = world({ states: { a: st(5, far) } });
  it('vier Übungstage ergeben genau einen Wimpel, eine leere Woche nimmt keinen weg', () => {
    let c = city(w);
    const mon = new Date(2026, 10, 30, 9).getTime();
    for (const d of [0, 0, 1, 2]) c = C.noteTask(c, 'a', mon + d * DAY);
    expect(c.pennants).toBe(0);
    for (const d of [3, 4, 5]) c = C.noteTask(c, 'a', mon + d * DAY);
    expect(c.pennants).toBe(1);
    c = C.noteTask(c, 'a', mon + 21 * DAY);
    expect(c.pennants).toBe(1);
    expect(C.banners({ ...c, pennants: 9 })).toEqual({ banners: 2, pennants: 1 });
  });
  it('zahlt jeden Meilenstein genau einmal', () => {
    const c = city(w, { coins: 0 });
    const r = C.checkMilestones(c, w, T0, true);
    expect(r.reached.map((m) => m.id)).toEqual(['first-house', 'first-stage']);
    expect(r.city.coins).toBe(100);
    expect(C.checkMilestones(r.city, w, T0, true).reached).toEqual([]);
    expect(C.nextMilestones(r.city)).toHaveLength(3);
  });
});

describe('Texte', () => {
  it('fünfzehn Viertel mit je sechs Leitgebäuden, Szenen mit höchstens drei Sätzen', () => {
    expect(C.DISTRICTS).toHaveLength(15);
    expect(new Set(C.DISTRICTS.flatMap((d) => d.landmarks)).size).toBe(90);
    for (const s of C.SCENES) for (const l of s.lines) expect(l.text.replace(/„[^“]*“/g, '').split(/[.!?](?:\s|$)/).filter((x) => x.trim()).length, l.text).toBeLessThanOrEqual(3);
    for (let a = 1; a <= 5; a++) expect(C.sceneById(`age-${a}`)).toBeDefined();
  });
});

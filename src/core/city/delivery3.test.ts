/** Lieferung 3: Wahrzeichen, Blaupausen, Universität, Expedition, Museum, Gestaltung. */
import { describe, expect, it } from 'vitest';
import type { EpochMs, SkillId } from '../ids';
import type { FSRSState } from '../learning/types';
import * as C from './index';

const T0 = new Date(2026, 11, 1, 12, 0, 0).getTime(); // Dienstag
const DAY = 24 * C.HOUR_MS;
const st = (due: number): FSRSState => ({ phase: 'review', stability: 60, difficulty: 5, due: due as EpochMs, lastReview: T0 as EpochMs, reps: 5, lapses: 0, learningStep: 0 });
const ids = ['a', 'b', 'c', 'd', 'e', 'f'];
const SK: C.CitySkill[] = ids.map((id, i) => ({ id: id as SkillId, prerequisites: i ? [ids[i - 1] as SkillId] : [], district: 'pr', lane: 'l' }));
const world = (due: Record<string, number> = {}, labs = 0): C.CityWorld => ({ skills: SK, skill: (id) => SK.find((s) => s.id === id), learning: () => true, daily: (id) => ids.includes(id), state: (id) => st(due[id] ?? T0 + 100 * DAY), lairs: () => ids, labs });
const w = world();
const city = (p: Partial<C.CityState> = {}, levels: Record<string, number> = { a: 3, b: 3, c: 2 }): C.CityState => ({
  ...C.newCity(world(), T0),
  houses: Object.fromEntries(Object.entries(levels).map(([k, l]) => [k, { level: l as C.HouseLevel, builtAt: T0 as EpochMs }])),
  coins: 1_000_000,
  ...p,
});
const good = (pay = 10): C.JobEntry => ({ skillId: 'b' as SkillId, passed: true, hint: 0, pay });
const bad: C.JobEntry = { skillId: 'b' as SkillId, passed: false, hint: 0, pay: 0 };
const all8 = (age: number) => ({ landmarks: { [age]: 8 } });

describe('Wahrzeichen', () => {
  it('besteht aus 8 Teilen, die zusammen genau den Preis ergeben; das erste kostet 2 000', () => {
    expect(C.PRICES.landmark[0]).toBe(2000);
    for (const l of C.LANDMARKS) {
      expect(l.parts).toHaveLength(8);
      const costs = l.parts.map((_, i) => C.partCost(l.age, i));
      expect(costs.reduce((a, b) => a + b)).toBe(C.PRICES.landmark[l.age]);
      for (let i = 1; i < 8; i++) expect(costs[i]).toBeGreaterThanOrEqual(costs[i - 1]!);
      if (l.age) expect(C.PRICES.landmark[l.age]).toBeGreaterThan(C.PRICES.landmark[l.age - 1]!);
    }
  });

  it('braucht je Teil eine Blaupause und Münzen und sein Zeitalter', () => {
    const c = city({ blueprints: 1, coins: 100 });
    const one = C.buildPart(c, w, 0, T0);
    expect(one).toMatchObject({ blueprints: 0, coins: 0, landmarks: { 0: 1 } });
    expect(C.buildPart(one, w, 0, T0)).toBe(one);
    expect(C.partCheck({ ...one, coins: 9999 }, 0)).toMatchObject({ missingPrint: true, ok: false });
    expect(C.partCheck({ ...c, coins: 99 }, 0)).toMatchObject({ missingCoins: 1, ok: false });
    expect(C.buildPart({ ...c, coins: 1e6 }, w, 1, T0).landmarks).toBeUndefined();
    const full = city({ blueprints: 5, ...all8(0) });
    expect(C.buildPart(full, w, 0, T0)).toBe(full);
  });

  it('wirkt erst, wenn alle 8 Teile stehen', () => {
    expect(C.storageHours(city({ landmarks: { 0: 7 } }))).toBe(48);
    expect(C.storageHours(city(all8(0)))).toBe(60);
    expect(C.researchCost(city({ age: 1, ...all8(1) }), w, 1)).toBe(900);
    const s = C.SCHEMES.find((x) => x.price === 1200)!;
    expect(C.schemePrice(city(all8(2)), s.id)).toBe(1020);
    expect(C.hintPrice(city(all8(2)), w, 3, 3, T0)).toBeLessThan(C.hintPrice(city(), w, 3, 3, T0));
    expect(C.houseIncome(city(all8(5)), w, 'b', T0) / C.houseIncome(city(), w, 'b', T0)).toBeCloseTo(1.2 / 1.15);
  });

  it('größeres Lager verschenkt nichts rückwirkend', () => {
    const late = T0 + 100 * C.HOUR_MS;
    const before = C.accrue(city(), w, late).pending;
    const after = C.buildPart(city({ blueprints: 1, landmarks: { 0: 7 } }), w, 0, late);
    expect(after.pending).toBeCloseTo(before);
    expect(C.accrue(after, w, late + C.HOUR_MS).pending).toBeCloseTo(before);
  });

  it('Eisenbrücke hebt nur den Lohn für Klein- und Bauaufträge', () => {
    const c = city(all8(4));
    const r: C.TaskResult = { skillId: 'b' as SkillId, level: 5, solved: true, wrongSteps: 0, hint: 0, due: true };
    const pay = (x: C.CityState, job?: C.CityJob) => C.taskPay(x, w, r, C.payMode(x, job), T0);
    const base = pay(c);
    expect(base).toBe(C.wageFor(c, w, 5, T0));
    expect(pay(c, { kind: 'small', skillId: 'b' as SkillId })).toBe(Math.round(base * 1.1));
    expect(pay(c, { kind: 'trial', skillId: 'b' as SkillId })).toBe(base);
    expect(pay(c, { kind: 'hunt', creature: 'x', skillId: 'b' as SkillId })).toBe(base);
  });

  it('Sternwarte nennt die Häuser der nächsten drei Tage, das früheste zuerst', () => {
    const ww = world({ a: T0 + DAY, b: T0 + 1, c: T0 + 5 * DAY });
    expect(C.fogForecast(city(), ww, T0)).toEqual([]);
    const f = C.fogForecast(city(all8(3)), ww, T0);
    expect(f.map((x) => x.id)).toEqual(['b', 'a']);
    expect(f[0]!.at).toBe(C.fogStart(T0 + 1));
  });
});

describe('Blaupausen', () => {
  it('gibt es zwei je Zeitalter, auch nachträglich, aber nie doppelt', () => {
    const r = C.creditAges(city({ age: 3, blueprints: 1, ages: { 1: T0 as EpochMs, 2: T0 as EpochMs, 3: T0 as EpochMs } }));
    expect(r).toMatchObject({ prints: 6, city: { blueprints: 7 } });
    expect(C.creditAges(r.city)).toEqual({ city: r.city, prints: 0 });
    const c = city({ exam: { age: 1, passed: 2, used: [] } });
    const f = C.finishJob(c, w, { kind: 'exam', age: 1, stage: 2 }, [good(), good(), bad], T0);
    expect(f.summary).toMatchObject({ newAge: 1, prints: 2 });
    expect(C.creditAges(f.city).city.blueprints).toBe(2);
  });

  it('10 fällige Gesetzeskarten geben eine; neue und am selben Tag wiederholte zählen nicht', () => {
    let c = city();
    expect(C.noteLawCard(c, 'x', false, T0).city).toBe(c);
    let prints = 0;
    for (let i = 0; i < 10; i++) {
      const r = C.noteLawCard(c, `l${i}`, true, T0);
      prints += r.prints;
      c = r.city;
      expect(C.noteLawCard(c, `l${i}`, true, T0).city).toBe(c);
    }
    expect(prints).toBe(1);
    expect(c).toMatchObject({ blueprints: 1, lawCards: { count: 0 } });
    expect(C.noteLawCard(c, 'l0', true, T0 + DAY).city.lawCards!.count).toBe(1);
  });

  it('Große Inspektion: 1, 2 oder 3 Blaupausen, höchstens einmal je Woche, nur fürs Durchhalten', () => {
    expect([0, 49, 50, 74, 75, 100].map(C.inspectionPrints)).toEqual([1, 1, 2, 2, 3, 3]);
    const c = city();
    expect(C.noteInspection(c, false, 100, T0).city).toBe(c);
    const r = C.noteInspection(c, true, 80, T0);
    expect(r).toMatchObject({ prints: 3, city: { blueprints: 3, inspection: { best: 80, count: 1 } } });
    expect(C.noteInspection(r.city, true, 100, T0 + DAY).prints).toBe(0);
    expect(C.noteInspection(r.city, true, 20, T0 + 7 * DAY)).toMatchObject({ prints: 1, city: { inspection: { best: 80, count: 2 } } });
    expect(C.checkMilestones(r.city, w, T0).reached.map((m) => m.id)).toContain('inspection');
  });

  it('durchgehalten heißt: nicht abgegeben und höchstens die Hälfte übersprungen', () => {
    const on = { solved: true, ms: 9000 };
    const skip = { solved: null, ms: 5000, skipped: true };
    const stuck = { solved: null, ms: 90_000, skipped: true };
    const late = { solved: null, ms: 0 };
    expect(C.inspectionHeld([stuck, stuck, stuck, skip], false)).toBe(true); // nichts gelöst, aber durchgehalten
    expect(C.inspectionHeld([on, on, skip, skip], false)).toBe(true);
    expect(C.inspectionHeld([on, skip, skip, skip], false)).toBe(false);
    expect(C.inspectionHeld([on, on, on, on], true)).toBe(false);
    expect(C.inspectionHeld([on, late, late, late], false)).toBe(true);
    expect(C.inspectionHeld([late, late], false)).toBe(false);
  });
});

describe('Universität', () => {
  it('hat je Zeitalter drei Wege, und höchstens einer erhöht das stündliche Einkommen', () => {
    for (const a of [0, 1, 2, 3, 4, 5] as const) expect(C.pathsOf(a)).toHaveLength(3);
    const base = C.houseIncome(city(), w, 'a', T0);
    const raised = C.RESEARCH.filter((r) => C.houseIncome(city({ research: { [r.age]: r.id } }), w, 'a', T0) !== base);
    expect(raised.map((r) => r.id)).toEqual(['steam']);
  });

  it('jeder Weg ändert wirklich etwas', () => {
    const probe = (c: C.CityState) => JSON.stringify([C.storageHours(c), C.hintCut(c), C.gearCut(c), C.masterFactor(c), [1, 2, 3, 4, 5].map((l) => C.buildCut(c, l)), C.creatureHours(c), C.schemeCut(c), C.halfWageFrom(c), C.thirdTryOpen(c, T0), C.insuranceCut(c), C.incomeBonus(c), C.finishFactor(c), C.tripsPerWeek(c), C.orderBonus(c, 'small'), C.orderBonus(c, 'build')]);
    const none = probe(city());
    const seen = C.RESEARCH.map((r) => probe(city({ research: { [r.age]: r.id } })));
    expect(seen).not.toContain(none);
  });

  it('Einkommensboni bleiben zusammen unter dem Deckel von 25 %', () => {
    const c = city({ ...all8(5), research: { 4: 'steam' } });
    expect(C.houseIncome(c, w, 'b', T0)).toBeCloseTo(C.PRICES.houseIncome[3]! * 1.25);
  });

  it('Labs senken die Kosten um je 1 %, Umlernen geht einmal je Woche für 6 Stadtstunden', () => {
    expect(C.researchCost(city(), world({}, 22), 0)).toBe(234);
    const c = C.learnPath(city(), w, 'granary', T0);
    expect(c.coins).toBe(1_000_000 - 300);
    expect(C.learnPath(c, w, 'academy', T0)).toBe(c); // Zeitalter noch nicht erreicht
    const cost = C.relearnCost(c, w, T0);
    expect(cost).toBe(Math.round(6 * C.cityHour(c, w, T0)));
    const d = C.learnPath(c, w, 'signs', T0);
    expect(d).toMatchObject({ research: { 0: 'signs' }, coins: c.coins - cost });
    expect(C.learnPath(d, w, 'granary', T0 + DAY)).toBe(d);
    expect(C.learnPath(d, w, 'granary', T0 + 7 * DAY).research).toEqual({ 0: 'granary' });
  });

  it('dritter Versuch: eine Aufgabe je Woche, nur in Abnahmen', () => {
    const order: C.BuildOrder = { id: 'o', title: 'T', district: 'pr', stages: [{ skillId: 'b' as SkillId, final: true }], done: 0, clean: true, earned: 0 };
    const c = city({ research: { 3: 'third-try' }, orders: [order], exam: { age: 1, passed: 0, used: [] } });
    const r: C.TaskResult = { skillId: 'b' as SkillId, level: 3, solved: true, wrongSteps: 2, hint: 0, due: false };
    const mode = C.payMode(c, { kind: 'build', orderId: 'o', stage: 0 });
    const one = C.payTask(c, w, r, mode, T0);
    expect(one.pay).toBeGreaterThan(0);
    expect(one.city.thirdTry).toBe(C.weekKey(T0));
    expect(C.payTask(one.city, w, r, mode, T0).pay).toBe(0);
    expect(C.payTask(c, w, { ...r, wrongSteps: 1 }, mode, T0).city.thirdTry).toBeUndefined();
    expect(C.payTask(c, w, { ...r, wrongSteps: 3 }, mode, T0).pay).toBe(0);
    expect(C.payTask(c, w, r, C.payMode(c, { kind: 'exam', age: 1, stage: 0 }), T0).pay).toBe(0);
  });
});

describe('Expedition', () => {
  const run = (c: C.CityState, log = [good(), good(), bad], at = T0) => C.finishJob(c, w, { kind: 'trip', id: c.trip!.id, stage: c.trip!.done }, log, at);

  it('höchstens zwei pro Woche, erst ab drei Häusern, nur eine gleichzeitig', () => {
    expect(C.startTrip(city({}, { a: 1, b: 1 }), w, 4, T0).trip).toBeUndefined();
    let c = city();
    const cost = C.gearCost(c, w, 4, T0);
    for (const left of [1, 0]) {
      c = C.startTrip(c, w, 4, T0);
      expect(C.startTrip(c, w, 4, T0)).toBe(c);
      for (let i = 0; i < 3; i++) c = run(c).city;
      expect(c.trip).toBeUndefined();
      expect(C.tripsLeft(c, T0)).toBe(left);
    }
    expect(C.startTrip(c, w, 4, T0)).toBe(c);
    expect(C.startTrip(c, w, 4, T0 + 7 * DAY).trip).toBeDefined();
    expect(cost).toBe(Math.round(4 * C.cityHour(city(), w, T0)));
  });

  it('die Truhe enthält genau das, was vorher angezeigt wurde', () => {
    for (const gear of [4, 8, 12] as const) {
      let c = C.startTrip(city(), w, gear, T0);
      for (let i = 0; i < 3; i++) {
        const shown = C.chestAt(c, w, gear, i, T0);
        const r = run(c);
        expect(r.summary.chest!.reward).toEqual(shown);
        c = r.city;
      }
      expect(c.stock).toBeDefined();
      expect(c.vouchers?.map((v) => v.percent)).toEqual(gear === 4 ? [10] : gear === 8 ? [10, 50] : [25]);
      expect([c.roofs?.length ?? 0, Object.keys(c.finds ?? {}).length]).toEqual(gear === 4 ? [1, 0] : gear === 8 ? [0, 0] : [0, 1]);
    }
  });

  it('zwei von drei richtig öffnen die Truhe, drei bringen eine Seite, sonst wird nur die Station wiederholt', () => {
    const c = C.startTrip(city(), w, 4, T0);
    const fail = run(c, [good(), bad, bad]);
    expect(fail.summary.passed).toBe(false);
    expect(fail.city.trip!.done).toBe(0);
    expect(run(c).city.pages).toBeUndefined();
    expect(run(c, [good(), good(), good()]).summary.chest!.page).toBe(1);
  });

  it('keine Ausrüstung bringt mehr Münzen ein, als sie kostet, auch nicht mit Rabatt', () => {
    const c = city({ research: { 0: 'provisions' } });
    for (const gear of [4, 8, 12] as const) {
      const coins = [0, 1, 2].map((i) => C.chestAt(c, w, gear, i, T0)).reduce((s, r) => s + ('coins' in r ? r.coins : 0), 0);
      expect(coins).toBeLessThan(C.gearCost(c, w, gear, T0));
    }
  });

  it('wer alle Schemata hat, bekommt Münzen statt Rabatt', () => {
    const c = city({ schemes: Object.fromEntries(C.SCHEMES.map((s) => [s.id, T0 as EpochMs])) });
    expect(C.chestAt(c, w, 8, 2, T0)).toMatchObject({ kind: 'coins', coins: Math.round(3 * C.cityHour(c, w, T0)) });
  });

  it('Rabatte gelten einzeln und verschwinden erst, wenn sie etwas bringen', () => {
    const s = C.SCHEMES.find((x) => x.price === 1200)!;
    const v = { vouchers: [{ percent: 25, coins: 40 }, { percent: 50, coins: 120 }] };
    const c = C.buyScheme(city(v), s.id, T0, 25);
    expect(c.coins).toBe(1_000_000 - 900);
    expect(c.vouchers).toEqual([{ percent: 50, coins: 120 }]);
    const sale = C.buyScheme(city({ ...v, sales: [s.id] }), s.id, T0, 25);
    expect(sale.coins).toBe(1_000_000 - 600);
    expect(sale.vouchers).toHaveLength(2);
    expect(C.buyScheme(city(), s.id, T0, 50).coins).toBe(1_000_000 - 1200); // kein Gutschein da
    expect(C.cashVoucher(city(v), v.vouchers[1]!)).toMatchObject({ coins: 1_000_120, vouchers: [v.vouchers[0]] });
  });

  it('Zeitwahl schlägt die offene Station vor', () => {
    const c = C.startTrip(city(), w, 4, T0);
    expect(C.planVisit(c, w, 15, T0).some((j) => j.kind === 'trip')).toBe(true);
    expect(C.jobOpen(c, w, { kind: 'trip', id: c.trip!.id, stage: 0 })).toBe(true);
    expect(C.jobOpen(c, w, { kind: 'trip', id: c.trip!.id, stage: 1 })).toBe(false);
  });
});

describe('Museum', () => {
  it('hat 24 Fundstücke in 8 Sets zu je 3', () => {
    expect(C.FINDS).toHaveLength(24);
    expect(new Set(C.FINDS.map((x) => x.id)).size).toBe(24);
    for (const s of C.SETS) expect(C.FINDS.filter((x) => x.set === s.id)).toHaveLength(3);
  });

  it('liefert ohne Doppelte, meldet volle Sets und danach seltenen Schmuck', () => {
    let c = city();
    const sets: string[] = [];
    for (let i = 0; i < 25; i++) {
      const at = T0 + i * 7 * DAY;
      c = C.startTrip(c, w, 12, at);
      for (let k = 0; k < 3; k++) {
        const r = C.finishJob(c, w, { kind: 'trip', id: c.trip!.id, stage: k }, [good(), good(), good()], at);
        if (r.summary.chest!.set) sets.push(r.summary.chest!.set.id);
        if (i === 24 && k === 2) expect(r.summary.chest!.reward).toMatchObject({ kind: 'decor', id: C.RARE_DECOR[0]!.id });
        c = r.city;
      }
    }
    expect(Object.keys(c.finds!)).toHaveLength(24);
    expect(sets).toEqual(C.SETS.map((s) => s.id));
    expect(c.pages).toBe(C.PAGES.length);
  });
});

describe('Gestaltung', () => {
  it('bringt keinen Rechenvorteil', () => {
    let c = C.paint(city({ roofs: ['gold'] }), w, 'a', 'wall', 'mint', T0);
    c = C.paint(c, w, 'a', 'roof', 'gold', T0);
    c = C.placeDecor(c, w, 'l/0', 'park', T0);
    expect(C.cityHour(c, w, T0)).toBe(C.cityHour(city(), w, T0));
    expect(c.looks).toEqual({ a: { wall: 'mint', roof: 'gold' } });
  });

  it('seltene Dächer erst nach dem Fund, dann gratis; Zurücksetzen kostet nichts', () => {
    const c = city();
    expect(C.paint(c, w, 'a', 'roof', 'gold', T0)).toBe(c);
    const d = C.paint(c, w, 'a', 'roof', 'moss', T0);
    expect(d.coins).toBeLessThan(c.coins);
    const e = C.paint(d, w, 'a', 'roof', undefined, T0);
    expect(e.coins).toBe(d.coins);
    expect(e.looks!.a).toEqual({});
  });

  it('Schmuck kommt zuerst aus dem Lager und beim Abräumen dorthin zurück', () => {
    const c = city({ stock: { bell: 1 } });
    expect(C.placeDecor(c, w, 'l/0', 'crystal', T0)).toBe(c); // nicht käuflich
    const d = C.placeDecor(c, w, 'l/0', 'bell', T0);
    expect(d).toMatchObject({ coins: c.coins, stock: { bell: 0 }, decor: { 'l/0': 'bell' } });
    const e = C.placeDecor(d, w, 'l/0', 'tree', T0);
    expect(e).toMatchObject({ stock: { bell: 1 }, decor: { 'l/0': 'tree' } });
    expect(C.clearDecor(e, 'l/0')).toMatchObject({ stock: { bell: 1, tree: 1 }, decor: {} });
  });

  it('beim Umziehen geht nie ein Haus verloren', () => {
    let c = C.swapPlaces(city(), ids, 'a', 'e');
    c = C.swapPlaces(c, ids, 'e', 'c');
    const at = C.arrange(ids, c.places);
    expect([...at.values()].sort()).toEqual(ids);
    expect([at.get('a'), at.get('e'), at.get('c')]).toEqual(['e', 'c', 'a']);
    // Skill ausgeblendet oder dazugekommen
    for (const set of [['a', 'b', 'c', 'd'], ['b', 'e', 'f'], [...ids, 'neu']]) expect([...C.arrange(set, c.places).values()].sort()).toEqual([...set].sort());
    expect(C.arrange(['a'], { a: 'zzz' }).get('a')).toBe('a');
    let back = C.swapPlaces(c, ids, 'e', 'c');
    back = C.swapPlaces(back, ids, 'a', 'e');
    expect(back.places).toEqual({});
  });
});

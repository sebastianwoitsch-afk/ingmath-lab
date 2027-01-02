/** Lieferung 2: Risiko, Baustelle, Archiv, Nebelwesen, Zeitwahl, Stadtfest. */
import { describe, expect, it } from 'vitest';
import type { EpochMs, SkillId } from '../ids';
import type { FSRSState } from '../learning/types';
import * as C from './index';

const T0 = new Date(2026, 11, 1, 12, 0, 0).getTime(); // Dienstag
const DAY = 24 * C.HOUR_MS;
const far = T0 + 100 * DAY;
const st = (due: number): FSRSState => ({ phase: 'review', stability: 60, difficulty: 5, due: due as EpochMs, lastReview: T0 as EpochMs, reps: 5, lapses: 0, learningStep: 0 });
const ids = ['a', 'b', 'c', 'd', 'e', 'f'];
const SK: C.CitySkill[] = ids.map((id, i) => ({ id: id as SkillId, prerequisites: i ? [ids[i - 1] as SkillId] : [], district: i < 3 ? 'pr' : 'fr', lane: 'l' }));

function world(o: { due?: Record<string, number>; off?: string[]; lairs?: C.CityWorld['lairs'] } = {}): C.CityWorld {
  const daily = (id: string) => ids.includes(id) && !o.off?.includes(id);
  return { skills: SK, skill: (id) => SK.find((s) => s.id === id), learning: () => true, daily, state: (id) => st(o.due?.[id] ?? far), lairs: o.lairs ?? ((bug) => (C.creatureById(bug) ? ids.filter(daily) : [])) };
}
const order = (target: string, p: Partial<C.BuildOrder> = {}): C.BuildOrder => ({ id: 'o', title: 'Test', district: 'pr', stages: [{ skillId: 'a' as SkillId, final: false }, { skillId: target as SkillId, final: true }], done: 1, clean: true, earned: 40, ...p });
const city = (levels: Record<string, number>, p: Partial<C.CityState> = {}): C.CityState => ({
  ...C.newCity(world(), T0),
  houses: Object.fromEntries(Object.entries(levels).map(([k, l]) => [k, { level: l as C.HouseLevel, builtAt: T0 as EpochMs }])),
  coins: 1000,
  ...p,
});
const job = (stage = 1): C.CityJob => ({ kind: 'build', orderId: 'o', stage });
const good = (pay: number): C.JobEntry => ({ skillId: 'b' as SkillId, passed: true, hint: 0, pay });
const bad = (bug?: string): C.JobEntry => ({ skillId: 'b' as SkillId, passed: false, hint: 0, pay: 0, ...(bug ? { bug } : {}) });
const w = world();

describe('Abnahme mit Risiko', () => {
  it('bietet je Hausstufe genau die Risiken aus dem Konzept an', () => {
    const table = [1, 2, 3, 4, 5].map((l) => C.riskOffer(city({ b: l }), w, 'b', T0).options.filter((o) => o.risk).map((o) => [o.risk, o.level, o.need, o.mixed]));
    expect(table).toEqual([
      [],
      [[1, 3, 2, false]],
      [[1, 4, 2, false], [2, 5, 2, false]],
      [[1, 5, 2, false], [2, 5, 3, false]],
      [[1, 5, 3, false], [2, 5, 3, true]],
    ]);
  });

  it('niemand verliert mehr, als das Haus hat', () => {
    for (const l of [1, 2, 3, 4, 5]) for (const o of C.riskOffer(city({ b: l }), w, 'b', T0).options) expect(l - o.loss).toBeGreaterThanOrEqual(1);
  });

  it('zahlt das 3- und 6-Fache vom Lohn der eigenen Hausstufe, auch bei schwereren Aufgaben', () => {
    const c = city({ b: 3 });
    const wage = C.wageFor(c, w, 3, T0);
    const r: C.TaskResult = { skillId: 'b' as SkillId, level: 5, solved: true, wrongSteps: 0, hint: 0, due: false };
    for (const [risk, f] of [[1, 3], [2, 6]] as const) {
      const s = C.startRisk({ ...c, orders: [order('b')] }, w, 'o', risk, false, T0);
      expect(C.taskPay(s, w, r, C.payMode(s, job()), T0)).toBe(wage * f);
      expect(C.taskPay(s, w, { ...r, wrongSteps: 2 }, C.payMode(s, job()), T0)).toBe(0);
    }
  });

  it('geht nur ohne Dunst und Nebel, nur einmal, und die Versicherung kostet sofort', () => {
    const c = city({ b: 3 }, { orders: [order('b')] });
    expect(C.startRisk(c, world({ due: { b: T0 - 1 } }), 'o', 1, false, T0)).toBe(c);
    const fee = C.insuranceFee(c, w, 'b', T0);
    expect(fee).toBe(Math.round(1.5 * C.wageFor(c, w, 3, T0)));
    const s = C.startRisk(c, w, 'o', 2, true, T0);
    expect(s.coins).toBe(1000 - fee);
    expect(C.startRisk(s, w, 'o', 1, false, T0)).toBe(s);
    expect(C.startRisk({ ...c, coins: 0 }, w, 'o', 2, true, T0).orders[0]!.attempt).toBeUndefined();
  });

  it('bestanden: vervielfachter Lohn, Boni vom normalen Lohn, bei Risiko 2 ein Gutschein', () => {
    const c = C.startRisk(city({ b: 3 }, { orders: [order('b')] }), w, 'o', 2, false, T0);
    const wage = C.wageFor(c, w, 3, T0);
    const r = C.finishJob(c, w, job(), [good(6 * wage), good(6 * wage), bad()], T0);
    expect(r.summary).toMatchObject({ passed: true, risk: 2, wage: 12 * wage, finishBonus: wage, masterBonus: Math.round((40 + 2 * wage) * 0.25), gift: 'coupon' });
    expect(r.city.coins).toBe(1000 + 12 * wage + wage + Math.round((40 + 2 * wage) * 0.25));
    expect(r.city.houses.b!.level).toBe(3);
    // Gutschein bezahlt genau den nächsten Ausbau und ist dann weg
    const check = C.buildCheck({ ...r.city, coins: 0 }, w, 'b');
    expect(check).toMatchObject({ coupon: true, cost: 0, missingCoins: 0 });
    const strong = { ...r.city, coins: 0, houses: { ...r.city.houses, a: { level: 3 as const, builtAt: T0 as EpochMs } } };
    if (C.buildCheck(strong, w, 'b').ok) {
      const built = C.build(strong, w, 'b', T0);
      expect(built.houses.b!.level).toBe(4);
      expect(built.coupons?.b).toBeUndefined();
      expect(built.coins).toBe(0);
    }
  });

  it('auf Stufe 5 gibt es statt des Gutscheins eine Blaupause, ein zweiter Gutschein entsteht nie', () => {
    expect(C.grantCoupon(city({ b: 5 }), 'b', T0)).toMatchObject({ gift: 'blueprint', city: { blueprints: 1 } });
    const once = C.grantCoupon(city({ b: 3 }), 'b', T0).city;
    expect(C.grantCoupon(once, 'b', T0).gift).toBeUndefined();
  });

  it('nicht bestanden: Stufen weg, Baustelle mit Ursache, Auftrag bleibt offen, kein Lohn', () => {
    const c = C.startRisk(city({ b: 4 }, { orders: [order('b')] }), w, 'o', 2, false, T0);
    const r = C.finishJob(c, w, job(), [good(100), good(100), bad('core/root-of-sum')], T0); // 3 von 3 nötig
    expect(r.summary).toMatchObject({ passed: false, lost: 2, wage: 0, need: 3 });
    expect(r.city.houses.b!.level).toBe(2);
    expect(r.city.sites!.b).toMatchObject({ lost: 2, done: 0, bug: 'core/root-of-sum' });
    expect(r.city.orders[0]!.attempt).toBeUndefined();
    expect(r.city.coins).toBe(1000);
    expect(C.jobOpen(r.city, w, job())).toBe(false);
    expect(C.buildCheck(r.city, w, 'b')).toMatchObject({ site: true, ok: false });
    // fremde Häuser bleiben stehen
    expect(Object.keys(r.city.sites!)).toEqual(['b']);
  });

  it('Versicherung erspart genau eine Stufe', () => {
    const run = (level: number, risk: 1 | 2) => C.finishJob(C.startRisk(city({ b: level }, { orders: [order('b')] }), w, 'o', risk, true, T0), w, job(), [bad(), bad(), bad()], T0);
    expect(run(4, 2).city.houses.b!.level).toBe(3);
    expect(run(4, 1).city.houses.b!.level).toBe(4);
    expect(run(4, 1).city.sites?.b).toBeUndefined();
  });

  it('Verlassen macht nichts ungeschehen: Aufgaben werden am Auftrag festgehalten', () => {
    let c = C.startRisk(city({ b: 3 }, { orders: [order('b')] }), w, 'o', 1, false, T0);
    c = C.noteAttempt(c, job(), bad());
    expect(c.orders[0]!.attempt!.log).toHaveLength(1);
  });

  it('eigene Stufe bleibt ohne Folgen', () => {
    const c = city({ b: 3 }, { orders: [order('b')] });
    const r = C.finishJob(c, w, job(), [bad(), bad(), bad()], T0);
    expect(r.city.houses.b!.level).toBe(3);
    expect(r.city.sites).toBeUndefined();
  });
});

describe('Baustelle und Einspruch', () => {
  const fallen = () => C.finishJob(C.startRisk(city({ b: 4 }, { orders: [order('b')], creatures: {} }), w, 'o', 2, false, T0), w, job(), [bad(), bad(), { ...bad(), protocol: { at: T0 as EpochMs, generator: 'g', level: 5, instruction: 'I', start: 's', lines: [{ latex: 'x', verdict: 'not-equivalent' }] } }], T0).city;

  it('jede Etappe bringt eine Stufe zurück, danach ist Balduins Helm verdient', () => {
    let c = fallen();
    const site = (stage: number): C.CityJob => ({ kind: 'site', skillId: 'b' as SkillId, stage });
    expect(C.finishJob(c, w, site(0), [good(0), bad(), bad(), bad()], T0).summary.passed).toBe(false);
    // Beide Grundlagen gelöst, beide Aufgaben zum Skill falsch: reicht nicht
    const base = C.finishJob(c, w, site(0), [good(0), good(0), bad(), bad()], T0);
    expect(base.summary).toMatchObject({ passed: false, correct: 2 });
    expect(base.city.sites).toEqual(c.sites);
    const one = C.finishJob(c, w, site(0), [good(0), bad(), bad(), good(0)], T0);
    expect(one.summary).toMatchObject({ passed: true, rebuilt: false, wage: 0 });
    expect(one.city.houses.b!.level).toBe(3);
    const two = C.finishJob(one.city, w, site(1), [good(0), good(0), good(0), good(0)], T0);
    expect(two.summary.rebuilt).toBe(true);
    c = two.city;
    expect(c.houses.b!.level).toBe(4);
    expect(c.sites).toEqual({});
    expect(C.checkMilestones(c, w, T0).reached.map((m) => m.id)).toContain('rebuilt');
  });

  it('zahlt keinen Lohn, und Hinweise sind dort gratis', () => {
    const mode = C.payMode(fallen(), { kind: 'site', skillId: 'b' as SkillId, stage: 0 });
    expect(C.taskPay(fallen(), w, { skillId: 'b' as SkillId, level: 3, solved: true, wrongSteps: 0, hint: 0, due: true }, mode, T0)).toBe(0);
    expect(C.hintsCost({ kind: 'site', skillId: 'b' as SkillId, stage: 0 })).toBe(false);
    expect(C.hintsCost({ kind: 'small', skillId: 'b' as SkillId })).toBe(true);
  });

  it('Einspruch stellt alles wieder her, einmal am Tag, und füllt das Protokoll', () => {
    const c = fallen();
    expect(C.canAppeal(c, T0 + 1000)).toBe(true);
    expect(C.canAppeal(c, T0 + DAY)).toBe(false);
    const a = C.appeal(c, w, T0 + 1000);
    expect(a.houses.b!.level).toBe(4);
    expect(a.sites).toEqual({});
    expect(a.protocol).toHaveLength(1);
    expect(C.protocolText(a.protocol!, 'x')).toContain('Aufgabe: I');
    const again = C.finishJob(C.startRisk(a, w, 'o', 2, false, T0), w, job(), [bad(), bad(), bad()], T0).city;
    expect(C.canAppeal(again, T0 + 2000)).toBe(false);
    expect(C.appeal(again, w, T0 + 2000)).toBe(again);
  });

  it('hat der Wiederaufbau begonnen, ist es für den Einspruch zu spät', () => {
    const c = C.rebuild(fallen(), 'b' as SkillId, 4).city;
    expect(C.canAppeal(c, T0)).toBe(false);
  });
});

describe('Hinweise und Schemata', () => {
  it('Hinweise kosten 10, 25 und 50 % des Aufgabenlohns und lassen immer etwas übrig', () => {
    const c = city({ a: 5, b: 5, c: 5 });
    for (const l of [1, 2, 3, 4, 5]) {
      const wage = C.wageFor(c, w, l, T0);
      const p = ([1, 2, 3] as const).map((h) => C.hintPrice(c, w, l, h, T0));
      expect(p).toEqual([0.1, 0.25, 0.5].map((f) => Math.round(f * wage)));
      expect(p[0]! + p[1]! + p[2]!).toBeLessThan(wage);
    }
  });
  it('wer einzeln bezahlt, verliert nicht zusätzlich den halben Lohn', () => {
    const c = city({ b: 3 });
    const r: C.TaskResult = { skillId: 'b' as SkillId, level: 3, solved: true, wrongSteps: 0, hint: 3, due: false };
    const wage = C.wageFor(c, w, 3, T0);
    expect(C.taskPay(c, w, r, C.payMode(c, { kind: 'small', skillId: 'b' as SkillId }), T0)).toBe(wage);
    expect(C.taskPay(c, w, r, C.payMode(c, undefined), T0)).toBe(Math.round(wage / 2));
  });
  it('154 Schemata, je Viertel eines geschenkt, im Lernfeld Grundrechnen alle neuen, 100 bis 4 000 Münzen', () => {
    expect(C.SCHEMES).toHaveLength(154);
    expect(new Set(C.SCHEMES.map((s) => s.id)).size).toBe(154);
    expect(C.SCHEMES.filter((s) => s.price === 0).map((s) => s.district).sort()).toEqual(['cx', 'df', 'dg', 'eq', 'fn', 'fr', 'gr', 'gr', 'gr', 'gr', 'gr', 'gr', 'gr', 'gr', 'it', 'mx', 'ns', 'nu', 'pr', 'sq', 'st', 'vg']);
    const paid = C.SCHEMES.filter((s) => s.price).map((s) => s.price).sort((a, b) => a - b);
    expect([paid[0], paid.at(-1)]).toEqual([100, 4000]);
  });
  it('kaufen, halber Preis nach dem Rückschlag, goldene Seite', () => {
    let c = city({ b: 3 }, { coins: 300, sales: ['abc'] });
    expect(C.schemePrice(c, 'abc')).toBe(150);
    c = C.buyScheme(c, 'abc', T0);
    expect(c.coins).toBe(150);
    expect(C.ownsScheme(c, 'abc')).toBe(true);
    expect(C.buyScheme(c, 'gauss', T0)).toBe(c);
    c = C.noteSchemes(c, 'eq.pq', ['abc'], true, T0);
    expect(c.schemeUse!.abc!.golden).toBeUndefined();
    expect(C.noteSchemes(c, 'eq.pq', [], false, T0).schemeUse!.abc!.golden).toBeUndefined();
    expect(C.noteSchemes(c, 'eq.linear', [], true, T0).schemeUse!.abc!.golden).toBeUndefined();
    c = C.noteSchemes(c, 'eq.pq', [], true, T0);
    expect(c.schemeUse!.abc!.golden).toBe(T0);
  });
});

/** Rechnet ein Schema mit den richtigen Zwischenwerten zu Ende. */
function solve(id: string, raw: Record<string, string>, free: (ask: string, done: readonly string[]) => number = () => 0): { result: string; steps: number } {
  const s = C.schemeById(id)!;
  const v = Object.fromEntries(s.inputs.map((i) => [i.key, raw[i.key] || (i.empty ?? '')]));
  expect(s.problem?.(v), `${id} ${JSON.stringify(raw)}`).toBeUndefined();
  const done: string[] = [];
  for (let i = 0; i < 60; i++) {
    const step = s.next(v, done);
    if (!step) return { result: s.result(v, done), steps: done.length };
    const a = step.want === undefined ? free(step.ask, done) : step.want;
    if (typeof a === 'number') expect(Number.isFinite(a), `${id}: ${step.ask}`).toBe(true);
    const text = typeof a === 'number' ? C.show(a) : a;
    expect(C.answerOk(step, text), `${id}: ${step.ask} → ${text}`).toBe(true);
    if (typeof step.want === 'number') expect(C.answerOk(step, C.show(step.want + 1))).toBe(false);
    done.push(text);
  }
  throw new Error(`${id} endet nicht`);
}

describe('Schemata rechnen richtig', () => {
  it('Beispielwerte laufen bei allen durch', () => {
    for (const s of C.SCHEMES) expect(solve(s.id, Object.fromEntries(s.inputs.map((i) => [i.key, i.example]))).result.length, s.id).toBeGreaterThan(2);
  });
  it('bekannte Ergebnisse', () => {
    expect(solve('denominators', { a: '1', b: '6', op: '+', c: '3', d: '4' }).result).toBe('\\(\\frac{11}{12}\\)');
    expect(solve('denominators', { a: '1', b: '2', op: '−', c: '1', d: '2' }).result).toBe('\\(0\\)');
    expect(solve('unpack', { a: '3', b: '-4', c: '11' }).result).toBe('\\(x=5\\)');
    expect(solve('unpack', { a: '-2', b: '3', n: '5', c: '-1' }).result).toBe('\\(x=4\\)');
    expect(solve('ln', { b: '4', a: '8' }).result).toBe('\\(\\frac{3}{2}\\)');
    expect(solve('ln', { b: '2', a: '1/8' }).result).toBe('\\(-3\\)');
    expect(solve('decimal', { z: '101111', from: '2', to: '16' }).result).toBe('\\(2F_{16}\\)');
    expect(solve('decimal', { z: '13', from: '10', to: '2' }).result).toBe('\\(1101_{2}\\)');
    expect(solve('primes', { a: '84', b: '126' }).result).toBe('\\(\\frac{2}{3}\\)');
    expect(solve('boxes', { b: '3', c: '2', d: '-5' }).result).toBe('\\(2x^2+x-15\\)');
    expect(solve('abc', { a: '2', b: '-3', c: '-5' }).result).toBe('x = −1 oder x = 2,5');
    expect(solve('abc', { b: '2', c: '5' }).result).toContain('keine reelle');
    expect(solve('cases', { a: '2', b: '-6', c: '4' }).result).toBe('x = 1 oder x = 5');
    expect(solve('people', { p: '1', s: '90', f: '5' }).result).toContain('15,38 %');
    expect(solve('signs', { r: '4', s: '-1' }).result).toBe('Größer als 0: x < −1 oder x > 4. Kleiner als 0: −1 < x < 4.');
    expect(solve('gauss', { a1: '1', b1: '2', d1: '8', a2: '3', b2: '-1', d2: '3' }).result).toBe('x = 2, y = 3');
    expect(solve('tree', { a: '0,6', b: '0,5', c: '0,2' }).result).toContain('P(B) = 0,38');
  });
  it('Gauß-Treppe mit drei Unbekannten, 200 zufällige Systeme', () => {
    let n = 0;
    let seed = 7;
    const r = () => ((seed = (seed * 48271) % 2147483647) % 9) - 4;
    for (let i = 0; i < 400 && n < 200; i++) {
      const [x, y, z] = [r(), r(), r()];
      const rows = [0, 1, 2].map(() => [r(), r(), r()]);
      const raw = Object.fromEntries(rows.flatMap((row, k) => [...'abc'].map((l, j) => [`${l}${k + 1}`, String(row[j])] as const).concat([[`d${k + 1}`, String(row[0]! * x + row[1]! * y + row[2]! * z)] as const])));
      if (C.schemeById('gauss')!.problem!(raw)) continue;
      n++;
      expect(solve('gauss', raw).result).toBe(`x = ${C.show(x)}, y = ${C.show(y)}, z = ${C.show(z)}`);
    }
    expect(n).toBeGreaterThan(100);
  });
  it('Einkreisen halbiert richtig (x² − 2 zwischen 1 und 2)', () => {
    const f = (ask: string) => {
      const x = C.parseNumber(/Setz (\S+) in/.exec(ask)![1]!)!;
      return Math.round((x * x - 2) * 100) / 100;
    };
    expect(solve('bisection', { a: '1', fa: '-1', b: '2', fb: '2' }, f).result).toBe('Die Nullstelle liegt zwischen 1,375 und 1,5, also bei etwa 1,4375.');
  });
  it('lehnt ab, was nicht geht', () => {
    const p = (id: string, raw: Record<string, string>) => C.schemeById(id)!.problem!(raw);
    expect(p('cases', { a: '1', b: '0', c: '-3' })).toContain('nie negativ');
    expect(p('ln', { a: '6', b: '4' })).toContain('Term');
    expect(p('decimal', { z: '102', from: '2', to: '10' })).toContain('gibt es');
    expect(p('gauss', { a1: '1', b1: '1', c1: '', d1: '1', a2: '2', b2: '2', c2: '', d2: '5', a3: '', b3: '', c3: '', d3: '' })).toContain('keine oder unendlich');
  });
  it('Zahlen lesen', () => {
    expect(C.parseNumber('−3/4')).toBe(-0.75);
    expect(C.parseNumber('2,5')).toBe(2.5);
    expect(C.parseNumber('1/0')).toBeUndefined();
    expect(C.parseNumber('zwei')).toBeUndefined();
  });
});

describe('Nebelwesen', () => {
  const start = () => C.tickCreatures(city({ a: 2, b: 2, c: 2 }), w, ['core/root-of-sum', 'pr/minus-binding', 'fr/vieta-sign', 'eq/pq-sign'], T0);
  const task = (c: C.CityState, dodged: string[], slips: string[] = [], now = T0) => C.creatureTask(c, w, { skillId: 'a', slips, dodged }, now);

  it('zum Start die drei häufigsten Fehler, dazu je Woche zwei neue, das zweite ab Donnerstag', () => {
    const c = start();
    expect(C.creaturesInTown(c, w).map((x) => x.id)).toEqual(expect.arrayContaining(['core/root-of-sum', 'pr/minus-binding', 'fr/vieta-sign']));
    expect(C.creaturesInTown(c, w)).toHaveLength(4);
    expect(C.tickCreatures(c, w, [], T0 + 1000)).toBe(c);
    const thu = C.tickCreatures(c, w, [], T0 + 2 * DAY);
    expect(C.creaturesInTown(thu, w)).toHaveLength(5);
    // nächste Woche ist die Stadt voll: Das nächste wartet
    const next = C.tickCreatures(thu, w, [], T0 + 7 * DAY);
    expect(C.creaturesInTown(next, w)).toHaveLength(5);
    expect(Object.values(next.creatures!).filter((s) => s.waiting)).toHaveLength(1);
    // Wesen sitzen auf gebauten Häusern
    expect(C.creaturesInTown(thu, w).every((x) => ['a', 'b', 'c'].includes(x.at))).toBe(true);
  });

  it('drei Treffer, höchstens zwei am Tag, dann gefangen mit zwei Stadtstunden', () => {
    let c = start();
    const id = 'core/root-of-sum';
    for (let i = 0; i < 5; i++) c = task(c, [id]).city;
    expect(c.creatures![id]!.hits).toBe(2);
    const before = c.coins;
    const r = task(c, [id], [], T0 + DAY);
    expect(r.events[0]).toMatchObject({ kind: 'caught', coins: Math.round(2 * C.cityHour(c, w, T0)) });
    expect(r.city.coins).toBe(before + r.events[0]!.coins!);
    expect(r.city.creatures![id]!.at).toBeUndefined();
    expect(C.checkMilestones(r.city, w, T0).reached.map((m) => m.id)).toContain('first-creature');
  });

  it('derselbe Fehler nimmt einen Treffer weg, nie unter null', () => {
    const id = 'core/root-of-sum';
    let c = task(start(), [id]).city;
    c = task(c, [], [id]).city;
    expect(c.creatures![id]!.hits).toBe(0);
    c = task(c, [], [id]).city;
    expect(c.creatures![id]!.hits).toBe(0);
    // Fehler und Ausweichen in einer Aufgabe: Der Fehler zählt
    expect(task(c, [id], [id]).city.creatures![id]!.hits).toBe(0);
  });

  it('ein neuer Fehler setzt sein Wesen auf das Haus, Münzen kostet das nie', () => {
    const c = start();
    const r = task(c, [], ['fr/left-to-right']);
    expect(r.events).toEqual([{ id: 'fr/left-to-right', kind: 'appeared', hits: 0 }]);
    expect(r.city.creatures!['fr/left-to-right']!.at).toBe('a');
    expect(r.city.coins).toBe(c.coins);
  });

  it('bricht nach drei Fehlern in 14 Tagen aus; beim zweiten Fang goldener Rahmen, aber keine Münzen', () => {
    const id = 'core/root-of-sum';
    let c = start();
    c = task(task(c, [id]).city, [id]).city;
    c = task(c, [id], [], T0 + DAY).city;
    c = task(c, [], [id], T0 + 2 * DAY).city;
    c = task(c, [], [id], T0 + 3 * DAY).city;
    expect(c.creatures![id]!.at).toBeUndefined();
    const out = task(c, [], [id], T0 + 4 * DAY);
    expect(out.events[0]!.kind).toBe('escaped');
    c = out.city;
    const coins = c.coins;
    c = task(task(c, [id], [], T0 + 5 * DAY).city, [id], [], T0 + 5 * DAY).city;
    const gold = task(c, [id], [], T0 + 6 * DAY);
    expect(gold.events[0]!.kind).toBe('gold');
    expect(gold.city.coins).toBe(coins);
    // Alte Fehler verjähren
    let d = gold.city;
    d = task(d, [], [id], T0 + 10 * DAY).city;
    d = task(d, [], [id], T0 + 20 * DAY).city;
    d = task(d, [], [id], T0 + 30 * DAY).city;
    expect(d.creatures![id]!.at).toBeUndefined();
  });

  it('nimmst du den Skill heraus, zieht sich das Wesen zurück und behält seine Treffer', () => {
    const id = 'core/root-of-sum';
    const c = task(start(), [id]).city;
    const at = c.creatures![id]!.at!;
    const off = world({ off: [at] });
    expect(C.creaturesInTown(c, off).some((x) => x.id === id)).toBe(false);
    expect(C.creatureTask(c, off, { skillId: 'f', slips: [], dodged: [id] }, T0).city.creatures![id]!.hits).toBe(1);
  });

  it('Statue, sobald ein Viertel vollständig ist', () => {
    const all = Object.fromEntries(C.CREATURES.filter((x) => x.home === 'ns').map((x, i) => [x.id, { seen: T0 as EpochMs, hits: 0, caught: T0 as EpochMs, total: i }]));
    expect(C.statueOf(city({}, { creatures: all }), 'ns')).toBe('ns/binary-point-decimal');
    expect(C.statueOf(city({}, { creatures: all }), 'st')).toBeUndefined();
  });

  it('ohne Bestiarium (noch nicht geöffnete Stadt) passiert nichts', () => {
    const c = city({ a: 1 });
    expect(task(c, ['core/root-of-sum'], ['core/root-of-sum']).city).toBe(c);
  });
});

describe('Zeitwahl und Stadtfest', () => {
  it('2 Minuten: schnelle Runde am dringendsten Haus; 5: eine Etappe; 15: bis zu drei verschiedene', () => {
    const foggy = world({ due: { c: T0 - 3 * DAY } });
    const c = city({ a: 1, b: 1, c: 1, d: 1 }, { orders: [order('b', { done: 0 })] });
    expect(C.planVisit(c, foggy, 2, T0)).toEqual([{ kind: 'small', skillId: 'c', quick: true }]);
    expect(C.planVisit(c, foggy, 5, T0)).toEqual([{ kind: 'small', skillId: 'c' }]);
    expect(C.planVisit(c, foggy, 15, T0).map((j) => j.kind)).toEqual(['small', 'build', 'small']);
    // Abnahmen werden nie ungefragt vorgeschlagen
    expect(C.planVisit(city({ a: 1, b: 1 }, { orders: [order('b')] }), w, 15, T0).every((j) => j.kind !== 'build')).toBe(true);
    expect(C.planVisit(city({}), w, 5, T0)).toEqual([]);
  });
  it('Stadtfest ab 5 Häusern ohne Dunst, einmal am Tag', () => {
    const five = { a: 1, b: 1, c: 1, d: 1, e: 1 };
    expect(C.partyReady(city(five), w, T0)).toBe(true);
    expect(C.partyReady(city({ a: 1, b: 1 }), w, T0)).toBe(false);
    expect(C.partyReady(city(five), world({ due: { a: T0 - 1 } }), T0)).toBe(false);
    expect(C.partyReady(city(five, { party: C.dayKey(T0) }), w, T0)).toBe(false);
  });
});

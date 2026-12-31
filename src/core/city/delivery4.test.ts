/** Lieferung 4a: Bank, Jahrmarkt, Handelsschiff, Bewohner, Großprojekte, Rückkehrhilfe. */
import { describe, expect, it } from 'vitest';
import type { EpochMs, SkillId } from '../ids';
import type { FSRSState } from '../learning/types';
import * as C from './index';

const T0 = new Date(2026, 11, 1, 12, 0, 0).getTime(); // Dienstag
const DAY = 24 * C.HOUR_MS;
const st = (due: number): FSRSState => ({ phase: 'review', stability: 60, difficulty: 5, due: due as EpochMs, lastReview: T0 as EpochMs, reps: 5, lapses: 0, learningStep: 0 });
const ids = Array.from({ length: 12 }, (_, i) => String.fromCharCode(97 + i));
const dis = (i: number) => (i < 6 ? 'pr' : 'eq');
const SK: C.CitySkill[] = ids.map((id, i) => ({ id: id as SkillId, prerequisites: i ? [ids[i - 1] as SkillId] : [], district: dis(i), lane: `l${i % 3}` }));
const world = (due: Record<string, number> = {}, focus?: string[]): C.CityWorld => ({ skills: SK, skill: (id) => SK.find((s) => s.id === id), learning: () => true, daily: (id) => ids.includes(id), state: (id) => st(due[id] ?? T0 + 100 * DAY), ...(focus ? { focus } : {}) });
const w = world();
const city = (p: Partial<C.CityState> = {}, levels: Record<string, number> = { a: 3, b: 3, c: 2, d: 2, e: 1, g: 4 }): C.CityState => ({
  ...C.newCity(world(), T0),
  houses: Object.fromEntries(Object.entries(levels).map(([k, l]) => [k, { level: l as C.HouseLevel, builtAt: T0 as EpochMs }])),
  coins: 1_000_000,
  ...p,
});
const good = (id: string, pay = 10): C.JobEntry => ({ skillId: id as SkillId, passed: true, hint: 0, pay });

describe('Bank', () => {
  it('bis 12 Tage gewinnt der feste Zins, ab 13 der Zinseszins', () => {
    for (let d = 1; d <= 28; d++) expect(C.payout('fixed', 1_000_000, d) > C.payout('compound', 1_000_000, d)).toBe(d <= 12);
    expect([7, 14, 28].map((d) => C.payout('compound', 1000, d))).toEqual([1133, 1284, 1648]);
    expect([7, 14, 28].map((d) => C.payout('fixed', 1000, d))).toEqual([1140, 1280, 1560]);
  });

  it('nimmt höchstens 48 Stunden Verdienst, nur eine Anlage, 1 bis 28 Tage', () => {
    const c = city();
    const max = C.depositMax(c, w, T0);
    expect(max).toBe(Math.floor(48 * C.cityHour(c, w, T0)));
    expect(C.depositMax({ ...c, coins: 5 }, w, T0)).toBe(5);
    for (const [a, d] of [[max + 1, 7], [0, 7], [10, 0], [10, 29], [10.5, 3], [10, 1.5]] as const) expect(C.deposit(c, w, 'fixed', a, d, T0)).toBe(c);
    const x = C.deposit(c, w, 'fixed', max, 28, T0);
    expect(x.coins).toBe(c.coins - max);
    expect(C.deposit(x, w, 'compound', 1, 1, T0)).toBe(x);
    // „gut ein Tagesverdienst extra“ in vier Wochen
    expect((C.payout('compound', max, 28) - max) / (24 * C.cityHour(c, w, T0))).toBeCloseTo(1.3, 1);
  });

  it('zahlt am Ende mit Zinsen, vorher nur den Einsatz, und danach wächst nichts weiter', () => {
    const x = C.deposit(city(), w, 'fixed', 100, 7, T0);
    expect(C.withdraw(x, T0 + 7 * DAY - 1)).toMatchObject({ coins: 100, interest: 0, city: { coins: 1_000_000 } });
    expect(C.withdraw(x, T0 + 7 * DAY)).toMatchObject({ coins: 114, interest: 14 });
    expect(C.withdraw(x, T0 + 90 * DAY).interest).toBe(14);
    expect(C.withdraw(x, T0 + 7 * DAY).city.bank).toBeUndefined();
  });
});

describe('Jahrmarkt', () => {
  it('Rechenhilfe: Schritte stimmen, jeder Tipp nennt die Zahl, das Urteil wird nicht verraten', () => {
    for (const b of C.BOOTHS) {
      const steps = C.fairSteps(b);
      const den = b.wins[0]!.den;
      expect(steps[0]!.want, b.id).toBe(den);
      expect(steps.at(-1)!.want, b.id).toBeCloseTo(C.expected(b) * den);
      for (const s of steps) {
        const n = String(s.want).replace('.', ',');
        expect(new RegExp(`(?<!\\d)${n}(?!\\d)`).test(s.tip!), `${b.id}: ${s.tip}`).toBe(true);
        expect(s.tip).not.toContain('undefined');
      }
      expect(C.fairSummary(b)).not.toMatch(/günstig|fair/);
      expect(C.fairBack(b) < den ? 'bad' : C.fairBack(b) > den ? 'good' : 'fair').toBe(C.verdictOf(b));
    }
  });

  it('Beispiele aus dem Konzept stimmen', () => {
    const by = (id: string) => C.BOOTHS.find((b) => b.id === id)!;
    expect(C.expected(by('wheel8-0'))).toBeCloseTo(0.875);
    expect(C.expected(by('die-0'))).toBe(1);
    expect(C.expected(by('dice-0'))).toBeCloseTo(7 / 6);
    expect(['wheel8-0', 'die-0', 'dice-0'].map((i) => C.verdictOf(by(i)))).toEqual(['bad', 'fair', 'good']);
  });

  it('jede Bude hat gültige Chancen und bleibt zwischen 0,75 und 1,3', () => {
    expect(new Set(C.BOOTHS.map((b) => b.id)).size).toBe(C.BOOTHS.length);
    for (const b of C.BOOTHS) {
      expect(new Set(b.wins.map((x) => x.den)).size).toBe(1);
      expect(b.wins.reduce((s, x) => s + x.num, 0)).toBeLessThan(b.wins[0]!.den);
      expect(C.expected(b), b.id).toBeGreaterThanOrEqual(0.75);
      expect(C.expected(b), b.id).toBeLessThanOrEqual(1.3);
    }
    expect(new Set(C.BOOTHS.map(C.verdictOf)).size).toBe(3);
  });

  it('Chancen von Würfeln, Münzen und Krug sind richtig abgezählt', () => {
    const p = (kind: string, on: string) => { const x = C.BOOTHS.filter((b) => b.kind === kind).flatMap((b) => b.wins).find((y) => y.on === on)!; return x.num / x.den; };
    const two = Array.from({ length: 36 }, (_, i) => [1 + (i % 6), 1 + Math.floor(i / 6)] as const);
    const share = (f: (a: number, b: number) => boolean) => two.filter(([a, b]) => f(a, b)).length / 36;
    expect(p('dice', 'Augensumme 7')).toBe(share((a, b) => a + b === 7));
    expect(p('dice', 'einen Pasch')).toBe(share((a, b) => a === b));
    expect(p('dice', 'Augensumme 2 oder 12')).toBe(share((a, b) => a + b === 2 || a + b === 12));
    expect(p('dice', 'mindestens eine Sechs')).toBe(share((a, b) => a === 6 || b === 6));
    expect(p('dice', 'mindestens Augensumme 10')).toBe(share((a, b) => a + b >= 10));
    const three = Array.from({ length: 8 }, (_, i) => (i & 1) + ((i >> 1) & 1) + ((i >> 2) & 1));
    expect(p('coins', 'dreimal Kopf')).toBe(three.filter((k) => k === 3).length / 8);
    expect(p('coins', 'genau zweimal Kopf')).toBe(three.filter((k) => k === 2).length / 8);
    expect(p('coins', 'drei gleiche Seiten')).toBe(three.filter((k) => k === 3 || k === 0).length / 8);
    expect(p('urn', 'beide rot')).toBeCloseTo((2 / 5) * (1 / 4));
    expect(p('urn', 'keine rote')).toBeCloseTo((3 / 5) * (2 / 4));
  });

  it('drei verschiedene Spiele am Tag, für denselben Tag immer dieselben', () => {
    for (let d = 0; d < 200; d++) {
      const x = C.boothsOf(T0 + d * DAY);
      expect(new Set(x.map((b) => b.kind)).size).toBe(3);
      expect(new Set(x.map(C.verdictOf)).size).toBeGreaterThan(1);
      expect(C.boothsOf(T0 + d * DAY + 1000)).toEqual(x);
    }
  });

  it('nur das erste Urteil zählt, richtig bringt eine halbe Stadtstunde', () => {
    const b = C.boothsOf(T0)[0]!;
    const right = C.verdictOf(b);
    const wrong = right === 'bad' ? 'good' : 'bad';
    const c = city();
    expect(C.playBooth(c, w, b, 0, 0.5, T0)).toBe(c); // erst urteilen
    const j = C.judge(c, b, right, T0);
    expect(C.judge(j, b, wrong, T0)).toBe(j);
    const half = Math.round(0.5 * C.cityHour(c, w, T0));
    const done = C.playBooth(j, w, b, 0, 0.5, T0);
    expect(done.coins).toBe(c.coins + half);
    expect(C.playBooth(done, w, b, 0, 0.5, T0)).toBe(done);
    expect(C.playBooth(C.judge(c, b, wrong, T0), w, b, 0, 0.5, T0).coins).toBe(c.coins);
    const next = C.boothsOf(T0 + DAY)[0]!;
    expect(C.judge(done, next, 'fair', T0 + DAY).fair).toEqual({ day: C.dayKey(T0 + DAY), rounds: { [next.id]: { verdict: 'fair' } } });
  });

  it('Einsatz: höchstens 2 Stadtstunden am Tag für alle Buden zusammen', () => {
    const [a, b, d] = C.boothsOf(T0) as [C.Booth, C.Booth, C.Booth];
    let c = [a, b, d].reduce((x, y) => C.judge(x, y, 'fair', T0), city());
    c = C.playBooth(c, w, a, 1, 0.999, T0);
    expect(C.stakeLeft(c, T0)).toBe(1);
    expect(C.playBooth(c, w, b, 2, 0, T0)).toBe(c);
    c = C.playBooth(c, w, b, 1, 0, T0);
    expect(C.stakeLeft(c, T0)).toBe(0);
    expect(C.playBooth(c, w, d, 0.5, 0, T0)).toBe(c);
    expect(C.playBooth(c, w, d, 0, 0, T0)).not.toBe(c);
    expect(C.stakeLeft(c, T0 + DAY)).toBe(2);
  });

  it('auf lange Sicht zahlt jede Bude genau das aus, was die Rechnung sagt', () => {
    for (const b of C.BOOTHS) {
      const n = b.wins[0]!.den * 10;
      let back = 0;
      for (let i = 0; i < n; i++) {
        let at = ((i + 0.5) / n) * b.wins[0]!.den;
        back += b.wins.find((x) => (at -= x.num) < 0)?.factor ?? 0;
      }
      expect(back / n, b.id).toBeCloseTo(C.expected(b), 9);
    }
  });
});

describe('Handelsschiff', () => {
  it('liegt Montag bis Mittwoch und Donnerstag bis Sonntag da', () => {
    const days = Array.from({ length: 14 }, (_, i) => new Date(2026, 10, 30 + i, 9).getTime()); // ab Montag
    expect(days.map((d) => C.shipAt(d).id.slice(-1)).join('')).toBe('aaabbbbaaabbbb');
    expect(new Date(C.shipAt(days[0]!).leaves).getDay()).toBe(4);
    expect(new Date(C.shipAt(days[4]!).leaves).getDay()).toBe(1);
    expect(C.shipAt(days[6]!).leaves).toBe(new Date(2026, 11, 7).getTime());
    expect(new Set(days.map((d) => C.shipAt(d).id)).size).toBe(4);
  });

  it('immer genau ein günstiges und ein zu teures Angebot, auch bei kleinen Beträgen', () => {
    for (const c of [city(), city({}, { a: 1 }), city({ age: 5 }, Object.fromEntries(ids.map((i) => [i, 5])))])
      for (let d = 0; d < 120; d += 3) {
        const o = C.shipOffers(c, w, T0 + d * DAY);
        expect(o.map((x) => x.deal).sort()).toEqual(['cheap', 'dear', 'normal']);
        const top = Math.max(...Object.values(c.houses).map((h) => h.level));
        for (const x of o) {
          const full = x.unit * x.count;
          if (x.deal === 'cheap') expect(x.price).toBeLessThan(full);
          else if (x.deal === 'dear') expect(x.price).toBeGreaterThan(full);
          else expect(x.price).toBeLessThanOrEqual(full);
          if ('level' in x.ware) expect(x.ware.level).toBeLessThanOrEqual(Math.max(top, 1));
          else expect(C.decorById(x.ware.id)!.hours).toBeLessThanOrEqual(2);
        }
        if (top < 2) expect(o.some((x) => x.ware.kind === 'insurance')).toBe(false);
      }
  });

  it('jedes Angebot einmal, höchstens 5 je Sorte', () => {
    let day = 0;
    while (!C.shipOffers(city(), w, T0 + day * DAY).some((o) => o.ware.kind === 'hint2')) day++;
    const at = T0 + day * DAY;
    const i = C.shipOffers(city(), w, at).findIndex((o) => o.ware.kind === 'hint2');
    const o = C.shipOffers(city(), w, at)[i]!;
    const c = C.buyOffer(city(), w, i, at);
    expect(c.coins).toBe(1_000_000 - o.price);
    expect(C.passesOf(c, 'hint2')).toHaveLength(o.count);
    expect(C.buyOffer(c, w, i, at)).toBe(c);
    const full = city({ passes: { hint2: [1, 1, 1, 1] } });
    expect(C.fits(full, o)).toBe(false);
    expect(C.buyOffer(full, w, i, at)).toBe(full);
  });

  it('löst immer den kleinsten passenden Schein ein', () => {
    const c = C.addPass(C.addPass(city(), 'hint1', 4), 'hint1', 2);
    expect([1, 2, 3, 5].map((l) => C.bestPass(c, 'hint1', l))).toEqual([2, 2, 4, undefined]);
    expect(C.passesOf(C.dropPass(c, 'hint1', 2), 'hint1')).toEqual([4]);
    expect(C.dropPass(c, 'hint1', 3)).toBe(c);
  });

  it('Versicherungsschein ersetzt den Beitrag und kommt beim Einspruch zurück', () => {
    const order: C.BuildOrder = { id: 'o', title: 'T', district: 'pr', stages: [{ skillId: 'a' as SkillId, final: true }], done: 0, clean: true, earned: 0 };
    const c = city({ orders: [order], passes: { insurance: [2, 3] } });
    const x = C.startRisk(c, w, 'o', 2, true, T0, true);
    expect(x.coins).toBe(c.coins);
    expect(C.passesOf(x, 'insurance')).toEqual([2]);
    const bad = { skillId: 'a' as SkillId, passed: false, hint: 0 as const, pay: 0 };
    const f = C.finishJob(x, w, { kind: 'build', orderId: 'o', stage: 0 }, [bad, bad, bad], T0);
    expect(f.summary.lost).toBe(1);
    const back = C.appeal(f.city, w, T0 + 1000);
    expect(C.passesOf(back, 'insurance')).toEqual([2, 3]);
    expect(back.coins).toBe(c.coins);
    // Ohne passenden Schein kostet sie ganz normal
    const none = C.startRisk(city({ orders: [order], passes: { insurance: [2] } }), w, 'o', 2, true, T0, true);
    expect(none.coins).toBe(1_000_000 - C.insuranceFee(c, w, 'a', T0));
  });
});

describe('Bewohner', () => {
  it('33 Figuren, drei je Viertel, Wünsche für 2 bis 6 Stadtstunden', () => {
    expect(C.RESIDENTS).toHaveLength(39);
    expect(new Set(C.RESIDENTS.map((x) => x.id)).size).toBe(39);
    for (const d of C.DISTRICTS) expect(C.RESIDENTS.filter((x) => x.district === d.id).map((x) => x.order)).toEqual([0, 1, 2]);
    for (const y of C.RESIDENTS.flatMap((x) => x.wishes)) {
      expect(y.hours).toBeGreaterThanOrEqual(2);
      expect(y.hours).toBeLessThanOrEqual(6);
      expect(C.decorById(y.gift)).toBeDefined();
    }
  });

  it('ziehen mit dem ersten Haus, bei 25 % und bei 60 % ein und bleiben dann', () => {
    const at = (n: number) => Object.keys(C.moveIn(city({}, Object.fromEntries(ids.slice(0, n).map((i) => [i, 1]))), w, T0).residents ?? {});
    expect(at(0)).toEqual([]);
    expect(at(1)).toEqual(['pr-fritz']);
    expect(at(2)).toEqual(['pr-fritz', 'pr-rosa']);
    expect(at(3)).toEqual(['pr-fritz', 'pr-rosa']);
    expect(at(4)).toEqual(['pr-fritz', 'pr-rosa', 'pr-albert']);
    const c = C.moveIn(city({}, { a: 1 }), w, T0);
    expect(Object.keys(C.moveIn({ ...c, houses: {} }, w, T0).residents!)).toEqual(['pr-fritz']);
    expect(C.moveIn(c, w, T0)).toBe(c);
  });

  it('zwei Wünsche nacheinander: Münzen weg, Schmuck da, kein Rechenvorteil', () => {
    const c = C.moveIn(city(), w, T0);
    const one = C.grantWish(c, w, 'pr-fritz', T0);
    expect(one.stock).toEqual({ bench: 1 });
    expect(one.coins).toBe(c.coins - Math.round(2 * C.cityHour(c, w, T0)));
    const two = C.grantWish(one, w, 'pr-fritz', T0);
    expect(two.residents!['pr-fritz']!.wishes).toBe(2);
    expect(C.grantWish(two, w, 'pr-fritz', T0)).toBe(two);
    expect(C.grantWish(c, w, 'st-otto', T0)).toBe(c);
    expect(C.cityHour(two, w, T0)).toBe(C.cityHour(c, w, T0));
  });
});

describe('Großprojekte', () => {
  const titles = () => ['Die Turmuhr'];
  const offer = (c = city(), ww = w) => C.bigOffer(c, ww, titles, T0)!;

  it('vier bis fünf Etappen, Abnahme am Ende, ab vier Häusern, eines je Woche', () => {
    expect(offer().stages).toHaveLength(5);
    expect(offer().stages.map((s) => s.final)).toEqual([false, false, false, false, true]);
    expect(new Set(offer().stages.map((s) => s.skillId)).size).toBe(5);
    expect(offer(city({}, { a: 1, b: 1, c: 1, d: 1 })).stages).toHaveLength(4);
    expect(offer(city({}, { a: 1, b: 1, c: 1 }))).toBeUndefined();
    const c = C.takeOrder(city(), offer(), T0);
    expect(offer(c)).toBeUndefined();
    expect(C.takeOrder(c, offer(), T0)).toBe(c);
    expect(C.openOrders(c)).toBe(0);
    expect(C.bigOffer({ ...c, orders: [] }, w, titles, T0 + 7 * DAY)).toBeDefined();
  });

  it('zahlt den Abschlussbonus je Etappe und am Ende eine Blaupause, nie weniger als Kleinaufträge', () => {
    let c = C.takeOrder(city(), offer(), T0);
    let bonus = 0;
    let small = 0;
    const o = c.orders[0]!;
    o.stages.forEach((s, stage) => {
      const wage = C.orderWage(c, w, c.houses[s.skillId]!.level, T0, 'build');
      small += wage;
      const f = C.finishJob(c, w, { kind: 'build', orderId: o.id, stage }, [good(s.skillId, wage), good(s.skillId, wage), good(s.skillId, wage)], T0);
      bonus += f.summary.finishBonus;
      expect(f.summary.prints).toBe(stage === o.stages.length - 1 ? 1 : undefined);
      c = f.city;
    });
    expect(bonus).toBe(small);
    expect(c).toMatchObject({ blueprints: 1, bigDone: 1, orders: [] });
    expect(C.checkMilestones(c, w, T0).reached.map((m) => m.id)).toContain('big-project');
  });

  it('ohne zwei richtige gibt es keinen Etappenbonus', () => {
    const c = C.takeOrder(city(), offer(), T0);
    const s = c.orders[0]!.stages[0]!.skillId;
    const no = { ...good(s, 0), passed: false };
    expect(C.finishJob(c, w, { kind: 'build', orderId: c.orders[0]!.id, stage: 0 }, [good(s), no, no], T0).summary.finishBonus).toBe(0);
  });
});

describe('Klausurtermin', () => {
  it('Aufträge und Großprojekt kommen aus den passenden Vierteln', () => {
    const c = city({}, { a: 2, b: 2, c: 2, g: 2, h: 2, i: 2 });
    for (let d = 0; d < 30; d++) {
      const at = T0 + d * DAY;
      const o = C.orderOffers(c, world({}, ['eq']), () => ['X'], at);
      expect(o).toHaveLength(2);
      expect(o.every((x) => x.district === 'eq')).toBe(true);
      expect(C.bigOffer(c, world({}, ['eq']), () => ['X'], at)!.district).toBe('eq');
    }
    // Ohne Termin bleibt alles wie bisher: zwei verschiedene Viertel
    expect(new Set(C.orderOffers(c, w, () => ['X'], T0).map((x) => x.district)).size).toBe(2);
  });

  it('Nebel geht vor: Fällige Häuser bleiben in der Zeitwahl vorn', () => {
    const c = city({}, { a: 2, b: 2, g: 2, h: 2 });
    const plan = C.planVisit(c, world({ a: T0 - 3 * DAY }, ['eq']), 15, T0);
    expect(plan[0]).toMatchObject({ kind: 'small', skillId: 'a' });
    expect(plan[1]).toMatchObject({ kind: 'small', skillId: 'g' });
  });
});

describe('Rückkehr nach einer Pause', () => {
  it('zeigt ab fünf Häusern im Nebel nur die drei wichtigsten', () => {
    const lv = { a: 1, b: 5, c: 1, d: 4, e: 1, f: 1 };
    const fog = (n: number) => world(Object.fromEntries(ids.slice(0, n).map((i) => [i, T0 - 5 * DAY])));
    expect(C.comeback(city({}, lv), fog(4), T0)).toBeUndefined();
    const x = C.comeback(city({}, lv), fog(6), T0)!;
    expect(x.houses).toHaveLength(3);
    expect(x.more).toBe(3);
    expect(x.houses[0]).toBe('b');
    // a verdient selbst wenig, beliefert aber das große Haus b
    expect(x.houses).toContain('a');
  });
});

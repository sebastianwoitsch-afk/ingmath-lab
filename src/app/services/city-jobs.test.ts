/** Etappen mit echten Aufgaben: Jagd, Baustelle und Abnahme mit Risiko. */
import { describe, expect, it } from 'vitest';
import { CREATURES, DISTRICTS, GIANTS, HUNT_ONLY, isGiant, TRIP, bigOffer, takeOrder, newCity, riskOffer, startRisk, startTrip, type BuildOrder, type CityState } from '@core/city';
import type { EpochMs, SkillId } from '@core/ids';
import { createRng } from '@core/learning/generator/rng';
import type { FSRSState } from '@core/learning/types';
import { registry } from '../registry';
import { cityWorld, couldSlip, exerciseForItem, huntItems, jobItems, jobTitle, projectTitles, recentBugs } from './city';
import { DEFAULT_SETTINGS } from '@core/persistence/store';
import { daysToExam, suggestSkills } from './tracks';
import { contrastItems, exerciseFromPlan } from './exercises';

const NOW = Date.now();
const all = registry.topologicalSkills();
const states = new Map<SkillId, FSRSState>(all.map((id) => [id, { phase: 'review', stability: 60, difficulty: 5, due: (NOW + 50 * 86_400_000) as EpochMs, lastReview: NOW as EpochMs, reps: 5, lapses: 0, learningStep: 0 }]));
const world = cityWorld({}, states);
const city = (level: number, p: Partial<CityState> = {}): CityState => ({ ...newCity(world, NOW), coins: 1e6, houses: Object.fromEntries(all.map((id) => [id, { level: level as 3, builtAt: NOW as EpochMs }])), ...p });

describe('Jagd', () => {
  it('zu jedem Wesen: drei Aufgaben, in denen genau sein Fehler möglich ist', () => {
    const bad: string[] = [];
    for (const c of CREATURES.filter((x) => !isGiant(x.id))) {
      const lair = world.lairs!(c.id)[0] as SkillId | undefined;
      if (!lair) {
        bad.push(`${c.id}: kein Haus`);
        continue;
      }
      const rng = createRng(11);
      const items = huntItems(c.id, lair, 3, 3, {}, world, () => rng.next());
      if (items.length !== 3) bad.push(`${c.id}: ${items.length} Aufgaben`);
      for (const [i, item] of items.entries()) {
        if (!couldSlip(exerciseForItem(item), c.id)) bad.push(`${c.id}: Fehler in ${item.generatorId} nicht möglich (${i})`);
      }
    }
    expect(bad).toEqual([]);
  });

  it('erkennt auch in gewöhnlichen Aufgaben, ob ein Fehler möglich war', () => {
    const gen = registry.generatorsFor('fr.binomial' as SkillId, 'scratchpad')[0]!;
    const e = exerciseFromPlan({ skillId: 'fr.binomial' as SkillId, generatorId: gen.id, mode: 'scratchpad', difficulty: 2, reason: 'practice' }, 3);
    expect(couldSlip(e, 'core/binomial-missing-cross-term')).toBe(true);
    expect(couldSlip(e, 'pr/log-of-one')).toBe(false);
  });
});

describe('Baustelle und Abnahme', () => {
  it('Baustelle: vier Aufgaben, zwei davon zum Skill selbst, für jedes Haus', () => {
    for (const id of all)
      for (const bug of [undefined, 'core/root-of-sum']) {
        const c = city(2, { sites: { [id]: { lost: 1, done: 0, since: NOW as EpochMs, ...(bug ? { bug } : {}) } } });
        const items = jobItems({ kind: 'site', skillId: id, stage: 0 }, c, world, {}, 5);
        expect(items, id).toHaveLength(4);
        expect(items.slice(-2).every((i) => i.skillId === id), id).toBe(true);
      }
  });

  it('Risiko: drei Aufgaben auf der angekündigten Stufe, gemischt nur bei Risiko 2 auf Stufe 5', () => {
    for (const id of all)
      for (const level of [2, 3, 4, 5]) {
        const order: BuildOrder = { id: 'o', title: 'T', district: 'x', stages: [{ skillId: id, final: true }], done: 0, clean: true, earned: 0 };
        const c = city(level, { orders: [order] });
        for (const o of riskOffer(c, world, id, NOW).options.filter((x) => x.risk)) {
          const s = startRisk(c, world, 'o', o.risk, false, NOW);
          const items = jobItems({ kind: 'build', orderId: 'o', stage: 0 }, s, world, {}, 5);
          expect(items, `${id} ${level}/${o.risk}`).toHaveLength(3);
          expect(items.every((i) => i.difficulty === o.level), `${id} Stufe ${level}, Risiko ${o.risk}: ${items.map((i) => i.difficulty)}`).toBe(true);
          expect(items[0]!.skillId).toBe(id);
          if (!o.mixed) expect(items.every((i) => i.skillId === id)).toBe(true);
          expect(jobTitle({ kind: 'build', orderId: 'o', stage: 0 }, s).sub).toContain(`Risiko ${o.risk}`);
          // Nach einer erledigten Aufgabe fehlen nur noch zwei
          const later = { ...s, orders: [{ ...s.orders[0]!, attempt: { ...s.orders[0]!.attempt!, log: [{ skillId: id, passed: true, hint: 0 as const, pay: 1 }] } }] };
          expect(jobItems({ kind: 'build', orderId: 'o', stage: 0 }, later, world, {}, 5)).toHaveLength(2);
        }
      }
  });

  it('häufigste Fehler der letzten acht Wochen', () => {
    const e = (patternId: string, days: number) => ({ patternId: patternId as never, at: (NOW - days * 86_400_000) as EpochMs });
    expect(recentBugs([e('a', 1), e('b', 2), e('b', 3), e('c', 90), e('c', 91), e('c', 92)], NOW)).toEqual(['b', 'a']);
  });
});

describe('Expedition', () => {
  it('jede Station hat drei Aufgaben aus der täglichen Übung, möglichst mit anderen Häusern', () => {
    for (let seed = 1; seed <= 20; seed++) {
      let c = startTrip(city(3), world, 8, NOW);
      const used: SkillId[] = [];
      for (let stage = 0; stage < TRIP.stages; stage++) {
        const items = jobItems({ kind: 'trip', id: c.trip!.id, stage }, c, world, {}, seed * 10 + stage);
        expect(items).toHaveLength(3);
        for (const i of items) expect(() => exerciseForItem(i)).not.toThrow();
        used.push(...items.map((i) => i.skillId));
        c = { ...c, trip: { ...c.trip!, done: stage + 1, used } };
      }
      expect(new Set(used).size).toBe(9);
    }
    const c = startTrip(city(3), world, 4, NOW);
    expect(jobTitle({ kind: 'trip', id: c.trip!.id, stage: 2 }, c)).toEqual({ title: 'Expedition', sub: 'Station 3/3: Herz des Nebels' });
  });

  it('ohne genug tägliche Skills nimmt sie nichts anderes dazu', () => {
    const few = new Map([...states].slice(0, 3));
    const w = cityWorld({}, few);
    const c = startTrip(city(2), w, 4, NOW);
    expect(jobItems({ kind: 'trip', id: c.trip!.id, stage: 0 }, c, w, {}, 3).every((i) => few.has(i.skillId))).toBe(true);
  });
});

describe('Mini-Lektion und Jagdwesen', () => {
  it('in der Schmierblatt-Aufgabe der Mini-Lektion ist der Fehler immer möglich', () => {
    const bad: string[] = [];
    for (const c of CREATURES) {
      const home = world.lairs!(c.id)[0] as SkillId;
      const item = contrastItems(c.id as never, home, (s) => states.get(s)).find((i) => i.mode === 'scratchpad');
      if (!item || !couldSlip(exerciseForItem(item), c.id)) bad.push(`${c.id}: ${item?.generatorId ?? 'keine Aufgabe'}`);
    }
    expect(bad).toEqual([]);
  });

  it('HUNT_ONLY nennt genau die Wesen, deren Fehler in keiner normalen Aufgabe vorkommt', () => {
    const open = new Set(CREATURES.filter((c) => registry.trapFor(c.id) && !isGiant(c.id)).map((c) => c.id as string));
    const gens = [...new Set(all.flatMap((s) => registry.generatorsFor(s)))];
    // Mindestens drei Durchgänge; seltene Fehler (Vorzeichenbit) brauchen mehr
    for (let i = 0; i < 3 || (i < 40 && open.size > HUNT_ONLY.size); i++)
      for (const g of gens)
        for (const mode of g.modes)
          for (const difficulty of g.difficulties) {
            const e = exerciseFromPlan({ skillId: g.skills[0]!, generatorId: g.id, mode, difficulty, reason: 'practice' }, 1000 * i + 13);
            for (const id of open) if (couldSlip(e, id)) open.delete(id);
          }
    expect([...open].sort()).toEqual([...HUNT_ONLY].sort());
  }, 240_000);

  it('jeder Riese lauert auch in gewöhnlichen großen Aufgaben', () => {
    const open = new Set(GIANTS);
    for (let i = 0; i < 20 && open.size; i++)
      for (const g of registry.module('gr' as never)!.generators)
        for (const size of g.sizes ?? []) {
          const e = exerciseFromPlan({ skillId: g.skills[0]!, generatorId: g.id, mode: 'scratchpad', difficulty: g.difficulties[0]!, reason: 'practice', size }, 1000 * i + 13);
          for (const id of open) if (couldSlip(e, id)) open.delete(id);
        }
    expect([...open]).toEqual([]);
  });
});

describe('Großprojekt und Klausurtermin', () => {
  it('jede Etappe hat drei Aufgaben, die Namen kommen aus dem Viertel', () => {
    let c = city(3);
    const o = bigOffer(c, world, projectTitles, NOW)!;
    expect(DISTRICTS.find((d) => d.id === o.district)!.projects).toContain(o.title);
    c = takeOrder(c, o, NOW);
    o.stages.forEach((_, stage) => {
      const at = { ...c, orders: c.orders.map((x) => ({ ...x, done: stage })) };
      expect(jobItems({ kind: 'build', orderId: o.id, stage }, at, world, {}, 7)).toHaveLength(3);
    });
    expect(jobTitle({ kind: 'build', orderId: o.id, stage: 0 }, c)).toEqual({ title: o.title, sub: `Großprojekt, Vermessen (1 von ${o.stages.length})` });
    for (const d of DISTRICTS) expect(new Set(d.projects).size).toBe(3);
  });

  it('der Termin gilt bis zum Klausurtag und steuert nur die Reihenfolge der Vorschläge', () => {
    const at = new Date(2026, 11, 24, 22, 0).getTime();
    const plan = (date: string) => ({ examPlan: { date, modules: ['ns'] } });
    expect([plan('2026-12-24'), plan('2026-12-25'), plan('2027-01-16'), plan('2026-12-23'), {}].map((p) => daysToExam(p, at))).toEqual([0, 1, 23, undefined, undefined]);
    expect(cityWorld(plan('2027-01-16'), states, at).focus).toEqual(['ns']);
    expect(cityWorld(plan('2026-12-23'), states, at).focus).toEqual([]);
    const s = { ...DEFAULT_SETTINGS };
    const withExam = { ...s, ...plan('2027-01-16') };
    const none = suggestSkills(s, new Map(), () => 0, at, 99);
    const exam = suggestSkills(withExam, new Map(), () => 0, at, 99);
    expect([...exam].sort()).toEqual([...none].sort());
    // Ohne Vorwissen zuerst die Grundlage, auf der der Bereich aufbaut
    expect(registry.allSkills().filter((x) => x.moduleId === 'ns').some((x) => x.prerequisites.includes(exam[0]!))).toBe(true);
    // Sitzt sie, stehen die Skills des Bereichs selbst vorn
    const pr = new Map([...states].filter(([id]) => registry.skill(id)!.moduleId === 'pr'));
    expect(registry.skill(suggestSkills(withExam, pr, () => 1, at, 99)[0]!)!.moduleId).toBe('ns');
    expect(registry.skill(suggestSkills(s, pr, () => 1, at, 99)[0]!)!.moduleId).not.toBe('ns');
  });
});

it('jeder Aufgabentyp kann die Fehler, die er ankündigt, auch wirklich hervorlocken', () => {
  const never: string[] = [];
  for (const m of registry.modules())
    for (const g of m.generators.filter((x) => x.modes.includes('scratchpad')))
      for (const bug of g.provokes) {
        const possible = g.difficulties.some((d) => Array.from({ length: 25 }, (_, s) => s + 1).some((s) => couldSlip(g.generate({ rng: createRng(s * 97 + d), mode: 'scratchpad', difficulty: d, policy: g.policy?.(d) ?? m.numberPolicy(d), focusBug: bug }), bug)));
        if (!possible) never.push(`${g.id}: ${bug}`);
      }
  expect(never).toEqual([]);
}, 120_000);

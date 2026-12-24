/** Etappen mit echten Aufgaben: Jagd, Baustelle und Abnahme mit Risiko. */
import { describe, expect, it } from 'vitest';
import { CREATURES, HUNT_ONLY, TRIP, newCity, riskOffer, startRisk, startTrip, type BuildOrder, type CityState } from '@core/city';
import type { EpochMs, SkillId } from '@core/ids';
import { createRng } from '@core/learning/generator/rng';
import type { FSRSState } from '@core/learning/types';
import { registry } from '../registry';
import { cityWorld, couldSlip, exerciseForItem, huntItems, jobItems, jobTitle, recentBugs } from './city';
import { contrastItems, exerciseFromPlan } from './exercises';

const NOW = Date.now();
const all = registry.topologicalSkills();
const states = new Map<SkillId, FSRSState>(all.map((id) => [id, { phase: 'review', stability: 60, difficulty: 5, due: (NOW + 50 * 86_400_000) as EpochMs, lastReview: NOW as EpochMs, reps: 5, lapses: 0, learningStep: 0 }]));
const world = cityWorld({}, states);
const city = (level: number, p: Partial<CityState> = {}): CityState => ({ ...newCity(world, NOW), coins: 1e6, houses: Object.fromEntries(all.map((id) => [id, { level: level as 3, builtAt: NOW as EpochMs }])), ...p });

describe('Jagd', () => {
  it('zu jedem Wesen: drei Aufgaben, in denen genau sein Fehler möglich ist', () => {
    const bad: string[] = [];
    for (const c of CREATURES) {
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
    const open = new Set(CREATURES.filter((c) => registry.trapFor(c.id)).map((c) => c.id as string));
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
  }, 60_000);
});

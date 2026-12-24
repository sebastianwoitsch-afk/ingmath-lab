import { describe, expect, it } from 'vitest';
import { AGES, DISTRICTS, newCity, startExam, type CityJob, type CityState } from '@core/city';
import type { EpochMs, SkillId } from '@core/ids';
import type { FSRSState } from '@core/learning/types';
import { DEFAULT_SETTINGS } from '@core/persistence/store';
import { houseShapes, plotShapes, tentShapes } from '../../ui/city/art/houses';
import { landmarkShapes, townHallShapes } from '../../ui/city/art/landmarks';
import { registry } from '../registry';
import { cityWorld, jobItems, jobTitle } from './city';
import { exerciseFromPlan } from './exercises';

const NOW = new Date(2026, 11, 23, 12).getTime();
const all = registry.allSkills().map((s) => s.id);
const st = (stability: number): FSRSState => ({ phase: 'review', stability, difficulty: 5, due: (NOW + 9 * 86_400_000) as EpochMs, lastReview: NOW as EpochMs, reps: 1, lapses: 0, learningStep: 0 });

describe('Rechenstadt mit den echten Inhalten', () => {
  const world = cityWorld(DEFAULT_SETTINGS, new Map(all.map((id) => [id, st(50)])));
  const city = newCity(world, NOW);

  it('jeder Skill hat ein Viertel und eine Gasse mit höchstens 7 Häusern', () => {
    expect(world.skills).toHaveLength(all.length);
    const lanes = new Map<string, number>();
    for (const s of world.skills) {
      expect(DISTRICTS.some((d) => d.id === s.district), s.id).toBe(true);
      lanes.set(s.lane, (lanes.get(s.lane) ?? 0) + 1);
    }
    expect(lanes.size).toBe(32);
    expect(Math.max(...lanes.values())).toBeLessThanOrEqual(7);
    // Lernreihenfolge: Voraussetzungen zuerst – sonst wäre die Startstadt zu klein
    const pos = new Map(world.skills.map((s, i) => [s.id, i]));
    for (const s of world.skills) for (const p of s.prerequisites) expect(pos.get(p)!, `${p} vor ${s.id}`).toBeLessThan(pos.get(s.id)!);
    expect(Object.values(city.houses).every((h) => h.level === 5)).toBe(true);
  });

  it('jede Etappe hat 3 lösbare Aufgaben auf der passenden Stufe – für alle Skills und Stufen', () => {
    for (const id of all) {
      const trial = jobItems({ kind: 'trial', skillId: id }, city, world, DEFAULT_SETTINGS, 7);
      expect(trial, id).toHaveLength(3);
      expect(trial.every((i) => i.difficulty <= 2), id).toBe(true);
      for (const level of [1, 3, 5] as const) {
        const c: CityState = {
          ...city,
          houses: { ...city.houses, [id]: { level, builtAt: NOW as EpochMs } },
          orders: [{ id: 'o', title: 'Probe', district: 'pr', stages: [{ skillId: id, final: true }], done: 0, clean: true, earned: 0 }],
        };
        const jobs: CityJob[] = [{ kind: 'small', skillId: id }, { kind: 'build', orderId: 'o', stage: 0 }];
        for (const job of jobs) {
          const items = jobItems(job, c, world, DEFAULT_SETTINGS, level * 13);
          expect(items, `${id} ${job.kind}`).toHaveLength(3);
          expect(items.every((i) => i.skillId === id && Math.abs(i.difficulty - level) <= 1), `${id} Stufe ${level}`).toBe(true);
          // Abnahme ohne Ratespiele
          if (job.kind === 'build') expect(items.every((i) => i.mode === 'scratchpad' || i.mode === 'target-challenge'), id).toBe(true);
        }
      }
      expect(() => exerciseFromPlan(trial[0]!, 5), id).not.toThrow();
    }
  });

  it('Zeitalter-Prüfung: drei verschiedene Skills im Schmierblatt', () => {
    const c = startExam(city, world);
    expect(c.exam).toMatchObject({ age: 1, passed: 0 });
    const job: CityJob = { kind: 'exam', age: 1, stage: 0 };
    const items = jobItems(job, c, world, DEFAULT_SETTINGS, 3);
    expect(new Set(items.map((i) => i.skillId)).size).toBe(3);
    expect(items.every((i) => i.mode === 'scratchpad')).toBe(true);
    expect(jobTitle(job, c).title).toBe('Zeitalter-Prüfung');
  });

  it('abgeschaltete Aufgabentypen und Skills werden beachtet', () => {
    const id = S(all[0]!);
    const w = cityWorld({ skillStatus: { [id]: 'off' } }, new Map([[id, st(5)]]));
    expect(w.learning(id)).toBe(false);
    expect(w.daily(id)).toBe(false);
  });
});

const S = (x: string) => x as SkillId;

describe('Grafiken', () => {
  it('alle Häuser, Leitgebäude und Rathäuser sind vorhanden und ohne ungültige Koordinaten', () => {
    const sets = [tentShapes(), plotShapes(true), plotShapes(false)];
    for (const a of AGES) {
      sets.push(townHallShapes(a.id));
      for (let l = 1; l <= 5; l++) sets.push(houseShapes(l, a.id));
      for (const d of DISTRICTS) sets.push(landmarkShapes(d.id, a.id));
    }
    expect(sets).toHaveLength(3 + 6 + 30 + 36);
    for (const s of sets) {
      expect(s.length).toBeGreaterThan(3);
      for (const p of s) expect(p.d).not.toMatch(/NaN|undefined|Infinity/);
    }
    // jedes Leitgebäude ist ein eigenes Bild
    expect(new Set(DISTRICTS.flatMap((d) => AGES.map((a) => JSON.stringify(landmarkShapes(d.id, a.id))))).size).toBe(36);
  });
});

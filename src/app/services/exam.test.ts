import { describe, expect, it } from 'vitest';
import { registry } from '../registry';
import { examReport, gradeFor, planExam } from './exam';
import { exerciseFromPlan } from './exercises';

const settings = {} as never;
let seed = 1;
const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

describe('Klausur-Simulation', () => {
  it('mischt die gewählten Bereiche und erzeugt lösbare Aufgaben ohne doppelte Skills', () => {
    const mods = registry.modules().map((m) => m.manifest.id);
    const plan = planExam({ modules: mods, minutes: 60 }, new Map(), settings, rand);
    expect(plan).toHaveLength(10);
    expect(new Set(plan.map((p) => p.skillId)).size).toBe(10);
    const areas = new Set(plan.map((p) => registry.skill(p.skillId)!.moduleId));
    expect(areas.size).toBe(Math.min(mods.length, 10));
    for (const p of plan) expect(() => exerciseFromPlan(p)).not.toThrow();
  });

  it('nur gewählte Bereiche', () => {
    const plan = planExam({ modules: ['fn' as never], minutes: 30 }, new Map(), settings, rand);
    expect(plan).toHaveLength(6);
    expect(plan.every((p) => p.skillId.startsWith('fn.'))).toBe(true);
  });

  it('Auswertung nach Bereichen mit Übungsempfehlung', () => {
    const plan = planExam({ modules: ['fn' as never, 'eq' as never], minutes: 30 }, new Map(), settings, rand);
    const answers = plan.map((item, i) => ({ item, solved: i % 2 === 0 ? true : i === 1 ? null : false, ms: 1000 }));
    const r = examReport(answers);
    expect(r.points).toBe(3);
    expect(r.max).toBe(6);
    expect(r.percent).toBe(50);
    expect(r.grade).toBe('4,0');
    expect(r.practice).toHaveLength(3);
    expect(r.byModule.reduce((s, m) => s + m.max, 0)).toBe(6);
    expect(gradeFor(96)).toBe('1,0');
    expect(gradeFor(30)).toBe('5,0');
  });
});

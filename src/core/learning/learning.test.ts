import { describe, expect, it } from 'vitest';
import { moduleId, skillId, type AttemptId, type SkillId } from '../ids';
import { createRng } from './generator/rng';
import { defaultRatingPolicy } from './rating/policy';
import { analyzeSkills, isUnlocked, shakyFoundations } from './skill-graph/graph';
import type { PerformanceSignal, SkillNode } from './types';

const base: PerformanceSignal = {
  attemptId: 'x' as AttemptId,
  mode: 'scratchpad',
  solved: true,
  wrongSteps: 0,
  maxHintLevel: 0,
  durationMs: 60_000,
  expectedDurationMs: 60_000,
  bugs: [],
};

describe('Rating-Policy', () => {
  it.each([
    [{ solved: false }, 1],
    [{ maxHintLevel: 3 as const }, 1],
    [{ wrongSteps: 1 }, 2],
    [{ maxHintLevel: 1 as const }, 2],
    [{ durationMs: 200_000 }, 2],
    [{ durationMs: 30_000 }, 4],
    [{}, 3],
  ])('%o → %i', (patch, rating) => {
    expect(defaultRatingPolicy({ ...base, ...patch })).toBe(rating);
  });
});

const M = moduleId('t');
const s = (slug: string): SkillId => skillId(M, slug);
const node = (slug: string, prereq: string[] = []): SkillNode => ({
  id: s(slug),
  moduleId: M,
  tier: 1,
  title: slug,
  canDo: slug,
  prerequisites: prereq.map(s),
  typicalBugs: [],
});

describe('Skill-Graph', () => {
  const skills = [node('a'), node('b', ['a']), node('c', ['a']), node('d', ['b', 'c'])];

  it('ordnet topologisch', () => {
    const { graph, issues } = analyzeSkills(skills);
    expect(issues).toEqual([]);
    const order = graph!.order;
    expect(order.indexOf(s('a'))).toBeLessThan(order.indexOf(s('b')));
    expect(order.indexOf(s('c'))).toBeLessThan(order.indexOf(s('d')));
    expect([...graph!.transitiveDependents(s('a'))].sort()).toEqual([s('b'), s('c'), s('d')]);
  });

  it('erkennt Zyklen und hängende Referenzen', () => {
    expect(analyzeSkills([node('x', ['y']), node('y', ['x'])]).issues[0]?.code).toBe('cyclic-prerequisites');
    expect(analyzeSkills([node('x', ['fehlt'])]).issues[0]?.code).toBe('missing-reference');
  });

  it('Freischaltung hängt an den Voraussetzungen', () => {
    const { graph } = analyzeSkills(skills);
    const r: Record<string, number> = { [s('a')]: 0.95, [s('b')]: 0.9, [s('c')]: 0.4 };
    expect(isUnlocked(graph!, s('b'), (id) => r[id] ?? 0)).toBe(true);
    expect(isUnlocked(graph!, s('d'), (id) => r[id] ?? 0)).toBe(false);
  });

  it('wackelige Fundamente: niedriges R × viele Abhängige zuerst', () => {
    const { graph } = analyzeSkills(skills);
    const r: Record<string, number> = { [s('a')]: 0.6, [s('b')]: 0.5, [s('c')]: 0.95, [s('d')]: 0.1 };
    const shaky = shakyFoundations(graph!, (id) => r[id]);
    expect(shaky.map((x) => x.skillId)).toEqual([s('a'), s('b')]); // d hat keine Abhängigen
    expect(shaky[0]!.dependents).toBe(3);
  });
});

describe('Seeded Rng', () => {
  it('ist reproduzierbar und gleichverteilt genug', () => {
    const a = createRng(42);
    const b = createRng(42);
    const xs = Array.from({ length: 1000 }, () => a.int(1, 6));
    expect(xs).toEqual(Array.from({ length: 1000 }, () => b.int(1, 6)));
    for (let k = 1; k <= 6; k++) expect(xs.filter((x) => x === k).length).toBeGreaterThan(120);
    expect(createRng(1).shuffle([1, 2, 3, 4, 5]).sort()).toEqual([1, 2, 3, 4, 5]);
  });
});

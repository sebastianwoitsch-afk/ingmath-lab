import { describe, expect, it } from 'vitest';
import { moduleId, skillId, type SkillId } from '../../ids';
import { analyzeSkills } from '../skill-graph/graph';
import type { SkillNode } from '../types';
import { createPlacement } from './placement';

const M = moduleId('t');
const s = (x: string): SkillId => skillId(M, x);
const node = (x: string, pre: string[] = []): SkillNode => ({ id: s(x), moduleId: M, tier: 1, title: x, canDo: x, prerequisites: pre.map(s), typicalBugs: [] });

// Kette a → b → c → d → e → f → g
const chain = ['a', 'b', 'c', 'd', 'e', 'f', 'g'].map((x, i, xs) => node(x, i ? [xs[i - 1]!] : []));
const graph = analyzeSkills(chain).graph!;

/** Simulierter Lernender, der alles bis einschließlich `level` kann. */
function run(level: number) {
  const p = createPlacement(graph);
  for (let q = p.next(); q; q = p.next()) p.record(q, chain.findIndex((n) => n.id === q) <= level);
  return p;
}

describe('Einstufungstest', () => {
  it('beginnt in der Mitte der Kette', () => {
    expect(createPlacement(graph).next()).toBe(s('d'));
  });

  it.each([-1, 0, 2, 3, 6])('findet die Grenze mit wenigen Fragen (kann bis Index %i)', (level) => {
    const p = run(level);
    const r = p.result();
    expect(r.known).toEqual(chain.slice(0, level + 1).map((n) => n.id));
    expect(r.unknown).toEqual(chain.slice(level + 1).map((n) => n.id));
    expect(p.asked).toBeLessThanOrEqual(3); // ⌈log2(8)⌉
  });

  it('respektiert das Frage-Limit', () => {
    const p = createPlacement(graph, 1);
    p.record(p.next()!, true);
    expect(p.next()).toBeUndefined();
    expect(p.result().untested.length).toBeGreaterThan(0);
  });
});

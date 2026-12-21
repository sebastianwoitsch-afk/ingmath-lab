/**
 * Adaptiver Einstufungstest über den Skill-Graphen.
 *  - Richtig gelöst ⇒ der Skill und alle Voraussetzungen gelten als „sitzt“.
 *  - Falsch gelöst  ⇒ der Skill und alles, was darauf aufbaut, gilt als „offen“.
 * Getestet wird jeweils der Skill, dessen Ergebnis die meisten noch offenen
 * Skills auf einmal entscheidet (wie eine binäre Suche entlang der Ketten).
 */
import type { SkillId } from '../../ids';
import type { SkillGraph } from '../skill-graph/graph';

export type PlacementVerdict = 'known' | 'unknown';

export interface Placement {
  next(): SkillId | undefined;
  record(skill: SkillId, solved: boolean): void;
  readonly asked: number;
  result(): { readonly known: SkillId[]; readonly unknown: SkillId[]; readonly untested: SkillId[] };
}

export function createPlacement(graph: SkillGraph, maxQuestions = 12): Placement {
  const verdict = new Map<SkillId, PlacementVerdict>();
  let asked = 0;

  const ancestors = (id: SkillId): Set<SkillId> => {
    const out = new Set<SkillId>();
    const stack = [...(graph.nodes.get(id)?.prerequisites ?? [])];
    while (stack.length) {
      const x = stack.pop()!;
      if (out.has(x)) continue;
      out.add(x);
      stack.push(...(graph.nodes.get(x)?.prerequisites ?? []));
    }
    return out;
  };
  const open = (ids: Iterable<SkillId>) => [...ids].filter((i) => !verdict.has(i)).length;

  return {
    get asked() {
      return asked;
    },
    next() {
      if (asked >= maxQuestions) return undefined;
      let best: SkillId | undefined;
      let bestScore = -1;
      for (const id of graph.order) {
        if (verdict.has(id)) continue;
        // Gewinn im schlechteren Fall: min(gelöst entscheidet Vorfahren, nicht gelöst entscheidet Nachfahren)
        const up = open(ancestors(id)) + 1;
        const down = open(graph.transitiveDependents(id)) + 1;
        const score = Math.min(up, down) * 1000 + up + down;
        if (score > bestScore) {
          best = id;
          bestScore = score;
        }
      }
      return best;
    },
    record(skill, solved) {
      asked++;
      if (solved) for (const a of [skill, ...ancestors(skill)]) verdict.set(a, 'known');
      else for (const d of [skill, ...graph.transitiveDependents(skill)]) if (verdict.get(d) !== 'known' || d === skill) verdict.set(d, 'unknown');
    },
    result() {
      const known: SkillId[] = [];
      const unknown: SkillId[] = [];
      const untested: SkillId[] = [];
      for (const id of graph.order) {
        const v = verdict.get(id);
        (v === 'known' ? known : v === 'unknown' ? unknown : untested).push(id);
      }
      return { known, unknown, untested };
    },
  };
}

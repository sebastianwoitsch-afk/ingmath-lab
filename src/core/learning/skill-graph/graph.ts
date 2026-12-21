/**
 * Micro-Skill-Graph: Validierung (DAG), topologische Ordnung,
 * Freischaltung und „wackelige Fundamente“.
 */
import type { SkillId } from '../../ids';
import type { ShakyFoundation, SkillNode } from '../types';

export interface SkillGraph {
  readonly nodes: ReadonlyMap<SkillId, SkillNode>;
  readonly order: readonly SkillId[];
  dependentsOf(id: SkillId): readonly SkillId[];
  /** Alle (auch indirekt) abhängigen Skills. */
  transitiveDependents(id: SkillId): ReadonlySet<SkillId>;
}

export type GraphIssue =
  | { readonly code: 'duplicate-id'; readonly skillId: SkillId }
  | { readonly code: 'missing-reference'; readonly skillId: SkillId; readonly missing: SkillId }
  | { readonly code: 'cyclic-prerequisites'; readonly cycle: readonly SkillId[] };

export function analyzeSkills(skills: readonly SkillNode[]): { graph?: SkillGraph; issues: GraphIssue[] } {
  const issues: GraphIssue[] = [];
  const nodes = new Map<SkillId, SkillNode>();
  for (const s of skills) {
    if (nodes.has(s.id)) issues.push({ code: 'duplicate-id', skillId: s.id });
    nodes.set(s.id, s);
  }
  const dependents = new Map<SkillId, SkillId[]>();
  for (const s of nodes.values()) {
    for (const p of s.prerequisites) {
      if (!nodes.has(p)) issues.push({ code: 'missing-reference', skillId: s.id, missing: p });
      else dependents.set(p, [...(dependents.get(p) ?? []), s.id]);
    }
  }

  // Kahn-Algorithmus
  const indeg = new Map<SkillId, number>();
  for (const s of nodes.values()) indeg.set(s.id, s.prerequisites.filter((p) => nodes.has(p)).length);
  const queue = [...nodes.keys()].filter((id) => indeg.get(id) === 0).sort();
  const order: SkillId[] = [];
  while (queue.length) {
    const id = queue.shift()!;
    order.push(id);
    for (const d of dependents.get(id) ?? []) {
      const n = indeg.get(d)! - 1;
      indeg.set(d, n);
      if (n === 0) queue.push(d);
    }
  }
  if (order.length < nodes.size) {
    issues.push({ code: 'cyclic-prerequisites', cycle: [...nodes.keys()].filter((id) => !order.includes(id)) });
  }
  if (issues.length) return { issues };

  const transitive = (id: SkillId): Set<SkillId> => {
    const seen = new Set<SkillId>();
    const stack = [...(dependents.get(id) ?? [])];
    while (stack.length) {
      const x = stack.pop()!;
      if (seen.has(x)) continue;
      seen.add(x);
      stack.push(...(dependents.get(x) ?? []));
    }
    return seen;
  };

  return {
    issues,
    graph: { nodes, order, dependentsOf: (id) => dependents.get(id) ?? [], transitiveDependents: transitive },
  };
}

/** Ein Skill ist freigeschaltet, wenn alle Voraussetzungen „sitzen“ (R ≥ Schwelle). */
export function isUnlocked(graph: SkillGraph, id: SkillId, retrievability: (id: SkillId) => number, threshold = 0.7): boolean {
  return (graph.nodes.get(id)?.prerequisites ?? []).every((p) => retrievability(p) >= threshold);
}

/**
 * Wackelige Fundamente: bereits gelernte Skills mit gesunkener Abrufwahrscheinlichkeit,
 * gewichtet nach der Zahl (transitiv) darauf aufbauender Skills.
 */
export function shakyFoundations(
  graph: SkillGraph,
  retrievability: (id: SkillId) => number | undefined,
  threshold = 0.8,
  limit = 5,
): ShakyFoundation[] {
  const out: ShakyFoundation[] = [];
  for (const id of graph.order) {
    const r = retrievability(id);
    if (r === undefined || r >= threshold) continue;
    const dependents = graph.transitiveDependents(id).size;
    if (dependents > 0) out.push({ skillId: id, retrievability: r, dependents });
  }
  return out.sort((a, b) => (1 - b.retrievability) * (1 + b.dependents) - (1 - a.retrievability) * (1 + a.dependents)).slice(0, limit);
}

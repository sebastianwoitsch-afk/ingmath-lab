/**
 * Lernlandkarte: Skills eines Bereichs in Spalten nach Aufbau-Tiefe (längster Weg über
 * Voraussetzungen im selben Bereich). Voraussetzungen aus anderen Bereichen werden gesondert genannt.
 */
import type { ModuleId, SkillId } from '@core/ids';
import type { SkillNode } from '@core/learning/types';
import { registry } from '../registry';

export interface MapNode {
  readonly skill: SkillNode;
  readonly col: number;
  readonly row: number;
  readonly external: readonly SkillId[];
}
export interface SkillMap {
  readonly nodes: readonly MapNode[];
  readonly edges: readonly { readonly from: SkillId; readonly to: SkillId }[];
  readonly cols: number;
  readonly rows: number;
}

export function skillMap(moduleId: ModuleId): SkillMap {
  const skills = registry.module(moduleId)?.skills ?? [];
  const inModule = new Set(skills.map((s) => s.id));
  const depth = new Map<SkillId, number>();
  const byId = new Map(skills.map((s) => [s.id, s] as const));
  const visit = (id: SkillId, guard: Set<SkillId> = new Set()): number => {
    const known = depth.get(id);
    if (known !== undefined) return known;
    if (guard.has(id)) return 0;
    guard.add(id);
    const s = byId.get(id)!;
    const d = Math.max(-1, ...s.prerequisites.filter((p) => inModule.has(p)).map((p) => visit(p, guard))) + 1;
    depth.set(id, d);
    return d;
  };
  skills.forEach((s) => visit(s.id));
  const cols = Math.max(0, ...depth.values()) + 1;
  const perCol = new Array<number>(cols).fill(0);
  const nodes = skills.map((s) => {
    const col = depth.get(s.id)!;
    const row = perCol[col]!++;
    return { skill: s, col, row, external: s.prerequisites.filter((p) => !inModule.has(p)) };
  });
  const edges = skills.flatMap((s) => s.prerequisites.filter((p) => inModule.has(p)).map((p) => ({ from: p, to: s.id })));
  return { nodes, edges, cols, rows: Math.max(1, ...perCol) };
}

/**
 * Adaptive Sitzungsplanung. Reihenfolge der Quellen:
 *  1. fällige Skills (FSRS, niedrigste Abrufwahrscheinlichkeit zuerst)
 *  2. wackelige Fundamente (Voraussetzungen mit gesunkenem R)
 *  3. Bug-Fokus (eigene häufige Fehlermuster gezielt provozieren)
 *  4. neue, freigeschaltete Skills
 *  5. freies Üben zum Auffüllen
 */
import type { BugPatternId, EpochMs, SkillId } from '../../ids';
import type { Scheduler } from '../fsrs/scheduler';
import { isUnlocked, shakyFoundations, type SkillGraph } from '../skill-graph/graph';
import type {
  BugProfileEntry,
  DifficultyLevel,
  ExerciseGenerator,
  FSRSState,
  PlannedItem,
  PlanReason,
  Rng,
  TrainingMode,
} from '../types';

export interface PlannerInput {
  readonly now: EpochMs;
  readonly size: number;
  readonly graph: SkillGraph;
  readonly states: ReadonlyMap<SkillId, FSRSState>;
  readonly scheduler: Scheduler;
  readonly generatorsFor: (skill: SkillId) => readonly ExerciseGenerator[];
  readonly bugProfile: readonly BugProfileEntry[];
  readonly modes: readonly TrainingMode[];
  readonly newSkillsLimit: number;
  /** Von Hand aufgenommene neue Skills: Nur diese kommen dazu, ohne Prüfung der Voraussetzungen. */
  readonly newSkills?: readonly SkillId[];
  readonly rng: Rng;
  /** Anteil der Bug-Fokus-Aufgaben (0…1). */
  readonly bugFocusShare?: number;
}

/** Schwierigkeit wächst mit der Stabilität des Skills. */
export function difficultyFor(state: FSRSState | undefined): DifficultyLevel {
  if (!state || state.phase === 'new') return 1;
  if (state.phase !== 'review') return 2;
  const s = state.stability;
  return s < 3 ? 2 : s < 10 ? 3 : s < 30 ? 4 : 5;
}

export function planSession(input: PlannerInput): PlannedItem[] {
  const { now, graph, states, scheduler, rng } = input;
  const items: PlannedItem[] = [];
  const used = new Set<SkillId>();
  const R = (id: SkillId): number | undefined => {
    const s = states.get(id);
    return s && s.phase !== 'new' ? scheduler.retrievability(s, now) : undefined;
  };

  const push = (skillId: SkillId, reason: PlanReason, focusBug?: BugPatternId): boolean => {
    if (items.length >= input.size) return false;
    const gens = input.generatorsFor(skillId).filter((g) => !focusBug || g.provokes.includes(focusBug));
    const gen = gens.length ? rng.pick(gens) : input.generatorsFor(skillId)[0];
    if (!gen) return false;
    const modes = input.modes.filter((m) => gen.modes.includes(m));
    if (modes.length === 0) return false;
    const difficulty = difficultyFor(states.get(skillId));
    const allowed = gen.difficulties.includes(difficulty) ? difficulty : gen.difficulties.reduce((a, b) => (Math.abs(b - difficulty) < Math.abs(a - difficulty) ? b : a));
    // Bug-Fokus: Bug-Hunt/Blitz sind diagnostisch am stärksten
    const diag = modes.filter((m) => m === 'bug-hunt' || m === 'blitz');
    // Neuer Skill: erst am Lösungsbeispiel lernen (Lückentext), dann selbst rechnen
    const mode =
      focusBug && diag.length
        ? rng.pick(diag)
        : reason === 'new-skill' && modes.includes('gap-fill')
          ? 'gap-fill'
          : modes[items.length % modes.length]!;
    items.push({ skillId, generatorId: gen.id, mode, difficulty: allowed, reason, ...(focusBug ? { focusBug } : {}) });
    used.add(skillId);
    return true;
  };

  // 1. fällig
  const due = [...states.entries()]
    .filter(([, s]) => s.phase !== 'new' && s.due <= now)
    .sort((a, b) => (R(a[0]) ?? 0) - (R(b[0]) ?? 0));
  for (const [id] of due) push(id, 'due');

  // 2. wackelige Fundamente
  for (const sf of shakyFoundations(graph, R)) if (!used.has(sf.skillId)) push(sf.skillId, 'shaky-foundation');

  // 3. Bug-Fokus
  const focusSlots = Math.max(1, Math.round(input.size * (input.bugFocusShare ?? 0.25)));
  let focusCount = 0;
  for (const entry of input.bugProfile) {
    if (focusCount >= focusSlots || entry.weight < 0.5) break;
    const skill = graph.order.find(
      (id) => (graph.nodes.get(id)?.typicalBugs.includes(entry.patternId) ?? false) && states.has(id),
    );
    if (skill && push(skill, 'bug-focus', entry.patternId)) focusCount++;
  }

  // 4. neue Skills (von Hand aufgenommen; ohne diese Liste: alle, deren Voraussetzungen sitzen)
  let fresh = 0;
  for (const id of input.newSkills ?? graph.order) {
    if (fresh >= input.newSkillsLimit) break;
    if (states.has(id) && states.get(id)!.phase !== 'new') continue;
    if (input.newSkills || isUnlocked(graph, id, (p) => R(p) ?? 0)) {
      if (push(id, 'new-skill')) fresh++;
    }
  }

  // 5. Auffüllen mit bereits gelernten Skills
  const learned = graph.order.filter((id) => R(id) !== undefined);
  for (let guard = 0; items.length < input.size && learned.length && guard < 50; guard++) push(rng.pick(learned), 'practice');

  // 6. Ganz am Anfang: neue Skills in anderen Modi wiederholen
  const pool = [...new Set(items.map((i) => i.skillId))];
  for (let guard = 0; items.length < input.size && pool.length && guard < 50; guard++) push(rng.pick(pool), 'practice');

  return items;
}

/**
 * Adaptive Sitzungsplanung. Reihenfolge der Quellen:
 *  1. fällige Skills (FSRS, niedrigste Abrufwahrscheinlichkeit zuerst)
 *  2. wackelige Fundamente (Voraussetzungen mit gesunkenem R)
 *  3. Bug-Fokus (eigene häufige Fehlermuster gezielt provozieren)
 *  4. Einstieg: laufende Termine, dann neue Skills – ganze Termine, obendrauf bis `maxSize`
 *  5. freies Üben zum Auffüllen
 * Die Aufgaben eines Einstiegs werden über die Sitzung verteilt.
 */
import type { BugPatternId, EpochMs, SkillId } from '../../ids';
import { ENTRY_TASKS, entryTasksLeft, isNewSkill } from '../entry/entry';
import type { Scheduler } from '../fsrs/scheduler';
import { taskLevel } from '../level';
import { spread } from './spread';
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
  /** Obergrenze samt Einstiegsaufgaben (fehlt = 12). */
  readonly maxSize?: number;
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

const MAX_SIZE = 12;

const nearest = (gen: ExerciseGenerator, want: DifficultyLevel): DifficultyLevel =>
  gen.difficulties.includes(want) ? want : gen.difficulties.reduce((a, b) => (Math.abs(b - want) < Math.abs(a - want) ? b : a));

export function planSession(input: PlannerInput): PlannedItem[] {
  const { now, graph, states, scheduler, rng } = input;
  const items: PlannedItem[] = [];
  const used = new Set<SkillId>();
  const R = (id: SkillId): number | undefined => {
    // Im Einstieg gibt der Termin den Takt vor, nicht das Vergessen
    const s = states.get(id);
    return s && s.phase !== 'new' && !s.entry ? scheduler.retrievability(s, now) : undefined;
  };

  const push = (skillId: SkillId, reason: PlanReason, focusBug?: BugPatternId): boolean => {
    if (items.length >= input.size) return false;
    const gens = input.generatorsFor(skillId).filter((g) => !focusBug || g.provokes.includes(focusBug));
    const gen = gens.length ? rng.pick(gens) : input.generatorsFor(skillId)[0];
    if (!gen) return false;
    const modes = input.modes.filter((m) => gen.modes.includes(m));
    if (modes.length === 0) return false;
    const difficulty = nearest(gen, taskLevel(states.get(skillId)));
    // Bug-Fokus: Bug-Hunt/Blitz sind diagnostisch am stärksten
    const diag = modes.filter((m) => m === 'bug-hunt' || m === 'blitz');
    const mode = focusBug && diag.length ? rng.pick(diag) : modes[items.length % modes.length]!;
    items.push({ skillId, generatorId: gen.id, mode, difficulty, reason, ...(focusBug ? { focusBug } : {}) });
    used.add(skillId);
    return true;
  };

  // 1. fällig
  const due = [...states.entries()]
    .filter(([, s]) => s.phase !== 'new' && !s.entry && s.due <= now)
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
      (id) => (graph.nodes.get(id)?.typicalBugs.includes(entry.patternId) ?? false) && states.has(id) && !states.get(id)!.entry,
    );
    if (skill && push(skill, 'bug-focus', entry.patternId)) focusCount++;
  }

  // 4. Einstieg: Was ganz hineinpasst, kommt heute dran, der Rest bleibt stehen
  const max = Math.max(input.size, input.maxSize ?? MAX_SIZE);
  const groups: PlannedItem[][] = [];
  let entries = 0;
  const start = (id: SkillId, reason: PlanReason): boolean => {
    const group = entryItems(input, id, reason);
    if (!group.length || items.length + entries + group.length > max) return false;
    groups.push(group);
    entries += group.length;
    return true;
  };
  const running = [...states.entries()].filter(([, s]) => s.entry && s.due <= now).sort((a, b) => a[1].due - b[1].due);
  for (const [id] of running) start(id, 'entry');
  // Neue Skills: von Hand aufgenommen; ohne diese Liste alle, deren Voraussetzungen sitzen
  let fresh = 0;
  for (const id of input.newSkills ?? graph.order) {
    if (fresh >= input.newSkillsLimit) break;
    if (!isNewSkill(states.get(id))) continue;
    if ((input.newSkills || isUnlocked(graph, id, (p) => R(p) ?? 0)) && start(id, 'new-skill')) fresh++;
  }

  // 5. Auffüllen mit bereits gelernten Skills
  const learned = graph.order.filter((id) => R(id) !== undefined);
  for (let guard = 0; items.length + entries < input.size && learned.length && guard < 50; guard++) push(rng.pick(learned), 'practice');

  return spread(items, groups);
}

/** Aufgaben des heutigen Termins: am ersten Tag zuerst ein Lückentext, danach selbst rechnen, reihum über die Aufgabentypen. */
function entryItems(input: PlannerInput, skillId: SkillId, reason: PlanReason): PlannedItem[] {
  const state = input.states.get(skillId);
  const left = entryTasksLeft(state, input.now);
  const step = state?.entry?.step ?? 0;
  const level = taskLevel(state);
  const all = input.rng.shuffle(input.generatorsFor(skillId)).sort((a, b) => Math.abs(nearest(a, level) - level) - Math.abs(nearest(b, level) - level));
  const offers = (mode: TrainingMode): ExerciseGenerator[] => (input.modes.includes(mode) ? all.filter((g) => g.modes.includes(mode)) : []);
  const own = (['scratchpad', 'target-challenge', 'gap-fill', 'blitz', 'bug-hunt'] as const).find((m) => offers(m).length);
  if (!own) return [];
  const guided = step === 0 && left === ENTRY_TASKS[0] ? offers('gap-fill')[0] : undefined;
  return Array.from({ length: left }, (_, i) => {
    const pool = offers(own);
    const gen = i === 0 && guided ? guided : pool[i % pool.length]!;
    return { skillId, generatorId: gen.id, mode: gen === guided && i === 0 ? 'gap-fill' : own, difficulty: nearest(gen, level), reason };
  });
}

/**
 * Lernfortschritt: Versuch speichern → Rating ableiten → FSRS je Skill
 * aktualisieren → Fehlerereignisse protokollieren. Dazu Dashboard-Daten.
 */
import type { AttemptId, BugPatternId, EpochMs, SkillId } from '@core/ids';
import { expectedDurationMs } from '@core/learning/generator/build';
import type { Scheduler } from '@core/learning/fsrs/scheduler';
import { reviewSkill } from '@core/learning/entry/entry';
import { bugProfile } from '@core/learning/planner/bug-profile';
import { defaultRatingPolicy } from '@core/learning/rating/policy';
import { shakyFoundations, type SkillGraph } from '@core/learning/skill-graph/graph';
import type { MissNote } from '@core/learning/miss';
import type { DashboardSnapshot, Exercise, FSRSState, PerformanceSignal, Rating } from '@core/learning/types';
import type { AttemptLine, AttemptOutcome } from '@core/persistence/schema';
import type { ProgressStore } from '@core/persistence/store';

export interface ExerciseOutcome {
  readonly solved: boolean;
  readonly wrongSteps: number;
  readonly maxHintLevel: 0 | 1 | 2 | 3;
  readonly bugs: readonly BugPatternId[];
  readonly lines: readonly AttemptLine[];
  readonly startedAt: EpochMs;
  readonly finishedAt: EpochMs;
  readonly probeEligible?: boolean;
  readonly probeAt?: EpochMs;
}

export interface RecordResult {
  readonly rating: Rating;
  readonly states: ReadonlyMap<SkillId, FSRSState>;
}

const newId = (): AttemptId => (globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`) as AttemptId;

export async function recordAttempt(store: ProgressStore, scheduler: Scheduler, exercise: Exercise, o: ExerciseOutcome, miss?: MissNote): Promise<RecordResult> {
  const attemptId = newId();
  const outcome: AttemptOutcome = !o.solved ? 'failed' : o.maxHintLevel > 0 ? 'solved-with-hints' : 'solved';
  await store.putAttempt({
    id: attemptId,
    exerciseId: exercise.id,
    generatorId: exercise.generatorId,
    moduleId: exercise.moduleId,
    skillIds: exercise.skills,
    mode: exercise.mode,
    startedAt: o.startedAt,
    finishedAt: o.finishedAt,
    outcome,
    lines: o.lines,
    ...(o.probeEligible ? { probeEligible: true } : {}),
    ...(o.probeAt ? { probeAt: o.probeAt } : {}),
    ...(miss ? { miss } : {}),
  });

  const signal: PerformanceSignal = {
    attemptId,
    mode: exercise.mode,
    solved: o.solved,
    wrongSteps: o.wrongSteps,
    maxHintLevel: o.maxHintLevel,
    durationMs: o.finishedAt - o.startedAt,
    expectedDurationMs: expectedDurationMs(exercise),
    bugs: o.bugs,
  };
  const rating = defaultRatingPolicy(signal);
  const existing = new Map((await store.skillStates()).map((r) => [r.skillId, r]));
  const updated = new Map<SkillId, FSRSState>();

  for (const skillId of exercise.skills) {
    const row = existing.get(skillId);
    const { state, log } = reviewSkill(scheduler, skillId, row?.fsrs, rating, o.finishedAt, signal);
    await store.putSkillState({ skillId, fsrs: state, unlockedAt: row?.unlockedAt ?? o.finishedAt, updatedAt: o.finishedAt });
    await store.addReviewLog(log);
    updated.set(skillId, state);
  }
  if (o.bugs.length) {
    await store.addBugEvents(o.bugs.map((patternId) => ({ patternId, attemptId, skillIds: exercise.skills, at: o.finishedAt })));
  }
  return { rating, states: updated };
}

export function dashboardSnapshot(
  graph: SkillGraph,
  states: ReadonlyMap<SkillId, FSRSState>,
  events: readonly { patternId: BugPatternId; at: EpochMs }[],
  scheduler: Scheduler,
  now: EpochMs,
  halfLifeDays: number,
): DashboardSnapshot {
  const R = (id: SkillId): number | undefined => {
    const s = states.get(id);
    return s && s.phase !== 'new' ? scheduler.retrievability(s, now) : undefined;
  };
  // Skills im Einstieg sind noch kein Fundament, das wackeln könnte
  const settled = (id: SkillId): number | undefined => (states.get(id)?.entry ? undefined : R(id));
  const endOfDay = (now + 86_400_000 - (now % 86_400_000)) as EpochMs;
  return {
    generatedAt: now,
    dueToday: [...states.entries()]
      .filter(([, s]) => s.phase !== 'new' && s.due <= endOfDay)
      .map(([skillId]) => ({ skillId, retrievability: R(skillId) ?? 0 }))
      .sort((a, b) => a.retrievability - b.retrievability),
    shakyFoundations: shakyFoundations(graph, settled),
    topBugs: bugProfile(events, now, halfLifeDays).slice(0, 5),
  };
}

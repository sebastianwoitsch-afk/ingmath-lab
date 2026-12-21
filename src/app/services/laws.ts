/**
 * Gesetzeskarten: Freischalten (nur Gesetze geübter Skills), Fälligkeit,
 * Fragen erzeugen, Bewertung speichern, Fehlermuster ziehen Karten vor.
 */
import type { BugPatternId, EpochMs, LawId, SkillId } from '@core/ids';
import type { BugPattern } from '@core/cas/types';
import { availableKinds, buildQuestion, chooseKind, type LawQuestion } from '@core/knowledge/questions';
import type { Law } from '@core/knowledge/types';
import type { Scheduler } from '@core/learning/fsrs/scheduler';
import { createRng } from '@core/learning/generator/rng';
import type { FSRSState, PerformanceSignal, Rating } from '@core/learning/types';
import type { LawStateRow } from '@core/persistence/schema';
import type { ProgressStore } from '@core/persistence/store';
import { registry } from '../registry';

/** Ein Gesetz ist freigeschaltet, sobald einer seiner Skills schon geübt wurde. */
export function unlockedLaws(skillStates: ReadonlyMap<SkillId, FSRSState>): Law[] {
  return registry.allLaws().filter((l) => l.skills.some((s) => {
    const st = skillStates.get(s);
    return !!st && st.phase !== 'new';
  }));
}

export interface LawDue {
  readonly law: Law;
  readonly state?: LawStateRow;
}

/** Fällige Karten zuerst (älteste Fälligkeit), dann höchstens `newLimit` neue. */
export function dueLaws(lawStates: readonly LawStateRow[], skillStates: ReadonlyMap<SkillId, FSRSState>, now: EpochMs, newLimit: number, limit = 12, hidden: (l: Law) => boolean = () => false): LawDue[] {
  const byId = new Map(lawStates.map((r) => [r.lawId, r]));
  const unlocked = unlockedLaws(skillStates).filter((l) => !hidden(l));
  const due = unlocked
    .map((law) => ({ law, state: byId.get(law.id) }))
    .filter((x) => x.state && x.state.fsrs.due <= now)
    .sort((a, b) => a.state!.fsrs.due - b.state!.fsrs.due);
  const fresh = unlocked.filter((l) => !byId.has(l.id)).slice(0, newLimit).map((law) => ({ law }));
  return [...due, ...fresh].slice(0, limit);
}

export function pitfallsOf(law: Law): BugPattern[] {
  return law.pitfalls.map((id) => registry.bugPattern(id)).filter((p): p is BugPattern => !!p && !p.wrongLaw.includes('\\text'));
}

/** Nächste Frage zu einer Karte – der Fragetyp wechselt und folgt dem Lernstand. */
export function questionFor(law: Law, state: LawStateRow | undefined, seed = Date.now() >>> 0, exclude: readonly string[] = []): LawQuestion | undefined {
  const rng = createRng(seed);
  const pitfalls = pitfallsOf(law);
  const others = registry.allLaws().filter((o) => o.id !== law.id && o.moduleId === law.moduleId);
  const kinds = availableKinds(law, pitfalls, others).filter((k) => !exclude.includes(k));
  for (let i = 0; i < 4; i++) {
    const kind = chooseKind(kinds, state?.fsrs.reps ?? 0, state?.lastKind, rng);
    if (!kind) return undefined;
    const q = buildQuestion(kind, law, { rng, pitfalls, others });
    if (q) return q;
  }
  return undefined;
}

export async function recordLawReview(store: ProgressStore, scheduler: Scheduler, law: Law, state: LawStateRow | undefined, rating: Rating, kind: string, now: EpochMs, durationMs: number): Promise<LawStateRow> {
  const before = state?.fsrs ?? scheduler.newCard(now);
  const signal: PerformanceSignal = {
    attemptId: `law-${law.id}-${now}` as never,
    mode: 'blitz',
    solved: rating > 1,
    wrongSteps: rating === 1 ? 1 : 0,
    maxHintLevel: 0,
    durationMs,
    expectedDurationMs: 20_000,
    bugs: [],
  };
  const { state: fsrs } = scheduler.review(law.id as unknown as SkillId, before, rating, now, signal);
  const row: LawStateRow = { lawId: law.id, fsrs, updatedAt: now, lastKind: kind };
  await store.putLawState(row);
  return row;
}

/** Ein Fehlermuster macht die zugehörige Gesetzeskarte sofort fällig. */
export async function bringLawsForward(store: ProgressStore, bugs: readonly BugPatternId[], now: EpochMs): Promise<LawId[]> {
  if (!bugs.length) return [];
  const states = new Map((await store.lawStates()).map((r) => [r.lawId, r]));
  const moved: LawId[] = [];
  for (const b of bugs) {
    for (const law of registry.lawsForBug(b)) {
      const st = states.get(law.id);
      if (st && st.fsrs.due > now) {
        await store.putLawState({ ...st, fsrs: { ...st.fsrs, due: now }, updatedAt: now });
        moved.push(law.id);
      }
    }
  }
  return moved;
}

/** Dashboard: wie viele freigeschaltete Gesetze sitzen (Abrufwahrscheinlichkeit ≥ 90 %)? */
export function lawMastery(lawStates: readonly LawStateRow[], skillStates: ReadonlyMap<SkillId, FSRSState>, scheduler: Scheduler, now: EpochMs, hidden: (l: Law) => boolean = () => false): { secure: number; unlocked: number; total: number } {
  const unlocked = unlockedLaws(skillStates).filter((l) => !hidden(l));
  const byId = new Map(lawStates.map((r) => [r.lawId, r]));
  const secure = unlocked.filter((l) => {
    const st = byId.get(l.id);
    return st && st.fsrs.phase === 'review' && scheduler.retrievability(st.fsrs, now) >= 0.9;
  }).length;
  return { secure, unlocked: unlocked.length, total: registry.allLaws().filter((l) => !hidden(l)).length };
}

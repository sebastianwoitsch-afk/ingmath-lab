/**
 * FSRS-Scheduler für Micro-Skills: Zustandsübergänge new → learning → review ⇄ relearning.
 */
import type { EpochMs, SkillId } from '../../ids';
import type { FSRSParameters, FSRSState, PerformanceSignal, Rating, SchedulingResult } from '../types';
import * as F from './formulas';
import { DEFAULT_FSRS_PARAMETERS, validateParameters } from './params';

export const DAY_MS = 86_400_000;
const MIN_MS = 60_000;

export interface Scheduler {
  readonly params: FSRSParameters;
  newCard(now: EpochMs): FSRSState;
  review(skillId: SkillId, state: FSRSState, rating: Rating, now: EpochMs, signal: PerformanceSignal): SchedulingResult;
  retrievability(state: FSRSState, now: EpochMs): number;
  /** Ganze Tage seit der letzten Wiederholung. */
  elapsedDays(state: FSRSState, now: EpochMs): number;
}

const at = (now: EpochMs, ms: number): EpochMs => (now + ms) as EpochMs;

export function createScheduler(
  params: FSRSParameters = DEFAULT_FSRS_PARAMETERS,
  random: () => number = Math.random,
): Scheduler {
  const issues = validateParameters(params);
  if (issues.length) throw new Error(issues.join('; '));
  const { w } = params;

  const elapsedDays = (s: FSRSState, now: EpochMs): number =>
    s.lastReview === null ? 0 : Math.max(0, Math.floor((now - s.lastReview) / DAY_MS));

  function intervalDays(stability: number): number {
    const raw = Math.round(F.rawInterval(stability, params.requestRetention));
    let ivl = Math.min(Math.max(1, raw), params.maximumIntervalDays);
    if (params.enableFuzz && ivl >= 3) {
      const spread = Math.max(1, Math.round(ivl * 0.05));
      ivl = Math.min(Math.max(2, ivl + Math.round((random() * 2 - 1) * spread)), params.maximumIntervalDays);
    }
    return ivl;
  }

  function nextMemory(s: FSRSState, g: Rating, t: number): { stability: number; difficulty: number } {
    if (s.phase === 'new' || s.lastReview === null) {
      return { stability: F.initStability(w, g), difficulty: F.initDifficulty(w, g) };
    }
    const difficulty = F.nextDifficulty(w, s.difficulty, g);
    if (t === 0) return { stability: F.nextShortTermStability(w, s.stability, g), difficulty };
    const r = F.retrievability(t, s.stability);
    const stability =
      g === 1 ? Math.min(F.nextForgetStability(w, s.difficulty, s.stability, r), s.stability) : F.nextRecallStability(w, s.difficulty, s.stability, r, g);
    return { stability, difficulty };
  }

  return {
    params,
    elapsedDays,
    newCard: (now) => ({ phase: 'new', stability: 0, difficulty: 0, due: now, lastReview: null, reps: 0, lapses: 0, learningStep: 0 }),
    retrievability: (s, now) => (s.phase === 'new' || s.lastReview === null ? 0 : F.retrievability(elapsedDays(s, now), s.stability)),

    review(skillId, state, rating, now, signal) {
      const t = elapsedDays(state, now);
      const { stability, difficulty } = nextMemory(state, rating, t);
      const common = { stability, difficulty, lastReview: now, reps: state.reps + 1 };

      const toReview = (lapses: number): FSRSState => {
        const ivl = intervalDays(stability);
        return { ...common, phase: 'review', due: at(now, ivl * DAY_MS), lapses, learningStep: 0 };
      };

      let next: FSRSState;
      if (state.phase === 'review') {
        if (rating === 1) {
          const steps = params.relearningStepsMin;
          next =
            steps.length > 0
              ? { ...common, phase: 'relearning', due: at(now, steps[0]! * MIN_MS), lapses: state.lapses + 1, learningStep: 0 }
              : toReview(state.lapses + 1);
        } else next = toReview(state.lapses);
      } else {
        // new | learning | relearning: Schrittfolge abarbeiten
        const steps = state.phase === 'relearning' ? params.relearningStepsMin : params.learningStepsMin;
        const step = state.phase === 'new' ? 0 : state.learningStep;
        const phase = state.phase === 'relearning' ? 'relearning' : 'learning';
        if (rating === 4 || steps.length === 0) next = toReview(state.lapses);
        else if (rating === 1) next = { ...common, phase, due: at(now, steps[0]! * MIN_MS), lapses: state.lapses, learningStep: 0 };
        else if (rating === 2) next = { ...common, phase, due: at(now, (steps[step] ?? steps[0]!) * 1.5 * MIN_MS), lapses: state.lapses, learningStep: step };
        else if (step + 1 < steps.length) {
          next = { ...common, phase, due: at(now, steps[step + 1]! * MIN_MS), lapses: state.lapses, learningStep: step + 1 };
        } else next = toReview(state.lapses);
      }

      const scheduledDays = Math.max(0, Math.round((next.due - now) / DAY_MS));
      return { state: next, log: { skillId, rating, reviewedAt: now, elapsedDays: t, scheduledDays, before: state, signal } };
    },
  };
}

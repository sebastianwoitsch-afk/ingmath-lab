/**
 * Einstieg eines neuen Skills: drei Termine an Tag 1, 2 und 5 auf Stufe 1, 2 und 3.
 * Bestanden ist ein Termin, wenn alle Aufgaben gemacht und die letzten zwei geschafft sind;
 * sonst kommt er am nächsten Tag noch einmal. Danach übernimmt FSRS.
 */
import type { EpochMs, SkillId } from '../../ids';
import type { Scheduler } from '../fsrs/scheduler';
import { nextLevel, stabilityLevel } from '../level';
import type { DifficultyLevel, EntryState, FSRSState, PerformanceSignal, Rating, SchedulingResult } from '../types';

/** Aufgaben je Termin. */
export const ENTRY_TASKS = [3, 2, 2] as const;
/** Tage vom bestandenen Termin bis zum nächsten. */
const ENTRY_PAUSE = [1, 3] as const;
/** So viele Aufgaben hintereinander müssen am Ende eines Termins klappen. */
const STREAK = 2;
/** Der Lerntag beginnt um 4 Uhr: Wer nach Mitternacht übt, ist noch beim alten Tag. */
const DAY_STARTS = 4;

/** Beginn des Lerntags, `offset` Tage später (Ortszeit, auch über die Zeitumstellung hinweg). */
export function learnDay(now: number, offset = 0): EpochMs {
  const d = new Date(now - DAY_STARTS * 3_600_000);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + offset, DAY_STARTS).getTime() as EpochMs;
}

export const isNewSkill = (s: FSRSState | undefined): boolean => !s || s.phase === 'new';

/** Wie viele Aufgaben des laufenden Termins heute noch fehlen (0 = Pause oder kein Einstieg). */
export function entryTasksLeft(state: FSRSState | undefined, now: number): number {
  if (isNewSkill(state)) return ENTRY_TASKS[0];
  const e = state!.entry;
  if (!e || state!.due > now) return 0;
  return ENTRY_TASKS[e.step] - (e.day === learnDay(now) ? e.done : 0);
}

const START: Pick<EntryState, 'step' | 'done' | 'streak' | 'slips'> = { step: 0, done: 0, streak: 0, slips: 0 };

function withoutEntry(s: FSRSState): Omit<FSRSState, 'entry'> {
  const { entry: _entry, ...rest } = s;
  return rest;
}

function reviewEntry(scheduler: Scheduler, id: SkillId, state: FSRSState, rating: Rating, now: EpochMs, signal: PerformanceSignal): SchedulingResult {
  const today = learnDay(now);
  const cur = state.entry ?? { ...START, day: today, before: withoutEntry(state) };
  const running = cur.day === today && cur.done > 0;
  const log = { skillId: id, rating, reviewedAt: now, elapsedDays: scheduler.elapsedDays(state, now), before: state, signal };
  // Zwischen zwei Terminen: Üben schadet nicht, verschiebt aber auch nichts
  if (state.entry && !running && state.due > now) return { state, log: { ...log, scheduledDays: 0 } };

  const before = running ? cur.before : withoutEntry(state);
  const done = (running ? cur.done : 0) + 1;
  const streak = rating === 1 ? 0 : (running ? cur.streak : 0) + 1;
  const slips = (running ? cur.slips : 0) + (rating < 3 ? 1 : 0);
  const complete = done >= ENTRY_TASKS[cur.step];
  const passed = complete && streak >= STREAK;

  // Der ganze Termin geht als eine Wiederholung ins Gedächtnismodell, höchstens mit „Gut“
  const mark: Rating = streak === 0 ? 1 : streak < Math.min(STREAK, done) || slips > 0 ? 2 : 3;
  const base: FSRSState = before.phase === 'new' ? before : { ...before, phase: 'review' };
  const memory = scheduler.review(id, base, mark, now, signal).state;

  let next: FSRSState;
  if (passed && cur.step === 2) {
    next = { ...memory, phase: 'review', lapses: before.lapses, learningStep: 0, level: Math.max(3, Math.min(4, stabilityLevel({ ...memory, phase: 'review' }))) as DifficultyLevel };
  } else {
    const step = (passed ? cur.step + 1 : cur.step) as EntryState['step'];
    const due = passed ? learnDay(now, ENTRY_PAUSE[cur.step as 0 | 1]) : complete ? learnDay(now, 1) : today;
    const entry: EntryState = passed ? { ...START, step, day: today, before: withoutEntry(memory) } : { step, day: today, done, streak, slips, before };
    next = { ...memory, phase: 'learning', lapses: before.lapses, learningStep: step, due, entry };
  }
  return { state: next, log: { ...log, scheduledDays: Math.max(0, Math.round((next.due - now) / 86_400_000)) } };
}

/** Ein Ergebnis verbuchen: im Einstieg über den Termin, danach über FSRS samt Aufgabenstufe. */
export function reviewSkill(scheduler: Scheduler, id: SkillId, state: FSRSState | undefined, rating: Rating, now: EpochMs, signal: PerformanceSignal): SchedulingResult {
  const cur = state ?? scheduler.newCard(now);
  if (isNewSkill(cur) || cur.entry) return reviewEntry(scheduler, id, cur, rating, now, signal);
  const res = scheduler.review(id, cur, rating, now, signal);
  return { ...res, state: { ...res.state, level: nextLevel(cur, res.state, rating, scheduler.elapsedDays(cur, now)) } };
}

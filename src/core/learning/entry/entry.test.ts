import { describe, expect, it } from 'vitest';
import type { AttemptId, EpochMs, SkillId } from '../../ids';
import { stabilityLevel, taskLevel } from '../level';
import { createScheduler } from '../fsrs/scheduler';
import { DEFAULT_FSRS_PARAMETERS } from '../fsrs/params';
import type { FSRSState, PerformanceSignal, Rating } from '../types';
import { entryTasksLeft, learnDay, reviewSkill } from './entry';

const scheduler = createScheduler({ ...DEFAULT_FSRS_PARAMETERS, enableFuzz: false });
const id = 'x' as SkillId;
const signal = { attemptId: 'a' as AttemptId } as PerformanceSignal;
/** Tag n um h Uhr Ortszeit (Tag 1 = erster Tag). */
const day = (n: number, h = 18): EpochMs => new Date(2026, 8, n, h).getTime() as EpochMs;
const run = (state: FSRSState | undefined, at: EpochMs, ...marks: Rating[]): FSRSState =>
  marks.reduce<FSRSState | undefined>((s, r, i) => reviewSkill(scheduler, id, s, r, (at + i * 60_000) as EpochMs, signal).state, state)!;

describe('Einstieg in drei Terminen', () => {
  it('Tag 1, 2 und 5 auf Stufe 1, 2 und 3, danach übernimmt FSRS', () => {
    let s = run(undefined, day(1), 3, 3);
    expect(s.phase).toBe('learning');
    expect(entryTasksLeft(s, day(1, 19))).toBe(1); // der Termin ist noch offen
    s = run(s, day(1, 19), 3);
    expect(s.entry?.step).toBe(1);
    expect(s.due).toBe(day(2, 4));
    expect([entryTasksLeft(s, day(1, 20)), entryTasksLeft(s, day(2, 7))]).toEqual([0, 2]);
    expect(taskLevel(s)).toBe(2);
    s = run(s, day(2), 3, 3);
    expect(s.due).toBe(day(5, 4));
    expect(taskLevel(s)).toBe(3);
    s = run(s, day(5), 3, 3);
    expect(s.entry).toBeUndefined();
    expect(s.phase).toBe('review');
    expect(taskLevel(s)).toBe(4);
    const pause = (s.due - day(5)) / 86_400_000;
    expect(pause).toBeGreaterThan(9);
    expect(pause).toBeLessThan(18);
  });

  it('schnelle Lösungen kürzen den Einstieg nicht ab', () => {
    const fast = run(run(run(undefined, day(1), 4, 4, 4), day(2), 4, 4), day(5), 4, 4);
    const normal = run(run(run(undefined, day(1), 3, 3, 3), day(2), 3, 3), day(5), 3, 3);
    expect(fast.stability).toBeCloseTo(normal.stability, 6);
    expect(fast.due).toBe(normal.due);
  });

  it('nicht bestanden: am nächsten Tag noch einmal, mit frischen Zählern', () => {
    let s = run(undefined, day(1), 3, 1, 3);
    expect(s.entry).toMatchObject({ step: 0, done: 3, streak: 1 });
    expect(s.due).toBe(day(2, 4));
    s = run(s, day(2), 3);
    expect(s.entry).toMatchObject({ step: 0, done: 1, streak: 1 });
    expect(entryTasksLeft(s, day(2, 19))).toBe(2);
    s = run(s, day(2, 19), 3, 3);
    expect(s.entry?.step).toBe(1);
    expect(s.due).toBe(day(3, 4));
  });

  it('der zweite Versuch am Ende der Sitzung kann den Termin noch retten', () => {
    const s = run(undefined, day(1), 3, 1, 3, 2);
    expect(s.entry?.step).toBe(1);
  });

  it('eine verratene Zeile zählt nicht, ein Hinweis schon', () => {
    expect(run(undefined, day(1), 3, 3, 1).entry?.step).toBe(0);
    expect(run(undefined, day(1), 2, 2, 2).entry?.step).toBe(1);
  });

  it('Üben zwischen zwei Terminen verschiebt nichts', () => {
    const s = run(undefined, day(1), 3, 3, 3);
    expect(run(s, day(1, 20), 1, 3)).toEqual(s);
    const t = run(s, day(2), 3, 3);
    expect(run(t, day(3), 1)).toEqual(t);
  });

  it('wer später kommt, holt den Termin einfach nach', () => {
    const s = run(run(undefined, day(1), 3, 3, 3), day(9), 3, 3);
    expect(s.entry?.step).toBe(2);
    expect(s.due).toBe(day(12, 4));
  });

  it('nach Mitternacht läuft noch derselbe Lerntag', () => {
    const s = run(undefined, day(1, 23), 3, 3);
    expect(learnDay(day(2, 1))).toBe(learnDay(day(1, 23)));
    const t = run(s, day(2, 1), 3);
    expect(t.entry?.step).toBe(1);
    expect(t.due).toBe(day(2, 4));
  });

  it('ein Termin zählt fürs Gedächtnis einmal, egal wie viele Aufgaben er hatte', () => {
    const one = scheduler.review(id, scheduler.newCard(day(1)), 3, day(1), signal).state;
    expect(run(undefined, day(1), 3, 3, 3).stability).toBeCloseTo(one.stability, 6);
    expect(run(undefined, day(1), 3, 3, 3).reps).toBe(1);
  });
});

describe('Aufgabenstufe', () => {
  const at = (stability: number, level?: 1 | 2 | 3 | 4 | 5): FSRSState => ({
    phase: 'review', stability, difficulty: 5, due: day(1), lastReview: day(1), reps: 4, lapses: 0, learningStep: 0, ...(level ? { level } : {}),
  });

  it('alte Lernstände steigen höchstens auf Stufe 3 ein und klettern dann einzeln', () => {
    expect(stabilityLevel(at(80))).toBe(5);
    expect(taskLevel(at(80))).toBe(3);
    expect(taskLevel(at(1))).toBe(2);
    const four = run(at(80), day(29), 3);
    expect(taskLevel(four)).toBe(4);
    expect(taskLevel(run(four, day(60), 3))).toBe(5);
  });

  it('hinunter nach einem Misserfolg, unverändert bei „Schwer“ und am selben Tag', () => {
    expect(taskLevel(run(at(80, 4), day(20), 1))).toBe(3);
    expect(taskLevel(run(at(80, 4), day(20), 2))).toBe(4);
    expect(taskLevel(run(at(80, 4), day(1, 19), 3))).toBe(4);
    // Misserfolg und gleich danach geschafft: Die Stufe bleibt für die nächste Wiederholung unten
    expect(taskLevel(run(at(80, 4), day(20), 1, 3))).toBe(3);
    expect(taskLevel(run(at(80, 1), day(20), 1))).toBe(1);
  });

  it('nie höher, als es die Stabilität erlaubt', () => {
    expect(taskLevel(run(at(1.2, 2), day(3), 3))).toBeLessThanOrEqual(3);
    const after = run(at(1.2, 3), day(3), 3);
    expect(taskLevel(after)).toBe(Math.max(3, Math.min(4, stabilityLevel(after))));
  });
});

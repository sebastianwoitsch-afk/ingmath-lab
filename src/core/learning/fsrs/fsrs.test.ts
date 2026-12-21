import { describe, expect, it } from 'vitest';
import { FSRSAlgorithm, generatorParameters } from 'ts-fsrs';
import { skillId, moduleId, type AttemptId, type EpochMs } from '../../ids';
import type { PerformanceSignal, Rating } from '../types';
import * as F from './formulas';
import { DEFAULT_FSRS_PARAMETERS, FSRS5_DEFAULT_W } from './params';
import { createScheduler, DAY_MS } from './scheduler';

const ref = new FSRSAlgorithm(generatorParameters({ enable_fuzz: false }));
const W = FSRS5_DEFAULT_W;
const G: Rating[] = [1, 2, 3, 4];

describe('FSRS-5 Formeln – Abgleich mit ts-fsrs 4.x', () => {
  it('Standardgewichte identisch', () => {
    expect([...W]).toEqual([...ref.parameters.w]);
  });
  it.each(G)('Anfangsstabilität / -schwierigkeit für Rating %i', (g) => {
    expect(F.initStability(W, g)).toBeCloseTo(ref.init_stability(g), 8);
    expect(F.initDifficulty(W, g)).toBeCloseTo(Math.min(Math.max(ref.init_difficulty(g), 1), 10), 6);
  });
  it('Vergessenskurve', () => {
    for (const [t, s] of [[1, 1], [5, 2.3], [30, 10], [0, 4]] as const) {
      expect(F.retrievability(t, s)).toBeCloseTo(ref.forgetting_curve(t, s), 7) // ts-fsrs rundet auf 8 Stellen;
    }
    expect(F.retrievability(10, 10)).toBeCloseTo(0.9, 10);
  });
  it('Schwierigkeit, Recall-, Forget- und Kurzzeit-Stabilität', () => {
    for (const d of [1, 3.7, 5, 8.2, 10])
      for (const s of [0.5, 2, 15, 120])
        for (const r of [0.3, 0.7, 0.9, 0.97])
          for (const g of G) {
            expect(F.nextDifficulty(W, d, g)).toBeCloseTo(ref.next_difficulty(d, g), 6);
            if (g > 1) expect(F.nextRecallStability(W, d, s, r, g)).toBeCloseTo(ref.next_recall_stability(d, s, r, g), 6);
            expect(F.nextShortTermStability(W, s, g)).toBeCloseTo(ref.next_short_term_stability(s, g), 6);
          }
    for (const d of [2, 6, 9]) for (const s of [1, 20]) for (const r of [0.4, 0.9]) {
      expect(F.nextForgetStability(W, d, s, r)).toBeCloseTo(ref.next_forget_stability(d, s, r), 6);
    }
  });
});

const sk = skillId(moduleId('pr'), 'product-same-base');
const signal: PerformanceSignal = {
  attemptId: 'a1' as AttemptId,
  mode: 'scratchpad',
  solved: true,
  wrongSteps: 0,
  maxHintLevel: 0,
  durationMs: 30_000,
  expectedDurationMs: 30_000,
  bugs: [],
};
const t0 = Date.UTC(2026, 0, 1) as EpochMs;
const plus = (days: number): EpochMs => (t0 + days * DAY_MS) as EpochMs;

describe('Scheduler', () => {
  const sched = createScheduler({ ...DEFAULT_FSRS_PARAMETERS, enableFuzz: false });

  it('neuer Skill + Good → direkt in Review mit Intervall ≈ S', () => {
    const { state, log } = sched.review(sk, sched.newCard(t0), 3, t0, signal);
    expect(state.phase).toBe('review');
    expect(state.stability).toBeCloseTo(W[2]!, 8);
    expect(log.scheduledDays).toBe(Math.round(W[2]!));
    expect(state.reps).toBe(1);
  });

  it('neuer Skill + Again → Lernschritt in 10 Minuten', () => {
    const { state } = sched.review(sk, sched.newCard(t0), 1, t0, signal);
    expect(state.phase).toBe('learning');
    expect(state.due - t0).toBe(10 * 60_000);
  });

  it('Stabilität wächst bei erfolgreicher Wiederholung, Intervall wird länger', () => {
    let s = sched.review(sk, sched.newCard(t0), 3, t0, signal).state;
    const first = s.due - t0;
    s = sched.review(sk, s, 3, s.due, signal).state;
    expect(s.stability).toBeGreaterThan(W[2]!);
    expect(s.due - plus(3)).toBeGreaterThan(first);
  });

  it('Lapse: Again in Review → Relearning, lapses+1, Stabilität sinkt', () => {
    let s = sched.review(sk, sched.newCard(t0), 4, t0, signal).state;
    const before = s.stability;
    s = sched.review(sk, s, 1, plus(20), signal).state;
    expect(s.phase).toBe('relearning');
    expect(s.lapses).toBe(1);
    expect(s.stability).toBeLessThan(before);
    s = sched.review(sk, s, 3, (s.due + 1) as EpochMs, signal).state;
    expect(s.phase).toBe('review');
  });

  it('Easy > Good > Hard bei der neuen Stabilität', () => {
    const base = sched.review(sk, sched.newCard(t0), 3, t0, signal).state;
    const at = plus(4);
    const [h, g, e] = ([2, 3, 4] as Rating[]).map((r) => sched.review(sk, base, r, at, signal).state.stability);
    expect(e!).toBeGreaterThan(g!);
    expect(g!).toBeGreaterThan(h!);
  });

  it('Retrievability fällt mit der Zeit', () => {
    const s = sched.review(sk, sched.newCard(t0), 3, t0, signal).state;
    expect(sched.retrievability(s, plus(1))).toBeGreaterThan(sched.retrievability(s, plus(10)));
    expect(sched.retrievability(sched.newCard(t0), t0)).toBe(0);
  });

  it('Fuzz bleibt im Rahmen und ist deterministisch steuerbar', () => {
    const fuzzy = createScheduler(DEFAULT_FSRS_PARAMETERS, () => 0.999);
    const plain = createScheduler({ ...DEFAULT_FSRS_PARAMETERS, enableFuzz: false });
    const s0 = plain.review(sk, plain.newCard(t0), 4, t0, signal).state; // S ≈ 15,7 Tage
    const a = fuzzy.review(sk, s0, 3, plus(15), signal).log.scheduledDays;
    const b = plain.review(sk, s0, 3, plus(15), signal).log.scheduledDays;
    expect(Math.abs(a - b)).toBeLessThanOrEqual(Math.max(1, Math.round(b * 0.05)));
  });

  it('lehnt falsche Parameter ab', () => {
    expect(() => createScheduler({ ...DEFAULT_FSRS_PARAMETERS, w: [1, 2, 3] })).toThrow(/19 Gewichte/);
  });
});

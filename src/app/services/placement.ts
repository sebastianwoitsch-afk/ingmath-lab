/**
 * Einstufungstest → Startzustände. Als „sitzt“ eingestufte Skills bekommen
 * eine Wiederholung mit „Gut“, damit FSRS sie einplant statt sie neu
 * einzuführen. Offene Skills bleiben neu und starten im Lückentext.
 */
import type { AttemptId, EpochMs, SkillId } from '@core/ids';
import type { Scheduler } from '@core/learning/fsrs/scheduler';
import type { PerformanceSignal } from '@core/learning/types';
import type { ProgressStore } from '@core/persistence/store';

export async function applyPlacement(store: ProgressStore, scheduler: Scheduler, known: readonly SkillId[], now: EpochMs): Promise<number> {
  const existing = new Map((await store.skillStates()).map((r) => [r.skillId, r]));
  let changed = 0;
  for (const skillId of known) {
    const row = existing.get(skillId);
    if (row && row.fsrs.phase !== 'new') continue; // echte Lerngeschichte nie überschreiben
    const signal: PerformanceSignal = {
      attemptId: `placement-${now}-${skillId}` as AttemptId,
      mode: 'scratchpad',
      solved: true,
      wrongSteps: 0,
      maxHintLevel: 0,
      durationMs: 0,
      expectedDurationMs: 0,
      bugs: [],
    };
    const { state, log } = scheduler.review(skillId, scheduler.newCard(now), 3, now, signal);
    await store.putSkillState({ skillId, fsrs: state, unlockedAt: row?.unlockedAt ?? now, updatedAt: now });
    await store.addReviewLog(log);
    changed++;
  }
  return changed;
}

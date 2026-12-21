import { describe, expect, it } from 'vitest';
import type { EpochMs, SkillId } from '@core/ids';
import { DEFAULT_FSRS_PARAMETERS } from '@core/learning/fsrs/params';
import { createScheduler } from '@core/learning/fsrs/scheduler';
import { createMemoryStore } from '@core/persistence/memory-store';
import { applyPlacement } from './placement';

describe('Einstufung → FSRS-Startzustand', () => {
  it('plant eingestufte Skills als „Gut“ ein und überschreibt keine echte Lerngeschichte', async () => {
    const store = createMemoryStore();
    const scheduler = createScheduler(DEFAULT_FSRS_PARAMETERS);
    const now = Date.UTC(2026, 0, 1) as EpochMs;
    const a = 'fr.distribute' as SkillId;
    const b = 'fr.binomial' as SkillId;
    expect(await applyPlacement(store, scheduler, [a, b], now)).toBe(2);
    const rows = await store.skillStates();
    expect(rows).toHaveLength(2);
    expect(rows.every((r) => r.fsrs.phase !== 'new' && r.fsrs.due > now)).toBe(true);
    expect(await applyPlacement(store, scheduler, [a], (now + 1000) as EpochMs)).toBe(0);
  });
});

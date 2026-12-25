/** Einstieg durch die echten Dienste: planen, Ergebnis speichern, wieder planen. */
import { describe, expect, it } from 'vitest';
import type { EpochMs, SkillId } from '@core/ids';
import { DEFAULT_FSRS_PARAMETERS } from '@core/learning/fsrs/params';
import { createScheduler } from '@core/learning/fsrs/scheduler';
import { createRng } from '@core/learning/generator/rng';
import { planSession } from '@core/learning/planner/planner';
import type { FSRSState, PlannedItem } from '@core/learning/types';
import { createMemoryStore } from '@core/persistence/memory-store';
import type { Settings } from '@core/persistence/schema';
import { DEFAULT_SETTINGS, type ProgressStore } from '@core/persistence/store';
import { registry } from '../registry';
import { entryText } from './entry-text';
import { checkItems, exerciseFromPlan } from './exercises';
import { applyPlacement } from './placement';
import { recordAttempt } from './progress';
import { acceptedNew, generatorsFor, learnGraph, reconcileContent, suggestSkills, withDaily } from './tracks';

const scheduler = createScheduler({ ...DEFAULT_FSRS_PARAMETERS, enableFuzz: false });
const id = 'eq.linear' as SkillId;
const settled: Settings = { ...DEFAULT_SETTINGS, ...reconcileContent(DEFAULT_SETTINGS, registry.allSkills()) };
const settings = withDaily(settled, [id]);
const at = (n: number): EpochMs => new Date(2026, 8, n, 18).getTime() as EpochMs;

const statesOf = async (store: ProgressStore): Promise<ReadonlyMap<SkillId, FSRSState>> => new Map((await store.skillStates()).map((r) => [r.skillId, r.fsrs]));
const plan = async (store: ProgressStore, now: EpochMs): Promise<PlannedItem[]> => {
  const states = await statesOf(store);
  return planSession({
    now, size: 6, graph: learnGraph(settings), states, scheduler, generatorsFor: (s) => generatorsFor(s, settings), bugProfile: [],
    modes: ['scratchpad', 'bug-hunt', 'blitz', 'target-challenge', 'gap-fill'], newSkillsLimit: 3, newSkills: acceptedNew(settings, states), rng: createRng(7),
  });
};
const solve = async (store: ProgressStore, items: readonly PlannedItem[], now: EpochMs, solved = true): Promise<void> => {
  for (const [i, item] of items.entries()) {
    const t = (now + i * 60_000) as EpochMs;
    await recordAttempt(store, scheduler, exerciseFromPlan(item, i + 1), { solved, wrongSteps: 0, maxHintLevel: 0, bugs: [], lines: [], startedAt: t, finishedAt: (t + 1000) as EpochMs });
  }
};

describe('Einstieg im Tagesplan', () => {
  it('drei Aufgaben an Tag 1, zwei an Tag 2 und 5, dazwischen nichts', async () => {
    const store = createMemoryStore();
    const seen: string[] = [];
    for (let d = 1; d <= 6; d++) {
      const items = await plan(store, at(d));
      seen.push(items.map((i) => `${i.reason}${i.difficulty}`).join(' '));
      await solve(store, items, at(d));
    }
    expect(seen).toEqual(['new-skill1 new-skill1 new-skill1', 'entry2 entry2', '', '', 'entry3 entry3', expect.stringMatching(/^(practice\d ?){6}$/)]);
    const s = (await statesOf(store)).get(id)!;
    expect(s.entry).toBeUndefined();
    expect(entryText(s, at(6))).toBeUndefined();
  });

  it('misslungen: derselbe Termin am nächsten Tag', async () => {
    const store = createMemoryStore();
    await solve(store, await plan(store, at(1)), at(1), false);
    const s = (await statesOf(store)).get(id)!;
    expect(entryText(s, at(1))).toBe('Termin 1 von 3: morgen');
    expect(entryText(s, at(2))).toBe('Termin 1 von 3: heute, 3 Aufgaben');
    expect(await plan(store, at(1))).toEqual([]);
    expect(await plan(store, at(2))).toHaveLength(3);
  });

  it('Folgeskills werden erst vorgeschlagen, wenn der Einstieg geschafft ist', async () => {
    const store = createMemoryStore();
    const next = registry.allSkills().find((x) => x.prerequisites.length === 1 && x.prerequisites[0] === id)!.id;
    const offered = async (d: number) => suggestSkills(settings, await statesOf(store), (s) => scheduler.retrievability(s, at(d)), at(d), 200).includes(next);
    for (const d of [1, 2]) await solve(store, await plan(store, at(d)), at(d));
    expect(await offered(2)).toBe(false);
    await solve(store, await plan(store, at(5)), at(5));
    expect(await offered(5)).toBe(true);
  });

  it('„Kann ich schon“: zwei Aufgaben auf Stufe 3; danach ersetzt es auch einen laufenden Einstieg', async () => {
    for (const s of registry.allSkills()) {
      const items = checkItems(s.id, settings);
      expect(items, s.id).toHaveLength(2);
      for (const i of items) expect(() => exerciseFromPlan(i, 11), i.generatorId).not.toThrow();
    }
    const store = createMemoryStore();
    await solve(store, (await plan(store, at(1))).slice(0, 1), at(1));
    expect(await applyPlacement(store, scheduler, [id], at(1))).toBe(1);
    const known = (await statesOf(store)).get(id)!;
    expect(known.entry).toBeUndefined();
    expect(known.phase).toBe('review');
    // echte Lerngeschichte bleibt unangetastet
    expect(await applyPlacement(store, scheduler, [id], at(9))).toBe(0);
  });
});

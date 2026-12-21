import { describe, expect, it } from 'vitest';
import { CORE_BUG_PATTERNS } from '../../cas/bugs/library';
import { CORE_TARGET_FORMS } from '../../cas/target-forms';
import type { EpochMs, SkillId } from '../../ids';
import { createRegistry } from '../../plugin/registry';
import { powersRootsModule } from '../../../modules/powers-roots';
import { prBug } from '../../../modules/powers-roots/ids';
import { createScheduler, DAY_MS } from '../fsrs/scheduler';
import { createRng } from '../generator/rng';
import type { FSRSState } from '../types';
import { bugProfile } from './bug-profile';
import { difficultyFor, planSession } from './planner';

const reg = createRegistry({ bugPatterns: CORE_BUG_PATTERNS, targetForms: CORE_TARGET_FORMS });
reg.register(powersRootsModule);
const graph = reg.graph()!;
const scheduler = createScheduler();
const now = Date.UTC(2026, 5, 1) as EpochMs;

const base = { now, size: 6, graph, scheduler, generatorsFor: (s: SkillId) => reg.generatorsFor(s), modes: ['scratchpad', 'bug-hunt', 'blitz', 'target-challenge'] as const, newSkillsLimit: 2 };

const reviewed = (daysAgo: number, stability: number, dueInDays: number): FSRSState => ({
  phase: 'review',
  stability,
  difficulty: 5,
  due: (now + dueInDays * DAY_MS) as EpochMs,
  lastReview: (now - daysAgo * DAY_MS) as EpochMs,
  reps: 3,
  lapses: 0,
  learningStep: 0,
});

describe('Sitzungsplaner', () => {
  it('Neuling: startet mit dem Wurzel-Skill und füllt die Sitzung', () => {
    const items = planSession({ ...base, states: new Map(), bugProfile: [], rng: createRng(1) });
    expect(items).toHaveLength(6);
    expect(items[0]).toMatchObject({ skillId: 'pr.power-definition', reason: 'new-skill', difficulty: 1 });
  });

  it('fällige Skills zuerst, dann wackelige Fundamente, dann Bug-Fokus', () => {
    const states = new Map<SkillId, FSRSState>([
      ['pr.power-definition' as SkillId, reviewed(40, 5, 30)], // nicht fällig, aber R niedrig → Fundament
      ['pr.product-same-base' as SkillId, reviewed(10, 8, -1)], // fällig
      ['pr.power-of-power' as SkillId, reviewed(1, 20, 10)],
    ]);
    const profile = bugProfile([{ patternId: prBug('power-of-power-adds'), at: (now - DAY_MS) as EpochMs }, { patternId: prBug('power-of-power-adds'), at: now }], now);
    const items = planSession({ ...base, states, bugProfile: profile, rng: createRng(2) });
    expect(items.map((i) => i.reason).slice(0, 3)).toEqual(['due', 'shaky-foundation', 'bug-focus']);
    expect(items[2]).toMatchObject({ skillId: 'pr.power-of-power', focusBug: 'pr/power-of-power-adds' });
    expect(['bug-hunt', 'blitz']).toContain(items[2]!.mode);
  });

  it('Schwierigkeit steigt mit der Stabilität', () => {
    expect(difficultyFor(undefined)).toBe(1);
    expect(difficultyFor(reviewed(1, 1, 1))).toBe(2);
    expect(difficultyFor(reviewed(1, 50, 1))).toBe(5);
  });
});

describe('Fehlerprofil', () => {
  it('gewichtet frische Fehler stärker', () => {
    const p = bugProfile(
      [
        { patternId: prBug('a'), at: (now - 20 * DAY_MS) as EpochMs },
        { patternId: prBug('a'), at: (now - 20 * DAY_MS) as EpochMs },
        { patternId: prBug('b'), at: now },
      ],
      now,
    );
    expect(p[0]!.patternId).toBe('pr/b');
    expect(p[1]!.occurrences).toBe(2);
    expect(p[1]!.trend).toBe('fading');
  });
});

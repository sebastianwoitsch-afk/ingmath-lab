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
import { learnDay } from '../entry/entry';
import { planSession } from './planner';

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
  it('Neuling: startet mit dem ersten Termin des Wurzel-Skills, zuerst als Lückentext', () => {
    const items = planSession({ ...base, modes: [...base.modes, 'gap-fill'], states: new Map(), bugProfile: [], rng: createRng(1) });
    expect(items).toHaveLength(3);
    for (const i of items) expect(i).toMatchObject({ skillId: 'pr.power-definition', reason: 'new-skill', difficulty: 1 });
    expect(items.map((i) => i.mode)).toEqual(['gap-fill', 'scratchpad', 'scratchpad']);
  });

  it('fällige Skills zuerst, dann wackelige Fundamente, dann Bug-Fokus', () => {
    const states = new Map<SkillId, FSRSState>([
      ['pr.power-definition' as SkillId, reviewed(40, 5, 30)], // nicht fällig, aber R niedrig → Fundament
      ['pr.product-same-base' as SkillId, reviewed(10, 8, -1)], // fällig
      ['pr.power-of-power' as SkillId, reviewed(1, 20, 10)],
    ]);
    const profile = bugProfile([{ patternId: prBug('power-of-power-adds'), at: (now - DAY_MS) as EpochMs }, { patternId: prBug('power-of-power-adds'), at: now }], now);
    const items = planSession({ ...base, states, bugProfile: profile, rng: createRng(2) });
    const known = items.filter((i) => i.reason !== 'new-skill');
    expect(known.map((i) => i.reason).slice(0, 3)).toEqual(['due', 'shaky-foundation', 'bug-focus']);
    expect(known[2]).toMatchObject({ skillId: 'pr.power-of-power', focusBug: 'pr/power-of-power-adds' });
    expect(['bug-hunt', 'blitz']).toContain(known[2]!.mode);
  });

  const entry = (step: 0 | 1 | 2, due: EpochMs, done = 0): FSRSState => {
    const before = reviewed(1, 3, 0);
    return { ...before, phase: 'learning', due, entry: { step, day: learnDay(now), done, streak: done, slips: 0, before } };
  };
  // ohne pr.pythagoras: dort trifft ein Typ nicht jede Stufe, die Probe unten zählt feste Plätze
  const ids = graph.order.filter((id) => id !== 'pr.pythagoras');

  it('Einstiegsaufgaben kommen obendrauf, zusammen höchstens zwölf, und nur als ganzer Termin', () => {
    const states = new Map<SkillId, FSRSState>(ids.slice(0, 6).map((id) => [id, reviewed(10, 8, -1)]));
    const plan = (fresh: number, limit = 6) => planSession({ ...base, states, bugProfile: [], newSkills: ids.slice(6, 6 + fresh), newSkillsLimit: limit, rng: createRng(3) });
    expect(plan(0)).toHaveLength(6);
    expect(plan(1)).toHaveLength(9);
    expect(plan(2)).toHaveLength(12);
    const many = plan(5);
    expect(many).toHaveLength(12);
    expect(new Set(many.filter((i) => i.reason === 'new-skill').map((i) => i.skillId)).size).toBe(2);
    expect(plan(2, 1)).toHaveLength(9);
  });

  it('Aufgaben zu einem neuen Skill folgen nicht direkt aufeinander, solange genug andere da sind', () => {
    const states = new Map<SkillId, FSRSState>(ids.slice(0, 3).map((id) => [id, reviewed(10, 8, -1)]));
    for (let seed = 1; seed <= 20; seed++) {
      const items = planSession({ ...base, states, bugProfile: [], newSkills: ids.slice(6, 8), rng: createRng(seed) });
      expect(items).toHaveLength(9);
      for (let i = 1; i < items.length; i++) expect(items[i]!.skillId).not.toBe(items[i - 1]!.skillId);
    }
  });

  it('laufender Einstieg: nur am Termin, auf der Stufe des Termins und mit dem, was heute noch fehlt', () => {
    const plan = (s: FSRSState, id = ids[6]!) => planSession({ ...base, states: new Map([[id, s]]), bugProfile: [], newSkills: [], rng: createRng(4) });
    const second = plan(entry(1, now));
    expect(second).toHaveLength(2);
    for (const i of second) expect(i).toMatchObject({ skillId: ids[6], reason: 'entry', difficulty: 2, mode: 'scratchpad' });
    expect(plan(entry(2, now)).map((i) => i.difficulty)).toEqual([3, 3]);
    expect(plan(entry(0, learnDay(now), 2))).toHaveLength(1);
    // Pause bis zum nächsten Termin: auch nicht als Füllaufgabe
    expect(plan(entry(1, (now + DAY_MS) as EpochMs))).toEqual([]);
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

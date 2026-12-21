/** Persönliches Fehlerprofil: exponentiell abklingende Häufigkeit je Fehlermuster. */
import type { BugPatternId, EpochMs } from '../../ids';
import type { BugProfileEntry } from '../types';

export interface BugEventLike {
  readonly patternId: BugPatternId;
  readonly at: EpochMs;
}

const DAY = 86_400_000;

export function bugProfile(events: readonly BugEventLike[], now: EpochMs, halfLifeDays = 14): BugProfileEntry[] {
  const groups = new Map<BugPatternId, BugEventLike[]>();
  for (const e of events) groups.set(e.patternId, [...(groups.get(e.patternId) ?? []), e]);
  const decay = (e: BugEventLike) => 0.5 ** ((now - e.at) / DAY / halfLifeDays);

  return [...groups.entries()]
    .map(([patternId, es]) => {
      const weight = es.reduce((s, e) => s + decay(e), 0);
      const recent = es.filter((e) => now - e.at <= 7 * DAY).length;
      const older = es.filter((e) => now - e.at > 7 * DAY && now - e.at <= 28 * DAY).length / 3;
      const trend: BugProfileEntry['trend'] = recent > older * 1.3 + 0.5 ? 'rising' : recent < older * 0.7 ? 'fading' : 'stable';
      return { patternId, occurrences: es.length, lastSeen: Math.max(...es.map((e) => e.at)) as EpochMs, weight, trend };
    })
    .sort((a, b) => b.weight - a.weight);
}

/** Persönliches Wissen: eigene Eselsbrücken, Merkzettel und die Vorwarnung vor dem eigenen Fehler. Liegt in den Einstellungen und damit in jeder Sicherung. */
import type { BugPatternId, LawId, SkillId } from '@core/ids';
import type { Law } from '@core/knowledge/types';
import type { Exercise } from '@core/learning/types';
import { schemeById, type Scheme } from '@core/city';
import type { AttemptRow, BugEventRow, Settings } from '@core/persistence/schema';
import { registry } from '../registry';
import { couldSlip } from './city';

/* ── Eigene Eselsbrücken ── */
export const MAX_NOTE = 300;
export const noteOf = (s: Settings, id: LawId | string): string | undefined => s.lawNotes?.[id] || undefined;
export function withNote(s: Settings, id: LawId | string, text: string): Settings {
  const { [id]: _old, ...rest } = s.lawNotes ?? {};
  const t = text.trim().slice(0, MAX_NOTE);
  return { ...s, lawNotes: t ? { ...rest, [id]: t } : rest };
}
/** Eigene Sätze zu einer Aufgabe: zuerst zum Gesetz des Tipps, dann zu den Skills. Höchstens zwei. */
export function notesFor(s: Settings, skills: readonly SkillId[], first: readonly (LawId | string)[] = []): readonly { readonly law: Law; readonly text: string }[] {
  if (!s.lawNotes) return [];
  const laws = [...first.flatMap((id) => registry.law(id as LawId) ?? []), ...registry.allLaws().filter((l) => l.skills.some((k) => skills.includes(k)))];
  return [...new Map(laws.map((l) => [l.id, l])).values()].flatMap((law) => { const text = noteOf(s, law.id); return text ? [{ law, text }] : []; }).slice(0, 2);
}

/* ── Merkzettel ── */
export type Pin = { readonly kind: 'law'; readonly key: string; readonly law: Law; readonly note?: string } | { readonly kind: 'scheme'; readonly key: string; readonly scheme: Scheme };
export const pinKey = (kind: Pin['kind'], id: string): string => `${kind}:${id}`;
export const isPinned = (s: Settings, key: string): boolean => !!s.pins?.includes(key);
export const togglePin = (s: Settings, key: string): Settings => ({ ...s, pins: isPinned(s, key) ? s.pins!.filter((k) => k !== key) : [...(s.pins ?? []), key] });
export function movePin(s: Settings, key: string, d: -1 | 1): Settings {
  const pins = [...(s.pins ?? [])];
  const [i, j] = [pins.indexOf(key), pins.indexOf(key) + d];
  if (i < 0 || j < 0 || j >= pins.length) return s;
  [pins[i], pins[j]] = [pins[j]!, pins[i]!];
  return { ...s, pins };
}
/** Was auf dem Zettel steht. Einträge, die es nicht mehr gibt, fallen weg. */
export const pinsOf = (s: Settings): readonly Pin[] =>
  (s.pins ?? []).flatMap((key): Pin[] => {
    const [kind, id] = [key.slice(0, key.indexOf(':')), key.slice(key.indexOf(':') + 1)];
    if (kind === 'scheme') { const scheme = schemeById(id); return scheme ? [{ kind, key, scheme }] : []; }
    const law = registry.law(id as LawId);
    const note = noteOf(s, id);
    return law ? [{ kind: 'law', key, law, ...(note ? { note } : {}) }] : [];
  });

/* ── Vorwarnung ── */
const WINDOW = 14 * 86_400_000;
/** So oft muss derselbe Fehler bei diesem Skill passiert sein, und so viele glatte Aufgaben danach beenden die Warnung. */
const TWICE = 2;
const CLEAN = 3;
/** Der eigene Fehler, der hier droht; nur bei Aufgaben, die man selbst rechnet. */
export function warningFor(e: Exercise, events: readonly BugEventRow[], attempts: readonly AttemptRow[], now: number): BugPatternId | undefined {
  if (e.mode !== 'scratchpad' && e.mode !== 'target-challenge') return undefined;
  if (e.mode === 'scratchpad' && (e.choice || e.guide)) return undefined;
  const mine = (ids: readonly SkillId[]) => ids.some((s) => e.skills.includes(s));
  const recent = new Map<BugPatternId, number[]>();
  for (const x of events) if (now - x.at <= WINDOW && mine(x.skillIds)) recent.set(x.patternId, [...(recent.get(x.patternId) ?? []), x.at]);
  return [...recent]
    .map(([id, at]) => ({ id, n: at.length, last: Math.max(...at) }))
    .filter(({ id, n, last }) => n >= TWICE && attempts.filter((a) => mine(a.skillIds) && a.startedAt > last && a.outcome === 'solved').length < CLEAN && !!registry.bugPattern(id) && couldSlip(e, id))
    .sort((a, b) => b.last - a.last)[0]?.id;
}

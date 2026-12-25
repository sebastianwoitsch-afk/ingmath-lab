/**
 * Lerninhalte: Status je Skill (Lernen / Test / Aus) und abgewählte Aufgabentypen.
 * Überall gleich angewendet – Lernplan, Einstufung, Dashboard, Wissen, Trainingsliste.
 *
 *  - Lernen: gehört zum Stoff und wird vorgeschlagen; täglich geübt erst nach dem Aufnehmen (`isDaily`).
 *  - Test:   nur selbst üben, nichts wird gespeichert.
 *  - Aus:    überall ausgeblendet.
 */
import type { GeneratorId, SkillId } from '@core/ids';
import type { Law } from '@core/knowledge/types';
import { analyzeSkills, isUnlocked, type SkillGraph } from '@core/learning/skill-graph/graph';
import type { ExerciseGenerator, FSRSState, TrainingMode } from '@core/learning/types';
import type { Settings, SkillStatus } from '@core/persistence/schema';
import { registry } from '../registry';

type ContentSettings = Pick<Settings, 'skillStatus' | 'disabledGenerators'>;

export const statusOf = (id: SkillId, settings: ContentSettings): SkillStatus => settings.skillStatus?.[id] ?? 'learn';
export const isSkillHidden = (id: SkillId, settings: ContentSettings): boolean => statusOf(id, settings) === 'off';
export const isSkillLearning = (id: SkillId, settings: ContentSettings): boolean => statusOf(id, settings) === 'learn';
export const isSkillTest = (id: SkillId, settings: ContentSettings): boolean => statusOf(id, settings) === 'test';

/** Skills, die nicht auf „Aus“ stehen. */
export const visibleSkills = (ids: readonly SkillId[], settings: ContentSettings): SkillId[] => ids.filter((id) => !isSkillHidden(id, settings));
/** Skills auf „Lernen“. */
export const learningSkills = (ids: readonly SkillId[], settings: ContentSettings): SkillId[] => ids.filter((id) => isSkillLearning(id, settings));

/** Eine Karte verschwindet, wenn ALLE ihre Skills auf „Aus“ stehen. */
export const isLawHidden = (law: Law, settings: ContentSettings): boolean => law.skills.length > 0 && law.skills.every((s) => isSkillHidden(s, settings));
/** Etikett „Test“: kein Skill der Karte wird gelernt, mindestens einer getestet. */
export const isLawTest = (law: Law, settings: ContentSettings): boolean =>
  law.skills.length > 0 && !law.skills.some((s) => isSkillLearning(s, settings)) && law.skills.some((s) => isSkillTest(s, settings));
/** Für Wiederholung und Fortschritt zählen nur Karten mit mindestens einem Lern-Skill. */
export const isLawOutOfPlan = (law: Law, settings: ContentSettings): boolean => law.skills.length > 0 && !law.skills.some((s) => isSkillLearning(s, settings));

/**
 * Aufgabentypen eines Skills ohne die abgewählten. Mindestens einer bleibt immer:
 * Sind alle abgewählt (z. B. alte Sicherung), gelten wieder alle.
 */
export function generatorsFor(id: SkillId, settings: ContentSettings, mode?: TrainingMode): readonly ExerciseGenerator[] {
  const all = registry.generatorsFor(id, mode);
  const off = new Set(settings.disabledGenerators ?? []);
  if (!off.size) return all;
  const allModes = registry.generatorsFor(id);
  if (allModes.every((g) => off.has(g.id))) return all;
  return all.filter((g) => !off.has(g.id));
}

/** Darf dieser Aufgabentyp abgewählt werden? (nicht der letzte aktive des Skills) */
export function canDisableGenerator(gen: GeneratorId, skill: SkillId, settings: ContentSettings): boolean {
  const off = new Set(settings.disabledGenerators ?? []);
  return registry.generatorsFor(skill).some((g) => g.id !== gen && !off.has(g.id));
}

const graphCache = new Map<string, SkillGraph>();
/**
 * Skill-Graph nur aus Skills auf „Lernen“. Voraussetzungen auf „Test“ oder „Aus“
 * fallen weg, gelten also als erfüllt. Für Lernplan, Einstufung und Dashboard.
 */
export function learnGraph(settings: ContentSettings): SkillGraph {
  const keep = registry.allSkills().filter((s) => isSkillLearning(s.id, settings));
  const key = keep.map((s) => s.id).join('|');
  if (keep.length === registry.allSkills().length) return registry.graph()!;
  let g = graphCache.get(key);
  if (!g) {
    const ids = new Set(keep.map((s) => s.id));
    g =
      analyzeSkills(
        keep.map((s) => ({
          ...s,
          prerequisites: s.prerequisites.filter((p) => ids.has(p)),
        })),
      ).graph ?? registry.graph()!;
    if (graphCache.size > 20) graphCache.clear();
    graphCache.set(key, g);
  }
  return g;
}

/** Voraussetzungen eines Lern-Skills, die nicht gelernt werden (für den Hinweis in der Auswahl). */
export const inactivePrerequisites = (id: SkillId, settings: ContentSettings): SkillId[] =>
  isSkillLearning(id, settings) ? (registry.skill(id)?.prerequisites ?? []).filter((p) => !isSkillLearning(p, settings)) : [];

/* ───────────────────────── Neue Skills / Migration ───────────────────────── */

interface SkillInfo {
  readonly id: SkillId;
  readonly track?: string | undefined;
}

/**
 * Gleicht die Einstellungen mit den bekannten Skills ab. Gibt neue Einstellungen
 * zurück, wenn sich etwas ändert, sonst `undefined`.
 *  - Erster Start (keine `knownSkills`): alles bleibt „Lernen“; „Nur Abiturstoff“
 *    wird zu Ingenieur-Skills auf „Aus“.
 *  - Später: unbekannte Skills kommen auf „Test“ und in `newSkills`.
 */
export function reconcileContent(settings: Settings, skills: readonly SkillInfo[]): Settings | undefined {
  const ids = skills.map((s) => s.id);
  if (!settings.knownSkills) {
    const status: Record<string, SkillStatus> = {
      ...(settings.skillStatus ?? {}),
    };
    if (settings.abiturOnly) for (const s of skills) if (s.track === 'engineering' && !status[s.id]) status[s.id] = 'off';
    const { abiturOnly: _drop, ...rest } = settings;
    return { ...rest, skillStatus: status, knownSkills: ids };
  }
  const known = new Set(settings.knownSkills);
  const fresh = ids.filter((id) => !known.has(id));
  if (!fresh.length) return undefined;
  const status: Record<string, SkillStatus> = {
    ...(settings.skillStatus ?? {}),
  };
  for (const id of fresh) if (!status[id]) status[id] = 'test';
  return {
    ...settings,
    skillStatus: status,
    knownSkills: [...settings.knownSkills, ...fresh],
    newSkills: [...new Set([...(settings.newSkills ?? []), ...fresh])],
  };
}

/** Status setzen; „Lernen“ wird nicht gespeichert (Standard). */
export function withSkillStatus(settings: Settings, ids: readonly SkillId[], status: SkillStatus): Settings {
  const next: Record<string, SkillStatus> = { ...(settings.skillStatus ?? {}) };
  for (const id of ids) {
    if (status === 'learn') delete next[id];
    else next[id] = status;
  }
  return { ...settings, skillStatus: next };
}

export function withGenerator(settings: Settings, gen: GeneratorId, enabled: boolean): Settings {
  const off = new Set(settings.disabledGenerators ?? []);
  if (enabled) off.delete(gen);
  else off.add(gen);
  return { ...settings, disabledGenerators: [...off] };
}

/** Zähler für die Kopfzeile der Auswahl. */
export function statusCounts(settings: ContentSettings): Record<SkillStatus, number> {
  const c: Record<SkillStatus, number> = { learn: 0, test: 0, off: 0 };
  for (const s of registry.allSkills()) c[statusOf(s.id, settings)]++;
  return c;
}

/** Nur die FSRS-Zustände von Skills auf „Lernen“ (Fälligkeiten, Plan, Dashboard). */
export function learnStates<T>(states: ReadonlyMap<SkillId, T>, settings: ContentSettings): ReadonlyMap<SkillId, T> {
  if (!settings.skillStatus || !Object.keys(settings.skillStatus).length) return states;
  return new Map([...states].filter(([id]) => isSkillLearning(id, settings)));
}

/* ───────────────────────── Tägliche Übung: nur von Hand ───────────────────────── */

type DailySettings = Pick<Settings, 'skillStatus' | 'accepted'>;

/**
 * Ist der Skill in der täglichen Übung? Er steht auf „Lernen“ und wurde aufgenommen oder schon
 * gewertet geübt. Nur dann zählen Ergebnisse, nur dann wird er fällig.
 */
export function isDaily(id: SkillId, settings: DailySettings, states: ReadonlyMap<SkillId, FSRSState>): boolean {
  if ((settings.skillStatus?.[id] ?? 'learn') !== 'learn') return false;
  const s = states.get(id);
  return (!!s && s.phase !== 'new') || (settings.accepted?.includes(id) ?? false);
}

/** Aufgenommen, aber noch nie geübt – beginnt im nächsten Tagesplan. */
export const acceptedNew = (settings: DailySettings, states: ReadonlyMap<SkillId, FSRSState>): SkillId[] =>
  ((settings.accepted ?? []) as SkillId[]).filter((id) => registry.skill(id) && isDaily(id, settings, states) && (!states.get(id) || states.get(id)!.phase === 'new'));

/** In die tägliche Übung aufnehmen (stellt den Skill auch auf „Lernen“). */
export function withDaily(settings: Settings, ids: readonly SkillId[]): Settings {
  return { ...withSkillStatus(settings, ids, 'learn'), accepted: [...new Set([...(settings.accepted ?? []), ...ids])] };
}

/** Herausnehmen: Der Lernstand bleibt gespeichert, der Skill steht auf „Test“ und wird nicht mehr fällig. */
export function withoutDaily(settings: Settings, id: SkillId): Settings {
  return { ...withSkillStatus(settings, [id], 'test'), accepted: (settings.accepted ?? []).filter((x) => x !== id) };
}

/** Volle Tage bis zur Klausur; der Klausurtag selbst zählt 0, danach ist der Termin vorbei. */
export function daysToExam(settings: Pick<Settings, 'examPlan'>, now: number): number | undefined {
  const [y, m, d] = (settings.examPlan?.date ?? '').split('-').map(Number);
  if (!y || !m || !d) return undefined;
  const days = Math.round((new Date(y, m - 1, d).getTime() - new Date(now).setHours(0, 0, 0, 0)) / 86_400_000);
  return days >= 0 ? days : undefined;
}

/** Bereiche der nächsten Klausur, solange sie noch bevorsteht. */
export const examFocus = (settings: Pick<Settings, 'examPlan'>, now: number): readonly string[] => (daysToExam(settings, now) === undefined ? [] : settings.examPlan!.modules);

/** Alles, worauf die Skills dieser Bereiche aufbauen. */
function foundationsOf(modules: ReadonlySet<string>): ReadonlySet<SkillId> {
  const out = new Set<SkillId>();
  const visit = (id: SkillId): void => {
    for (const p of registry.skill(id)?.prerequisites ?? []) if (!out.has(p)) { out.add(p); visit(p); }
  };
  for (const s of registry.allSkills()) if (modules.has(s.moduleId)) visit(s.id);
  return out;
}

export const SUGGEST_LATER_MS = 7 * 86_400_000;

export const withSuggestLater = (settings: Settings, ids: readonly SkillId[], now: number): Settings => ({
  ...settings,
  suggestLater: { ...Object.fromEntries(Object.entries(settings.suggestLater ?? {}).filter(([, t]) => t > now)), ...Object.fromEntries(ids.map((id) => [id, now + SUGGEST_LATER_MS])) },
});

/** Vorschläge für neue Skills: auf „Lernen“, noch nicht aufgenommen, Voraussetzungen sitzen. */
export function suggestSkills(settings: Settings, states: ReadonlyMap<SkillId, FSRSState>, retrievability: (s: FSRSState) => number, now: number, count: number): SkillId[] {
  const focus = new Set(examFocus(settings, now));
  const graph = learnGraph(settings);
  const R = (id: SkillId): number => {
    const s = states.get(id);
    // Erst nach bestandenem Einstieg trägt ein Skill die nächsten
    return s && s.phase !== 'new' && !s.entry ? retrievability(s) : 0;
  };
  const open = graph.order.filter((id) => !isDaily(id, settings, states) && !((settings.suggestLater?.[id] ?? 0) > now) && generatorsFor(id, settings).length > 0 && isUnlocked(graph, id, R));
  if (!focus.size) return open.slice(0, count);
  // Vor einer Klausur: erst ihre Bereiche, dann Grundlagen dafür, dann der Rest
  const base = foundationsOf(focus);
  const rank = (id: SkillId): number => (focus.has(registry.skill(id)!.moduleId) ? 0 : base.has(id) ? 1 : 2);
  return [...open].sort((a, b) => rank(a) - rank(b)).slice(0, count);
}

/** Voraussetzungen eines Skills, die noch nicht in der täglichen Übung sind. */
export const openPrerequisites = (id: SkillId, settings: Settings, states: ReadonlyMap<SkillId, FSRSState>): SkillId[] =>
  (registry.skill(id)?.prerequisites ?? []).filter((p) => isSkillLearning(p, settings) && !isDaily(p, settings, states));

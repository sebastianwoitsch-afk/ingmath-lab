/** Themenkarten: Zugriff über alle Module, Zuordnung zu Skills und „gesehen“-Stand. */
import type { SkillId } from '@core/ids';
import type { SheetSection, TopicSheet } from '@core/knowledge/sheet';
import type { Settings } from '@core/persistence/schema';
import { registry } from '../registry';

export const allSheets = (): readonly TopicSheet[] => registry.modules().flatMap((m) => [...(m.sheets ?? [])]);

export interface SheetGroup {
  readonly id: string;
  readonly title: string;
  readonly sheets: readonly TopicSheet[];
}

/** Karten nach Bereich, in Lernreihenfolge der Module. */
export const sheetGroups = (keep: (s: TopicSheet) => boolean = () => true): readonly SheetGroup[] =>
  registry
    .modules()
    .map((m) => ({ id: m.manifest.id, title: m.manifest.title, sheets: (m.sheets ?? []).filter(keep) }))
    .filter((g) => g.sheets.length > 0);

export const sheetById = (id: string): TopicSheet | undefined => allSheets().find((s) => s.id === id);

/** Karte, vor deren Skills sie beim ersten Mal erscheint. */
export const sheetForSkill = (skill: SkillId): TopicSheet | undefined => allSheets().find((s) => s.skills.includes(skill));

/** Karten, die zu einem Skill passen: eigene zuerst, dann solche, auf denen er aufbaut. */
export const sheetsAround = (skill: SkillId): readonly TopicSheet[] => {
  const own = allSheets().filter((s) => s.skills.includes(skill));
  const rel = allSheets().filter((s) => !s.skills.includes(skill) && s.related?.includes(skill));
  return [...own, ...rel];
};

export const sectionForSkill = (sheet: TopicSheet, skill: SkillId): SheetSection | undefined => sheet.sections.find((sec) => sec.forSkills?.includes(skill));

export const isSheetSeen = (settings: Settings, id: string): boolean => settings.sheetsSeen?.includes(id) ?? false;

export const withSheetSeen = (settings: Settings, id: string): Settings => (isSheetSeen(settings, id) ? settings : { ...settings, sheetsSeen: [...(settings.sheetsSeen ?? []), id] });

export interface SheetLinks {
  /** Karten mit den Grundlagen, wichtigste zuerst. */
  readonly base: readonly TopicSheet[];
  /** Karten, die darauf aufbauen. */
  readonly next: readonly TopicSheet[];
}

const MAX_LINKS = 4;

/** Nachbarkarten aus den Voraussetzungen der Skills: je öfter eine Karte gebraucht wird, desto weiter vorn. */
export function sheetLinks(sheet: TopicSheet): SheetLinks {
  const all = allSheets();
  const count = (from: TopicSheet, to: TopicSheet): number => from.skills.flatMap((s) => registry.skill(s)?.prerequisites ?? []).filter((p) => to.skills.includes(p)).length;
  const rank = (weight: (s: TopicSheet) => number): TopicSheet[] =>
    all
      .map((s, i) => ({ s, i, n: s.id === sheet.id ? 0 : weight(s) }))
      .filter((x) => x.n > 0)
      .sort((a, b) => b.n - a.n || a.i - b.i)
      .slice(0, MAX_LINKS)
      .sort((a, b) => a.i - b.i)
      .map((x) => x.s);
  const base = rank((s) => count(sheet, s));
  const related = (s: TopicSheet): number => (sheet.related?.some((id) => s.skills.includes(id)) ? 1 : 0);
  const next = rank((s) => (base.includes(s) ? 0 : count(s, sheet) + related(s)));
  return { base, next };
}

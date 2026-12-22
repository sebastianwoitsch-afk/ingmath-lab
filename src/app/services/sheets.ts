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

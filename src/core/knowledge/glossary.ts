/**
 * Lexikon: Symbole und Fachbegriffe aller Module.
 *
 * Module liefern ihre Einträge wie ihre Gesetze (`ModulePlugin.glossary`); allgemeine
 * Zeichen (=, ⇔, ℝ, ∞ …) liegen im Kern. Definitionskarten werden zusätzlich automatisch
 * als Begriffe übernommen (app/services/lexicon.ts).
 *
 * Texte sind RichText: Mathematik steht in \( … \).
 */
import type { LabId, ModuleId, SkillId } from '../ids';

export type GlossaryKind = 'symbol' | 'term';

export interface GlossaryEntry {
  /** Eindeutig, mit Modul-Präfix: „core.in“, „st.mu“. */
  readonly id: string;
  readonly moduleId: ModuleId | 'core';
  readonly kind: GlossaryKind;
  /** Name, wie er im Lexikon steht: „Element von“, „Definitionsmenge“. */
  readonly name: string;
  /** Symbol als LaTeX (nur bei kind 'symbol'). */
  readonly display?: string;
  /**
   * Kanonische Zeichen (siehe symbols.ts), an denen das Symbol in Formeln erkannt wird,
   * z. B. `\in`, `\mathbb{R}`, `^`.
   */
  readonly tokens?: readonly string[];
  /** Weitere Suchwörter (englisch, Abkürzungen, andere Schreibweisen). */
  readonly aliases?: readonly string[];
  /** Sprechweise: „x Element von ℝ“. */
  readonly speak?: string;
  /** Bedeutung / Definition in ein bis zwei Sätzen. */
  readonly meaning: string;
  readonly example?: string;
  /** Gegenbeispiel (vor allem bei Begriffen). */
  readonly counterExample?: string;
  /** Typische Verwechslung. */
  readonly confusion?: string;
  /** Verwandte Einträge (IDs). */
  readonly related?: readonly string[];
  readonly skills?: readonly SkillId[];
  /** Wissenskarten per Code; ohne Präfix im eigenen Modul („B1“), sonst „st:B1“. */
  readonly cards?: readonly string[];
  readonly labs?: readonly LabId[];
}

/** Rohform zum Schreiben der Daten: IDs als einfache Strings, Modul wird ergänzt. */
export type GlossaryDraft = Omit<GlossaryEntry, 'moduleId' | 'skills' | 'labs' | 'id'> & {
  readonly id: string;
  readonly skills?: readonly string[];
  readonly labs?: readonly string[];
};

/** Einträge eines Moduls anlegen: ID-Präfix und Modul werden ergänzt. */
export function glossary(moduleId: ModuleId | 'core', drafts: readonly GlossaryDraft[]): GlossaryEntry[] {
  return drafts.map((d) => {
    const { skills, labs, related, ...rest } = d;
    const e: GlossaryEntry = {
      ...rest,
      id: `${moduleId}.${d.id}`,
      moduleId,
      ...(related ? { related: related.map((r) => (r.includes('.') ? r : `${moduleId}.${r}`)) } : {}),
      ...(skills ? { skills: skills as readonly SkillId[] } : {}),
      ...(labs ? { labs: labs as readonly LabId[] } : {}),
    };
    return e;
  });
}

/** Sortierschlüssel für „Begriffe A–Z“: Umlaute wie ihre Grundbuchstaben, „σ-Regeln“ unter S. */
export function sortKey(name: string): string {
  return name
    .toLowerCase()
    .replace(/[„“"()]/g, '')
    .replace(/ä/g, 'a')
    .replace(/ö/g, 'o')
    .replace(/ü/g, 'u')
    .replace(/ß/g, 'ss')
    .replace(/^σ/, 's')
    .replace(/^μ|^mü/, 'm')
    .replace(/^φ/, 'p')
    .replace(/^ε/, 'e')
    .trim();
}

/** Anfangsbuchstabe für die Buchstabenleiste (A–Z, sonst „#“). */
export function initial(name: string): string {
  const c = sortKey(name).charAt(0).toUpperCase();
  return c >= 'A' && c <= 'Z' ? c : '#';
}

/** Suchtext eines Eintrags (klein, ohne Umlaute). */
export function searchText(e: GlossaryEntry): string {
  return sortKey([e.name, ...(e.aliases ?? []), e.speak ?? '', e.display ?? '', ...(e.tokens ?? [])].join(' '));
}

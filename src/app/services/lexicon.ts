/**
 * Lexikon über alle Module: Einträge sammeln (Kern, Module, Definitionskarten),
 * Formeln in Symbole zerlegen, Skill- und Bereichsseiten zusammenstellen.
 */
import type { LawId, ModuleId, SkillId } from '@core/ids';
import { CORE_GLOSSARY } from '@core/knowledge/glossary-core';
import { searchText, sortKey, type GlossaryEntry } from '@core/knowledge/glossary';
import { symbolTokens } from '@core/knowledge/symbols';
import type { Law } from '@core/knowledge/types';
import type { Settings } from '@core/persistence/schema';
import { registry } from '../registry';
import { isSkillHidden, isSkillLearning, isSkillTest } from './tracks';

type Content = Pick<Settings, 'skillStatus'>;

/** Karte zu einem Code („B1“ im Modul des Eintrags, „st:B1“ ausdrücklich). */
export function cardFor(code: string, moduleId: ModuleId | 'core'): Law | undefined {
  const [m, c] = code.includes(':') ? (code.split(':') as [string, string]) : [moduleId, code];
  return registry.allLaws().find((l) => l.code === c && (m === 'core' || l.moduleId === m));
}

/** Definitions- und Abkürzungskarten ohne eigenen Lexikon-Eintrag werden zu Begriffen. */
function cardEntries(manual: readonly GlossaryEntry[]): GlossaryEntry[] {
  const covered = new Set<LawId>();
  for (const e of manual)
    for (const c of e.cards ?? []) {
      const law = cardFor(c, e.moduleId);
      if (law) covered.add(law.id);
    }
  const names = new Set(manual.map((e) => sortKey(e.name)));
  return registry
    .allLaws()
    .filter((l) => (l.kind === 'definition' || l.kind === 'shortcut') && !covered.has(l.id) && !names.has(sortKey(l.title)))
    .map((l) => ({
      id: `${l.moduleId}.card-${l.code.toLowerCase()}`,
      moduleId: l.moduleId,
      kind: 'term' as const,
      name: l.title,
      meaning: `\\(${l.statement}\\)${l.conditionsText ? ` – ${l.conditionsText}` : ''}`,
      skills: l.skills,
      cards: [`${l.moduleId}:${l.code}`],
      ...(l.visual ? { labs: [l.visual] } : {}),
    }));
}

let cache: { entries: GlossaryEntry[]; byId: Map<string, GlossaryEntry>; byToken: Map<string, GlossaryEntry> } | undefined;

function data() {
  if (cache) return cache;
  const manual = [...CORE_GLOSSARY, ...registry.modules().flatMap((m) => m.glossary ?? [])];
  const entries = [...manual, ...cardEntries(manual)];
  const byId = new Map(entries.map((e) => [e.id, e]));
  const byToken = new Map<string, GlossaryEntry>();
  for (const e of entries) for (const t of e.tokens ?? []) if (!byToken.has(t)) byToken.set(t, e);
  cache = { entries, byId, byToken };
  return cache;
}

export const allEntries = (): readonly GlossaryEntry[] => data().entries;
export const entry = (id: string): GlossaryEntry | undefined => data().byId.get(id);
export const entryForToken = (t: string): GlossaryEntry | undefined => data().byToken.get(t);

/** Alle Zeichen einer Formel mit ihrem Eintrag (unbekannte Zeichen fallen weg). */
export function explainLatex(latex: string): GlossaryEntry[] {
  const out: GlossaryEntry[] = [];
  for (const t of symbolTokens(latex)) {
    const e = entryForToken(t);
    if (e && !out.includes(e)) out.push(e);
  }
  return out;
}

/** Text einer Formel oder eines RichText: nur die Mathematik-Teile. */
export function mathParts(text: string): string[] {
  const inner = [...text.matchAll(/\\\((.+?)\\\)/g)].map((m) => m[1]!);
  return inner.length ? inner : [];
}

/** Skills eines Eintrags: ausdrücklich genannt oder über seine Karten. */
export function skillsOfEntry(e: GlossaryEntry): SkillId[] {
  const s = new Set<SkillId>(e.skills ?? []);
  for (const c of e.cards ?? []) for (const id of cardFor(c, e.moduleId)?.skills ?? []) s.add(id);
  return [...s].filter((id) => registry.skill(id));
}

/** Karten eines Eintrags. */
export const cardsOfEntry = (e: GlossaryEntry): Law[] => (e.cards ?? []).map((c) => cardFor(c, e.moduleId)).filter((l): l is Law => !!l);

const skillTokenCache = new Map<SkillId, Set<string>>();
/** Zeichen, die ein Skill benutzt (aus Kann-Satz und Wissenskarten). */
function skillTokens(id: SkillId): Set<string> {
  let t = skillTokenCache.get(id);
  if (!t) {
    t = new Set<string>();
    const s = registry.skill(id);
    for (const p of mathParts(s?.canDo ?? '')) for (const k of symbolTokens(p)) t.add(k);
    for (const l of registry.allLaws()) if (l.skills.includes(id)) for (const k of symbolTokens(l.statement)) t.add(k);
    skillTokenCache.set(id, t);
  }
  return t;
}

/** Einträge eines Skills: Begriffe und Symbole, die ihn nennen, plus Symbole aus seinen Formeln. */
export function entriesForSkill(id: SkillId): { terms: GlossaryEntry[]; symbols: GlossaryEntry[] } {
  const tokens = skillTokens(id);
  const linked = allEntries().filter((e) => skillsOfEntry(e).includes(id) || (e.kind === 'symbol' && (e.tokens ?? []).some((t) => tokens.has(t))));
  const by = (a: GlossaryEntry, b: GlossaryEntry) => sortKey(a.name).localeCompare(sortKey(b.name), 'de');
  return { terms: linked.filter((e) => e.kind === 'term').sort(by), symbols: linked.filter((e) => e.kind === 'symbol') };
}

/** Ausgeblendet, wenn der Eintrag nur zu Skills auf „Aus“ gehört. */
export function isEntryHidden(e: GlossaryEntry, s: Content): boolean {
  const sk = skillsOfEntry(e);
  return sk.length > 0 && sk.every((id) => isSkillHidden(id, s));
}

/** Etikett „Test“: kein Lern-Skill, mindestens ein Test-Skill. */
export function isEntryTest(e: GlossaryEntry, s: Content): boolean {
  const sk = skillsOfEntry(e);
  return sk.length > 0 && !sk.some((id) => isSkillLearning(id, s)) && sk.some((id) => isSkillTest(id, s));
}

/** Suche nach Name, Suchwort, Sprechweise oder Symbol (auch als LaTeX). */
export function searchEntries(query: string, entries: readonly GlossaryEntry[] = allEntries()): GlossaryEntry[] {
  const q = query.trim();
  if (!q) return [...entries];
  // Zeichensuche nur, wenn die Eingabe (ohne LaTeX-Befehle) keine Buchstaben enthält
  const tokens = new Set(/[a-zäöüß]/i.test(q.replace(/\\[a-zA-Z]+/g, '')) ? [] : symbolTokens(q));
  const needle = sortKey(q);
  const hits = entries.filter((e) => (e.tokens ?? []).some((t) => tokens.has(t)) || searchText(e).includes(needle) || (e.display ?? '').includes(q));
  // Treffer im Namen zuerst
  return hits.sort((a, b) => Number(!sortKey(a.name).startsWith(needle)) - Number(!sortKey(b.name).startsWith(needle)));
}

/** Begriffe A–Z (sortiert), Symbole in Datenreihenfolge. */
export function terms(entries: readonly GlossaryEntry[] = allEntries()): GlossaryEntry[] {
  return entries.filter((e) => e.kind === 'term').sort((a, b) => sortKey(a.name).localeCompare(sortKey(b.name), 'de'));
}
export const symbols = (entries: readonly GlossaryEntry[] = allEntries()): GlossaryEntry[] => entries.filter((e) => e.kind === 'symbol');

/** Bereich eines Eintrags für Filter und Anzeige. */
export const areaTitle = (m: ModuleId | 'core'): string => (m === 'core' ? 'Allgemein' : (registry.module(m)?.manifest.shortTitle ?? m));

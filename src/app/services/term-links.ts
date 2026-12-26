/**
 * Fachbegriffe in Aufgabentexten finden und mit dem Lexikon verknüpfen. Grundlage sind Name und
 * Suchwörter aller Lexikon-Einträge (mindestens 5 Buchstaben, keine Formeln). Gefunden wird ein
 * ganzes Wort, auch mit deutscher Endung („Asymptoten“, „Polstellen“); je Text jeder Begriff nur einmal.
 */
import type { GlossaryEntry } from '@core/knowledge/glossary';
import { allEntries } from './lexicon';

export type TermPart = string | { readonly text: string; readonly id: string; readonly name: string };

interface TermIndex {
  readonly regex: RegExp | undefined;
  readonly byPhrase: ReadonlyMap<string, GlossaryEntry>;
}

/** Zu allgemeine Wörter, die im Fließtext fast immer etwas anderes meinen. */
const STOP = new Set(['mitte', 'abstand', 'zahlen', 'werte', 'menge', 'summe', 'gleich', 'teilen', 'faktor', 'kürzen', 'grenze', 'lösung', 'stelle', 'punkt', 'graph', 'term', 'terme', 'basis', 'probe', 'quadrat', 'wurzel', 'potenz', 'bruch', 'zähler', 'nenner', 'nicht', 'prozent', 'immer', 'keine', 'gleichung', 'variable', 'minus', 'durch', 'gegen', 'geteilt', 'kleiner', 'kleiner als', 'größer', 'größer als', 'mindestens', 'höchstens', 'daraus folgt', 'wenn dann', 'für alle', 'liegt in', 'es gibt', 'geschnitten', 'treffer', 'ganze zahlen']);

const usable = (p: string): boolean => {
  const t = p.trim();
  return t.length >= 5 && /^[\p{L}][\p{L} \-]*[\p{L}]$/u.test(t) && !STOP.has(t.toLowerCase());
};

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

let cache: { entries: readonly GlossaryEntry[]; index: TermIndex } | undefined;

export function buildTermIndex(entries: readonly GlossaryEntry[]): TermIndex {
  const byPhrase = new Map<string, GlossaryEntry>();
  for (const e of entries) {
    // Name zuerst (z. B. „Polstelle und hebbare Lücke“ → auch Teile über die Suchwörter)
    const phrases = [e.name, ...e.name.split(/\s*(?:,| und | oder )\s*/), ...(e.aliases ?? [])];
    for (const p of phrases) {
      if (!usable(p)) continue;
      const key = p.trim().toLowerCase();
      if (!byPhrase.has(key)) byPhrase.set(key, e);
    }
  }
  const keys = [...byPhrase.keys()].sort((a, b) => b.length - a.length);
  const regex = keys.length ? new RegExp(`(?<![\\p{L}])(${keys.map(esc).join('|')})(?:n|en|s|es|e|er)?(?![\\p{L}])`, 'giu') : undefined;
  return { regex, byPhrase };
}

function index(): TermIndex {
  const entries = allEntries();
  if (!cache || cache.entries !== entries) cache = { entries, index: buildTermIndex(entries) };
  return cache.index;
}

/** Text in Teile zerlegen: Klartext und verlinkte Begriffe (je Eintrag nur der erste Treffer). */
export function linkTerms(text: string, idx: TermIndex = index(), seen: Set<string> = new Set()): TermPart[] {
  if (!idx.regex || !text) return [text];
  const out: TermPart[] = [];
  let last = 0;
  idx.regex.lastIndex = 0;
  for (const m of text.matchAll(idx.regex)) {
    const e = idx.byPhrase.get(m[1]!.toLowerCase());
    if (!e || seen.has(e.id)) continue;
    seen.add(e.id);
    if (m.index! > last) out.push(text.slice(last, m.index));
    out.push({ text: m[0], id: e.id, name: e.name });
    last = m.index! + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

/** JSON-Export/Import des Lernstands mit Prüfsumme und Schema-Prüfung. */
import { mergeField } from '../learning/field';
import {
  BACKUP_FORMAT,
  BACKUP_SCHEMA_VERSION,
  SUPPORTED_BACKUP_VERSIONS,
  type BackupFile,
  type ImportResult,
  type ImportStrategy,
} from './schema';
import type { ProgressStore } from './store';

/** SHA-256 (WebCrypto), sonst FNV-1a – mit Präfix, damit der Import weiß, was er prüft. */
export async function checksum(text: string): Promise<string> {
  const subtle = globalThis.crypto?.subtle;
  if (subtle) {
    const buf = await subtle.digest('SHA-256', new TextEncoder().encode(text));
    return `sha256:${[...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')}`;
  }
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193) >>> 0;
  return `fnv1a:${h.toString(16)}`;
}

export async function exportBackup(
  store: ProgressStore,
  appVersion: string,
  modules: Record<string, string>,
  device?: { readonly deviceId: string; readonly deviceLabel: string },
): Promise<BackupFile> {
  const data = await store.dump();
  return {
    ...(device ?? {}),
    format: BACKUP_FORMAT,
    schemaVersion: BACKUP_SCHEMA_VERSION,
    appVersion,
    exportedAt: new Date().toISOString(),
    modules,
    checksum: await checksum(JSON.stringify(data)),
    data,
  };
}

const isObj = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);
const TABLES = ['skillStates', 'reviewLogs', 'attempts', 'bugEvents', 'settings'] as const;
const isSupported = (v: unknown): boolean => typeof v === 'number' && SUPPORTED_BACKUP_VERSIONS.includes(v);

export function validateBackupShape(x: unknown): string | undefined {
  if (!isObj(x)) return 'Kein JSON-Objekt';
  if (x.format !== BACKUP_FORMAT) return 'Keine IngMath-Lab-Sicherung';
  if (!isSupported(x.schemaVersion)) return `Version ${String(x.schemaVersion)} wird nicht unterstützt`;
  if (!isObj(x.data)) return 'Datenteil fehlt';
  for (const t of TABLES) if (!Array.isArray(x.data[t])) return `Tabelle „${t}“ fehlt`;
  const data = x.data as Record<(typeof TABLES)[number], unknown[]>;
  for (const s of data.skillStates) {
    if (!isObj(s) || typeof s.skillId !== 'string' || !isObj(s.fsrs) || typeof s.fsrs.stability !== 'number') return 'Ungültiger Skill-Eintrag';
  }
  for (const e of data.bugEvents) if (!isObj(e) || typeof e.patternId !== 'string' || typeof e.at !== 'number') return 'Ungültiges Fehlerereignis';
  const laws = (x.data as Record<string, unknown>).lawStates;
  if (laws !== undefined) {
    if (!Array.isArray(laws)) return 'Tabelle „lawStates“ ist ungültig';
    for (const l of laws) if (!isObj(l) || typeof l.lawId !== 'string' || !isObj(l.fsrs)) return 'Ungültiger Gesetzes-Eintrag';
  }
  const city = (x.data as Record<string, unknown>).city;
  if (city !== undefined) {
    if (!Array.isArray(city)) return 'Tabelle „city“ ist ungültig';
    for (const c of city) if (!isObj(c) || c.key !== 'city' || typeof c.coins !== 'number' || !isObj(c.houses) || typeof c.accruedAt !== 'number') return 'Ungültige Rechenstadt';
  }
  return undefined;
}

/** Einstellungen kommen aus der Datei, aber eigene Merksätze und angeheftete Karten gehen beim Zusammenführen nie verloren. */
function mergeSettings(current: BackupFile['data']['settings'], incoming: BackupFile['data']['settings']): BackupFile['data']['settings'] {
  if (!incoming.length) return current;
  const mine = current[0]?.value;
  return incoming.map((row) => {
    const lawNotes = { ...mine?.lawNotes, ...row.value.lawNotes };
    const pins = [...new Set([...(row.value.pins ?? []), ...(mine?.pins ?? [])])];
    const field = mine?.field && row.value.field ? mergeField(mine.field, row.value.field) : (row.value.field ?? mine?.field);
    return { ...row, value: { ...row.value, ...(field ? { field } : {}), ...(Object.keys(lawNotes).length ? { lawNotes } : {}), ...(pins.length ? { pins } : {}) } };
  });
}

function mergeNewer(current: BackupFile['data'], incoming: BackupFile['data']): BackupFile['data'] {
  const skills = new Map(current.skillStates.map((s) => [s.skillId, s]));
  for (const s of incoming.skillStates) {
    const cur = skills.get(s.skillId);
    if (!cur || s.updatedAt > cur.updatedAt) skills.set(s.skillId, s);
  }
  const attempts = new Map([...current.attempts, ...incoming.attempts].map((a) => [a.id, a]));
  const strip = <T extends { id?: number }>(rows: readonly T[]): T[] => rows.map(({ id: _id, ...r }) => r as T);
  const uniq = <T>(rows: T[], k: (r: T) => string): T[] => [...new Map(rows.map((r) => [k(r), r])).values()];
  return {
    skillStates: [...skills.values()],
    reviewLogs: uniq(strip([...current.reviewLogs, ...incoming.reviewLogs]), (r) => `${r.skillId}@${r.reviewedAt}`),
    attempts: [...attempts.values()],
    bugEvents: uniq(strip([...current.bugEvents, ...incoming.bugEvents]), (e) => `${e.patternId}@${e.at}@${e.attemptId}`),
    settings: mergeSettings(current.settings, incoming.settings),
    lawStates: (() => {
      const laws = new Map(current.lawStates.map((l) => [l.lawId, l]));
      for (const l of incoming.lawStates) {
        const cur = laws.get(l.lawId);
        if (!cur || l.updatedAt > cur.updatedAt) laws.set(l.lawId, l);
      }
      return [...laws.values()];
    })(),
    // Die Stadt ist ein Spielstand: der jüngere gewinnt ganz, Münzen werden nicht zusammengezählt
    city: [...current.city, ...incoming.city].sort((a, b) => b.updatedAt - a.updatedAt).slice(0, 1),
  };
}

export type ParsedBackup = { readonly ok: true; readonly file: BackupFile } | Extract<ImportResult, { ok: false }>;

/** Liest und prüft eine Sicherung (Form, Version, Prüfsumme), ohne etwas zu verändern. */
export async function parseBackup(text: string): Promise<ParsedBackup> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { ok: false, reason: 'invalid-json', detail: 'Die Datei ist kein gültiges JSON.' };
  }
  const shapeError = validateBackupShape(parsed);
  if (shapeError) {
    const reason = !isObj(parsed) || parsed.format !== BACKUP_FORMAT ? 'wrong-format' : !isSupported(parsed.schemaVersion) ? 'unsupported-version' : 'schema-violation';
    return { ok: false, reason, detail: shapeError };
  }
  const raw = parsed as BackupFile;
  const expected = await checksum(JSON.stringify(raw.data));
  // Version 1 hat noch keine Gesetzeskarten, Version 2 noch keine Rechenstadt
  const file: BackupFile = { ...raw, data: { ...raw.data, lawStates: raw.data.lawStates ?? [], city: raw.data.city ?? [] } };
  const algo = raw.checksum.split(':')[0];
  if (algo === expected.split(':')[0] && raw.checksum !== expected) {
    return { ok: false, reason: 'checksum-mismatch', detail: 'Die Prüfsumme stimmt nicht – Datei beschädigt oder verändert.' };
  }
  return { ok: true, file };
}

/** Umfang einer Sicherung für Vergleiche und Anzeige. */
export const backupSize = (data: BackupFile['data']): number => data.skillStates.length + data.attempts.length;

export async function importBackup(store: ProgressStore, text: string, strategy: ImportStrategy): Promise<ImportResult> {
  const res = await parseBackup(text);
  if (!res.ok) return res;
  const { file } = res;
  const data = strategy === 'replace' ? file.data : mergeNewer(await store.dump(), file.data);
  await store.replaceAll(data);
  return {
    ok: true,
    imported: {
      skillStates: data.skillStates.length,
      reviewLogs: data.reviewLogs.length,
      attempts: data.attempts.length,
      bugEvents: data.bugEvents.length,
      settings: data.settings.length,
      lawStates: data.lawStates.length,
      city: data.city.length,
    },
  };
}

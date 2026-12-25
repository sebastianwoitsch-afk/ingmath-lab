/**
 * Sitzung fortsetzen: Plan, Position, aktuelle Aufgabe und der Entwurf auf dem
 * Schmierblatt (eingegebene Zeilen + halbe Zeile) überleben Schließen, Zurück-Geste und Neuladen.
 * Speicher: localStorage (klein, synchron); in eingebetteten Ansichten kann er fehlen – dann
 * gibt es eben kein Fortsetzen, aber keinen Fehler.
 */
import type { CityJob, JobEntry } from '@core/city';
import type { MissNote } from '@core/learning/miss';
import type { Exercise, PlannedItem, Rating } from '@core/learning/types';

const SESSION_KEY = 'ingmath.session.v1';
const DRAFT_KEY = 'ingmath.draft.v1';
const MAX_AGE_MS = 7 * 86_400_000;

export interface SessionSnapshot {
  readonly v: 1;
  readonly savedAt: number;
  readonly items: readonly PlannedItem[];
  readonly index: number;
  readonly results: readonly Rating[];
  /** Die gerade bearbeitete Aufgabe – damit sie nach dem Fortsetzen dieselbe ist. */
  readonly exercise?: Exercise;
  /** Etappe der Rechenstadt, zu der die Sitzung gehört. */
  readonly job?: CityJob;
  /** Bisherige Aufgaben mit Lohn (Rechenstadt). */
  readonly log?: readonly JobEntry[];
  /** Für die laufende Aufgabe schon bezahlte Hinweise. */
  readonly paid?: readonly number[];
  /** Misslungene Aufgaben für den Rückblick. */
  readonly misses?: readonly { readonly note: MissNote; readonly fixed?: boolean }[];
}

export interface Draft {
  readonly exerciseId: string;
  readonly lines: readonly string[];
  readonly current: string;
  readonly savedAt: number;
}

function read<T>(key: string): T | undefined {
  try {
    const raw = globalThis.localStorage?.getItem(key);
    return raw ? (JSON.parse(raw) as T) : undefined;
  } catch {
    return undefined;
  }
}
function write(key: string, value: unknown): void {
  try {
    globalThis.localStorage?.setItem(key, JSON.stringify(value));
  } catch {
    /* Speicher voll oder gesperrt: Fortsetzen ist eine Bequemlichkeit, kein Muss */
  }
}
function remove(key: string): void {
  try {
    globalThis.localStorage?.removeItem(key);
  } catch {
    /* egal */
  }
}

export function saveSession(s: Omit<SessionSnapshot, 'v' | 'savedAt'>, now = Date.now()): void {
  write(SESSION_KEY, { v: 1, savedAt: now, ...s } satisfies SessionSnapshot);
}

/** Eine fortsetzbare Sitzung (jünger als 7 Tage, noch Aufgaben offen) – sonst undefined. */
export function loadSession(now = Date.now()): SessionSnapshot | undefined {
  const s = read<SessionSnapshot>(SESSION_KEY);
  if (!s || s.v !== 1 || !Array.isArray(s.items) || typeof s.index !== 'number') return undefined;
  if (now - s.savedAt > MAX_AGE_MS || s.index >= s.items.length) return undefined;
  return s;
}

export function clearSession(): void {
  remove(SESSION_KEY);
  remove(DRAFT_KEY);
}

export function saveDraft(d: Omit<Draft, 'savedAt'>, now = Date.now()): void {
  if (!d.lines.length && !d.current.trim()) return remove(DRAFT_KEY);
  write(DRAFT_KEY, { ...d, savedAt: now } satisfies Draft);
}

export function loadDraft(exerciseId: string): Draft | undefined {
  const d = read<Draft>(DRAFT_KEY);
  return d && d.exerciseId === exerciseId && Array.isArray(d.lines) ? d : undefined;
}

export function clearDraft(): void {
  remove(DRAFT_KEY);
}

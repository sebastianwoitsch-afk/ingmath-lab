/**
 * IndexedDB-Schema (Dexie) und JSON-Backup-Format.
 * Nur Typen + Store-Definitionen; Repositories folgen in Phase 2/3.
 */
import type {
  AttemptId,
  BugPatternId,
  EpochMs,
  ExerciseId,
  GeneratorId,
  LawId,
  ModuleId,
  SkillId,
} from '../ids';
import type { Latex } from '../math/types';
import type { StepVerdict } from '../cas/types';
import type { FieldProgress } from '../learning/field';
import type { MissNote } from '../learning/miss';
import type { FSRSState, ReviewLog, TrainingMode } from '../learning/types';
import type { CityState } from '../city/types';

export const DB_NAME = 'ingmath-lab';
/** Version 2 (Phase 6): Tabelle lawStates für Gesetzeskarten · Version 3 (p14): Tabelle city für die Rechenstadt. */
export const DB_VERSION = 3;

export interface SkillStateRow {
  readonly skillId: SkillId;
  readonly fsrs: FSRSState;
  readonly unlockedAt: EpochMs | null;
  readonly updatedAt: EpochMs;
}

/** FSRS-Zustand einer Gesetzeskarte (Formelsammlung). */
export interface LawStateRow {
  readonly lawId: LawId;
  readonly fsrs: FSRSState;
  readonly updatedAt: EpochMs;
  /** Zuletzt gestellter Fragetyp – damit die Fragetypen wechseln. */
  readonly lastKind?: string;
}

export interface ReviewLogRow extends ReviewLog {
  readonly id?: number;
}

export interface AttemptLine {
  readonly latex: Latex;
  readonly verdict: StepVerdict;
  readonly bugs: readonly BugPatternId[];
  readonly hintLevel: 0 | 1 | 2 | 3;
  readonly at: EpochMs;
}

export type AttemptOutcome = 'solved' | 'solved-with-hints' | 'failed' | 'abandoned';

export interface AttemptRow {
  readonly id: AttemptId;
  readonly exerciseId: ExerciseId; // reproduzierbar über Generator + Seed
  readonly generatorId: GeneratorId;
  readonly moduleId: ModuleId;
  readonly skillIds: readonly SkillId[];
  readonly mode: TrainingMode;
  readonly startedAt: EpochMs;
  readonly finishedAt: EpochMs | null;
  readonly outcome: AttemptOutcome | null;
  readonly lines: readonly AttemptLine[];
  /** Gleichung mit einer Unbekannten im Schmierblatt: Hier gehört eine Probe dazu. */
  readonly probeEligible?: boolean;
  /** Zeitpunkt der ersten Probe (Probe-Knopf), falls benutzt. */
  readonly probeAt?: EpochMs;
  /** Misslungen: was schiefging (Rückblick, Fehlerheft). */
  readonly miss?: MissNote;
}

export interface BugEventRow {
  readonly id?: number;
  readonly patternId: BugPatternId;
  readonly attemptId: AttemptId;
  readonly skillIds: readonly SkillId[];
  readonly at: EpochMs;
}

/** Lernen: im Plan und gewertet · Test: nur selbst üben, nichts gespeichert · Aus: ausgeblendet. */
export type SkillStatus = 'learn' | 'test' | 'off';

export interface Settings {
  readonly theme: 'dark' | 'light' | 'system';
  readonly requestRetention: number;
  readonly newSkillsPerDay: number;
  readonly haptics: boolean;
  readonly reducedMotion: boolean | 'system';
  readonly bugFocusHalfLifeDays: number;
  /** Kurzer Ton bei richtig/falsch (zusätzlich zur Vibration). */
  readonly sound?: boolean;
  /** Formelgröße: 1 = normal, 1.2 = groß, 1.4 = sehr groß. */
  readonly mathScale?: number;
  /** Fokus-Modus: in Sitzungen nur Aufgabe und Keypad. */
  readonly focusMode?: boolean;
  /** Einführung gesehen (Zeitpunkt). */
  readonly onboardedAt?: number;
  /** Intervallschreibweise in der Anzeige (Eingabe: immer beide). */
  readonly intervalStyle?: 'paren' | 'bracket';
  /**
   * Veraltet (bis 2.0.0-p8a): „Nur Abiturstoff“. Wird beim ersten Start in
   * `skillStatus` umgerechnet (Ingenieur-Skills → 'off') und danach entfernt.
   */
  readonly abiturOnly?: boolean;
  /** Lernstatus je Skill; fehlt ein Eintrag, gilt 'learn'. */
  readonly skillStatus?: Readonly<Record<string, SkillStatus>>;
  /**
   * In die tägliche Übung aufgenommene Skills, die noch nie geübt wurden (p14). Sobald ein
   * Lernstand existiert, gilt der Skill ohnehin als aufgenommen – siehe `isDaily`.
   */
  readonly accepted?: readonly string[];
  /** Vorschläge für neue Skills, die bis zu diesem Zeitpunkt nicht mehr erscheinen („Später“). */
  readonly suggestLater?: Readonly<Record<string, number>>;
  /** Abgewählte Aufgabentypen (Generator-IDs). */
  readonly disabledGenerators?: readonly string[];
  /** Skills, die die App beim letzten Start kannte – Grundlage für „neue Skills“. */
  readonly knownSkills?: readonly string[];
  /** Neue Skills seit dem letzten Hinweis (Startseite zeigt sie einmal an). */
  readonly newSkills?: readonly string[];
  /** Zeitpunkt des letzten Einstufungstests (fehlt = nie gemacht). */
  readonly placementDoneAt?: number;
  /** „Es geht kürzer“ nach dem Lösen zeigen (fehlt = an). */
  readonly showShortcuts?: boolean;
  /** Letzte Klausur-Simulation (nur zur Anzeige). */
  readonly lastExam?: { readonly at: number; readonly percent: number; readonly points: number; readonly max: number };
  /** Fehler-Check mit ähnlicher Aufgabe nach einem erkannten Fehler (fehlt = an). */
  readonly bugCheck?: boolean;
  /** Vorwarnung vor dem eigenen, zuletzt wiederholten Fehler (fehlt = an). */
  readonly bugWarning?: boolean;
  /** Eigene Eselsbrücken je Wissenskarte. */
  readonly lawNotes?: Readonly<Record<string, string>>;
  /** Merkzettel: „law:…“ und „scheme:…“ in eigener Reihenfolge. */
  readonly pins?: readonly string[];
  /** Fachbegriffe in Aufgabentexten antippbar machen (fehlt = an). */
  readonly termLinks?: boolean;
  /** Begründung „Warum?“ zu jedem Schritt zeigen (fehlt = an). */
  readonly showWhy?: boolean;
  /** Taschenrechner für „Mit dem Rechner prüfen“ (fehlt = fx-87DE X). */
  readonly calculator?: 'fx87dex' | 'off';
  /** Erinnerung „Sicherungsdatei festlegen“ ausgeblendet bis (Zeitpunkt). */
  readonly autosaveSnoozeUntil?: number;
  /** Themenkarten, die schon gesehen (oder mit „Kenne ich schon“ übersprungen) wurden. */
  readonly sheetsSeen?: readonly string[];
  /** Was in den Lernfeldern schon geschafft ist, je Aufgabentyp, Skill, Hilfe und Denkfehler. */
  readonly field?: FieldProgress;
  /** Große Zahlen und Werkstattzahlen (fehlt = an). */
  readonly bigNumbers?: boolean;
  /** Nächste Klausur: Tag (JJJJ-MM-TT) und Bereiche. Steuert Stadtaufträge und Vorschläge, nie die Aufnahme. */
  readonly examPlan?: { readonly date: string; readonly modules: readonly string[] };
  /** Ausprobierte Labs (30 Sekunden, drei Einstellungen) – senken die Forschungskosten der Rechenstadt. */
  readonly labsTried?: readonly string[];
  /** Gerätename in der Sicherungsdatei (fehlt = automatisch „PC“/„Handy“). */
  readonly deviceLabel?: string;
}

export interface SettingsRow {
  readonly key: 'settings';
  readonly value: Settings;
}

/** Dexie-Store-Definitionen (Primärschlüssel zuerst, `*` = Multi-Entry-Index). */
export const DEXIE_STORES = {
  skillStates: 'skillId, fsrs.due, fsrs.phase',
  reviewLogs: '++id, skillId, reviewedAt',
  attempts: 'id, startedAt, moduleId, mode, *skillIds',
  bugEvents: '++id, patternId, at, attemptId, *skillIds',
  settings: 'key',
  lawStates: 'lawId, fsrs.due',
  city: 'key',
} as const satisfies Record<string, string>;

/** Tabellen der Version 1 (für die Dexie-Migration). */
export const DEXIE_STORES_V1 = {
  skillStates: DEXIE_STORES.skillStates,
  reviewLogs: DEXIE_STORES.reviewLogs,
  attempts: DEXIE_STORES.attempts,
  bugEvents: DEXIE_STORES.bugEvents,
  settings: DEXIE_STORES.settings,
} as const;

/** Tabellen der Version 2. */
export const DEXIE_STORES_V2 = { ...DEXIE_STORES_V1, lawStates: DEXIE_STORES.lawStates } as const;

/* ───────────────────────── JSON-Backup ───────────────────────── */

export const BACKUP_FORMAT = 'ingmath-lab-backup' as const;
export const BACKUP_SCHEMA_VERSION = 3 as const;
/** Ältere Sicherungen werden weiter eingelesen (fehlende Tabellen = leer). */
export const SUPPORTED_BACKUP_VERSIONS: readonly number[] = [1, 2, 3];

export interface BackupFile {
  readonly format: typeof BACKUP_FORMAT;
  readonly schemaVersion: typeof BACKUP_SCHEMA_VERSION;
  readonly appVersion: string;
  readonly exportedAt: string; // ISO-8601
  /** Modulversionen zum Zeitpunkt des Exports (für Migrationen). */
  readonly modules: Readonly<Record<string, string>>;
  /** SHA-256 (hex) über JSON.stringify(data) – erkennt beschädigte Dateien. */
  readonly checksum: string;
  /** Gerät, das die Sicherung geschrieben hat (automatische Sicherung; optional). */
  readonly deviceId?: string;
  readonly deviceLabel?: string;
  readonly data: {
    readonly skillStates: readonly SkillStateRow[];
    readonly reviewLogs: readonly ReviewLogRow[];
    readonly attempts: readonly AttemptRow[];
    readonly bugEvents: readonly BugEventRow[];
    readonly settings: readonly SettingsRow[];
    readonly lawStates: readonly LawStateRow[];
    /** Rechenstadt: höchstens eine Zeile, fehlt vor Version 3. */
    readonly city: readonly CityState[];
  };
}

/** replace = alles ersetzen · merge-newer = pro Skill den jüngeren Stand behalten, Logs vereinigen */
export type ImportStrategy = 'replace' | 'merge-newer';

export type ImportResult =
  | { readonly ok: true; readonly imported: Readonly<Record<keyof BackupFile['data'], number>> }
  | {
      readonly ok: false;
      readonly reason: 'invalid-json' | 'wrong-format' | 'unsupported-version' | 'checksum-mismatch' | 'schema-violation';
      readonly detail: string;
    };

/**
 * Speicher-Port. Zwei Implementierungen: IndexedDB (Dexie) und In-Memory
 * (Tests + Rückfall, wenn der Browser IndexedDB verweigert).
 */
import type { CityState } from '../city/types';
import type { SkillId } from '../ids';
import type { AttemptRow, BackupFile, BugEventRow, LawStateRow, ReviewLogRow, Settings, SkillStateRow } from './schema';

export const DEFAULT_SETTINGS: Settings = {
  theme: 'dark',
  requestRetention: 0.9,
  newSkillsPerDay: 3,
  haptics: true,
  reducedMotion: 'system',
  bugFocusHalfLifeDays: 14,
};

export interface ProgressStore {
  readonly kind: 'indexeddb' | 'memory';
  skillStates(): Promise<SkillStateRow[]>;
  putSkillState(row: SkillStateRow): Promise<void>;
  lawStates(): Promise<LawStateRow[]>;
  putLawState(row: LawStateRow): Promise<void>;
  addReviewLog(row: ReviewLogRow): Promise<void>;
  putAttempt(row: AttemptRow): Promise<void>;
  recentAttempts(limit: number): Promise<AttemptRow[]>;
  addBugEvents(rows: readonly BugEventRow[]): Promise<void>;
  bugEvents(): Promise<BugEventRow[]>;
  settings(): Promise<Settings>;
  putSettings(s: Settings): Promise<void>;
  city(): Promise<CityState | undefined>;
  putCity(c: CityState): Promise<void>;
  dump(): Promise<BackupFile['data']>;
  replaceAll(data: BackupFile['data']): Promise<void>;
}

export type SkillStateMap = Map<SkillId, SkillStateRow>;

/** IndexedDB-Speicher über Dexie. Fällt bei Fehlern auf den Memory-Store zurück. */
import Dexie, { type Table } from 'dexie';
import type { CityState } from '../city/types';
import { createMemoryStore } from './memory-store';
import {
  DB_NAME,
  DB_VERSION,
  DEXIE_STORES,
  DEXIE_STORES_V1,
  DEXIE_STORES_V2,
  type AttemptRow,
  type LawStateRow,
  type BugEventRow,
  type ReviewLogRow,
  type SettingsRow,
  type SkillStateRow,
} from './schema';
import { DEFAULT_SETTINGS, type ProgressStore } from './store';

class IngMathDb extends Dexie {
  skillStates!: Table<SkillStateRow, string>;
  reviewLogs!: Table<ReviewLogRow, number>;
  attempts!: Table<AttemptRow, string>;
  bugEvents!: Table<BugEventRow, number>;
  settings!: Table<SettingsRow, string>;
  lawStates!: Table<LawStateRow, string>;
  city!: Table<CityState, string>;

  constructor() {
    super(DB_NAME);
    // Migration: Jede Version legt nur neue Tabellen an, bestehende Daten bleiben
    this.version(1).stores(DEXIE_STORES_V1);
    this.version(2).stores(DEXIE_STORES_V2);
    this.version(DB_VERSION).stores(DEXIE_STORES);
  }
}

export async function openStore(): Promise<ProgressStore> {
  try {
    if (typeof indexedDB === 'undefined') throw new Error('kein IndexedDB');
    const db = new IngMathDb();
    await db.open();
    const tables = [db.skillStates, db.reviewLogs, db.attempts, db.bugEvents, db.settings, db.lawStates, db.city];
    return {
      kind: 'indexeddb',
      skillStates: () => db.skillStates.toArray(),
      putSkillState: async (row) => void (await db.skillStates.put(row)),
      lawStates: () => db.lawStates.toArray(),
      putLawState: async (row) => void (await db.lawStates.put(row)),
      addReviewLog: async (row) => {
        const { id: _ignored, ...rest } = row;
        await db.reviewLogs.add(rest as ReviewLogRow);
      },
      putAttempt: async (row) => void (await db.attempts.put(row)),
      recentAttempts: (limit) => db.attempts.orderBy('startedAt').reverse().limit(limit).toArray(),
      addBugEvents: async (rows) => void (await db.bugEvents.bulkAdd(rows.map(({ id: _i, ...r }) => r as BugEventRow))),
      bugEvents: () => db.bugEvents.toArray(),
      settings: async () => (await db.settings.get('settings'))?.value ?? DEFAULT_SETTINGS,
      putSettings: async (value) => void (await db.settings.put({ key: 'settings', value })),
      city: () => db.city.get('city'),
      putCity: async (row) => void (await db.city.put(row)),
      dump: async () => ({
        skillStates: await db.skillStates.toArray(),
        reviewLogs: await db.reviewLogs.toArray(),
        attempts: await db.attempts.toArray(),
        bugEvents: await db.bugEvents.toArray(),
        settings: await db.settings.toArray(),
        lawStates: await db.lawStates.toArray(),
        city: await db.city.toArray(),
      }),
      replaceAll: (data) =>
        db.transaction('rw', tables, async () => {
          await Promise.all(tables.map((t) => t.clear()));
          await db.skillStates.bulkPut([...data.skillStates]);
          await db.reviewLogs.bulkPut([...data.reviewLogs]);
          await db.attempts.bulkPut([...data.attempts]);
          await db.bugEvents.bulkPut([...data.bugEvents]);
          await db.settings.bulkPut([...data.settings]);
          await db.lawStates.bulkPut([...(data.lawStates ?? [])]);
          await db.city.bulkPut([...(data.city ?? [])]);
        }),
    };
  } catch {
    return createMemoryStore();
  }
}

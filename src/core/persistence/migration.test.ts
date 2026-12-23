import 'fake-indexeddb/auto';
import Dexie from 'dexie';
import { describe, expect, it } from 'vitest';
import { openStore } from './dexie-store';
import { DB_NAME, DEXIE_STORES_V1, DEXIE_STORES_V2 } from './schema';

describe('Datenbank-Migration', () => {
  it('Version 2 → 3: Lernstand und Einstellungen bleiben, die Stadt kommt leer dazu', async () => {
    const old = new Dexie(DB_NAME);
    old.version(1).stores(DEXIE_STORES_V1);
    old.version(2).stores(DEXIE_STORES_V2);
    await old.open();
    await old.table('skillStates').put({ skillId: 'pr.x', fsrs: { due: 5, phase: 'review', stability: 7 }, unlockedAt: 1, updatedAt: 1 });
    await old.table('settings').put({ key: 'settings', value: { theme: 'light', onboardedAt: 3 } });
    await old.table('lawStates').put({ lawId: 'pr/a', fsrs: { due: 5 }, updatedAt: 1 });
    old.close();

    const store = await openStore();
    expect(store.kind).toBe('indexeddb');
    expect((await store.skillStates())[0]!.fsrs.stability).toBe(7);
    expect((await store.settings()).theme).toBe('light');
    expect(await store.lawStates()).toHaveLength(1);
    expect(await store.city()).toBeUndefined();
    await store.putCity({ key: 'city', coins: 12 } as never);
    expect((await store.city())!.coins).toBe(12);
    expect((await store.dump()).city).toHaveLength(1);
  });
});

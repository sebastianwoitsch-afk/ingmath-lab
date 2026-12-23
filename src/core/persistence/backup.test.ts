import { describe, expect, it } from 'vitest';
import type { EpochMs, SkillId } from '../ids';
import { checksum, exportBackup, importBackup } from './backup';
import { createMemoryStore } from './memory-store';
import type { SkillStateRow } from './schema';

const row = (id: string, updatedAt: number, stability: number): SkillStateRow => ({
  skillId: id as SkillId,
  fsrs: { phase: 'review', stability, difficulty: 5, due: 0 as EpochMs, lastReview: 0 as EpochMs, reps: 1, lapses: 0, learningStep: 0 },
  unlockedAt: null,
  updatedAt: updatedAt as EpochMs,
});

describe('JSON-Backup', () => {
  it('Export → Import (replace) stellt alles wieder her', async () => {
    const a = createMemoryStore();
    await a.putSkillState(row('pr.x', 1, 3));
    await a.addBugEvents([{ patternId: 'core/root-of-sum' as never, attemptId: 't1' as never, skillIds: [], at: 5 as EpochMs }]);
    const file = await exportBackup(a, '2.0.0', { pr: '1.0.0' });
    expect(file.checksum).toMatch(/^sha256:[0-9a-f]{64}$/);

    const b = createMemoryStore();
    const res = await importBackup(b, JSON.stringify(file), 'replace');
    expect(res).toMatchObject({ ok: true, imported: { skillStates: 1, bugEvents: 1 } });
    expect((await b.skillStates())[0]!.fsrs.stability).toBe(3);
  });

  it('merge-newer behält pro Skill den jüngeren Stand', async () => {
    const a = createMemoryStore();
    await a.putSkillState(row('pr.x', 10, 99));
    const file = await exportBackup(a, '2.0.0', {});
    const b = createMemoryStore();
    await b.putSkillState(row('pr.x', 20, 1));
    await b.putSkillState(row('pr.y', 5, 2));
    await importBackup(b, JSON.stringify(file), 'merge-newer');
    const states = await b.skillStates();
    expect(states.find((s) => s.skillId === 'pr.x')!.fsrs.stability).toBe(1);
    expect(states).toHaveLength(2);
  });

  it('erkennt beschädigte, fremde und kaputte Dateien', async () => {
    const s = createMemoryStore();
    const file = await exportBackup(s, '2.0.0', {});
    const tampered = { ...file, data: { ...file.data, settings: [{ key: 'settings', value: {} }] } };
    expect(await importBackup(s, JSON.stringify(tampered), 'replace')).toMatchObject({ ok: false, reason: 'checksum-mismatch' });
    expect(await importBackup(s, '{"format":"anki"}', 'replace')).toMatchObject({ ok: false, reason: 'wrong-format' });
    expect(await importBackup(s, '{kaputt', 'replace')).toMatchObject({ ok: false, reason: 'invalid-json' });
    expect(await importBackup(s, JSON.stringify({ ...file, schemaVersion: 99 }), 'replace')).toMatchObject({ ok: false, reason: 'unsupported-version' });
  });

  it('Gesetzeskarten wandern mit; eine Version-1-Sicherung wird weiter eingelesen', async () => {
    const a = createMemoryStore();
    await a.putLawState({ lawId: 'pr/zero-exponent' as never, fsrs: row('x', 1, 4).fsrs, updatedAt: 3 as EpochMs, lastKind: 'complete' });
    const file = await exportBackup(a, '2.0.0', {});
    expect(file.schemaVersion).toBe(3);
    const b = createMemoryStore();
    expect(await importBackup(b, JSON.stringify(file), 'replace')).toMatchObject({ ok: true, imported: { lawStates: 1 } });
    expect((await b.lawStates())[0]!.lastKind).toBe('complete');

    // Phase-5-Sicherung: schemaVersion 1, ohne lawStates
    const { lawStates: _drop, ...v1data } = file.data;
    const v1 = { ...file, schemaVersion: 1, data: v1data, checksum: await checksum(JSON.stringify(v1data)) };
    const c = createMemoryStore();
    expect(await importBackup(c, JSON.stringify(v1), 'merge-newer')).toMatchObject({ ok: true, imported: { lawStates: 0 } });
  });

  it('die Rechenstadt wandert mit, beim Zusammenführen gewinnt der jüngere Spielstand', async () => {
    const town = (coins: number, updatedAt: number) => ({ key: 'city', v: 1, coins, updatedAt, accruedAt: 1, houses: {} }) as never;
    const a = createMemoryStore();
    await a.putCity(town(500, 10));
    const file = JSON.stringify(await exportBackup(a, '2.0.0', {}));
    const b = createMemoryStore();
    expect(await importBackup(b, file, 'replace')).toMatchObject({ ok: true, imported: { city: 1 } });
    expect((await b.city())!.coins).toBe(500);
    await b.putCity(town(900, 20));
    await importBackup(b, file, 'merge-newer');
    expect((await b.city())!.coins).toBe(900);
    await b.putCity(town(1, 5));
    await importBackup(b, file, 'merge-newer');
    expect((await b.city())!.coins).toBe(500);

    // Version-2-Sicherung: ohne Stadt, die vorhandene bleibt beim Zusammenführen stehen
    const raw = JSON.parse(file) as { data: Record<string, unknown> };
    const { city: _c, ...v2data } = raw.data;
    const v2 = { ...raw, schemaVersion: 2, data: v2data, checksum: await checksum(JSON.stringify(v2data)) };
    expect(await importBackup(b, JSON.stringify(v2), 'merge-newer')).toMatchObject({ ok: true, imported: { city: 1 } });
    const broken = { ...raw, data: { ...raw.data, city: [{ key: 'city' }] } };
    expect(await importBackup(b, JSON.stringify(broken), 'replace')).toMatchObject({ ok: false, reason: 'schema-violation' });
  });
});

import { describe, expect, it } from 'vitest';
import type { EpochMs, SkillId } from '@core/ids';
import { exportBackup, parseBackup } from '@core/persistence/backup';
import { createMemoryStore } from '@core/persistence/memory-store';
import type { SkillStateRow } from '@core/persistence/schema';
import type { ProgressStore } from '@core/persistence/store';
import { watchStore } from '@core/persistence/watch';
import { Autosave } from './autosave';
import { memoryPersistence, memoryTarget, type TargetPersistence } from './file-target';

const row = (id: string, updatedAt = 1): SkillStateRow => ({
  skillId: id as SkillId,
  fsrs: { phase: 'review', stability: 3, difficulty: 5, due: 0 as EpochMs, lastReview: 0 as EpochMs, reps: 1, lapses: 0, learningStep: 0 },
  unlockedAt: null,
  updatedAt: updatedAt as EpochMs,
});
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

function setup(opts: { persistence?: TargetPersistence; base?: ProgressStore; supported?: boolean } = {}) {
  const persistence = opts.persistence ?? memoryPersistence();
  let restored = 0;
  const holder: { a?: Autosave } = {};
  const store = watchStore(opts.base ?? createMemoryStore(), () => holder.a?.markDirty());
  const a = new Autosave({
    store,
    persistence,
    appVersion: 'test',
    modules: {},
    deviceLabel: () => 'PC',
    onRestored: async () => void restored++,
    supported: opts.supported ?? true,
    delayMs: 20,
  });
  holder.a = a;
  return { a, store, persistence, restored: () => restored };
}

/** Sicherung eines anderen Geräts mit gegebenen Skills und Zeitpunkt. */
async function foreignFile(skills: string[], at: number): Promise<string> {
  const s = createMemoryStore();
  for (const k of skills) await s.putSkillState(row(k, at));
  const f = await exportBackup(s, 'test', {}, { deviceId: 'other', deviceLabel: 'Handy' });
  return JSON.stringify({ ...f, exportedAt: new Date(at).toISOString() });
}

describe('Automatische Sicherung', () => {
  it('ohne Schnittstelle: Status unsupported, kein Schreiben', async () => {
    const { a, store } = setup({ supported: false });
    await a.init();
    await store.putSkillState(row('pr.a'));
    expect(a.current.status).toBe('unsupported');
  });

  it('leere Datei festlegen schreibt sofort eine gültige Sicherung mit Gerät', async () => {
    const { a, store } = setup();
    await a.init();
    await store.putSkillState(row('pr.a'));
    const t = memoryTarget();
    expect(await a.adopt(t)).toEqual({ kind: 'empty' });
    const parsed = await parseBackup(t.text!);
    expect(parsed.ok && parsed.file.data.skillStates.map((s) => s.skillId)).toEqual(['pr.a']);
    expect(parsed.ok && parsed.file.deviceLabel).toBe('PC');
    expect(a.current.status).toBe('ok');
  });

  it('bündelt mehrere Änderungen zu einem Schreiben und schreibt ohne Änderung nichts', async () => {
    const { a, store } = setup();
    await a.init();
    const t = memoryTarget();
    await a.adopt(t);
    const w0 = t.writes;
    await store.putSkillState(row('pr.a'));
    await store.putSkillState(row('pr.b'));
    expect(a.current.status).toBe('pending');
    await wait(60);
    expect(t.writes).toBe(w0 + 1);
    await a.flush();
    expect(t.writes).toBe(w0 + 1);
    const parsed = await parseBackup(t.text!);
    expect(parsed.ok && parsed.file.data.skillStates).toHaveLength(2);
  });

  it('leerer Stand überschreibt keine volle Datei (nach gelöschten Daten)', async () => {
    const persistence = memoryPersistence();
    const full = await foreignFile(['a', 'b', 'c', 'd', 'e', 'f'], Date.now() - 60_000);
    const t = memoryTarget('s.json', full);
    await persistence.saveTarget(t);
    await persistence.setMeta('lastSavedAt', Date.now() - 60_000);
    const { a, store } = setup({ persistence });
    await a.init();
    await store.putSettings({ ...(await store.settings()), theme: 'light' });
    await a.flush();
    expect(a.current.status).toBe('blocked');
    expect(t.text).toBe(full);
    await a.restore('replace');
    expect((await store.skillStates()).length).toBe(6);
  });

  it('erkennt beim Start einen neueren Stand eines anderen Geräts und führt zusammen', async () => {
    const persistence = memoryPersistence();
    const t = memoryTarget('s.json', await foreignFile(['pr.remote'], Date.now() + 60_000));
    await persistence.saveTarget(t);
    await persistence.setMeta('lastSavedAt', Date.now() - 60_000);
    const base = createMemoryStore();
    await base.putSkillState(row('pr.local'));
    const { a, store, restored } = setup({ persistence, base });
    await a.init();
    expect(a.current.newer).toMatchObject({ device: 'Handy', skills: 1 });
    await a.restore('merge-newer');
    expect((await store.skillStates()).map((s) => s.skillId).sort()).toEqual(['pr.local', 'pr.remote']);
    expect(restored()).toBe(1);
    expect(a.current.newer).toBeUndefined();
    const parsed = await parseBackup(t.text!);
    expect(parsed.ok && parsed.file.data.skillStates).toHaveLength(2);
    expect(a.current.canUndo).toBe(true);
    await a.undo();
    expect((await store.skillStates()).map((s) => s.skillId)).toEqual(['pr.local']);
  });

  it('führt einen zwischenzeitlich fremd geschriebenen Stand vor dem Schreiben zusammen', async () => {
    const { a, store } = setup();
    await a.init();
    const t = memoryTarget();
    await a.adopt(t);
    t.text = await foreignFile(['pr.remote'], Date.now() + 60_000);
    await store.putSkillState(row('pr.local'));
    await a.flush();
    const parsed = await parseBackup(t.text!);
    expect(parsed.ok && parsed.file.data.skillStates.map((s) => s.skillId).sort()).toEqual(['pr.local', 'pr.remote']);
    expect(a.current.status).toBe('ok');
  });

  it('beschädigte Datei wird nicht geladen', async () => {
    const { a, store } = setup();
    await a.init();
    const good = JSON.parse(await foreignFile(['pr.x'], Date.now())) as { data: { skillStates: { fsrs: { stability: number } }[] } };
    good.data.skillStates[0]!.fsrs.stability = 42;
    const t = memoryTarget('s.json', JSON.stringify(good));
    expect((await a.adopt(t)).kind).toBe('invalid');
    expect((await a.restore('replace')).ok).toBe(false);
    expect(await store.skillStates()).toHaveLength(0);
  });

  it('fehlende Erlaubnis pausiert und holt nach dem Erneuern nach', async () => {
    const { a, store } = setup();
    await a.init();
    const t = memoryTarget();
    await a.adopt(t);
    const w0 = t.writes;
    t.perm = 'prompt';
    await store.putSkillState(row('pr.a'));
    await a.flush();
    expect(a.current.status).toBe('paused');
    expect(t.writes).toBe(w0);
    await a.resume();
    expect(t.writes).toBe(w0 + 1);
    expect(a.current.status).toBe('ok');
  });

  it('Datei mit Inhalt: überschreiben oder zusammenführen nach Wahl', async () => {
    const { a, store } = setup();
    await a.init();
    await store.putSkillState(row('pr.local'));
    const t = memoryTarget('s.json', await foreignFile(['pr.remote'], Date.now() - 5000));
    const r = await a.adopt(t);
    expect(r).toMatchObject({ kind: 'has-content', file: { skills: 1 } });
    await a.resolveAdopt('overwrite');
    const parsed = await parseBackup(t.text!);
    expect(parsed.ok && parsed.file.data.skillStates.map((s) => s.skillId)).toEqual(['pr.local']);
  });

  it('Beenden vergisst die Datei', async () => {
    const { a, persistence } = setup();
    await a.init();
    await a.adopt(memoryTarget());
    await a.stop();
    expect(a.current.status).toBe('off');
    expect(await persistence.loadTarget()).toBeUndefined();
  });
});

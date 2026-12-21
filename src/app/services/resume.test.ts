import { beforeEach, describe, expect, it } from 'vitest';
import { clearSession, loadDraft, loadSession, saveDraft, saveSession } from './resume';

class MemoryStorage {
  private m = new Map<string, string>();
  getItem = (k: string) => this.m.get(k) ?? null;
  setItem = (k: string, v: string) => void this.m.set(k, v);
  removeItem = (k: string) => void this.m.delete(k);
}

describe('Sitzung fortsetzen', () => {
  beforeEach(() => {
    (globalThis as { localStorage?: unknown }).localStorage = new MemoryStorage();
  });
  const item = { skillId: 'eq.linear', generatorId: 'eq.linear', mode: 'scratchpad', difficulty: 2, reason: 'due' } as never;

  it('speichert Plan und Position, verwirft Fertiges und Altes', () => {
    saveSession({ items: [item, item, item], index: 1, results: [3] }, 1000);
    expect(loadSession(2000)?.index).toBe(1);
    expect(loadSession(1000 + 8 * 86_400_000)).toBeUndefined();
    saveSession({ items: [item], index: 1, results: [3] }, 1000);
    expect(loadSession(2000)).toBeUndefined();
  });

  it('Entwurf gehört genau zu einer Aufgabe', () => {
    saveDraft({ exerciseId: 'a', lines: ['2x=4'], current: 'x=' });
    expect(loadDraft('a')?.lines).toEqual(['2x=4']);
    expect(loadDraft('b')).toBeUndefined();
    clearSession();
    expect(loadDraft('a')).toBeUndefined();
  });

  it('ohne localStorage: kein Fehler, nur kein Fortsetzen', () => {
    (globalThis as { localStorage?: unknown }).localStorage = undefined;
    expect(() => saveSession({ items: [item], index: 0, results: [] })).not.toThrow();
    expect(loadSession()).toBeUndefined();
  });
});

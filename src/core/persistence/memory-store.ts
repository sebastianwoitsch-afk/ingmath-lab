import type { BackupFile, BugEventRow, ReviewLogRow, Settings } from './schema';
import { DEFAULT_SETTINGS, type ProgressStore } from './store';

type Data = { -readonly [K in keyof BackupFile['data']]: BackupFile['data'][K][number][] };

const clone = <T>(x: T): T => structuredClone(x);

export function createMemoryStore(): ProgressStore {
  let d: Data = { skillStates: [], reviewLogs: [], attempts: [], bugEvents: [], settings: [], lawStates: [], city: [] };
  let seq = 1;
  return {
    kind: 'memory',
    skillStates: async () => clone(d.skillStates),
    putSkillState: async (row) => {
      d.skillStates = [...d.skillStates.filter((r) => r.skillId !== row.skillId), clone(row)];
    },
    lawStates: async () => clone(d.lawStates),
    putLawState: async (row) => {
      d.lawStates = [...d.lawStates.filter((r) => r.lawId !== row.lawId), clone(row)];
    },
    addReviewLog: async (row: ReviewLogRow) => void d.reviewLogs.push({ ...clone(row), id: seq++ }),
    putAttempt: async (row) => {
      d.attempts = [...d.attempts.filter((a) => a.id !== row.id), clone(row)];
    },
    recentAttempts: async (limit) => clone([...d.attempts].sort((a, b) => b.startedAt - a.startedAt).slice(0, limit)),
    addBugEvents: async (rows: readonly BugEventRow[]) => void d.bugEvents.push(...rows.map((r) => ({ ...clone(r), id: seq++ }))),
    bugEvents: async () => clone(d.bugEvents),
    settings: async (): Promise<Settings> => clone(d.settings[0]?.value ?? DEFAULT_SETTINGS),
    putSettings: async (value) => {
      d.settings = [{ key: 'settings', value: clone(value) }];
    },
    city: async () => clone(d.city[0]),
    putCity: async (row) => {
      d.city = [clone(row)];
    },
    dump: async () => clone(d),
    replaceAll: async (data) => {
      d = clone({ ...data, lawStates: data.lawStates ?? [], city: data.city ?? [] }) as Data;
    },
  };
}

/**
 * Sicherungsdatei über die File System Access API (Chrome, Edge). Einzige Stelle, die die
 * Browser-Schnittstelle anfasst. Der Dateigriff und gerätelokale Angaben liegen in einer
 * eigenen kleinen IndexedDB („ingmath-meta“) – nicht im Lernstand und nicht in der Sicherung.
 */
import Dexie, { type Table } from 'dexie';

export type Permission = 'granted' | 'prompt' | 'denied';

/** Abstraktes Sicherungsziel – im Browser eine Datei, in Tests ein Speicher im Arbeitsspeicher. */
export interface BackupTarget {
  readonly name: string;
  permission(): Promise<Permission>;
  /** Fragt die Schreiberlaubnis an (nur nach einer Nutzeraktion möglich). */
  requestPermission(): Promise<boolean>;
  read(): Promise<string | undefined>;
  write(text: string): Promise<void>;
}

/** Gerätelokale Ablage: gewähltes Ziel und Merkwerte (letztes Schreiben, Geräte-ID). */
export interface TargetPersistence {
  loadTarget(): Promise<BackupTarget | undefined>;
  saveTarget(t: BackupTarget | undefined): Promise<void>;
  getMeta<T>(key: string): Promise<T | undefined>;
  setMeta(key: string, value: unknown): Promise<void>;
}

/* ---- Typen der Schnittstelle (noch nicht in allen TS-DOM-Bibliotheken) ---- */
interface FsHandle {
  readonly kind: 'file';
  readonly name: string;
  getFile(): Promise<File>;
  createWritable(): Promise<{ write(data: string): Promise<void>; close(): Promise<void> }>;
  queryPermission?(o: { mode: 'readwrite' }): Promise<PermissionState>;
  requestPermission?(o: { mode: 'readwrite' }): Promise<PermissionState>;
}
type PickerTypes = { description: string; accept: Record<string, string[]> }[];
interface FsWindow {
  showOpenFilePicker?(o: { types: PickerTypes; multiple: boolean; excludeAcceptAllOption?: boolean }): Promise<FsHandle[]>;
  showSaveFilePicker?(o: { suggestedName: string; types: PickerTypes }): Promise<FsHandle>;
}
const fsWindow = (): FsWindow => (typeof window === 'undefined' ? {} : (window as unknown as FsWindow));
const TYPES: PickerTypes = [{ description: 'IngMath-Lab-Sicherung', accept: { 'application/json': ['.json'] } }];
export const SUGGESTED_NAME = 'IngMath-Sicherung.json';

/** Kann dieser Browser in eine gewählte Datei schreiben? */
export const fileTargetSupported = (): boolean => typeof fsWindow().showOpenFilePicker === 'function';
/** Kann er eine neue Datei anlegen (am PC ja; unter Android nicht immer zuverlässig)? */
export const canCreateFile = (): boolean => typeof fsWindow().showSaveFilePicker === 'function';

export function handleTarget(h: FsHandle): BackupTarget & { readonly handle: FsHandle } {
  const perm = async (fn?: (o: { mode: 'readwrite' }) => Promise<PermissionState>): Promise<Permission> => (fn ? ((await fn.call(h, { mode: 'readwrite' })) as Permission) : 'granted');
  return {
    handle: h,
    name: h.name,
    permission: () => perm(h.queryPermission),
    requestPermission: async () => (await perm(h.requestPermission)) === 'granted',
    read: async () => {
      const text = await (await h.getFile()).text();
      return text.trim() ? text : undefined;
    },
    // createWritable schreibt in eine Kopie und ersetzt die Datei erst bei close()
    write: async (text) => {
      const w = await h.createWritable();
      await w.write(text);
      await w.close();
    },
  };
}

/** Öffnet den Speichern-Dialog für eine neue Sicherungsdatei; undefined bei Abbruch. */
export async function pickNewFile(): Promise<BackupTarget | undefined> {
  try {
    const h = await fsWindow().showSaveFilePicker?.({ suggestedName: SUGGESTED_NAME, types: TYPES });
    return h ? handleTarget(h) : undefined;
  } catch {
    return undefined;
  }
}

/** Öffnet den Dialog für eine vorhandene Datei und fragt die Schreiberlaubnis an. */
export async function pickExistingFile(): Promise<BackupTarget | undefined> {
  try {
    const [h] = (await fsWindow().showOpenFilePicker?.({ types: TYPES, multiple: false })) ?? [];
    if (!h) return undefined;
    const t = handleTarget(h);
    if ((await t.permission()) !== 'granted') await t.requestPermission();
    return t;
  } catch {
    return undefined;
  }
}

class MetaDb extends Dexie {
  kv!: Table<{ key: string; value: unknown }, string>;
  constructor() {
    super('ingmath-meta');
    this.version(1).stores({ kv: 'key' });
  }
}

/** Ablage in IndexedDB; ohne IndexedDB nur im Arbeitsspeicher. */
export function browserPersistence(): TargetPersistence {
  const mem = new Map<string, unknown>();
  let db: MetaDb | undefined;
  try {
    if (typeof indexedDB !== 'undefined') db = new MetaDb();
  } catch {
    db = undefined;
  }
  const get = async <T,>(key: string): Promise<T | undefined> => {
    try {
      return db ? ((await db.kv.get(key))?.value as T | undefined) : (mem.get(key) as T | undefined);
    } catch {
      return mem.get(key) as T | undefined;
    }
  };
  const set = async (key: string, value: unknown): Promise<void> => {
    mem.set(key, value);
    try {
      if (db) await (value === undefined ? db.kv.delete(key) : db.kv.put({ key, value }));
    } catch {
      /* Arbeitsspeicher genügt */
    }
  };
  return {
    loadTarget: async () => {
      const h = await get<FsHandle>('handle');
      return h && typeof h.getFile === 'function' ? handleTarget(h) : undefined;
    },
    saveTarget: (t) => set('handle', t && 'handle' in t ? (t as { handle: FsHandle }).handle : undefined),
    getMeta: get,
    setMeta: set,
  };
}

/** Ziel und Ablage im Arbeitsspeicher – für Tests. */
export function memoryTarget(name = 'test.json', initial?: string): BackupTarget & { text: string | undefined; perm: Permission; writes: number } {
  const t = {
    name,
    text: initial,
    perm: 'granted' as Permission,
    writes: 0,
    permission: async () => t.perm,
    requestPermission: async () => {
      t.perm = 'granted';
      return true;
    },
    read: async () => t.text,
    write: async (s: string) => {
      t.text = s;
      t.writes++;
    },
  };
  return t;
}

export function memoryPersistence(): TargetPersistence {
  let target: BackupTarget | undefined;
  const meta = new Map<string, unknown>();
  return {
    loadTarget: async () => target,
    saveTarget: async (t) => void (target = t),
    getMeta: async <T,>(k: string) => meta.get(k) as T | undefined,
    setMeta: async (k, v) => void meta.set(k, v),
  };
}

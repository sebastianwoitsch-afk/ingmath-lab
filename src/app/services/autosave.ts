/**
 * Automatische Sicherung in eine Datei: merkt Änderungen, bündelt sie, schreibt die Sicherung
 * und stellt sie wieder her. Schutzregeln: kein leerer Stand überschreibt einen vollen, ein
 * fremder neuerer Stand wird vor dem Schreiben zusammengeführt, beschädigte Dateien werden
 * nicht geladen, nach dem Schreiben wird nachgelesen, und vor dem Wiederherstellen bleibt der
 * bisherige Stand für „Rückgängig“ erhalten.
 */
import { backupSize, exportBackup, importBackup, parseBackup } from '@core/persistence/backup';
import type { BackupFile, ImportStrategy } from '@core/persistence/schema';
import type { ProgressStore } from '@core/persistence/store';
import type { BackupTarget, TargetPersistence } from './file-target';

export type AutosaveStatus =
  | 'unsupported' // Browser kann nicht in Dateien schreiben
  | 'off' // keine Datei festgelegt
  | 'ok' // aktuell
  | 'pending' // Änderungen warten
  | 'saving'
  | 'paused' // Schreiberlaubnis fehlt
  | 'blocked' // Datei enthält deutlich mehr Fortschritt als dieses Gerät
  | 'error';

export interface FileInfo {
  readonly at: number;
  readonly device?: string;
  readonly skills: number;
  readonly size: number;
}

export interface AutosaveState {
  readonly status: AutosaveStatus;
  readonly fileName?: string;
  readonly lastSavedAt?: number;
  /** Beim Start gefundener neuerer Stand in der Datei (Frage an dich). */
  readonly newer?: FileInfo;
  readonly message?: string;
  readonly canUndo: boolean;
}

export interface AutosaveDeps {
  readonly store: ProgressStore;
  readonly persistence: TargetPersistence;
  readonly appVersion: string;
  readonly modules: Record<string, string>;
  readonly deviceLabel: () => string;
  /** Nach einer Änderung des Lernstands durch Wiederherstellen (App neu laden). */
  readonly onRestored: () => Promise<void>;
  readonly supported: boolean;
  readonly delayMs?: number;
  readonly now?: () => number;
}

const META_SAVED = 'lastSavedAt';
const META_DEVICE = 'deviceId';
/** Toleranz für Zeitvergleiche zwischen Datei und eigenem Merkwert. */
const SLACK_MS = 1000;

const info = (f: BackupFile): FileInfo => ({
  at: Date.parse(f.exportedAt),
  ...(f.deviceLabel ? { device: f.deviceLabel } : {}),
  skills: f.data.skillStates.length,
  size: backupSize(f.data),
});

export type AdoptResult = { readonly kind: 'empty' } | { readonly kind: 'has-content'; readonly file: FileInfo } | { readonly kind: 'invalid'; readonly detail: string };

export class Autosave {
  private state: AutosaveState;
  private target: BackupTarget | undefined;
  private dirty = false;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private internal = 0;
  private running: Promise<void> | undefined;
  private undoData: BackupFile['data'] | undefined;
  private deviceId = '';
  private readonly listeners = new Set<(s: AutosaveState) => void>();
  private readonly delay: number;
  private readonly now: () => number;

  constructor(private readonly d: AutosaveDeps) {
    this.delay = d.delayMs ?? 30_000;
    this.now = d.now ?? Date.now;
    this.state = { status: d.supported ? 'off' : 'unsupported', canUndo: false };
  }

  get current(): AutosaveState {
    return this.state;
  }

  subscribe(fn: (s: AutosaveState) => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private set(patch: Partial<AutosaveState>): void {
    this.state = { ...this.state, ...patch, canUndo: !!this.undoData };
    for (const l of this.listeners) l(this.state);
  }

  /** Beim Start: gespeichertes Ziel laden, Erlaubnis prüfen, nach neuerem Stand sehen. */
  async init(): Promise<void> {
    this.deviceId = (await this.d.persistence.getMeta<string>(META_DEVICE)) ?? '';
    if (!this.deviceId) {
      this.deviceId = `d${this.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
      await this.d.persistence.setMeta(META_DEVICE, this.deviceId);
    }
    if (!this.d.supported) return;
    const t = await this.d.persistence.loadTarget();
    const last = await this.d.persistence.getMeta<number>(META_SAVED);
    if (!t) return;
    this.target = t;
    this.set({ fileName: t.name, ...(last ? { lastSavedAt: last } : {}) });
    if ((await this.safe(() => t.permission())) !== 'granted') return this.set({ status: 'paused' });
    this.set({ status: 'ok' });
    await this.checkNewer();
  }

  /** Vom beobachteten Speicher bei jedem Schreiben aufgerufen. */
  markDirty(): void {
    if (this.internal > 0) return;
    this.dirty = true;
    if (!this.target) return;
    if (this.state.status === 'ok') this.set({ status: 'pending' });
    if (!this.timer) this.timer = setTimeout(() => void this.flush(), this.delay);
  }

  /** Sofort sichern, wenn etwas wartet (Sitzungsende, App verlassen) – oder immer (force). */
  async flush(force = false): Promise<void> {
    if (this.timer) clearTimeout(this.timer);
    this.timer = undefined;
    if (!this.target || (!this.dirty && !force)) return;
    if (this.running) {
      await this.running;
      if (!this.dirty && !force) return;
    }
    this.running = this.write(false).finally(() => (this.running = undefined));
    await this.running;
  }

  private async write(allowShrink: boolean): Promise<void> {
    const t = this.target;
    if (!t) return;
    if ((await this.safe(() => t.permission())) !== 'granted') return this.set({ status: 'paused' });
    this.set({ status: 'saving' });
    try {
      this.dirty = false;
      const text = await t.read();
      if (text) {
        const parsed = await parseBackup(text);
        if (parsed.ok) {
          const fileAt = Date.parse(parsed.file.exportedAt);
          const last = (await this.d.persistence.getMeta<number>(META_SAVED)) ?? 0;
          // Ein anderes Gerät hat inzwischen geschrieben → erst zusammenführen
          if (last && fileAt > last + SLACK_MS && parsed.file.deviceId !== this.deviceId) {
            await this.internally(() => importBackup(this.d.store, text, 'merge-newer'));
            await this.d.onRestored();
          }
          const local = await this.d.store.dump();
          const fileSize = backupSize(parsed.file.data);
          const shrinks = backupSize(local) < fileSize / 2 && fileSize >= 5;
          if (!allowShrink && shrinks && (!last || (parsed.file.data.skillStates.length > 0 && local.skillStates.length === 0))) {
            this.dirty = true;
            return this.set({ status: 'blocked', newer: info(parsed.file), message: 'Die Datei enthält deutlich mehr Fortschritt als dieses Gerät.' });
          }
        }
      }
      const file = await exportBackup(this.d.store, this.d.appVersion, this.d.modules, { deviceId: this.deviceId, deviceLabel: this.d.deviceLabel() });
      const out = JSON.stringify(file);
      await t.write(out);
      if ((await t.read()) !== out) throw new Error('Nachlesen ergab einen anderen Inhalt');
      const at = Date.parse(file.exportedAt);
      await this.d.persistence.setMeta(META_SAVED, at);
      const { newer: _n, message: _m, ...rest } = this.state;
      this.state = rest as AutosaveState;
      this.set({ status: this.dirty ? 'pending' : 'ok', lastSavedAt: at });
    } catch (e) {
      this.dirty = true;
      this.set({ status: 'error', message: e instanceof Error ? e.message : 'Schreiben fehlgeschlagen' });
    }
  }

  /** Liest die Datei; ist sie neuer als das letzte eigene Schreiben, wird gefragt. */
  async checkNewer(): Promise<void> {
    const t = this.target;
    if (!t) return;
    const text = await this.safe(() => t.read());
    if (!text) return;
    const parsed = await parseBackup(text);
    if (!parsed.ok) return this.set({ status: 'error', message: `Sicherungsdatei unlesbar: ${parsed.detail}` });
    const last = (await this.d.persistence.getMeta<number>(META_SAVED)) ?? 0;
    const at = Date.parse(parsed.file.exportedAt);
    if (at > last + SLACK_MS) this.set({ newer: info(parsed.file) });
  }

  /**
   * Neues Ziel übernehmen. Ist die Datei leer, wird sofort gesichert; hat sie Inhalt, entscheidest
   * du danach mit `resolveAdopt` (zusammenführen oder überschreiben).
   */
  async adopt(t: BackupTarget): Promise<AdoptResult> {
    this.target = t;
    await this.d.persistence.saveTarget(t);
    await this.d.persistence.setMeta(META_SAVED, undefined);
    const { lastSavedAt: _l, newer: _n, message: _m, ...rest } = this.state;
    this.state = rest as AutosaveState;
    this.set({ fileName: t.name, status: 'ok' });
    const text = await this.safe(() => t.read());
    if (!text) {
      await this.write(true);
      return { kind: 'empty' };
    }
    const parsed = await parseBackup(text);
    if (!parsed.ok) {
      this.set({ status: 'error', message: `Datei ist keine gültige Sicherung: ${parsed.detail}` });
      return { kind: 'invalid', detail: parsed.detail };
    }
    this.set({ status: 'pending' });
    return { kind: 'has-content', file: info(parsed.file) };
  }

  /** Nach `adopt` mit Inhalt: 'merge' = Stand laden und zusammenführen, 'overwrite' = dieses Gerät gewinnt. */
  async resolveAdopt(choice: 'merge' | 'replace' | 'overwrite'): Promise<void> {
    if (choice === 'overwrite') return this.write(true);
    await this.restore(choice === 'merge' ? 'merge-newer' : 'replace');
  }

  /** Stand aus der Datei übernehmen; der bisherige Stand bleibt für „Rückgängig“. */
  async restore(strategy: ImportStrategy): Promise<{ ok: boolean; detail?: string }> {
    const t = this.target;
    if (!t) return { ok: false, detail: 'Keine Sicherungsdatei festgelegt.' };
    const text = await this.safe(() => t.read());
    if (!text) return { ok: false, detail: 'Die Sicherungsdatei ist leer.' };
    this.undoData = await this.d.store.dump();
    const res = await this.internally(() => importBackup(this.d.store, text, strategy));
    if (!res.ok) {
      this.undoData = undefined;
      this.set({ status: 'error', message: res.detail });
      return { ok: false, detail: res.detail };
    }
    const parsed = await parseBackup(text);
    if (parsed.ok) await this.d.persistence.setMeta(META_SAVED, Date.parse(parsed.file.exportedAt));
    await this.d.onRestored();
    const { newer: _n, message: _m, ...rest } = this.state;
    this.state = rest as AutosaveState;
    this.set({ status: 'ok' });
    // Beim Zusammenführen kann der Stand mehr enthalten als die Datei → zurückschreiben
    if (strategy === 'merge-newer') {
      this.dirty = true;
      await this.write(true);
    }
    return { ok: true };
  }

  /** Frage nach neuerem Stand ablehnen: Datei gilt als gesehen, dieses Gerät schreibt weiter. */
  async dismissNewer(): Promise<void> {
    if (this.state.newer) await this.d.persistence.setMeta(META_SAVED, this.state.newer.at);
    const { newer: _n, ...rest } = this.state;
    this.state = rest as AutosaveState;
    this.set({ status: this.dirty ? 'pending' : 'ok' });
  }

  /** Bei „blocked“: trotzdem mit diesem Gerät überschreiben. */
  async overwrite(): Promise<void> {
    await this.write(true);
  }

  async undo(): Promise<void> {
    if (!this.undoData) return;
    const data = this.undoData;
    this.undoData = undefined;
    await this.internally(() => this.d.store.replaceAll(data));
    await this.d.onRestored();
    this.dirty = true;
    await this.write(true);
  }

  /** Schreiberlaubnis erneuern (nach Nutzeraktion), dann nachsehen und nachsichern. */
  async resume(): Promise<void> {
    const t = this.target;
    if (!t) return;
    if (!(await this.safe(() => t.requestPermission()))) return this.set({ status: 'paused' });
    this.set({ status: this.dirty ? 'pending' : 'ok' });
    await this.checkNewer();
    if (!this.state.newer) await this.flush(true);
  }

  async stop(): Promise<void> {
    if (this.timer) clearTimeout(this.timer);
    this.timer = undefined;
    this.target = undefined;
    await this.d.persistence.saveTarget(undefined);
    await this.d.persistence.setMeta(META_SAVED, undefined);
    this.state = { status: this.d.supported ? 'off' : 'unsupported', canUndo: !!this.undoData };
    this.set({});
  }

  private async internally<T>(fn: () => Promise<T>): Promise<T> {
    this.internal++;
    try {
      return await fn();
    } finally {
      this.internal--;
    }
  }

  private async safe<T>(fn: () => Promise<T>): Promise<T | undefined> {
    try {
      return await fn();
    } catch {
      return undefined;
    }
  }
}

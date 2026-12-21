/** App-weiter Zustand: Speicher, FSRS-Zustände, Einstellungen. */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { BugPatternId, EpochMs, SkillId } from '@core/ids';
import { DEFAULT_FSRS_PARAMETERS } from '@core/learning/fsrs/params';
import { createScheduler, type Scheduler } from '@core/learning/fsrs/scheduler';
import type { FSRSState } from '@core/learning/types';
import { openStore } from '@core/persistence/dexie-store';
import type { LawStateRow, Settings } from '@core/persistence/schema';
import { DEFAULT_SETTINGS, type ProgressStore } from '@core/persistence/store';
import { watchStore } from '@core/persistence/watch';
import { registry } from './registry';
import { emitStoreWrite } from './services/store-events';
import { reconcileContent } from './services/tracks';

export interface AppState {
  readonly ready: boolean;
  readonly store: ProgressStore | undefined;
  readonly scheduler: Scheduler;
  readonly states: ReadonlyMap<SkillId, FSRSState>;
  readonly bugEvents: readonly { patternId: BugPatternId; at: EpochMs }[];
  readonly settings: Settings;
  readonly lawStates: readonly LawStateRow[];
  reload(): Promise<void>;
  saveSettings(s: Settings): Promise<void>;
}

const Ctx = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [store, setStore] = useState<ProgressStore>();
  const [states, setStates] = useState<ReadonlyMap<SkillId, FSRSState>>(new Map());
  const [bugEvents, setBugEvents] = useState<AppState['bugEvents']>([]);
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [lawStates, setLawStates] = useState<readonly LawStateRow[]>([]);

  const scheduler = useMemo(
    () => createScheduler({ ...DEFAULT_FSRS_PARAMETERS, requestRetention: settings.requestRetention }),
    [settings.requestRetention],
  );

  const reload = useCallback(async () => {
    if (!store) return;
    const [rows, events, s, laws] = await Promise.all([store.skillStates(), store.bugEvents(), store.settings(), store.lawStates()]);
    setLawStates(laws);
    setStates(new Map(rows.map((r) => [r.skillId, r.fsrs])));
    setBugEvents(events);
    // Lerninhalte abgleichen: erster Start → Umrechnung „Nur Abiturstoff“; neue Skills → „Test“
    const next = reconcileContent(s, registry.allSkills());
    if (next) await store.putSettings(next);
    setSettings(next ?? s);
  }, [store]);

  useEffect(() => {
    void openStore().then((s) => setStore(watchStore(s, emitStoreWrite)));
    // Browser bitten, die Daten nicht bei Speichermangel zu löschen
    void navigator.storage?.persist?.().catch(() => undefined);
  }, []);
  useEffect(() => {
    void reload();
  }, [reload]);

  useEffect(() => {
    const prefersLight = window.matchMedia?.('(prefers-color-scheme: light)').matches;
    const light = settings.theme === 'light' || (settings.theme === 'system' && prefersLight);
    document.documentElement.classList.toggle('light', light);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', light ? '#f6f8fb' : '#0b0f14');
  }, [settings.theme]);

  const saveSettings = useCallback(
    async (s: Settings) => {
      setSettings(s);
      await store?.putSettings(s);
    },
    [store],
  );

  const value: AppState = { ready: !!store, store, scheduler, states, bugEvents, settings, lawStates, reload, saveSettings };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp(): AppState {
  const v = useContext(Ctx);
  if (!v) throw new Error('useApp außerhalb von AppProvider');
  return v;
}

export const nowMs = (): EpochMs => Date.now() as EpochMs;

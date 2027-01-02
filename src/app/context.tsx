/** App-weiter Zustand: Speicher, FSRS-Zustände, Einstellungen. */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { accrue, checkMilestones, creditAges, moveIn, newCity, type CityState, type CityWorld, type Milestone } from '@core/city';
import type { BugPatternId, EpochMs, SkillId } from '@core/ids';
import { DEFAULT_FSRS_PARAMETERS } from '@core/learning/fsrs/params';
import { EMPTY_FIELD, type FieldProgress } from '@core/learning/field';
import { createScheduler, type Scheduler } from '@core/learning/fsrs/scheduler';
import type { FSRSState } from '@core/learning/types';
import { openStore } from '@core/persistence/dexie-store';
import type { LawStateRow, Settings } from '@core/persistence/schema';
import { DEFAULT_SETTINGS, type ProgressStore } from '@core/persistence/store';
import { watchStore } from '@core/persistence/watch';
import { registry } from './registry';
import { cityWorld } from './services/city';
import { seedField } from './services/field';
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
  /** Rechenstadt; fehlt, bis die Stadt zum ersten Mal geöffnet wurde. */
  readonly city: CityState | undefined;
  readonly cityWorld: CityWorld;
  /** Neuester Stand der Stadt, auch direkt nach `updateCity` im selben Durchgang. */
  cityNow(): CityState | undefined;
  /** Gründet die Stadt aus dem Lernstand (nur, wenn es noch keine gibt). */
  foundCity(): Promise<void>;
  /**
   * Einzige Stelle, die die Stadt ändert: arbeitet immer auf dem neuesten Stand, prüft danach
   * die Meilensteine und speichert. Ohne Stadt passiert nichts.
   */
  updateCity(change: (c: CityState, world: CityWorld, now: EpochMs) => CityState, stageDone?: boolean): Promise<readonly Milestone[]>;
  reload(): Promise<void>;
  saveSettings(s: Settings): Promise<void>;
  /** Einzige Stelle, die den Stand der Lernfelder ändert; Wappen werden gleich mitgeprüft. */
  updateField(change: (f: FieldProgress) => FieldProgress): Promise<readonly Milestone[]>;
}

const Ctx = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [store, setStore] = useState<ProgressStore>();
  const [states, setStates] = useState<ReadonlyMap<SkillId, FSRSState>>(new Map());
  const [bugEvents, setBugEvents] = useState<AppState['bugEvents']>([]);
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [lawStates, setLawStates] = useState<readonly LawStateRow[]>([]);
  const [city, setCity] = useState<CityState>();
  // Neuester Stand für aufeinanderfolgende Änderungen innerhalb desselben Render-Durchgangs
  const live = useRef<{ states: ReadonlyMap<SkillId, FSRSState>; settings: Settings; city: CityState | undefined }>({ states: new Map(), settings: DEFAULT_SETTINGS, city: undefined });

  const scheduler = useMemo(
    () => createScheduler({ ...DEFAULT_FSRS_PARAMETERS, requestRetention: settings.requestRetention }),
    [settings.requestRetention],
  );

  const reload = useCallback(async () => {
    if (!store) return;
    const [rows, events, s, laws, town] = await Promise.all([store.skillStates(), store.bugEvents(), store.settings(), store.lawStates(), store.city()]);
    setLawStates(laws);
    const map = new Map(rows.map((r) => [r.skillId, r.fsrs]));
    setStates(map);
    setBugEvents(events);
    // Lerninhalte abgleichen: erster Start → Umrechnung „Nur Abiturstoff“; neue Skills → „Test“
    const synced = reconcileContent(s, registry.allSkills()) ?? s;
    const withField = synced.field ? synced : { ...synced, field: seedField(await store.recentAttempts(5000), town) };
    const next = withField === s ? undefined : withField;
    if (next) await store.putSettings(next);
    setSettings(next ?? s);
    setCity(town);
    live.current = { states: map, settings: next ?? s, city: town };
  }, [store]);

  const putCity = useCallback(
    async (c: CityState) => {
      const saved = { ...c, updatedAt: Date.now() as EpochMs };
      live.current.city = saved;
      setCity(saved);
      await store?.putCity(saved);
    },
    [store],
  );
  const foundCity = useCallback(async () => {
    if (!store || live.current.city) return;
    if (await store.city()) return void (await reload()); // schon gegründet, nur noch nicht geladen
    const world = cityWorld(live.current.settings, live.current.states);
    await putCity(checkMilestones(newCity(world, Date.now()), world, Date.now()).city);
  }, [store, putCity, reload]);
  const updateCity = useCallback<AppState['updateCity']>(
    async (change, stageDone = false) => {
      const cur = live.current.city;
      if (!cur) return [];
      const now = Date.now() as EpochMs;
      const world = cityWorld(live.current.settings, live.current.states);
      const { city: next, reached } = checkMilestones(moveIn(creditAges(change(cur, world, now)).city, world, now), world, now, stageDone);
      if (next !== cur) await putCity(next);
      return reached;
    },
    [putCity],
  );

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
    async (asked: Settings) => {
      const old = live.current.settings;
      // Der Lernfeld-Stand gehört `updateField`; ein älterer Stand aus einer Ansicht darf ihn nicht überschreiben
      const s: Settings = old.field ? { ...asked, field: old.field } : asked;
      // Ändert sich, was täglich geübt wird, zählt die Zeit davor noch mit dem alten Stand
      if (live.current.city && (s.skillStatus !== old.skillStatus || s.accepted !== old.accepted)) await putCity(accrue(live.current.city, cityWorld(old, live.current.states), Date.now()));
      live.current.settings = s;
      setSettings(s);
      await store?.putSettings(s);
    },
    [store, putCity],
  );

  const updateField = useCallback<AppState['updateField']>(
    async (change) => {
      const old = live.current.settings;
      const field = change(old.field ?? EMPTY_FIELD);
      if (field === old.field) return [];
      const next = { ...old, field };
      live.current.settings = next;
      setSettings(next);
      await store?.putSettings(next);
      return updateCity((c) => c);
    },
    [store, updateCity],
  );

  const cityNow = useCallback(() => live.current.city, []);
  const world = useMemo(() => cityWorld(settings, states), [settings, states]);
  const value: AppState = { ready: !!store, store, scheduler, states, bugEvents, settings, lawStates, city, cityWorld: world, cityNow, foundCity, updateCity, reload, saveSettings, updateField };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp(): AppState {
  const v = useContext(Ctx);
  if (!v) throw new Error('useApp außerhalb von AppProvider');
  return v;
}

export const nowMs = (): EpochMs => Date.now() as EpochMs;

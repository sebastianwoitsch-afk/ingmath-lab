/**
 * Stellt die automatische Sicherung der Oberfläche bereit: Zustand, Aktionen und die Auslöser
 * „App verlassen“ (visibilitychange/pagehide). Sitzungsende ruft `flush` aus App.tsx auf.
 */
import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useApp } from './context';
import { APP_VERSION, registry } from './registry';
import { Autosave, type AutosaveState } from './services/autosave';
import { browserPersistence, fileTargetSupported } from './services/file-target';
import { onStoreWrite } from './services/store-events';

export interface AutosaveApi {
  readonly state: AutosaveState;
  readonly ctl: Autosave | undefined;
}

const Ctx = createContext<AutosaveApi>({ state: { status: 'off', canUndo: false }, ctl: undefined });

/** Gerätename: Einstellung, sonst „Handy“ oder „PC“. */
export function autoDeviceLabel(): string {
  const nav = typeof navigator === 'undefined' ? undefined : navigator;
  const mobile = (nav as { userAgentData?: { mobile?: boolean } } | undefined)?.userAgentData?.mobile ?? /Android|iPhone|iPad|Mobile/i.test(nav?.userAgent ?? '');
  return mobile ? 'Handy' : 'PC';
}

export function AutosaveProvider({ children }: { children: ReactNode }) {
  const { store, reload, settings } = useApp();
  const label = useRef(settings.deviceLabel);
  label.current = settings.deviceLabel;
  const reloadRef = useRef(reload);
  reloadRef.current = reload;

  const ctl = useMemo(
    () =>
      store
        ? new Autosave({
            store,
            persistence: browserPersistence(),
            appVersion: APP_VERSION,
            modules: Object.fromEntries(registry.modules().map((m) => [m.manifest.id, m.manifest.version])),
            deviceLabel: () => label.current?.trim() || autoDeviceLabel(),
            onRestored: () => reloadRef.current(),
            supported: fileTargetSupported(),
          })
        : undefined,
    [store],
  );
  const [state, setState] = useState<AutosaveState>(() => ({ status: fileTargetSupported() ? 'off' : 'unsupported', canUndo: false }));

  useEffect(() => {
    if (!ctl) return;
    const unsub = ctl.subscribe(setState);
    const unWrite = onStoreWrite(() => ctl.markDirty());
    void ctl.init().then(() => setState(ctl.current));
    const leave = () => void ctl.flush();
    const vis = () => document.visibilityState === 'hidden' && leave();
    document.addEventListener('visibilitychange', vis);
    window.addEventListener('pagehide', leave);
    return () => {
      unsub();
      unWrite();
      document.removeEventListener('visibilitychange', vis);
      window.removeEventListener('pagehide', leave);
    };
  }, [ctl]);

  const api = useMemo(() => ({ state, ctl }), [state, ctl]);
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export const useAutosave = (): AutosaveApi => useContext(Ctx);

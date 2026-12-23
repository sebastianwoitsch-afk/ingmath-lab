/**
 * Service Worker nur im PWA-Build und nur in sicheren Kontexten (https/localhost).
 * Die Einzeldatei-Version (file://, Artefakt-Vorschau) läuft ohne SW.
 *
 * Aktualisieren: Der neue Service Worker übernimmt sofort (skipWaiting + clientsClaim, vite.config.ts),
 * auch wenn noch ein alter Tab offen ist. Die offene Seite läuft aber noch mit dem alten Code –
 * deshalb meldet `onUpdateReady`, dass ein Neuladen die neue Version bringt.
 */
const active = (): boolean => import.meta.env.MODE !== 'single' && !import.meta.env.DEV && 'serviceWorker' in navigator && window.isSecureContext;

/** Beim Zurückkehren in die App höchstens alle 10 Minuten nachsehen. */
const RECHECK_MS = 10 * 60_000;

let ready = false;
let lastCheck = 0;
const listeners = new Set<() => void>();

export const updateReady = (): boolean => ready;
export function onUpdateReady(f: () => void): () => void {
  listeners.add(f);
  return () => listeners.delete(f);
}

export function registerServiceWorker(): void {
  if (!active()) return;
  const sw = navigator.serviceWorker;
  // Beim allerersten Besuch gibt es noch keinen Vorgänger: Dann ist die Seite schon aktuell.
  let hadController = !!sw.controller;
  sw.addEventListener('controllerchange', () => {
    if (hadController) {
      ready = true;
      listeners.forEach((f) => f());
    }
    hadController = true;
  });
  const register = () => {
    lastCheck = Date.now();
    sw.register('./sw.js', { updateViaCache: 'none' }).catch(() => {
      /* offline-Cache optional – App funktioniert auch ohne */
    });
  };
  if (document.readyState === 'complete') register();
  else window.addEventListener('load', register);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && Date.now() - lastCheck > RECHECK_MS) void checkForUpdate();
  });
}

export type UpdateCheck = 'latest' | 'found' | 'offline' | 'unsupported';

/** Jetzt nachsehen. `found` heißt: wird geladen, danach meldet sich `onUpdateReady`. */
export async function checkForUpdate(): Promise<UpdateCheck> {
  if (!active()) return 'unsupported';
  if (ready) return 'found';
  try {
    const reg = await navigator.serviceWorker.getRegistration();
    if (!reg) return 'unsupported';
    lastCheck = Date.now();
    await reg.update();
    return reg.installing || reg.waiting || ready ? 'found' : 'latest';
  } catch {
    return 'offline';
  }
}

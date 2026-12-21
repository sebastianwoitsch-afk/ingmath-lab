/**
 * Service Worker nur im PWA-Build und nur in sicheren Kontexten (https/localhost).
 * Die Einzeldatei-Version (file://, Artefakt-Vorschau) läuft ohne SW.
 */
export function registerServiceWorker(): void {
  if (import.meta.env.MODE === 'single' || import.meta.env.DEV) return;
  if (!('serviceWorker' in navigator) || !window.isSecureContext) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      /* offline-Cache optional – App funktioniert auch ohne */
    });
  });
}

/** „Neue Version ist da“: Die Seite lädt erst neu, wenn man es antippt – nie mitten in einer Aufgabe. */
import { useState, useSyncExternalStore } from 'react';
import { useAutosave } from '../../app/autosave-context';
import { checkForUpdate, onUpdateReady, updateReady, type UpdateCheck } from '../../pwa/register';
import { Button } from '../primitives';

const useUpdateReady = (): boolean => useSyncExternalStore(onUpdateReady, updateReady);

export function UpdateBanner() {
  const ready = useUpdateReady();
  const { ctl } = useAutosave();
  const [busy, setBusy] = useState(false);
  if (!ready) return null;
  const reload = async () => {
    setBusy(true);
    try {
      await ctl?.flush();
    } catch {
      /* Der Lernstand liegt im Browser, die Sicherungsdatei folgt beim nächsten Mal */
    }
    window.location.reload();
  };
  return (
    <div className="sticky top-0 z-20 px-4 pt-2" data-testid="update-banner" role="status">
      <div className="flex items-center justify-between gap-3 rounded-2xl border border-accent/50 bg-surface p-3 shadow-lg">
        <p className="text-sm">
          <span className="font-semibold">Neue Version ist da.</span> Dein Lernstand bleibt.
        </p>
        <Button className="!min-h-10 shrink-0 !py-1 text-sm" disabled={busy} onClick={() => void reload()}>
          Jetzt laden
        </Button>
      </div>
    </div>
  );
}

const RESULT: Record<UpdateCheck, string> = {
  latest: 'Du hast die neueste Version.',
  found: 'Neue Version gefunden. Sobald sie geladen ist, erscheint oben „Jetzt laden“.',
  offline: 'Keine Verbindung. Versuch es mit Internet noch einmal.',
  unsupported: 'Diese Fassung aktualisiert sich nicht selbst. Neu wird sie nur über die App-Seite oder eine neue Datei.',
};

/** Knopf in den Einstellungen. */
export function UpdateCheckButton() {
  const [msg, setMsg] = useState<string>();
  const [busy, setBusy] = useState(false);
  return (
    <div className="mt-2 text-center">
      <Button
        tone="ghost"
        className="!min-h-10 !py-1 text-sm"
        disabled={busy}
        onClick={() => {
          setBusy(true);
          void checkForUpdate()
            .then((r) => setMsg(RESULT[r]))
            .finally(() => setBusy(false));
        }}
      >
        {busy ? 'Sehe nach …' : 'Nach neuer Version suchen'}
      </Button>
      {msg && (
        <p className="mt-1 text-xs text-muted" role="status">
          {msg}
        </p>
      )}
    </div>
  );
}

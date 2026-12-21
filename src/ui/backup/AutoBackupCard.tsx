/** Karte „Automatische Sicherung“ in Mehr → Datensicherung. */
import { useState } from 'react';
import { autoDeviceLabel, useAutosave } from '../../app/autosave-context';
import { useApp } from '../../app/context';
import { canCreateFile } from '../../app/services/file-target';
import { Button, Card } from '../primitives';
import { AdoptPrompt } from './AdoptPrompt';
import { fileLine, fmtWhen, STATUS_DOT, STATUS_TEXT } from './format';
import { useBackupFlow } from './useBackupFlow';

export function AutoBackupCard() {
  const { state } = useAutosave();
  const { settings, saveSettings } = useApp();
  const { ctl, pending, busy, msg, setMsg, choose, resolve, run } = useBackupFlow();
  const [confirmRestore, setConfirmRestore] = useState(false);

  if (state.status === 'unsupported') {
    return (
      <Card className="space-y-1">
        <div className="font-semibold">Automatische Sicherung</div>
        <p className="text-sm text-muted">In diesem Browser nicht verfügbar. In Chrome oder Edge sichert die App automatisch in eine Datei deiner Wahl. Export und Import unten funktionieren überall.</p>
      </Card>
    );
  }

  const hasFile = state.status !== 'off';
  return (
    <div data-testid="autosave-card">
    <Card className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="font-semibold">Automatische Sicherung</div>
        <span className="flex items-center gap-1.5 text-xs text-muted" data-testid="autosave-status">
          <span className={`h-2 w-2 rounded-full ${STATUS_DOT[state.status]}`} />
          {STATUS_TEXT[state.status]}
        </span>
      </div>

      {!hasFile ? (
        <>
          <p className="text-sm text-muted">
            Lege einmal eine Datei fest, z. B. in einem OneDrive- oder Google-Drive-Ordner. Danach sichert die App nach jeder Sitzung selbst hinein und kann den Stand von dort wiederherstellen.
          </p>
          {canCreateFile() && (
            <Button className="w-full" disabled={busy} onClick={() => void choose('new')}>
              Neue Sicherungsdatei anlegen
            </Button>
          )}
          <Button tone={canCreateFile() ? 'ghost' : 'primary'} className="w-full" disabled={busy} onClick={() => void choose('existing')}>
            Vorhandene Datei wählen
          </Button>
          {!canCreateFile() && <p className="text-xs text-muted">Am Handy: erst unten „Als JSON exportieren“, dann diese Datei wählen.</p>}
        </>
      ) : (
        <>
          <div className="text-sm">
            <div className="truncate" title={state.fileName}>
              📄 {state.fileName}
            </div>
            <div className="text-muted">{state.lastSavedAt ? `Zuletzt gesichert: ${fmtWhen(state.lastSavedAt)}` : 'Noch nicht gesichert'}</div>
            {state.message && state.status !== 'ok' && <div className="mt-1 text-bad">{state.message}</div>}
          </div>
          {state.status === 'paused' && (
            <Button className="w-full" onClick={() => void run(async () => ctl?.resume())}>
              Zugriff erlauben
            </Button>
          )}
          <div className="grid grid-cols-2 gap-2">
            <Button tone="ghost" disabled={busy || state.status === 'paused'} onClick={() => void run(async () => (await ctl?.flush(true), setMsg('Gesichert.')))}>
              Jetzt sichern
            </Button>
            <Button tone="ghost" disabled={busy} onClick={() => setConfirmRestore((x) => !x)}>
              Wiederherstellen
            </Button>
          </div>
          {confirmRestore && (
            <div className="space-y-2 rounded-xl border border-line bg-surface2 p-3">
              <p className="text-sm">Stand aus „{state.fileName}“ übernehmen? Dein jetziger Stand bleibt bis zum Schließen der App für „Rückgängig“ erhalten.</p>
              <div className="grid grid-cols-2 gap-2">
                {(['merge-newer', 'replace'] as const).map((s) => (
                  <Button
                    key={s}
                    tone={s === 'merge-newer' ? 'primary' : 'ghost'}
                    disabled={busy}
                    onClick={() =>
                      void run(async () => {
                        setConfirmRestore(false);
                        const r = await ctl?.restore(s);
                        setMsg(r?.ok ? 'Stand wiederhergestellt.' : `Nicht möglich: ${r?.detail ?? ''}`);
                      })
                    }
                  >
                    {s === 'merge-newer' ? 'Zusammenführen' : 'Ersetzen'}
                  </Button>
                ))}
              </div>
            </div>
          )}
          {state.canUndo && (
            <Button tone="ghost" className="w-full" disabled={busy} onClick={() => void run(async () => (await ctl?.undo(), setMsg('Wiederherstellen rückgängig gemacht.')))}>
              ↶ Wiederherstellen rückgängig
            </Button>
          )}
          <div className="grid grid-cols-2 gap-2">
            <Button tone="ghost" disabled={busy} onClick={() => void choose(canCreateFile() ? 'new' : 'existing')}>
              Andere Datei
            </Button>
            <Button tone="ghost" disabled={busy} onClick={() => void run(async () => (await ctl?.stop(), setMsg('Automatische Sicherung beendet. Die Datei bleibt erhalten.')))}>
              Beenden
            </Button>
          </div>
          <label className="flex items-center justify-between gap-2 text-sm">
            <span className="text-muted">Gerätename in der Sicherung</span>
            <input
              className="w-28 rounded-lg border border-line bg-surface px-2 py-1 text-right"
              defaultValue={settings.deviceLabel ?? ''}
              placeholder={autoDeviceLabel()}
              maxLength={20}
              onBlur={(e) => {
                const v = e.target.value.trim();
                if (v === (settings.deviceLabel ?? '')) return;
                const { deviceLabel: _old, ...rest } = settings;
                void saveSettings(v ? { ...rest, deviceLabel: v } : rest);
              }}
            />
          </label>
        </>
      )}
      {pending && <AdoptPrompt file={pending} busy={busy} onChoose={(c) => void resolve(c)} />}
      {state.newer && state.status === 'blocked' && <p className="text-xs text-muted">In der Datei: {fileLine(state.newer)}</p>}
      {msg && <p className="text-sm text-accent">{msg}</p>}
    </Card>
    </div>
  );
}

/**
 * Schmale Leiste oben im Reiter Training: neuerer Stand gefunden, Sicherung pausiert oder
 * angehalten, Fehler – oder die Erinnerung, eine Sicherungsdatei festzulegen.
 */
import type { ReactNode } from 'react';
import { useAutosave } from '../../app/autosave-context';
import { useApp } from '../../app/context';
import { Button } from '../primitives';
import { AdoptPrompt } from './AdoptPrompt';
import { fileLine } from './format';
import { useBackupFlow } from './useBackupFlow';

const SNOOZE_MS = 7 * 24 * 3600 * 1000;

function Bar({ tone, children }: { tone: 'accent' | 'warn' | 'bad'; children: ReactNode }) {
  const border = { accent: 'border-accent/40', warn: 'border-warn/50', bad: 'border-bad/50' }[tone];
  return (
    <div className={`mx-4 mt-2 space-y-2 rounded-2xl border bg-surface p-3 ${border}`} data-testid="backup-banner">
      {children}
    </div>
  );
}

export function BackupBanner() {
  const { state } = useAutosave();
  const { settings, saveSettings, states } = useApp();
  const { ctl, pending, busy, msg, choose, resolve, run } = useBackupFlow();

  if (pending) {
    return (
      <Bar tone="accent">
        <AdoptPrompt file={pending} busy={busy} onChoose={(c) => void resolve(c)} />
      </Bar>
    );
  }
  if (msg) {
    return (
      <Bar tone="accent">
        <p className="text-sm">✓ {msg}</p>
      </Bar>
    );
  }
  if (state.newer && state.status !== 'blocked') {
    return (
      <Bar tone="accent">
        <p className="text-sm">
          Neuerer Stand in der Sicherungsdatei gefunden: <span className="font-semibold">{fileLine(state.newer)}</span>. Übernehmen?
        </p>
        <div className="grid grid-cols-2 gap-2">
          <Button disabled={busy} onClick={() => void run(async () => void (await ctl?.restore('merge-newer')))}>
            Zusammenführen
          </Button>
          <Button tone="ghost" disabled={busy} onClick={() => void run(async () => ctl?.dismissNewer())}>
            Nicht übernehmen
          </Button>
        </div>
      </Bar>
    );
  }
  if (state.status === 'paused') {
    return (
      <Bar tone="warn">
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm">Sicherung pausiert – der Browser braucht deine Erlaubnis.</p>
          <Button className="shrink-0" disabled={busy} onClick={() => void run(async () => ctl?.resume())}>
            Erlauben
          </Button>
        </div>
      </Bar>
    );
  }
  if (state.status === 'blocked') {
    return (
      <Bar tone="bad">
        <p className="text-sm">
          Sicherung angehalten: Die Datei enthält mehr Fortschritt als dieses Gerät{state.newer ? ` (${fileLine(state.newer)})` : ''}.
        </p>
        <div className="grid grid-cols-2 gap-2">
          <Button disabled={busy} onClick={() => void run(async () => void (await ctl?.restore('merge-newer')))}>
            Stand laden
          </Button>
          <Button tone="ghost" disabled={busy} onClick={() => void run(async () => ctl?.overwrite())}>
            Überschreiben
          </Button>
        </div>
      </Bar>
    );
  }
  if (state.status === 'error') {
    return (
      <Bar tone="bad">
        <div className="flex items-center justify-between gap-2">
          <p className="min-w-0 text-sm">Sicherung fehlgeschlagen{state.message ? `: ${state.message}` : ''}</p>
          <Button className="shrink-0" tone="ghost" disabled={busy} onClick={() => void run(async () => ctl?.flush(true))}>
            Erneut
          </Button>
        </div>
      </Bar>
    );
  }
  const snoozed = (settings.autosaveSnoozeUntil ?? 0) > Date.now();
  if (state.status === 'off' && !snoozed && settings.onboardedAt !== undefined) {
    return (
      <Bar tone="accent">
        <p className="text-sm">
          <span className="font-semibold">Sicherungsdatei festlegen oder Stand laden.</span> Dann sichert die App deinen Lernstand automatisch{states.size === 0 ? ' – oder holt einen alten Stand zurück' : ''}.
        </p>
        <div className="grid grid-cols-3 gap-2">
          <Button className="px-2" disabled={busy} onClick={() => void choose('new')}>
            Festlegen
          </Button>
          <Button className="px-2" tone="ghost" disabled={busy} onClick={() => void choose('existing', true)}>
            Laden
          </Button>
          <Button className="px-2" tone="ghost" disabled={busy} onClick={() => void saveSettings({ ...settings, autosaveSnoozeUntil: Date.now() + SNOOZE_MS })}>
            Später
          </Button>
        </div>
      </Bar>
    );
  }
  return null;
}

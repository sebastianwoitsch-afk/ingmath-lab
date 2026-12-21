/** Ablauf „Datei festlegen“: Dialog öffnen, übernehmen und bei vorhandenem Inhalt nachfragen. */
import { useState } from 'react';
import { useAutosave } from '../../app/autosave-context';
import type { FileInfo } from '../../app/services/autosave';
import { canCreateFile, pickExistingFile, pickNewFile } from '../../app/services/file-target';

export function useBackupFlow() {
  const { ctl } = useAutosave();
  const [pending, setPending] = useState<FileInfo>();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string>();

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    setMsg(undefined);
    try {
      await fn();
    } finally {
      setBusy(false);
    }
  };

  /** 'new' = neue Datei anlegen (wo möglich), 'existing' = vorhandene wählen; load = Inhalt direkt zusammenführen. */
  const choose = (kind: 'new' | 'existing', load = false) =>
    run(async () => {
      if (!ctl) return;
      const t = kind === 'new' && canCreateFile() ? await pickNewFile() : await pickExistingFile();
      if (!t) return;
      const r = await ctl.adopt(t);
      if (r.kind === 'empty') setMsg(`Gesichert in „${t.name}“.`);
      else if (r.kind === 'invalid') setMsg(`Keine gültige Sicherung: ${r.detail}`);
      else if (load) {
        await ctl.resolveAdopt('merge');
        setMsg('Stand geladen und zusammengeführt.');
      } else setPending(r.file);
    });

  const resolve = (choice: 'merge' | 'overwrite') =>
    run(async () => {
      if (!ctl) return;
      setPending(undefined);
      await ctl.resolveAdopt(choice);
      setMsg(choice === 'merge' ? 'Stand geladen und zusammengeführt.' : 'Datei mit dem Stand dieses Geräts überschrieben.');
    });

  return { ctl, pending, busy, msg, setMsg, choose, resolve, run };
}

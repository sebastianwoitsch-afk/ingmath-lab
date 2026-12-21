/** Frage, wenn die gewählte Datei schon eine Sicherung enthält. */
import type { FileInfo } from '../../app/services/autosave';
import { Button } from '../primitives';
import { fileLine } from './format';

export function AdoptPrompt({ file, busy, onChoose }: { file: FileInfo; busy: boolean; onChoose: (c: 'merge' | 'overwrite') => void }) {
  return (
    <div className="space-y-2 rounded-xl border border-line bg-surface2 p-3" data-testid="adopt-prompt">
      <p className="text-sm">
        Die Datei enthält schon eine Sicherung: <span className="font-semibold">{fileLine(file)}</span>.
      </p>
      <Button className="w-full" disabled={busy} onClick={() => onChoose('merge')}>
        Stand laden und zusammenführen
      </Button>
      <Button tone="ghost" className="w-full" disabled={busy} onClick={() => onChoose('overwrite')}>
        Mit diesem Gerät überschreiben
      </Button>
    </div>
  );
}

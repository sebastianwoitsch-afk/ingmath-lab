/** Eigene Eselsbrücke auf der Wissenskarte, ihr Auftritt beim Tipp und der Knopf für den Merkzettel. */
import type { LawId, SkillId } from '@core/ids';
import { useState } from 'react';
import { useApp } from '../../app/context';
import { isPinned, MAX_NOTE, noteOf, notesFor, togglePin, withNote } from '../../app/services/personal';
import { Button, SectionTitle } from '../primitives';

export function OwnNoteEditor({ lawId }: { lawId: LawId }) {
  const { settings, saveSettings } = useApp();
  const saved = noteOf(settings, lawId);
  const [draft, setDraft] = useState<string>();
  return (
    <div data-testid="own-note">
      <SectionTitle>Meine Eselsbrücke</SectionTitle>
      {draft !== undefined ? (
        <div className="space-y-2">
          <textarea value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={MAX_NOTE} rows={3} autoFocus aria-label="Eigene Eselsbrücke" placeholder="Zum Beispiel: Wie beim Kuchen. Mehr Stücke, kleinere Stücke." className="w-full rounded-xl border border-line bg-surface px-3 py-2 text-base outline-none focus:border-accent" />
          <div className="grid grid-cols-2 gap-2">
            <Button tone="ghost" onClick={() => setDraft(undefined)}>
              Abbrechen
            </Button>
            <Button
              onClick={() => {
                void saveSettings(withNote(settings, lawId, draft));
                setDraft(undefined);
              }}
            >
              Speichern
            </Button>
          </div>
        </div>
      ) : (
        <button type="button" onClick={() => setDraft(saved ?? '')} className={`flex min-h-11 w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-[15px] ${saved ? 'border border-violet/40 bg-violet/5' : 'border border-dashed border-line text-muted'}`}>
          <span aria-hidden>✍️</span>
          <span className="min-w-0 flex-1 whitespace-pre-wrap">{saved ?? 'Eigenen Merksatz schreiben. Er erscheint, wenn du bei einer passenden Aufgabe einen Tipp brauchst.'}</span>
          {saved && <span className="shrink-0 text-xs text-accent">Ändern</span>}
        </button>
      )}
    </div>
  );
}

/** Beim Tipp: Was habe ich mir selbst dazu notiert? */
export function OwnNoteHint({ skills, lawIds }: { skills: readonly SkillId[]; lawIds?: readonly LawId[] }) {
  const { settings } = useApp();
  const mine = notesFor(settings, skills, lawIds);
  if (!mine.length) return null;
  return (
    <div className="mt-3 space-y-1.5" data-testid="own-note-hint">
      {mine.map(({ law, text }) => (
        <div key={law.id} className="rounded-xl border border-violet/40 bg-violet/5 px-3 py-2 text-sm">
          <div className="text-xs text-violet">✍️ Dein Merksatz zu {law.title}</div>
          <div className="whitespace-pre-wrap">{text}</div>
        </div>
      ))}
    </div>
  );
}

export function PinButton({ pin, className = '' }: { pin: string; className?: string }) {
  const { settings, saveSettings } = useApp();
  const on = isPinned(settings, pin);
  return (
    <button type="button" aria-pressed={on} aria-label={on ? 'Vom Merkzettel nehmen' : 'Auf den Merkzettel'} data-testid="pin" onClick={() => void saveSettings(togglePin(settings, pin))} className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-lg ${on ? 'bg-accent/15' : 'opacity-60 grayscale'} ${className}`}>
      📌
    </button>
  );
}

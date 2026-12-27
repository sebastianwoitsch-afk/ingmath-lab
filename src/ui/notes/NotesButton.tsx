/** Öffnet das freie Schmierblatt zur laufenden Aufgabe. */
import { useKnowledgeNav } from '../knowledge/nav';
import type { NotesPad } from './NotesScreen';

export function NotesButton({ pad }: { pad: NotesPad }) {
  const nav = useKnowledgeNav();
  return (
    <button type="button" onClick={() => nav.openNotes(pad)} aria-label="Freies Schmierblatt öffnen" data-testid="open-notes" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xl active:bg-surface2">
      📝
    </button>
  );
}

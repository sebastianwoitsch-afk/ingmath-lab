/** Skills im Einstieg: welcher Termin läuft, wann der nächste ist, und die Abkürzung „Kann ich schon“. */
import { useState } from 'react';
import type { SkillId } from '@core/ids';
import type { FSRSState } from '@core/learning/types';
import { registry } from '../../app/registry';
import { entryText } from '../../app/services/entry-text';
import { Button, Card } from '../primitives';

/** So viele stehen offen da, der Rest hinter „Alle zeigen“. */
const SHOWN = 3;

export function EntryCard({ states, now, onCheck }: { states: ReadonlyMap<SkillId, FSRSState>; now: number; onCheck: (id: SkillId) => void }) {
  const [all, setAll] = useState(false);
  const rows = [...states].filter(([, s]) => s.entry).sort((a, b) => a[1].due - b[1].due);
  if (!rows.length) return null;
  const shown = all ? rows : rows.slice(0, SHOWN);
  return (
    <Card className="mt-3">
      <div data-testid="entry-card">
        <div className="text-sm font-semibold">Im Einstieg</div>
        <p className="mt-1 text-xs text-muted">Drei Termine an Tag 1, 2 und 5, danach übernimmt die normale Wiederholung.</p>
        <ul className="mt-2 space-y-2">
          {shown.map(([id, s]) => {
            const step = s.entry!.step + 1;
            return (
              <li key={id} className="rounded-xl border border-line px-3 pt-2" data-entry={id}>
                <div className="text-sm font-medium">{registry.skill(id)?.title}</div>
                <div className="mt-1 flex items-center gap-2 text-xs text-muted">
                  <span className="flex shrink-0 gap-1" aria-hidden>
                    {[1, 2, 3].map((n) => (
                      <span key={n} className={`h-1.5 w-4 rounded-full ${n < step ? 'bg-ok' : n === step ? 'bg-accent' : 'bg-line'}`} />
                    ))}
                  </span>
                  {entryText(s, now)}
                </div>
                <button type="button" className="min-h-11 text-sm text-accent" onClick={() => onCheck(id)}>
                  Kann ich schon ›
                </button>
              </li>
            );
          })}
        </ul>
        {rows.length > SHOWN && !all && (
          <Button tone="quiet" className="mt-1 w-full text-sm" onClick={() => setAll(true)}>
            Alle {rows.length} zeigen
          </Button>
        )}
      </div>
    </Card>
  );
}

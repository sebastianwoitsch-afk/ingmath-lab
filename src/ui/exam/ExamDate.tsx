/** Klausurtermin: Tag und Bereiche. Steuert Stadtaufträge und die Reihenfolge der Vorschläge, nie die Aufnahme. */
import { useState } from 'react';
import { nowMs, useApp } from '../../app/context';
import { registry } from '../../app/registry';
import { daysToExam } from '../../app/services/tracks';
import { Button } from '../primitives';

export const examInWords = (days: number): string => (days === 0 ? 'heute' : days === 1 ? 'morgen' : `in ${days} Tagen`);
const moduleName = (id: string): string => registry.modules().find((m) => m.manifest.id === id)?.manifest.shortTitle ?? id;
const iso = (t: number): string => {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const nice = (date: string): string => new Date(`${date}T12:00:00`).toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' });

export function ExamDate({ inCity = false }: { inCity?: boolean }) {
  const { settings, saveSettings } = useApp();
  const plan = settings.examPlan;
  const days = daysToExam(settings, nowMs());
  const [edit, setEdit] = useState(false);
  const [date, setDate] = useState(plan?.date ?? '');
  const [picked, setPicked] = useState<readonly string[]>(plan?.modules ?? []);
  const today = iso(nowMs());
  const save = (p: typeof plan) => {
    const { examPlan: _old, ...rest } = settings;
    void saveSettings(p ? { ...rest, examPlan: p } : rest);
    setEdit(false);
  };
  if (!edit)
    return (
      <div className="rounded-2xl border border-line p-3 text-sm" data-testid="exam-date">
        {plan && days !== undefined ? (
          <>
            <div className="font-semibold">
              📅 Klausur {examInWords(days)}, am {nice(plan.date)}
            </div>
            <p className="mt-0.5 text-muted">{plan.modules.map(moduleName).join(', ')}</p>
          </>
        ) : (
          <>
            <div className="font-semibold">📅 Klausurtermin</div>
            <p className="mt-0.5 text-muted">{plan ? `Dein letzter Termin war am ${nice(plan.date)}.` : inCity ? 'Trag deine nächste Klausur ein, dann kommen die Bauaufträge aus den passenden Vierteln.' : 'Trag deine nächste Klausur ein, dann stehen passende neue Skills in den Vorschlägen vorn.'}</p>
          </>
        )}
        <div className="mt-2 flex gap-2">
          <Button
            tone="ghost"
            className="flex-1 text-sm"
            onClick={() => {
              setDate(plan && days !== undefined ? plan.date : '');
              setPicked(plan?.modules ?? []);
              setEdit(true);
            }}
            data-testid="exam-edit"
          >
            {plan && days !== undefined ? 'Ändern' : 'Termin eintragen'}
          </Button>
          {plan && (
            <Button tone="quiet" className="text-sm" onClick={() => save(undefined)} data-testid="exam-remove">
              Entfernen
            </Button>
          )}
        </div>
      </div>
    );
  return (
    <div className="rounded-2xl border border-accent p-3 text-sm" data-testid="exam-date">
      <label className="block">
        <span className="font-semibold">Wann ist die Klausur?</span>
        <input type="date" value={date} min={today} onChange={(e) => setDate(e.target.value)} className="mt-1 min-h-11 w-full rounded-xl border border-line bg-surface px-3" data-testid="exam-day" />
      </label>
      <div className="mt-3 font-semibold">Welche Bereiche kommen dran?</div>
      <div className="mt-1.5 flex flex-wrap gap-1.5">
        {registry.modules().map(({ manifest: m }) => (
          <button key={m.id} type="button" aria-pressed={picked.includes(m.id)} onClick={() => setPicked((p) => (p.includes(m.id) ? p.filter((x) => x !== m.id) : [...p, m.id]))} className={`min-h-10 rounded-full border px-3 text-sm ${picked.includes(m.id) ? 'border-accent bg-accent/15 text-accent' : 'border-line text-muted'}`} data-testid={`exam-${m.id}`}>
            {m.shortTitle}
          </button>
        ))}
      </div>
      <p className="mt-2 text-xs text-muted">Fällige Skills bleiben im Tagesplan vorn. Neues nimmst du weiter nur selbst auf.</p>
      <div className="mt-2 grid grid-cols-2 gap-2">
        <Button tone="quiet" className="text-sm" onClick={() => setEdit(false)}>
          Abbrechen
        </Button>
        <Button className="text-sm" disabled={!date || date < today || !picked.length} onClick={() => save({ date, modules: picked })} data-testid="exam-save">
          Speichern
        </Button>
      </div>
    </div>
  );
}

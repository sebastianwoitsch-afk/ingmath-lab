/** Wissen → Rechenschemata: alle Schemata frei mit eigenen Zahlen benutzen. Kaufen in der Rechenstadt bringt sie direkt in die Aufgaben. */
import { SCHEMES, ownsScheme, type Scheme } from '@core/city';
import { useMemo, useState } from 'react';
import { useApp } from '../../app/context';
import { registry } from '../../app/registry';
import { SchemeSheet } from '../city/SchemeSheet';
import { RichText } from '../math/MathStatic';
import { Chip, SectionTitle } from '../primitives';

const titleOf = (id: string): string => registry.skill(id as never)?.title ?? '';
const haystack = (s: Scheme): string => [s.title, s.works, s.drawback, s.faster, ...s.skills.map(titleOf)].join(' ').toLowerCase();

export function SchemesView() {
  const { city } = useApp();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState<string>();
  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return SCHEMES.filter((s) => !needle || haystack(s).includes(needle));
  }, [q]);
  return (
    <div data-testid="schemes-view">
      <p className="mt-3 text-sm">Ein Schema führt dich Feld für Feld durch eine Rechnung und prüft jeden Schritt. Hier sind alle {SCHEMES.length} frei, mit deinen eigenen Zahlen.</p>
      {city && <p className="mt-1 text-xs text-muted">Kaufst du eins im Archiv der Rechenstadt, steht es zusätzlich direkt über passenden Aufgaben.</p>}
      <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Suchen: Dreisatz, Umkehrfunktion …" aria-label="Rechenschemata durchsuchen" className="mt-3 h-11 w-full rounded-xl border border-line bg-surface px-3 text-base outline-none focus:border-accent" />
      {registry.modules().map((m) => {
        const mine = shown.filter((s) => s.district === m.manifest.id);
        if (!mine.length) return null;
        return (
          <div key={m.manifest.id}>
            <SectionTitle aside={<span className="text-xs text-muted">{mine.length} {mine.length === 1 ? 'Schema' : 'Schemata'}</span>}>{m.manifest.title}</SectionTitle>
            <div className="space-y-2">
              {mine.map((s) => (
                <button key={s.id} type="button" onClick={() => setOpen(s.id)} className="block w-full rounded-2xl border border-line bg-surface p-3 text-left active:bg-surface2" data-testid={`free-scheme-${s.id}`}>
                  <span className="flex items-start gap-3">
                    <span className="text-2xl" aria-hidden>
                      {s.icon}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center justify-between gap-2">
                        <span className="text-[15px] font-medium">{s.title}</span>
                        {ownsScheme(city, s.id) && <Chip tone="ok">in Aufgaben</Chip>}
                      </span>
                      <span className="mt-0.5 block text-xs text-muted">Hilft bei: {s.skills.map(titleOf).join(', ')}</span>
                      <span className="mt-1 block text-xs">
                        <RichText text={s.form} />
                      </span>
                    </span>
                  </span>
                </button>
              ))}
            </div>
          </div>
        );
      })}
      {!shown.length && <p className="mt-6 text-center text-sm text-muted">Kein Schema passt zu „{q}“.</p>}
      {open && <SchemeSheet id={open} onClose={() => setOpen(undefined)} />}
    </div>
  );
}

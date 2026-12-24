/** Museum: Fundstücke in Sets und die Stadtchronik. */
import { FINDS, PAGES, SETS, nextFind, setDone, type CityState } from '@core/city';
import { useState } from 'react';
import { SectionTitle } from '../primitives';
import { Figure } from './Figure';
import { Sheet } from './Sheet';

export function MuseumSheet({ city, onClose }: { city: CityState; onClose: () => void }) {
  const [open, setOpen] = useState<string>();
  const n = Object.keys(city.finds ?? {}).length;
  const next = nextFind(city);
  const pages = city.pages ?? 0;
  return (
    <Sheet title="Museum" sub={`${n} von ${FINDS.length} Fundstücken`} onClose={onClose}>
      <p className="text-sm text-muted">{next ? `Fundstücke bringst du von Expeditionen mit schwerer Ausrüstung mit. Als Nächstes: ${next.title}.` : 'Die Sammlung ist vollständig.'}</p>
      {SETS.map((s) => {
        const done = setDone(city, s.id);
        return (
          <section key={s.id} className={`mt-3 rounded-2xl border p-3 ${done ? 'border-[#d99a1c] bg-[#f5c451]/10' : 'border-line'}`} data-testid={`set-${s.id}`}>
            <div className="flex items-center gap-2">
              <svg viewBox="-9 -24 18 26" className={`h-9 w-7 shrink-0 ${done ? '' : 'opacity-30 grayscale'}`} aria-hidden>
                <Figure id={s.id} />
              </svg>
              <div className="min-w-0">
                <div className="text-sm font-semibold">{s.title}</div>
                <div className="text-xs text-muted">{done ? `${s.figure} steht in der Stadt` : `Volles Set: ${s.figure}`}</div>
              </div>
            </div>
            <div className="mt-2 grid grid-cols-3 gap-1.5">
              {FINDS.filter((f) => f.set === s.id).map((f) => {
                const has = city.finds?.[f.id] !== undefined;
                return (
                  <button key={f.id} type="button" disabled={!has} aria-expanded={open === f.id} onClick={() => setOpen(open === f.id ? undefined : f.id)} data-find={f.id} className={`flex min-h-20 flex-col items-center justify-start rounded-xl border p-1.5 text-center text-[11px] leading-tight ${open === f.id ? 'border-accent' : 'border-line'} ${has ? 'bg-surface2' : 'text-muted'}`}>
                    <span className={`text-2xl ${has ? '' : 'opacity-25 grayscale'}`} aria-hidden>
                      {has ? f.icon : '❔'}
                    </span>
                    {f.title}
                  </button>
                );
              })}
            </div>
            {FINDS.filter((f) => f.set === s.id && f.id === open).map((f) => (
              <p key={f.id} className="mt-2 text-sm" data-testid="find-text">
                {f.text}
              </p>
            ))}
          </section>
        );
      })}
      <SectionTitle>
        Stadtchronik ({pages} von {PAGES.length} Seiten)
      </SectionTitle>
      {pages === 0 ? (
        <p className="px-1 text-sm text-muted">Noch keine Seite gefunden. Schaffst du an einer Station alle drei Aufgaben, liegt eine in der Truhe.</p>
      ) : (
        <ol className="space-y-1.5 text-sm" data-testid="chronicle">
          {PAGES.slice(0, pages).map((p, i) => (
            <li key={i} className="flex gap-2 rounded-xl border border-line p-2.5">
              <span className="w-5 shrink-0 text-right text-xs text-muted">{i + 1}</span>
              <span className="italic">{p.replace('{stadt}', city.name)}</span>
            </li>
          ))}
        </ol>
      )}
    </Sheet>
  );
}

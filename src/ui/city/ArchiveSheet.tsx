/** Miras Archiv: Rechenschemata ansehen, kaufen, ausprobieren. */
import { DISTRICTS, SCHEMES, buyScheme, ownsScheme, schemePrice, type CityState, type Scheme } from '@core/city';
import { useState } from 'react';
import { useApp } from '../../app/context';
import { RichText } from '../math/MathStatic';
import { Button, SectionTitle } from '../primitives';
import { Coins } from './coins';
import { SchemeSheet } from './SchemeSheet';
import { Sheet } from './Sheet';

function Row({ s, city, onOpen }: { s: Scheme; city: CityState; onOpen: () => void }) {
  const { updateCity } = useApp();
  const owned = ownsScheme(city, s.id);
  const price = schemePrice(city, s.id);
  const golden = city.schemeUse?.[s.id]?.golden !== undefined;
  return (
    <li className={`rounded-2xl border p-3 ${golden ? 'border-[#d99a1c] bg-[#f5c451]/10' : 'border-line bg-surface'}`} data-testid={`archive-${s.id}`}>
      <div className="flex items-start gap-3">
        <span className="text-2xl" aria-hidden>
          {s.icon}
        </span>
        <div className="min-w-0 flex-1 text-sm">
          <div className="font-semibold">
            {s.title} {golden && <span title="Du brauchst dieses Schema nicht mehr">🌟</span>}
          </div>
          <div className="text-xs text-muted">
            Klappt bei {s.works}. Nachteil: {s.drawback}.
          </div>
          <div className="mt-1 text-xs">
            <RichText text={s.form} />
          </div>
        </div>
      </div>
      {owned ? (
        <Button tone="ghost" className="mt-2 w-full text-sm" onClick={onOpen}>
          Öffnen
        </Button>
      ) : (
        <Button className="mt-2 w-full text-sm" disabled={city.coins < price} onClick={() => void updateCity((c, _w, now) => buyScheme(c, s.id, now))}>
          Kaufen · <Coins n={price} />
          {price < s.price && <span className="ml-1 text-xs font-normal line-through opacity-70">{s.price}</span>}
          {city.coins < price && <span className="block text-xs font-normal">es fehlen {(price - city.coins).toLocaleString('de-DE')}</span>}
        </Button>
      )}
    </li>
  );
}

export function ArchiveSheet({ city, onClose }: { city: CityState; onClose: () => void }) {
  const { updateCity } = useApp();
  const [open, setOpen] = useState<string>();
  const lamp = city.milestones['first-scheme'] !== undefined;
  const mine = SCHEMES.filter((s) => ownsScheme(city, s.id));
  const shop = SCHEMES.filter((s) => !ownsScheme(city, s.id));
  const list = (xs: readonly Scheme[]) => (
    <ul className="space-y-2">
      {xs.map((s) => (
        <Row key={s.id} s={s} city={city} onOpen={() => setOpen(s.id)} />
      ))}
    </ul>
  );
  return (
    <>
      <Sheet title={`Archiv${lamp ? ' 🪔' : ''}`} sub="Mira Winkel, Archivarin" onClose={onClose}>
        <p className="text-sm">
          „Ein Schema führt dich Feld für Feld zum Ziel. Es ist selten der schnellste Weg, aber fast immer ein sicherer. Gekauft gehört es dir für immer.“
        </p>
        <p className="mt-2 text-xs text-muted">In einer passenden Aufgabe steht dein Schema oben über der Aufgabe. In Abnahmen und Prüfungen bleibt es hier. Wer eins benutzt, bekommt keinen Meisterbonus.</p>
        <SectionTitle>Deine Schemata</SectionTitle>
        {list(mine)}
        {shop.length > 0 && (
          <>
            <SectionTitle>Im Regal</SectionTitle>
            {!!city.sales?.length && <p className="mb-2 px-1 text-xs text-ok">Nach deinem Rückschlag legt Mira das passende Schema zum halben Preis heraus.</p>}
            {list(shop)}
          </>
        )}
        <p className="mt-3 px-1 text-xs text-muted">Je Viertel ist eines geschenkt ({DISTRICTS.length} Stück). Brauchst du bei einem Skill das Schema später nicht mehr, wird seine Seite golden.</p>
      </Sheet>
      {open && <SchemeSheet id={open} onUse={() => void updateCity((c) => (c.schemeUse?.[open] ? c : { ...c, schemeUse: { ...c.schemeUse, [open]: { skills: [] } } }))} onClose={() => setOpen(undefined)} />}
    </>
  );
}

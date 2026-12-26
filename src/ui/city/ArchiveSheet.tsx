/** Miras Archiv: Rechenschemata ansehen, kaufen, ausprobieren. */
import { DISTRICTS, SCHEMES, buyScheme, cashVoucher, ownsScheme, schemePrice, voucherHelps, type CityState, type Scheme } from '@core/city';
import { useState } from 'react';
import { useApp } from '../../app/context';
import { RichText } from '../math/MathStatic';
import { Button, SectionTitle } from '../primitives';
import { Coins } from './coins';
import { SchemeSheet } from './SchemeSheet';
import { Sheet } from './Sheet';

function Row({ s, city, voucher, onOpen, onBuy }: { s: Scheme; city: CityState; voucher: number; onOpen: () => void; onBuy: () => void }) {
  const { updateCity } = useApp();
  const owned = ownsScheme(city, s.id);
  const price = schemePrice(city, s.id, voucher);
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
        <Button className="mt-2 w-full text-sm" disabled={city.coins < price} onClick={() => { void updateCity((c, _w, now) => buyScheme(c, s.id, now, voucher)); onBuy(); }}>
          Kaufen · <Coins n={price} />
          {price < s.price && <span className="ml-1 text-xs font-normal line-through opacity-70">{s.price}</span>}
          {voucher > 0 && !voucherHelps(city, s.id, voucher) && <span className="block text-xs font-normal">schon günstiger, dein Rabatt bleibt liegen</span>}
          {city.coins < price && <span className="block text-xs font-normal">es fehlen {(price - city.coins).toLocaleString('de-DE')}</span>}
        </Button>
      )}
    </li>
  );
}

export function ArchiveSheet({ city, onClose }: { city: CityState; onClose: () => void }) {
  const { updateCity } = useApp();
  const [open, setOpen] = useState<string>();
  const [voucher, setVoucher] = useState(0);
  const [district, setDistrict] = useState<string>();
  const vouchers = city.vouchers ?? [];
  const lamp = city.milestones['first-scheme'] !== undefined;
  const shown = SCHEMES.filter((s) => !district || s.district === district);
  const mine = shown.filter((s) => ownsScheme(city, s.id));
  // Sonderangebote zuerst, dann vom günstigsten zum teuersten
  const onSale = (s: Scheme) => (city.sales?.includes(s.id) ? 0 : 1);
  const shop = shown.filter((s) => !ownsScheme(city, s.id)).sort((a, b) => onSale(a) - onSale(b) || a.price - b.price);
  const list = (xs: readonly Scheme[]) => (
    <ul className="space-y-2">
      {xs.map((s) => (
        <Row key={s.id} s={s} city={city} voucher={voucher} onOpen={() => setOpen(s.id)} onBuy={() => setVoucher(0)} />
      ))}
    </ul>
  );
  return (
    <>
      <Sheet title={`Archiv${lamp ? ' 🪔' : ''}`} sub="Mira Winkel, Archivarin" onClose={onClose}>
        <p className="text-sm">
          „Ein Schema führt dich Feld für Feld zum Ziel. Es ist selten der schnellste Weg, aber fast immer ein sicherer. Gekauft gehört es dir für immer.“
        </p>
        <p className="mt-2 text-xs text-muted">In einer passenden Aufgabe steht dein Schema oben über der Aufgabe. Zum Nachrechnen mit eigenen Zahlen sind alle Schemata frei, du findest sie unter Wissen. In Abnahmen und Prüfungen bleibt es hier. Wer eins benutzt, bekommt keinen Meisterbonus.</p>
        <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Viertel">
          {[undefined, ...DISTRICTS].map((d) => (
            <button key={d?.id ?? 'all'} type="button" aria-pressed={district === d?.id} onClick={() => setDistrict(d?.id)} className={`min-h-9 rounded-full border px-3 text-xs ${district === d?.id ? 'border-accent bg-accent/10 font-semibold' : 'border-line bg-surface'}`} data-testid={`archive-filter-${d?.id ?? 'all'}`}>
              {d?.name ?? 'Alle'}
            </button>
          ))}
        </div>
        <SectionTitle>Deine Schemata</SectionTitle>
        {list(mine)}
            {vouchers.length > 0 && (
              <div className="mt-3 rounded-2xl border border-violet/40 bg-violet/5 p-3 text-sm" data-testid="vouchers">
                <div className="font-semibold">🏷️ Deine Rabatte</div>
                <p className="text-xs text-muted">Wähl einen aus und kauf dann ein Schema. Es gilt immer nur einer je Schema.</p>
                <ul className="mt-2 space-y-1.5">
                  {vouchers.map((v, i) => (
                    <li key={i} className="flex gap-2">
                      <button type="button" aria-pressed={voucher === v.percent} onClick={() => setVoucher(voucher === v.percent ? 0 : v.percent)} className={`min-h-10 flex-1 rounded-xl border px-3 text-left ${voucher === v.percent ? 'border-accent bg-accent/10' : 'border-line bg-surface'}`} data-testid={`voucher-${v.percent}`}>
                        {v.percent} % Rabatt
                      </button>
                      <Button tone="quiet" className="!min-h-10 !py-1 text-xs" onClick={() => { setVoucher(0); void updateCity((c) => cashVoucher(c, v)); }}>
                        gegen <Coins n={v.coins} />
                      </Button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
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

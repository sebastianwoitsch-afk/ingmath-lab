/** Kontor: Angebote des Handelsschiffs und das eigene Lager an Scheinen. */
import { SHIP, buyOffer, decorById, fits, isBought, passesOf, shipAt, shipName, shipOffers, type CityState, type CityWorld, type PassKind, type ShipOffer, type Ware } from '@core/city';
import { useApp } from '../../app/context';
import { Button, SectionTitle } from '../primitives';
import { DecorArt } from './ChestCard';
import { Coins, fmt } from './coins';
import { Boat } from './Boat';
import { Sheet } from './Sheet';

export const PASS_NAME: Record<PassKind, string> = { hint1: 'Denkanstoß', hint2: 'Stelle', hint3: 'Nächste Zeile', insurance: 'Versicherung' };
const ICON: Record<PassKind, string> = { hint1: '💡', hint2: '🔎', hint3: '✍️', insurance: '☂️' };
const wareName = (w: Ware): string => (w.kind === 'decor' ? decorById(w.id)!.name : PASS_NAME[w.kind]);
const wareNote = (w: Ware): string => (w.kind === 'decor' ? 'Schmuck für deine Gassen' : w.kind === 'insurance' ? `Schein für Häuser bis Stufe ${w.level}` : `Hinweis für Aufgaben bis Stufe ${w.level}`);

function OfferCard({ o, i, city, now }: { o: ShipOffer; i: number; city: CityState; now: number }) {
  const { updateCity } = useApp();
  const bought = isBought(city, i, now);
  const room = fits(city, o);
  const full = o.unit * o.count;
  return (
    <li className="rounded-2xl border border-line p-3" data-testid="offer" data-deal={o.deal}>
      <div className="flex items-center gap-3">
        {o.ware.kind === 'decor' ? <DecorArt id={o.ware.id} className="h-12 w-12 shrink-0" /> : <span className="flex h-12 w-12 shrink-0 items-center justify-center text-2xl" aria-hidden>{ICON[o.ware.kind]}</span>}
        <div className="min-w-0 flex-1">
          <div className="font-semibold">
            {o.count} × {wareName(o.ware)}
          </div>
          <div className="text-xs text-muted">{wareNote(o.ware)}</div>
          <div className="mt-0.5 text-xs text-muted">
            normal je Stück <Coins n={o.unit} />
          </div>
        </div>
      </div>
      {bought ? (
        <p className={`mt-2 rounded-xl px-3 py-2 text-sm ${o.price < full ? 'bg-ok/10 text-ok' : o.price > full ? 'bg-warn/10 text-warn' : 'bg-surface2'}`} data-testid="bought">
          Gekauft. Normal wären es {o.count} · {fmt(o.unit)} = {fmt(full)} gewesen{o.price === full ? ', also genau der übliche Preis.' : `, du hast ${fmt(Math.abs(full - o.price))} ${o.price < full ? 'gespart' : 'mehr bezahlt'}.`}
        </p>
      ) : (
        <>
          <Button tone="ghost" className="mt-2 w-full text-sm" disabled={!room || city.coins < o.price} onClick={() => void updateCity((c, w, t) => buyOffer(c, w, i, t))} data-testid="buy">
            Zusammen für <Coins n={o.price} /> kaufen
          </Button>
          {!room ? <p className="mt-1 text-center text-xs text-warn">Passt nicht mehr ins Lager, je Sorte sind {SHIP.slots} Plätze da.</p> : city.coins < o.price && <p className="mt-1 text-center text-xs text-warn">Es fehlen noch {fmt(o.price - city.coins)} Münzen.</p>}
        </>
      )}
    </li>
  );
}

export function ShipSheet({ city, world, now, onClose }: { city: CityState; world: CityWorld; now: number; onClose: () => void }) {
  const ship = shipAt(now);
  const kinds = Object.keys(PASS_NAME) as PassKind[];
  return (
    <Sheet title="Kontor am Hafen" sub={`„${shipName(ship)}“ legt am ${new Date(ship.leaves - 1).toLocaleDateString('de-DE', { weekday: 'long' })}abend ab`} onClose={onClose}>
      <svg viewBox="0 0 340 84" className="block w-full rounded-2xl" style={{ background: 'linear-gradient(#bfe3f5 0 58%, #5aa9d6 58%)' }} aria-hidden>
        <path d="M0 62Q20 58 40 62T80 62T120 62T160 62T200 62T240 62T280 62T320 62T360 62" fill="none" stroke="#d6f0fb" strokeWidth={1.5} />
        <path d="M0 84V44H74V84Z" fill="#a9845a" />
        <path d="M10 44V20L30 8L50 20V44Z" fill="#d9b98a" stroke="#7d5430" />
        <path d="M24 44V30H36V44Z" fill="#6b4630" />
        <g transform="translate(200 66) scale(2.5)"><Boat /></g>
      </svg>
      <p className="mt-2 text-sm text-muted">Ein Angebot ist besonders günstig, eines ist zu teuer. Welches, verrät der Kapitän nicht. Rechne nach.</p>
      <ul className="mt-3 space-y-2">
        {shipOffers(city, world, now).map((o, i) => (
          <OfferCard key={i} o={o} i={i} city={city} now={now} />
        ))}
      </ul>
      <SectionTitle>Dein Lager</SectionTitle>
      <ul className="space-y-1.5 text-sm" data-testid="passes">
        {kinds.map((k) => {
          const p = passesOf(city, k);
          return (
            <li key={k} className="flex items-center justify-between gap-3 rounded-xl border border-line px-3 py-2">
              <span>
                <span aria-hidden>{ICON[k]}</span> {PASS_NAME[k]}
                {p.length > 0 && <span className="block text-xs text-muted">gültig bis Stufe {p.join(', ')}</span>}
              </span>
              <span className="shrink-0 tabular-nums text-muted">
                {p.length} von {SHIP.slots}
              </span>
            </li>
          );
        })}
      </ul>
      <p className="mt-2 text-xs text-muted">Hinweis-Scheine löst du in einem Auftrag beim Hinweis ein, Versicherungsscheine bei einer Abnahme mit Risiko.</p>
    </Sheet>
  );
}

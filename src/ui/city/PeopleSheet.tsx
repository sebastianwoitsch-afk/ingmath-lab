/** Bewohner: wer schon da ist, was sie sich wünschen und was sie erzählen. */
import { DISTRICTS, RESIDENTS, decorById, grantWish, housesFor, nextWish, wishCost, type CityState, type CityWorld, type Resident } from '@core/city';
import { useState } from 'react';
import { useApp } from '../../app/context';
import { Button, SectionTitle } from '../primitives';
import { Coins, fmt } from './coins';
import { PersonArt } from './Person';
import { Sheet } from './Sheet';

function ResidentCard({ x, city, world, now, open, onOpen }: { x: Resident; city: CityState; world: CityWorld; now: number; open: boolean; onOpen: () => void }) {
  const { updateCity } = useApp();
  const here = city.residents?.[x.id];
  if (!here) {
    const h = housesFor(city, world, x);
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-dashed border-line p-2.5 text-sm text-muted" data-resident={x.id} data-state="away">
        <PersonArt id={x.id} dim className="h-11 w-9 shrink-0" />
        <span>
          Zieht ein, sobald {h.need} {h.need === 1 ? 'Haus steht' : 'Häuser stehen'} ({h.built} von {h.need})
        </span>
      </div>
    );
  }
  const wish = nextWish(city, x);
  const cost = wish ? wishCost(city, world, wish, now) : 0;
  return (
    <div className={`rounded-2xl border ${open ? 'border-accent' : 'border-line'}`} data-resident={x.id} data-state="here">
      <button type="button" aria-expanded={open} onClick={onOpen} className="flex w-full items-center gap-3 p-2.5 text-left">
        <PersonArt id={x.id} className="h-11 w-9 shrink-0" />
        <span className="min-w-0 flex-1">
          <span className="block font-semibold">{x.name}</span>
          <span className="block text-xs text-muted">{x.job}</span>
        </span>
        <span className="shrink-0 text-xs text-muted">{wish ? '💬 Wunsch' : '✓'}</span>
      </button>
      {open && (
        <div className="space-y-2 px-3 pb-3 text-sm">
          <p className="italic">„{x.intro}“</p>
          {x.wishes.slice(0, here.wishes).map((y) => (
            <p key={y.story} className="rounded-xl bg-surface2 px-3 py-2" data-testid="story">
              {y.story}
            </p>
          ))}
          {wish && (
            <div className="rounded-xl border border-violet/40 bg-violet/5 p-3" data-testid="wish">
              <p>„{wish.text}“</p>
              <Button className="mt-2 w-full text-sm" disabled={city.coins < cost} onClick={() => void updateCity((c, w, t) => grantWish(c, w, x.id, t))} data-testid="grant">
                Wunsch erfüllen · <Coins n={cost} />
              </Button>
              <p className="mt-1 text-xs text-muted">
                {city.coins < cost ? `Es fehlen noch ${fmt(cost - city.coins)} Münzen.` : `Danach liegt im Lager: ${decorById(wish.gift)!.name}. Aufstellen kannst du das Teil im Viertel über „Gestalten“.`}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function PeopleSheet({ city, world, now, district, start, onClose }: { city: CityState; world: CityWorld; now: number; /** Nur ein Viertel zeigen. */ district?: string; start?: string; onClose: () => void }) {
  const [open, setOpen] = useState(start);
  const here = RESIDENTS.filter((x) => city.residents?.[x.id] && (!district || x.district === district)).length;
  const shown = DISTRICTS.filter((d) => !district || d.id === district);
  return (
    <Sheet title="Bewohner" sub={`${here} von ${district ? 3 : RESIDENTS.length} eingezogen`} onClose={onClose}>
      <p className="text-sm text-muted">Wünsche bringen eine Geschichte und ein Schmuckteil, sonst nichts. Eilig hat es hier niemand.</p>
      {shown.map((d) => (
        <section key={d.id}>
          <SectionTitle>{d.name}</SectionTitle>
          <div className="space-y-2">
            {RESIDENTS.filter((x) => x.district === d.id).map((x) => (
              <ResidentCard key={x.id} x={x} city={city} world={world} now={now} open={open === x.id} onOpen={() => setOpen(open === x.id ? undefined : x.id)} />
            ))}
          </div>
        </section>
      ))}
    </Sheet>
  );
}

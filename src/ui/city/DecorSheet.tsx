/** Schmuck für einen freien Platz in der Gasse. */
import { CHEST_DECOR, RARE_DECOR, SHOP_DECOR, clearDecor, decorById, decorCost, placeDecor, type CityState, type CityWorld, type Decor } from '@core/city';
import { useApp } from '../../app/context';
import { Button, SectionTitle } from '../primitives';
import { DecorArt } from './ChestCard';
import { Coins } from './coins';
import { Sheet } from './Sheet';

export function DecorSheet({ slot, city, world, now, onClose }: { slot: string; city: CityState; world: CityWorld; now: number; onClose: () => void }) {
  const { updateCity } = useApp();
  const here = decorById(city.decor?.[slot]);
  const stock = (d: Decor) => city.stock?.[d.id] ?? 0;
  const grid = (items: readonly Decor[]) => (
    <div className="grid grid-cols-3 gap-2">
      {items.map((d) => {
        const cost = decorCost(city, world, d.id, now);
        return (
          <button key={d.id} type="button" disabled={d.id === here?.id || city.coins < cost} onClick={() => { void updateCity((c, w, t) => placeDecor(c, w, slot, d.id, t)); onClose(); }} data-testid={`decor-${d.id}`} className="flex flex-col items-center rounded-xl border border-line p-1.5 text-center text-xs disabled:opacity-40 active:bg-surface2">
            <span className="w-full rounded-lg" style={{ background: 'var(--city-land)' }}>
              <DecorArt id={d.id} className="mx-auto h-16" />
            </span>
            <span className="mt-1 leading-tight">{d.name}</span>
            <span className="text-muted">{stock(d) ? `${stock(d)}× im Lager` : <Coins n={cost} />}</span>
          </button>
        );
      })}
    </div>
  );
  const found = [...CHEST_DECOR, ...RARE_DECOR].filter((d) => stock(d) > 0);
  return (
    <Sheet title="Schmuck aufstellen" sub={here ? `Hier steht: ${here.name}` : 'Reine Zierde, ohne Rechenvorteil'} onClose={onClose}>
      {here && (
        <Button tone="ghost" className="w-full text-sm" onClick={() => { void updateCity((c) => clearDecor(c, slot)); onClose(); }} data-testid="clear-decor">
          {here.name} ins Lager räumen
        </Button>
      )}
      {found.length > 0 && (
        <>
          <SectionTitle>Aus Expeditionen</SectionTitle>
          {grid(found)}
        </>
      )}
      <SectionTitle>Vom Gärtner</SectionTitle>
      {grid(SHOP_DECOR)}
    </Sheet>
  );
}

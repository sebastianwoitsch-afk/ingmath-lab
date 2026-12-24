/** Aussehen eines Hauses: Wandfarbe und Dach. */
import { RARE_ROOFS, ROOFS, WALLS, paint, paintCost, roofById, wallById, type CityState, type CityWorld, type HouseLook, type Paint } from '@core/city';
import { useApp } from '../../app/context';
import { Art } from './art/Art';
import { houseShapes } from './art/houses';
import { Coins } from './coins';

export function LookPanel({ id, city, world, now }: { id: string; city: CityState; world: CityWorld; now: number }) {
  const { updateCity } = useApp();
  const look = city.looks?.[id];
  const row = (part: keyof HouseLook, title: string, items: readonly Paint[]) => {
    const cost = paintCost(city, world, part, items[0]!.id, now);
    return (
      <div className="mt-2">
        <div className="flex justify-between text-xs text-muted">
          <span>{title}</span>
          <span>
            neu streichen: <Coins n={cost} />
          </span>
        </div>
        <div className="mt-1 flex flex-wrap gap-2">
          <button type="button" aria-label={`${title}: wie im Zeitalter`} aria-pressed={!look?.[part]} onClick={() => void updateCity((c, w, t) => paint(c, w, id, part, undefined, t))} className={`h-10 rounded-full border-2 px-3 text-xs ${look?.[part] ? 'border-line' : 'border-accent'}`}>
            Original
          </button>
          {items.map((p) => {
            const price = paintCost(city, world, part, p.id, now);
            return (
              <button key={p.id} type="button" aria-label={`${title}: ${p.name}`} title={p.name} aria-pressed={look?.[part] === p.id} disabled={look?.[part] !== p.id && city.coins < price} onClick={() => void updateCity((c, w, t) => paint(c, w, id, part, p.id, t))} data-testid={`${part}-${p.id}`} className={`relative h-10 w-10 rounded-full border-2 disabled:opacity-40 ${look?.[part] === p.id ? 'border-accent ring-2 ring-accent/40' : 'border-line'}`} style={{ background: p.color }}>
                {price === 0 && (
                  <span className="absolute -right-1 -top-1 text-xs" aria-hidden>
                    ✨
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    );
  };
  return (
    <div className="rounded-2xl border border-line p-3" data-testid="look">
      <div className="flex justify-center rounded-xl" style={{ background: 'var(--city-land)' }}>
        <svg viewBox="-38 -54 76 76" className="h-28" aria-hidden>
          <Art shapes={houseShapes(city.houses[id]?.level ?? 1, city.age, { wall: wallById(look?.wall)?.color, roof: roofById(look?.roof)?.color })} />
        </svg>
      </div>
      {row('wall', 'Wand', WALLS)}
      {row('roof', 'Dach', [...ROOFS, ...RARE_ROOFS.filter((r) => city.roofs?.includes(r.id))])}
      <p className="mt-2 text-xs text-muted">Dächer mit ✨ stammen aus Expeditionen und sind gratis.</p>
    </div>
  );
}

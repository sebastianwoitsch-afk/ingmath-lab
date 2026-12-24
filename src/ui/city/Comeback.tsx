/** Rückkehr nach einer Pause: nur die drei wichtigsten Häuser statt einer langen Liste. */
import { comeback, type CityJob, type CityState, type CityWorld } from '@core/city';
import type { SkillId } from '@core/ids';
import { registry } from '../../app/registry';
import { Button } from '../primitives';
import { Portrait } from './SceneView';

export function Comeback({ city, world, now, onJobs, onHouse }: { city: CityState; world: CityWorld; now: number; onJobs: (j: readonly CityJob[]) => void; onHouse: (id: SkillId) => void }) {
  const back = comeback(city, world, now);
  if (!back) return null;
  const title = (id: SkillId): string => registry.skill(id)?.title ?? id;
  return (
    <section className="mt-3 rounded-2xl border border-[#d99a4c]/60 bg-[#d99a4c]/10 p-3" data-testid="comeback">
      <div className="flex items-center gap-3 [&_svg]:h-14 [&_svg]:w-14 [&_svg]:shrink-0">
        <Portrait who="balduin" />
        <p className="text-sm">
          <b>Schön, dass du da bist!</b> Fang mit diesen drei Häusern an, da bringt es am meisten. Der Rest läuft nicht weg.
        </p>
      </div>
      <ul className="mt-2 space-y-1.5">
        {back.houses.map((id) => (
          <li key={id}>
            <button type="button" onClick={() => onHouse(id)} className="flex min-h-11 w-full items-center justify-between gap-3 rounded-xl border border-line bg-surface px-3 text-left text-sm" data-comeback={id}>
              <span className="min-w-0 truncate font-medium">{title(id)}</span>
              <span className="shrink-0 text-xs text-warn">im Nebel ›</span>
            </button>
          </li>
        ))}
      </ul>
      <Button className="mt-2 w-full text-sm" onClick={() => onJobs(back.houses.map((id): CityJob => ({ kind: 'small', skillId: id })))} data-testid="comeback-go">
        Mit diesen drei anfangen
      </Button>
    </section>
  );
}

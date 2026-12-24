/** Universität: je Zeitalter einer von drei Wegen; ausprobierte Labs machen die Forschung günstiger. */
import { AGES, canRelearn, labCut, learnPath, pathById, pathsOf, relearnCost, researchCost, researchCut, type Age, type CityState, type CityWorld } from '@core/city';
import { useState } from 'react';
import { useApp } from '../../app/context';
import { registry } from '../../app/registry';
import { Bar, Button } from '../primitives';
import { Coins } from './coins';
import { Sheet } from './Sheet';

const pct = (x: number): string => `${Math.round(x * 100)} %`;

export function UniversitySheet({ city, world, now, onLabs, onClose }: { city: CityState; world: CityWorld; now: number; onLabs: () => void; onClose: () => void }) {
  const { updateCity } = useApp();
  const [picked, setPicked] = useState<string>();
  const labs = registry.modules().reduce((n, m) => n + m.labs.length, 0);
  const tried = Math.min(labs, world.labs ?? 0);
  const relearn = relearnCost(city, world, now);
  return (
    <Sheet title="Universität" sub="In jedem Zeitalter erforschst du einen von drei Wegen." onClose={onClose}>
      <div className="rounded-2xl border border-line p-3 text-sm" data-testid="labs">
        <div className="flex justify-between gap-2">
          <span>Labs ausprobiert</span>
          <span className="tabular-nums">
            {tried} von {labs}
          </span>
        </div>
        <div className="mt-1.5">
          <Bar value={tried / labs} tone="ok" />
        </div>
        <p className="mt-2 text-xs text-muted">
          Jedes Lab senkt die Forschungskosten dauerhaft um 1 %{labCut(world) + researchCut(city) > 0 ? ` (jetzt ${pct(1 - (1 - labCut(world)) * (1 - researchCut(city)))}${researchCut(city) ? ' mit der Säulenhalle' : ''})` : ''}. Es zählt nach 30 Sekunden und drei verschiedenen Einstellungen.
        </p>
        <Button tone="ghost" className="mt-2 w-full text-sm" onClick={onLabs}>
          Zu den Labs
        </Button>
      </div>
      {AGES.map((a) => {
        const current = city.research?.[a.id];
        const locked = city.age < a.id;
        const cost = current ? relearn : researchCost(city, world, a.id as Age);
        const choice = picked && pathById(picked)?.age === a.id && picked !== current ? pathById(picked) : undefined;
        const blocked = !!current && !canRelearn(city, now);
        return (
          <section key={a.id} className={`mt-3 rounded-2xl border border-line p-3 ${locked ? 'opacity-60' : ''}`} data-testid={`research-${a.id}`}>
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-sm font-semibold">{a.name}</span>
              <span className="text-xs text-muted">{locked ? '🔒 noch nicht erreicht' : current ? 'erforscht' : <Coins n={cost} />}</span>
            </div>
            <div className="mt-2 space-y-1.5" role="radiogroup" aria-label={`Weg in ${a.name}`}>
              {pathsOf(a.id).map((p) => (
                <button key={p.id} type="button" role="radio" aria-checked={(choice?.id ?? current) === p.id} disabled={locked} onClick={() => setPicked(p.id)} data-testid={`path-${p.id}`} className={`flex w-full items-start gap-2.5 rounded-xl border p-2 text-left text-sm ${current === p.id ? 'border-ok bg-ok/10' : choice?.id === p.id ? 'border-accent bg-accent/10' : 'border-line'}`}>
                  <span className="text-xl" aria-hidden>
                    {p.icon}
                  </span>
                  <span className="min-w-0">
                    <span className="font-medium">
                      {p.title}
                      {current === p.id && ' ✓'}
                    </span>
                    <span className="block text-xs text-muted">{p.effect}</span>
                  </span>
                </button>
              ))}
            </div>
            {choice && (
              <>
                <Button className="mt-2 w-full text-sm" disabled={blocked || city.coins < cost} onClick={() => void updateCity((c, w, t) => learnPath(c, w, choice.id, t))} data-testid="learn">
                  {current ? 'Umlernen' : 'Erforschen'} · <Coins n={cost} />
                </Button>
                {blocked ? (
                  <p className="mt-1 text-center text-xs text-warn">Umgelernt hast du diese Woche schon. Ab Montag geht es wieder.</p>
                ) : city.coins < cost ? (
                  <p className="mt-1 text-center text-xs text-warn">Es fehlen noch {(cost - city.coins).toLocaleString('de-DE')} Münzen.</p>
                ) : (
                  current && <p className="mt-1 text-center text-xs text-muted">Der neue Weg ersetzt „{pathById(current)?.title}“. Das geht einmal pro Woche.</p>
                )}
              </>
            )}
          </section>
        );
      })}
    </Sheet>
  );
}

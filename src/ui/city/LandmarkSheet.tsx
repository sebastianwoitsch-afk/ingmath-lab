/** Wahrzeichen: acht Teile je Zeitalter, jedes für eine Blaupause und Münzen. */
import { AGES, LANDMARK, LANDMARKS, buildPart, partCheck, type Age, type CityState } from '@core/city';
import { useState } from 'react';
import { useApp } from '../../app/context';
import { Button } from '../primitives';
import { Art } from './art/Art';
import { monumentShapes } from './art/monuments';
import { Coins } from './coins';
import { Sheet } from './Sheet';

export function LandmarkSheet({ city, onHall, onClose }: { city: CityState; onHall: () => void; onClose: () => void }) {
  const { updateCity } = useApp();
  // Zuerst das, woran gerade gebaut wird, sonst das neueste erreichbare
  const [age, setAge] = useState<Age>(() => LANDMARKS.find((l) => l.age <= city.age && !partCheck(city, l.age).done)?.age ?? city.age);
  const l = LANDMARKS[age]!;
  const p = partCheck(city, age);
  const prints = city.blueprints ?? 0;
  return (
    <Sheet title="Wahrzeichen" sub={`📐 ${prints} ${prints === 1 ? 'Blaupause' : 'Blaupausen'} im Rathaus`} onClose={onClose}>
      <div className="grid grid-cols-6 gap-1" role="tablist" aria-label="Zeitalter">
        {LANDMARKS.map((x) => {
          const c = partCheck(city, x.age);
          return (
            <button key={x.age} type="button" role="tab" aria-selected={x.age === age} aria-label={`${x.name}: ${c.locked ? 'noch nicht erreicht' : `${c.built} von ${LANDMARK.parts} Teilen`}`} onClick={() => setAge(x.age)} className={`rounded-xl border p-0.5 text-center text-[10px] ${x.age === age ? 'border-accent bg-accent/10' : 'border-line'}`} data-testid={`landmark-${x.age}`}>
              <svg viewBox="-46 -64 92 92" className={`w-full ${c.locked ? 'opacity-35 grayscale' : ''}`} aria-hidden>
                <Art shapes={monumentShapes(x.age, c.locked ? LANDMARK.parts : c.built)} />
              </svg>
              {c.locked ? '🔒' : c.done ? '✓' : `${c.built}/${LANDMARK.parts}`}
            </button>
          );
        })}
      </div>
      <div className="mt-3 flex justify-center rounded-2xl" style={{ background: 'var(--city-land)' }}>
        <svg viewBox="-60 -68 120 104" className="h-48" aria-hidden data-testid="monument">
          <Art shapes={monumentShapes(age, p.built)} />
        </svg>
      </div>
      <div className="mt-2 flex items-baseline justify-between gap-2">
        <div className="text-base font-semibold">{l.name}</div>
        <span className="text-xs text-muted">{AGES[age]!.name}</span>
      </div>
      <p className={`mt-1 rounded-xl px-3 py-2 text-sm ${p.done ? 'bg-ok/10 text-ok' : 'bg-surface2'}`} data-testid="benefit">
        {p.done ? '✓ Aktiv: ' : 'Vorteil, sobald alle Teile stehen: '}
        {l.benefit}
      </p>
      {p.locked ? (
        <p className="mt-3 rounded-2xl border border-line p-3 text-sm text-muted">Bauen kannst du es, sobald deine Stadt das Zeitalter {AGES[age]!.name} erreicht hat.</p>
      ) : (
        <>
          <ol className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1 text-sm">
            {l.parts.map((name, i) => (
              <li key={name} className={i < p.built ? 'text-ok' : i === p.built ? 'font-semibold' : 'text-muted'}>
                {i < p.built ? '✓' : `${i + 1}.`} {name}
              </li>
            ))}
          </ol>
          {!p.done && (
            <>
              <Button className="mt-3 w-full" disabled={!p.ok} onClick={() => void updateCity((c, w, t) => buildPart(c, w, age, t))} data-testid="build-part">
                Teil {p.built + 1} bauen · 1 📐 + <Coins n={p.cost} />
              </Button>
              {p.missingCoins > 0 && <p className="mt-1 text-center text-xs text-warn">Es fehlen noch {p.missingCoins.toLocaleString('de-DE')} Münzen.</p>}
              {p.missingPrint && (
                <Button tone="ghost" className="mt-2 w-full text-sm" onClick={onHall}>
                  So bekommst du eine Blaupause
                </Button>
              )}
            </>
          )}
        </>
      )}
      <p className="mt-3 px-1 text-xs text-muted">{l.fact}</p>
    </Sheet>
  );
}

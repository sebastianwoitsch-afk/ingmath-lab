/** Expedition in den Nebel: Ausrüstung wählen, Weg mit drei Stationen, Truhen mit bekanntem Inhalt. */
import { STATIONS, TRIP, chestAt, gearCost, startTrip, tripReady, tripsLeft, tripsPerWeek, type CityJob, type CityState, type CityWorld, type Gear } from '@core/city';
import { useState } from 'react';
import { useApp } from '../../app/context';
import { Button } from '../primitives';
import { RewardIcon, rewardText } from './ChestCard';
import { Coins } from './coins';
import { Mist, MistDefs } from './Plot';
import { Sheet } from './Sheet';

const SPOTS = [[62, 92], [170, 52], [282, 84]] as const;
const GEAR_NAME: Record<Gear, string> = { 4: 'Leichte', 8: 'Mittlere', 12: 'Schwere' };

/** Weg durch den Nebel; geschaffte Stationen liegen frei. */
function Trail({ done, calm }: { done: number; calm: boolean }) {
  return (
    <svg viewBox="0 0 340 132" className="block w-full rounded-2xl" style={{ background: 'linear-gradient(#5d7387, #3c5247)' }} role="img" aria-label={`Weg mit drei Stationen, ${done} geschafft`} data-testid="trail">
      <MistDefs />
      <path d="M0 116C30 112 40 100 62 92S120 56 170 52S240 88 282 84S330 60 344 56" fill="none" stroke="#c9b98a" strokeWidth={7} strokeLinecap="round" strokeDasharray="2 11" />
      {[[24, 78], [44, 66], [92, 72], [112, 98], [206, 96], [228, 40]].map(([x, y]) => (
        <path key={x} d={`M${x} ${y! - 26}l10 18h-6l8 14h-24l8 -14h-6z`} fill="#2f4a3c" />
      ))}
      <path d="M150 48V28h9v-7h9v7h8v20M182 48V22h10v26" fill="none" stroke="#a9a39a" strokeWidth={5} strokeLinejoin="round" />
      <path d="M268 78l10 -34l8 12l9 -26l12 48z" fill="#6fc7e8" opacity={0.85} />
      {SPOTS.map(([x, y], i) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          {i > done && (
            <g transform="translate(0 6) scale(1.5)">
              <Mist dense calm={calm} />
            </g>
          )}
          <circle r={14} fill={i < done ? '#34a978' : i === done ? '#f5c451' : '#7d8b96'} stroke="#ffffff" strokeWidth={2} />
          <text y={5} textAnchor="middle" fontSize={14} fontWeight={700} fill={i === done ? '#3a2a05' : '#ffffff'}>
            {i < done ? '✓' : i + 1}
          </text>
          <text y={30} textAnchor="middle" fontSize={11} fontWeight={600} fill="#ffffff" stroke="#22303a" strokeWidth={2.5} paintOrder="stroke">
            {STATIONS[i]}
          </text>
        </g>
      ))}
    </svg>
  );
}

export function TripSheet({ city, world, now, calm, onJob, onClose }: { city: CityState; world: CityWorld; now: number; calm: boolean; onJob: (j: CityJob) => void; onClose: () => void }) {
  const { updateCity } = useApp();
  const [gear, setGear] = useState<Gear>(4);
  const trip = city.trip;
  const g = trip?.gear ?? gear;
  const done = trip?.done ?? 0;
  const left = tripsLeft(city, now);
  const ready = tripReady(city, world);
  const cost = gearCost(city, world, gear, now);
  const chests = STATIONS.map((name, i) => (
    <li key={name} className={`flex items-center gap-3 rounded-xl border border-line p-2 text-sm ${i < done ? 'opacity-50' : ''}`}>
      {i < done ? <span className="flex h-10 w-10 items-center justify-center text-ok">✓</span> : <RewardIcon r={chestAt(city, world, g, i, now)} age={city.age} className="h-10 w-10 shrink-0" />}
      <span className="min-w-0">
        <span className="font-medium">
          {i + 1}. {name}
        </span>
        <span className="block text-xs text-muted">{i < done ? 'Truhe geöffnet' : rewardText(chestAt(city, world, g, i, now))}</span>
      </span>
    </li>
  ));
  return (
    <Sheet title="Expedition in den Nebel" sub={trip ? `${GEAR_NAME[trip.gear]} Ausrüstung · Station ${done + 1} von ${TRIP.stages}` : `Diese Woche noch ${left} von ${tripsPerWeek(city)}`} onClose={onClose}>
      <Trail done={done} calm={calm} />
      {!trip && (
        <div className="mt-3 text-sm font-semibold">Ausrüstung</div>
      )}
      {!trip && (
        <div className="mt-1.5 grid grid-cols-3 gap-2" role="radiogroup" aria-label="Ausrüstung">
          {TRIP.gears.map((x) => (
            <button key={x} type="button" role="radio" aria-checked={gear === x} onClick={() => setGear(x)} data-testid={`gear-${x}`} className={`min-h-14 rounded-xl border p-1.5 text-sm ${gear === x ? 'border-accent bg-accent/10' : 'border-line'}`}>
              <span className="font-medium">{GEAR_NAME[x]}</span>
              <span className="block text-xs">
                <Coins n={gearCost(city, world, x, now)} />
              </span>
            </button>
          ))}
        </div>
      )}
      <ul className="mt-3 space-y-1.5">{chests}</ul>
      <p className="mt-2 px-1 text-xs text-muted">Eine Truhe öffnet sich mit 2 von 3 richtigen Aufgaben. Mit 3 von 3 liegt zusätzlich eine Seite der Stadtchronik darin. Die Aufgaben zahlen den normalen Lohn und kommen nur aus deiner täglichen Übung.</p>
      {trip ? (
        <Button className="mt-3 w-full" onClick={() => { onClose(); onJob({ kind: 'trip', id: trip.id, stage: trip.done }); }} data-testid="station">
          Zur Station {done + 1}: {STATIONS[done]} · 3 Aufgaben
        </Button>
      ) : (
        <Button className="mt-3 w-full" disabled={!ready || !left || city.coins < cost} onClick={() => void updateCity((c, w, t) => startTrip(c, w, gear, t))} data-testid="start-trip">
          Ausrüsten · <Coins n={cost} />
        </Button>
      )}
      {!trip && (!ready || !left || city.coins < cost) && (
        <p className="mt-1 text-center text-xs text-warn">{!ready ? `Dafür brauchst du mindestens ${TRIP.minHouses} Häuser aus der täglichen Übung.` : !left ? 'Für diese Woche war das die letzte. Ab Montag geht es weiter.' : `Es fehlen noch ${(cost - city.coins).toLocaleString('de-DE')} Münzen.`}</p>
      )}
    </Sheet>
  );
}

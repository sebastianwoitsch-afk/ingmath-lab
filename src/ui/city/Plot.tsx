/** Ein Grundstück: leer, Zelt, Bauplatz oder Haus – mit Dunst, Nebel oder ruhend. */
import { chainOf, creatureById, creaturesInTown, isGiant, isResting, roofById, wallById, weatherOf, type CityState, type CityWorld } from '@core/city';
import { Art } from './art/Art';
import { CreatureGroup } from './CreatureArt';
import { houseShapes, plotShapes, tentShapes } from './art/houses';

export type PlotKind = 'empty' | 'tent' | 'ready' | 'house' | 'resting';

export function plotKind(city: CityState, world: CityWorld, id: string): PlotKind {
  if (city.houses[id]) return isResting(city, world, id) ? 'resting' : 'house';
  if (world.daily(id)) return 'ready';
  return city.tents.includes(id) ? 'tent' : 'empty';
}

/** Nebelschwaden über einem Haus. */
export function Mist({ dense, calm }: { dense: boolean; calm: boolean }) {
  const puffs: [number, number, number, number][] = [
    [-14, -4, 26, 11],
    [15, -10, 24, 10],
    [0, -20, 28, 12],
    [-4, 4, 30, 10],
  ];
  return (
    <g className={calm ? '' : 'city-mist'} opacity={dense ? 0.95 : 0.4}>
      {(dense ? puffs : puffs.slice(0, 2)).map(([x, y, rx, ry], i) => (
        <ellipse key={i} cx={x} cy={y} rx={rx} ry={ry} fill="url(#mist)" />
      ))}
    </g>
  );
}

export const MistDefs = () => (
  <defs>
    <radialGradient id="mist">
      <stop offset="0" stopColor="#f4f7fa" stopOpacity="0.95" />
      <stop offset="0.6" stopColor="#e3e9ef" stopOpacity="0.7" />
      <stop offset="1" stopColor="#dbe3ea" stopOpacity="0" />
    </radialGradient>
  </defs>
);

/** Goldener Boden unter dem Haus einer Rechenhilfe. */
const TrickGround = () => <path d="M0 -17L36 1L0 19L-36 1Z" fill="#f6c445" fillOpacity={0.38} stroke="#ffe08a" strokeWidth={1.6} strokeLinejoin="round" />;

/** Schild mit Glühbirne vorn am Grundstück einer Rechenhilfe. */
export const TrickSign = () => (
  <g data-testid="trick-sign">
    <path d="M0 0V16" stroke="#6b4630" strokeWidth={2.4} strokeLinecap="round" />
    <circle cy={-6} r={9} fill="#ffd34d" stroke="#5a430c" strokeWidth={1.4} />
    <path d="M-2.2 -2.6C-2.2 -4.4 -4.3 -5.2 -4.3 -7.9A4.3 4.3 0 0 1 4.3 -7.9C4.3 -5.2 2.2 -4.4 2.2 -2.6Z" fill="#fffbe6" stroke="#5a430c" strokeWidth={1.1} strokeLinejoin="round" />
    <path d="M-1.9 -0.8H1.9" stroke="#5a430c" strokeWidth={1.5} strokeLinecap="round" />
  </g>
);

export function PlotArt({ city, world, id, now, calm }: { city: CityState; world: CityWorld; id: string; now: number; calm: boolean }) {
  const kind = plotKind(city, world, id);
  const look = { wall: wallById(city.looks?.[id]?.wall)?.color, roof: roofById(city.looks?.[id]?.roof)?.color };
  const weather = kind === 'house' ? weatherOf(world, id, now) : 'clear';
  const level = city.houses[id]?.level ?? 0;
  const site = city.sites?.[id] !== undefined;
  const guest = creaturesInTown(city, world).find((x) => x.at === id);
  const disturbed = kind === 'house' && weather !== 'fog' && chainOf(city, world, id, now).state === 'fog';
  const trick = world.skill(id)?.trick;
  return (
    <>
      {guest && isGiant(guest.id) && (
        <g transform="translate(13 -37) scale(0.8)" data-testid="giant">
          <g className={calm ? '' : 'creature-hop'}>
            <CreatureGroup c={creatureById(guest.id)!} />
          </g>
        </g>
      )}
      {trick && <TrickGround />}
      {kind === 'house' && <Art shapes={houseShapes(level, city.age, look)} />}
      {kind === 'resting' && (
        <g opacity={0.5} style={{ filter: 'grayscale(1)' }}>
          <Art shapes={houseShapes(level, city.age, look)} />
        </g>
      )}
      {kind === 'tent' && <Art shapes={tentShapes()} />}
      {(kind === 'empty' || kind === 'ready') && <Art shapes={plotShapes(kind === 'ready')} />}
      {trick && (
        <g transform="translate(-27 5)">
          <TrickSign />
        </g>
      )}
      {site && (
        <g stroke="#8a5a2b" strokeWidth={1.8} strokeLinecap="round" fill="none">
          <path d="M-22 12V-24M22 12V-24M0 20V-30M-24 -4H24M-24 -18H24M-22 -4L0 -18M0 -4L22 -18" />
          <g transform="translate(0 14)">
            <path d="M-13 -5H13V5H-13Z" fill="#fbbf24" stroke="#3a2a05" strokeWidth={1} />
            <path d="M-9 5L-3 -5M-1 5L5 -5M7 5L12 -3" stroke="#3a2a05" strokeWidth={2.2} />
          </g>
        </g>
      )}
      {weather !== 'clear' && <Mist dense={weather === 'fog'} calm={calm} />}
      {kind === 'resting' && (
        <text x={14} y={-22} fontSize={13} fontWeight={700} fill="#ffffff" stroke="#33404d" strokeWidth={3} paintOrder="stroke">
          Zz
        </text>
      )}
      {disturbed && (
        <g transform="translate(24 -26)">
          <circle r={7.5} fill="#fbbf24" stroke="#3a2a05" strokeWidth={1} />
          <path d="M-3.4 0h2.4M1 0h2.4M-1 -2.6L1 2.6" stroke="#3a2a05" strokeWidth={1.5} strokeLinecap="round" />
        </g>
      )}
      {guest && !isGiant(guest.id) && (
        <g transform="translate(-22 -20) scale(0.44)">
          <g className={calm ? '' : 'creature-hop'}>
            <CreatureGroup c={creatureById(guest.id)!} />
          </g>
        </g>
      )}
      {level > 0 && kind === 'house' && (
        <g transform={`translate(${-(level - 1) * 3.4} 21)`}>
          {Array.from({ length: level }, (_, i) => (
            <circle key={i} cx={i * 6.8} cy={0} r={2.2} fill="#ffe08a" stroke="#5a430c" strokeWidth={0.8} />
          ))}
        </g>
      )}
    </>
  );
}

/** Stadtkarte: fünfzehn Viertel rund um das Rathaus. Ein Tipp zoomt hinein. */
import { AGES, DISTRICTS, LANDMARKS, RESIDENTS, SETS, banners, creatureById, creaturesInTown, crestLevel, isGiant, isResting, setDone, weatherOf, type CityState, type CityWorld } from '@core/city';
import { Art } from './art/Art';
import { houseShapes } from './art/houses';
import { cartShapes, fountainShapes, landmarkShapes, lanternShapes, townHallShapes, treeShapes } from './art/landmarks';
import { monumentShapes } from './art/monuments';
import { Boat, FerrisWheel } from './Boat';
import { Banner, GiantMonument } from './Crest';
import { CreatureGroup } from './CreatureArt';
import { Figure } from './Figure';
import { Person } from './Person';
import { Mist, MistDefs } from './Plot';

/** Mittelpunkte der Viertel im Uhrzeigersinn; das Rathaus steht in der Mitte. */
const POS: Readonly<Record<string, readonly [number, number]>> = {
  fr: [94, 74],
  st: [266, 74],
  ns: [68, 206],
  fn: [292, 206],
  pr: [94, 338],
  eq: [266, 338],
  gr: [94, 478],
  sq: [266, 478],
  df: [94, 612],
  it: [266, 612],
  dg: [94, 746],
  cx: [266, 746],
  nu: [94, 880],
  vg: [266, 880],
  mx: [180, 1012],
};
const HALL = [180, 212] as const;
const MINI: readonly (readonly [number, number])[] = [
  [-40, 6],
  [40, 6],
  [-24, 17],
  [24, 17],
  [0, 26],
];

/** Bauplätze der sechs Wahrzeichen: x, y, Größe. Die Eisenbrücke steht über dem Fluss. */
const MONUMENT: readonly (readonly [number, number, number])[] = [
  [22, 146, 0.42],
  [180, 118, 0.5],
  [180, 56, 0.5],
  [340, 140, 0.4],
  [335, 292, 0.4],
  [180, 344, 0.52],
];
/** Figuren aus dem Museum, rund um den Rathausplatz. */
const FIGURES: readonly (readonly [number, number])[] = [
  [134, 240],
  [164, 243],
  [138, 172],
  [224, 172],
  [128, 152],
  [234, 152],
  [152, 314],
  [208, 314],
];

export interface DistrictStat {
  readonly built: number;
  readonly total: number;
  readonly fog: number;
  readonly haze: number;
  readonly level: number;
}

export function districtStat(city: CityState, world: CityWorld, id: string, now: number): DistrictStat {
  const skills = world.skills.filter((s) => s.district === id);
  const houses = skills.filter((s) => city.houses[s.id] && !isResting(city, world, s.id));
  const w = houses.map((s) => weatherOf(world, s.id, now));
  return {
    built: houses.length,
    total: skills.filter((s) => world.learning(s.id)).length,
    fog: w.filter((x) => x === 'fog').length,
    haze: w.filter((x) => x === 'haze').length,
    level: houses.length ? Math.round(houses.reduce((a, s) => a + city.houses[s.id]!.level, 0) / houses.length) : 0,
  };
}

const plate = (x: number, y: number, r: number): string => `M${x} ${y - r / 2}L${x + r} ${y}L${x} ${y + r / 2}L${x - r} ${y}Z`;

/** Feuerwerk über dem Rathaus; ohne Animationen als fertiges Bild. */
function Fireworks({ calm }: { calm: boolean }) {
  const shows: readonly (readonly [x: number, y: number, r: number, color: string, delay: number])[] = [
    [180, 74, 34, '#fbbf24', 0],
    [128, 104, 26, '#f472b6', 0.5],
    [236, 98, 28, '#38bdf8', 0.9],
    [156, 52, 22, '#a3e635', 1.4],
    [212, 48, 24, '#c084fc', 1.8],
  ];
  return (
    <g pointerEvents="none" data-testid="fireworks">
      {shows.map(([x, y, r, color, delay]) => (
        <g key={delay} transform={`translate(${x} ${y})`}>
          <g className={calm ? '' : 'firework'} style={{ animationDelay: `${delay}s` }}>
            {Array.from({ length: 12 }, (_, i) => {
              const a = (i * Math.PI) / 6;
              return (
                <g key={i}>
                  <path d={`M${Math.cos(a) * r * 0.35} ${Math.sin(a) * r * 0.35}L${Math.cos(a) * r * 0.8} ${Math.sin(a) * r * 0.8}`} stroke={color} strokeWidth={2} strokeLinecap="round" />
                  <circle cx={Math.cos(a) * r} cy={Math.sin(a) * r} r={1.8} fill={color} />
                </g>
              );
            })}
          </g>
        </g>
      ))}
    </g>
  );
}

export function CityMap({ city, world, now, calm, onDistrict, onHall, onLandmark, onShip, onFair, burst, party = false }: { city: CityState; world: CityWorld; now: number; calm: boolean; onDistrict: (id: string) => void; onHall: () => void; onLandmark?: () => void; onShip?: () => void; onFair?: () => void; burst: { key: number; coins: number } | undefined; party?: boolean }) {
  const has = (m: string) => city.milestones[m] !== undefined;
  const b = banners(city);
  const guests = creaturesInTown(city, world);
  const press = (f: () => void) => ({
    role: 'button',
    tabIndex: 0,
    onClick: f,
    onKeyDown: (e: { key: string; preventDefault(): void }) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      f();
    },
    className: 'cursor-pointer outline-none [&:focus-visible>.plate]:stroke-[3]',
  });
  return (
    <svg viewBox="0 0 360 1084" className="block w-full select-none rounded-2xl" style={{ background: 'var(--city-land)' }} role="group" aria-label={`Stadtkarte von ${city.name}`}>
      <MistDefs />
      {/* Fluss */}
      <path d="M-10 262C70 270 88 276 150 282S300 262 370 290" fill="none" stroke="#5aa9d6" strokeWidth={17} opacity={0.85} />
      <path d="M-10 260C70 268 88 274 150 280S300 260 370 288" fill="none" stroke="#a9daf3" strokeWidth={2} opacity={0.6} />
      {/* Straßen zum Rathaus */}
      {/* Altstadt und Terrassenviertel liegen vor der Mauer und hängen an den beiden südlichen Vierteln, Bergviertel und Wasserviertel dahinter, Gartenviertel und Funkviertel weiter unten, das Weberviertel am Südende */}
      <path d="M94 352V620M266 352V620M94 486H266M94 620V754M266 620V754M94 754H266M94 754V888M266 754V888M94 888H266M180 888V1020" fill="none" stroke="var(--city-road)" strokeWidth={has('lane-three') ? 11 : 8} strokeLinecap="round" />
      {Object.entries(POS).filter(([, [, y]]) => y < 400).map(([, [x, y]]) => (
        <path key={`${x}/${y}`} d={`M${HALL[0]} ${HALL[1] + 8}L${x} ${y + 10}`} stroke="var(--city-road)" strokeWidth={has('lane-three') ? 11 : 8} strokeLinecap="round" />
      ))}
      {([[16, 134, 0], [344, 128, 3], [180, 34, 2], [16, 396], [346, 392], [180, 452], [14, 446], [346, 446], [12, 536], [348, 536], [62, 566], [300, 566], [30, 640], [332, 640], [180, 566], [180, 640], [40, 716], [320, 716], [66, 764], [294, 764], [22, 790], [338, 790], [40, 850], [320, 850], [180, 790, 1], [180, 836], [22, 918], [338, 918], [40, 972], [320, 972], [70, 1040, 1], [290, 1040], [110, 1064], [250, 1064, 2], [100, 700], [260, 700], [150, 120, 1], [212, 128, 1]] as const).filter(([, , a]) => a === undefined || !city.landmarks?.[a]).map(([x, y]) => (
        <g key={`${x}/${y}`} transform={`translate(${x} ${y})`}>
          <Art shapes={treeShapes()} />
        </g>
      ))}
      {DISTRICTS.map((d) => {
        const [x, y] = POS[d.id]!;
        const s = districtStat(city, world, d.id, now);
        const minis = s.built ? Math.max(1, Math.ceil((s.built / Math.max(1, s.total)) * MINI.length)) : 0;
        const label = `${s.built}/${s.total}`;
        return (
          <g key={d.id} {...press(() => onDistrict(d.id))} aria-label={`${d.name}: ${s.built} von ${s.total} Häusern${s.fog ? `, ${s.fog} im Nebel` : ''}`} data-district={d.id}>
            <rect x={x - 66} y={y - 62} width={132} height={128} fill="transparent" />
            <path className="plate" d={plate(x, y + 8, 64)} fill="var(--city-plate)" stroke="var(--city-road)" strokeWidth={1.5} />
            {/* Riesen schauen von hinten über die Dächer */}
            {guests
              .filter((g) => isGiant(g.id) && world.skill(g.at)?.district === d.id)
              .slice(0, 1)
              .map((g) => (
                <g key={g.id} transform={`translate(${x - 6} ${y - 40}) scale(0.95)`} data-testid="map-giant">
                  <g className={calm ? '' : 'creature-hop'}>
                    <CreatureGroup c={creatureById(g.id)!} />
                  </g>
                </g>
              ))}
            <g transform={`translate(${x} ${y - 1}) scale(0.86)`} opacity={s.built ? 1 : 0.55}>
              <Art shapes={landmarkShapes(d.id, city.age)} />
            </g>
            {MINI.slice(0, minis).map(([mx, my], i) => (
              <g key={i} transform={`translate(${x + mx} ${y + my}) scale(0.46)`}>
                <Art shapes={houseShapes(Math.max(1, s.level - (i % 2)), city.age)} />
              </g>
            ))}
            {s.fog > 0 && (
              <g transform={`translate(${x} ${y + 6}) scale(${1 + Math.min(1, s.fog / Math.max(1, s.built)) * 0.7})`}>
                <Mist dense={s.fog / Math.max(1, s.built) > 0.25} calm={calm} />
              </g>
            )}
            {guests
              .filter((g) => !isGiant(g.id) && world.skill(g.at)?.district === d.id)
              .slice(0, 2)
              .map((g, i) => (
                <g key={g.id} transform={`translate(${x + (i ? -46 : 46)} ${y - 26}) scale(0.5)`} data-testid="map-creature">
                  <g className={calm ? '' : 'creature-hop'} style={{ animationDelay: `${i * 0.7}s` }}>
                    <CreatureGroup c={creatureById(g.id)!} />
                  </g>
                </g>
              ))}
            {crestLevel(city, d.id) && (
              <g transform={`translate(${x - 30} ${y - 12})`} data-testid="map-crest">
                <Banner level={crestLevel(city, d.id)!} />
              </g>
            )}
            {d.id === 'gr' && city.milestones.giants !== undefined && (
              <g transform={`translate(${x + 44} ${y + 22}) scale(0.5)`}>
                <GiantMonument />
              </g>
            )}
            {RESIDENTS.filter((r) => r.district === d.id && city.residents?.[r.id]).map((r) => (
              <g key={r.id} transform={`translate(${x + [-34, 34, -48][r.order]!} ${y + [36, 37, 30][r.order]!}) scale(0.7)`} data-testid="resident">
                <Person id={r.id} />
              </g>
            ))}
            <g transform={`translate(${x} ${y + 50})`}>
              <rect x={-66} y={-11} width={132} height={21} rx={10.5} fill="var(--c-surface)" stroke="var(--c-line)" />
              <text x={-58} y={4} fontSize={11} fontWeight={600} fill="var(--c-text)">
                {d.name}
              </text>
              <text x={58} y={4} fontSize={10} textAnchor="end" fill={s.fog ? 'var(--c-warn)' : 'var(--c-muted)'}>
                {s.fog ? `☁${s.fog}` : label}
              </text>
            </g>
          </g>
        );
      })}
      {LANDMARKS.filter((l) => city.landmarks?.[l.age]).map((l) => {
        const [x, y, k] = MONUMENT[l.age]!;
        return (
          <g key={l.age} {...press(() => onLandmark?.())} aria-label={`${l.name}: ${city.landmarks![l.age]} von 8 Teilen`} data-testid={`map-landmark-${l.age}`}>
            <rect x={x - 24} y={y - 32} width={48} height={52} fill="transparent" />
            <g transform={`translate(${x} ${y}) scale(${k})`}>
              <Art shapes={monumentShapes(l.age, city.landmarks![l.age]!)} />
            </g>
          </g>
        );
      })}
      {onShip && (
        <g {...press(onShip)} aria-label="Handelsschiff am Kontor" data-testid="map-ship">
          <rect x={158} y={262} width={44} height={34} fill="transparent" />
          <g transform="translate(180 287)">
            <g className={calm ? '' : 'city-boat'}>
              <Boat />
            </g>
          </g>
        </g>
      )}
      {onFair && (
        <g {...press(onFair)} aria-label="Jahrmarkt" data-testid="map-fair">
          <rect x={158} y={366} width={48} height={42} fill="transparent" />
          <g transform="translate(178 402)">
            <FerrisWheel calm={calm} />
          </g>
        </g>
      )}
      <g {...press(onHall)} aria-label={`Rathaus: ${AGES[city.age]!.townHall}`} data-testid="town-hall">
        <rect x={128} y={150} width={104} height={96} fill="transparent" />
        <path className="plate" d={plate(HALL[0], HALL[1], 56)} fill="var(--city-square)" stroke="var(--city-road)" strokeWidth={1.5} />
        <g transform={`translate(${HALL[0]} ${HALL[1] - 6})`}>
          <Art shapes={townHallShapes(city.age)} />
        </g>
        {has('first-house') && (
          <g transform={`translate(${HALL[0] - 30} ${HALL[1] + 13}) scale(0.9)`}>
            <Art shapes={fountainShapes()} />
          </g>
        )}
        {has('five-clear') &&
          [[-46, 1], [46, 1], [22, 18]].map(([x, y]) => (
            <g key={x} transform={`translate(${HALL[0] + x!} ${HALL[1] + y!})`}>
              <Art shapes={lanternShapes()} />
            </g>
          ))}
        {has('first-creature') && (
          <g transform={`translate(${HALL[0] - 40} ${HALL[1] - 22}) rotate(-18)`} data-testid="net">
            <path d="M0 6V30" stroke="#7a5630" strokeWidth={2.2} strokeLinecap="round" />
            <path d="M-8 -2a8 8 0 1 0 16 0C8 6 4 12 0 14C-4 12 -8 6 -8 -2" fill="#ffffff" fillOpacity={0.35} stroke="#e8edf2" strokeWidth={0.8} />
            <path d="M-6 3H6M-4 8H4M-3 -8V11M3 -8V11" stroke="#e8edf2" strokeWidth={0.7} />
            <ellipse cy={-2} rx={8} ry={8} fill="none" stroke="#7a5630" strokeWidth={1.6} />
          </g>
        )}
        {has('inspection') && (
          <g transform={`translate(${HALL[0] + 13} ${HALL[1] + 9})`} data-testid="plaque">
            <circle r={5.4} fill="#d99a1c" stroke="#7a5208" strokeWidth={0.8} />
            <circle r={3.9} fill="#f5c451" />
            <path d="M-2 0.2L-0.6 1.8L2.2 -1.6" fill="none" stroke="#6b4408" strokeWidth={1.3} strokeLinecap="round" strokeLinejoin="round" />
          </g>
        )}
        {has('big-project') && (
          <g transform={`translate(${HALL[0] - 13} ${HALL[1] + 8})`} data-testid="wreath">
            <circle r={4.6} fill="none" stroke="#3f7a3a" strokeWidth={2.6} />
            <circle r={4.6} fill="none" stroke="#7fbf6a" strokeWidth={1} strokeDasharray="1.4 2.2" />
            <path d="M0 4.4L-2.4 9M0 4.4L2.4 9" stroke="#d0483f" strokeWidth={1.4} strokeLinecap="round" />
          </g>
        )}
        {SETS.map((s, i) =>
          setDone(city, s.id) ? (
            <g key={s.id} transform={`translate(${FIGURES[i]![0]} ${FIGURES[i]![1]}) scale(0.72)`} data-testid="figure">
              <Figure id={s.id} />
            </g>
          ) : null,
        )}
        {has('ten-creatures') && (
          <g transform={`translate(${HALL[0] + 32} ${HALL[1] + 12})`} data-testid="statue-ten">
            <path d="M-9 9L0 13.5L9 9V4L0 8.5L-9 4Z M-9 4L0 -.5L9 4L0 8.5Z" fill="#c9ced4" stroke="#6b7580" strokeWidth={0.8} />
            <g transform="translate(0 -6) scale(0.42)" style={{ filter: 'grayscale(1) brightness(1.15)' }}>
              <CreatureGroup c={creatureById('core/root-of-sum')!} />
            </g>
          </g>
        )}
        {(b.pennants > 0 || b.banners > 0) && (
          <g transform={`translate(${HALL[0] + 34} ${HALL[1] - 34})`}>
            <path d="M0 0V34" stroke="#6b5a45" strokeWidth={1.4} />
            {b.banners > 0 && <path d="M0 1h13v15l-6.5-4L0 16z" fill="#7c3aed" />}
            {Array.from({ length: b.pennants }, (_, i) => (
              <path key={i} d={`M0 ${(b.banners ? 18 : 2) + i * 6}l9 2.4l-9 2.4z`} fill="#38bdf8" />
            ))}
          </g>
        )}
        <g transform={`translate(${HALL[0]} ${HALL[1] + 41})`}>
          <rect x={-38} y={-11} width={76} height={21} rx={10.5} fill="var(--c-accent)" />
          <text y={4} fontSize={11.5} fontWeight={700} textAnchor="middle" fill="var(--c-accent-ink)">
            Rathaus
          </text>
        </g>
      </g>
      {has('first-chain') &&
        [[137, 285], [226, 289]].map(([x, y], i) => (
          <g key={i} className={calm ? '' : i ? 'city-cart-b' : 'city-cart-a'}>
            <g transform={`translate(${x} ${y})`}>
              <Art shapes={cartShapes()} />
            </g>
          </g>
        ))}
      {party && <Fireworks calm={calm} />}
      {burst && (
        <g key={burst.key} className="city-burst" pointerEvents="none">
          <text x={HALL[0]} y={HALL[1] - 62} textAnchor="middle" fontSize={22} fontWeight={800} fill="#ffd45e" stroke="#5a430c" strokeWidth={4} paintOrder="stroke">
            +{new Intl.NumberFormat('de-DE').format(burst.coins)}
          </text>
        </g>
      )}
    </svg>
  );
}

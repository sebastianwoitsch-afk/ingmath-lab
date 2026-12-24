/** Reiter „Stadt“: Karte, Einsammeln, Aufträge, Meilensteine – oder die Gründung beim ersten Besuch. */
import { AGES, PRICES, SCENES, FINDS, LANDMARKS, RESIDENTS, boothsOf, isMature, roundOf, shipAt, shipName, accrue, caughtCount, cityHour, collect, creaturesInTown, dayKey, nextMilestones, ownsScheme, partyReady, partCheck, planVisit, sceneById, SCHEMES, storageFullAt, storageHours, tickCreatures, tripsLeft, weatherOf, type CityJob, type Scene } from '@core/city';
import type { SkillId } from '@core/ids';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../../app/context';
import { registry } from '../../app/registry';
import { recentBugs } from '../../app/services/city';
import { clearSession, loadSession, type SessionSnapshot } from '../../app/services/resume';
import { startHouses, newCity, HOUR_MS } from '@core/city';
import { Bar, Button, Card, SectionTitle } from '../primitives';
import { Coins, fmt } from './coins';
import { ArchiveSheet } from './ArchiveSheet';
import { BankSheet, daysLeft } from './BankSheet';
import { FairSheet } from './FairSheet';
import { GamesSheet } from './GamesSheet';
import { PeopleSheet } from './PeopleSheet';
import { ShipSheet } from './ShipSheet';
import { BestiarySheet, CreaturePage } from './BestiarySheet';
import { CityMap } from './CityMap';
import { Comeback } from './Comeback';
import { DistrictView } from './DistrictView';
import { LandmarkSheet } from './LandmarkSheet';
import { MuseumSheet } from './MuseumSheet';
import { TripSheet } from './TripSheet';
import { UniversitySheet } from './UniversitySheet';
import { HallSheet } from './HallSheet';
import { HouseSheet } from './HouseSheet';
import { OrderBoard } from './OrderBoard';
import { SceneView } from './SceneView';
import { useNow } from './useNow';

/** Offenes Viertel überlebt eine Etappe: Danach steht man wieder dort. */
let lastDistrict: string | undefined;

function Founding() {
  const { states, cityWorld, foundCity } = useApp();
  const [busy, setBusy] = useState(false);
  const count = Object.keys(startHouses(cityWorld, Date.now())).length;
  const preview = useMemo(() => newCity(cityWorld, Date.now()), [cityWorld]);
  return (
    <div className="px-4 pb-6 pt-3" data-testid="founding">
      <CityMap city={preview} world={cityWorld} now={Date.now()} calm onDistrict={() => undefined} onHall={() => undefined} burst={undefined} />
      <h2 className="mt-4 text-xl font-semibold">Bau deine Rechenstadt</h2>
      <p className="mt-1 text-[15px] leading-relaxed text-muted">Jeder Skill ist ein Haus. Übst du regelmäßig, verdient die Stadt jede Stunde Münzen. Wird ein Skill fällig, zieht Nebel auf, und eine Aufgabe vertreibt ihn.</p>
      <Card className="mt-3 !p-3 text-sm">
        {count > 0
          ? `Du fängst nicht bei null an: ${count} ${count === 1 ? 'Haus steht' : 'Häuser stehen'} schon da, passend zu deinem Lernstand. Dazu gibt es ${PRICES.startCoins} Münzen.`
          : `Du beginnst mit dem Rathaus und ${PRICES.startCoins} Münzen. Das reicht für die ersten beiden Hütten.`}
      </Card>
      <Button
        className="mt-3 w-full text-base"
        disabled={busy || !states}
        onClick={() => {
          setBusy(true);
          void foundCity().finally(() => setBusy(false));
        }}
      >
        Stadt gründen
      </Button>
      <p className="mt-2 text-center text-xs text-muted">Freiwillig: Training, Karten und Hinweise bleiben ohne Stadt genau wie bisher.</p>
    </div>
  );
}

type Place = 'landmark' | 'university' | 'trip' | 'museum' | 'bank' | 'fair' | 'ship' | 'people' | 'games';

export function CityScreen({ onJob, onJobs, onResume, onLaws, onExam, onLabs }: { onJob: (j: CityJob) => void; onJobs: (j: readonly CityJob[]) => void; onResume: (s: SessionSnapshot) => void; onLaws: () => void; onExam: () => void; onLabs: () => void }) {
  const { city, cityWorld: world, settings, bugEvents, updateCity } = useApp();
  const now = useNow();
  const [district, setDistrictState] = useState<string | undefined>(lastDistrict);
  const [house, setHouse] = useState<SkillId>();
  const [hall, setHall] = useState(false);
  const [archive, setArchive] = useState(false);
  const [place, setPlace] = useState<Place>();
  const [book, setBook] = useState(false);
  const [creature, setCreature] = useState<string>();
  const [party, setParty] = useState(false);
  const [replay, setReplay] = useState<Scene>();
  const [burst, setBurst] = useState<{ key: number; coins: number }>();
  const [paused, setPaused] = useState(() => {
    const s = loadSession();
    return s?.job ? s : undefined;
  });
  // Nach dem Gründen und beim Wechsel zwischen Karte und Viertel oben anfangen
  const top = useRef<HTMLSpanElement>(null);
  const founded = !!city;
  useLayoutEffect(() => {
    top.current?.closest('main')?.scrollTo(0, 0); // Klammern: neuere Chrome-Versionen liefern hier ein Promise, kein undefined
  }, [founded, district]);
  // Beim Betreten: neue Nebelwesen einziehen lassen und das Stadtfest feiern
  useEffect(() => {
    if (!founded) return;
    void updateCity((c, w, t) => tickCreatures(c, w, recentBugs(bugEvents, t), t));
  }, [founded]); // eslint-disable-line react-hooks/exhaustive-deps
  const setDistrict = (d: string | undefined) => {
    lastDistrict = d;
    setDistrictState(d);
  };

  // Szenen: Einführung, erster Nebel, erstes Zelt, neues Zeitalter – jede genau einmal
  const scene = useMemo<Scene | undefined>(() => {
    if (!city?.dialogs) return undefined;
    const seen = new Set(city.seen);
    const due = (id: string): boolean =>
      id === 'intro' || (id === 'fog' && Object.keys(city.houses).some((h) => weatherOf(world, h, now) === 'fog')) || (id === 'tent' && city.tents.length > 0) || (id === 'creatures' && creaturesInTown(city, world).length > 0) || (id === 'site' && Object.keys(city.sites ?? {}).length > 0) || (id === 'archive' && archive) || id === place || (id.startsWith('age-') && city.age >= Number(id.slice(4)));
    return SCENES.find((s) => !seen.has(s.id) && due(s.id));
  }, [city, world, now, archive, place]);
  const festive = !!city && partyReady(city, world, now) && !scene;
  useEffect(() => {
    if (!festive) return;
    setParty(true);
    void updateCity((c, _w, t) => ({ ...c, party: dayKey(t) }));
  }, [festive, updateCity]);
  useEffect(() => {
    if (!party) return;
    const t = window.setTimeout(() => setParty(false), 7000);
    return () => clearTimeout(t);
  }, [party]);
  useEffect(() => {
    if (!burst) return;
    const t = window.setTimeout(() => setBurst(undefined), 1700);
    return () => clearTimeout(t);
  }, [burst]);

  if (!city) return <Founding />;

  const calm = settings.reducedMotion === true || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;
  const hour = cityHour(city, world, now);
  const pending = Math.floor(accrue(city, world, now).pending);
  const full = storageFullAt(city);
  const used = Math.min(1, (now - city.collectedAt) / (storageHours(city) * HOUR_MS));
  const left = Math.min(storageHours(city), Math.max(0, Math.ceil((full - now) / HOUR_MS)));
  const monument = LANDMARKS.find((l) => l.age <= city.age && !partCheck(city, l.age).done);
  const openPaths = city.age + 1 - Object.keys(city.research ?? {}).length;
  const booths = boothsOf(now).filter((b) => !roundOf(city, b, now)?.result).length;
  const tile = ([id, title, sub]: readonly [Place, string, string]) => (
    <button key={id} type="button" onClick={() => setPlace(id)} className={`rounded-2xl border border-line bg-surface p-3 text-left active:bg-surface2 ${id === 'games' ? 'col-span-2' : ''}`} data-testid={`open-${id}`}>
      <div className="text-sm font-semibold">{title}</div>
      <div className="text-xs text-muted">{sub}</div>
    </button>
  );
  const doCollect = () => {
    let coins = 0;
    void updateCity((c, w, t) => {
      const r = collect(c, w, t);
      coins = r.coins;
      return r.city;
    }).then(() => setBurst({ key: Date.now(), coins }));
  };

  const overlays = (
    <>
      {house && <HouseSheet key={house} id={house} city={city} world={world} now={now} calm={calm} onJob={onJob} onHouse={setHouse} onCreature={setCreature} onClose={() => setHouse(undefined)} />}
      {archive && <ArchiveSheet city={city} onClose={() => setArchive(false)} />}
      {place === 'landmark' && <LandmarkSheet city={city} onHall={() => { setPlace(undefined); setHall(true); }} onClose={() => setPlace(undefined)} />}
      {place === 'university' && <UniversitySheet city={city} world={world} now={now} onLabs={onLabs} onClose={() => setPlace(undefined)} />}
      {place === 'trip' && <TripSheet city={city} world={world} now={now} calm={calm} onJob={onJob} onClose={() => setPlace(undefined)} />}
      {place === 'museum' && <MuseumSheet city={city} onClose={() => setPlace(undefined)} />}
      {place === 'bank' && <BankSheet city={city} world={world} now={now} onClose={() => setPlace(undefined)} />}
      {place === 'fair' && <FairSheet city={city} world={world} now={now} onClose={() => setPlace(undefined)} />}
      {place === 'ship' && <ShipSheet city={city} world={world} now={now} onClose={() => setPlace(undefined)} />}
      {place === 'people' && <PeopleSheet city={city} world={world} now={now} onClose={() => setPlace(undefined)} />}
      {place === 'games' && <GamesSheet city={city} world={world} now={now} onClose={() => setPlace(undefined)} />}
      {book && <BestiarySheet city={city} world={world} onJob={onJob} onClose={() => setBook(false)} />}
      {creature && (
        <CreaturePage
          id={creature}
          city={city}
          world={world}
          onJob={(j) => {
            setHouse(undefined);
            onJob(j);
          }}
          onClose={() => setCreature(undefined)}
        />
      )}
      {hall && <HallSheet city={city} world={world} now={now} onJob={onJob} onLaws={onLaws} onExam={onExam} onLandmarks={() => { setHall(false); setPlace('landmark'); }} onStory={() => { setHall(false); setReplay(sceneById('intro')); }} onClose={() => setHall(false)} />}
      {replay ? (
        <SceneView scene={replay} town={city.name} onDone={() => setReplay(undefined)} />
      ) : (
        scene && !house && !hall && !book && !creature && <SceneView key={scene.id} scene={scene} town={city.name} onDone={() => void updateCity((c) => ({ ...c, seen: [...new Set([...c.seen, scene.id])] }))} />
      )}
    </>
  );

  if (district)
    return (
      <>
        <span ref={top} />
        <DistrictView id={district} city={city} world={world} now={now} calm={calm} onHouse={setHouse} onClose={() => setDistrict(undefined)} />
        {overlays}
      </>
    );

  return (
    <div className="px-3 pb-6 pt-1" data-testid="city">
      <span ref={top} />
      <div className="mb-2 flex items-center justify-between gap-2 px-1">
        <div className="min-w-0">
          <div className="truncate text-[15px] font-semibold">{city.name}</div>
          <div className="text-xs text-muted">{AGES[city.age]!.name}</div>
        </div>
        <div className="shrink-0 text-right">
          <Coins n={city.coins} className="text-lg font-semibold" />
          <div className="text-xs text-muted" data-testid="per-hour">
            +{hour.toLocaleString('de-DE', { maximumFractionDigits: 1 })} je Stunde
          </div>
        </div>
      </div>
      <CityMap city={city} world={world} now={now} calm={calm} onDistrict={setDistrict} onHall={() => setHall(true)} onLandmark={() => setPlace('landmark')} onShip={() => setPlace('ship')} onFair={() => setPlace('fair')} burst={burst} party={party} />
      {party && (
        <p className="anim-pop mt-2 rounded-2xl border border-[#d99a1c]/50 bg-[#f5c451]/10 p-3 text-center text-sm" data-testid="party">
          🎆 <b>Stadtfest!</b> Kein Haus liegt im Nebel. {city.name} feiert dich.
        </p>
      )}

      <Card className="mt-3 !p-3">
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex justify-between text-sm">
              <span>Lager</span>
              <span className="text-xs text-muted">{left > 0 ? `voll in ${left} Std.` : 'voll'}</span>
            </div>
            <div className="mt-1.5">
              <Bar value={used} tone={left > 0 ? 'accent' : 'warn'} />
            </div>
          </div>
          <Button onClick={doCollect} disabled={pending < 1} className="shrink-0" data-testid="collect" aria-label={`${fmt(pending)} Münzen einsammeln`}>
            <Coins n={pending} plus /> einsammeln
          </Button>
        </div>
      </Card>

      <Comeback city={city} world={world} now={now} onJobs={onJobs} onHouse={setHouse} />

      {paused?.job && (
        <div className="mt-3 rounded-2xl border border-ok/40 bg-ok/10 p-3">
          <div className="text-sm font-semibold">Angefangene Etappe</div>
          <p className="mt-0.5 text-xs text-muted">
            Aufgabe {paused.index + 1} von {paused.items.length} · {registry.skill(paused.items[paused.index]!.skillId)?.title}
          </p>
          <div className="mt-2 grid grid-cols-[1fr_auto] gap-2">
            <Button onClick={() => onResume(paused)}>Fortsetzen</Button>
            <Button
              tone="quiet"
              onClick={() => {
                clearSession();
                setPaused(undefined);
              }}
            >
              Verwerfen
            </Button>
          </div>
        </div>
      )}

      <section className="mt-3 rounded-2xl border border-line bg-surface p-3" aria-label="Zeitwahl">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-semibold">Ich habe …</span>
          <div className="flex gap-1.5">
            {([2, 5, 15] as const).map((m) => (
              <Button key={m} tone="ghost" className="!min-h-10 !px-3 !py-1 text-sm" disabled={!planVisit(city, world, m, now).length} onClick={() => onJobs(planVisit(city, world, m, now))} data-testid={`time-${m}`}>
                {m} Min.
              </Button>
            ))}
          </div>
        </div>
      </section>

      <SectionTitle>Lernen und Bauen</SectionTitle>
      <div className="grid grid-cols-2 gap-2">
        <button type="button" onClick={() => setArchive(true)} className="rounded-2xl border border-line bg-surface p-3 text-left active:bg-surface2" data-testid="open-archive">
          <div className="text-sm font-semibold">📜 Archiv</div>
          <div className="text-xs text-muted">{SCHEMES.filter((s) => ownsScheme(city, s.id)).length} von {SCHEMES.length} Schemata</div>
        </button>
        <button type="button" onClick={() => setBook(true)} className="rounded-2xl border border-line bg-surface p-3 text-left active:bg-surface2" data-testid="open-bestiary">
          <div className="text-sm font-semibold">🕸️ Bestiarium</div>
          <div className="text-xs text-muted">
            {caughtCount(city)} gefangen, {creaturesInTown(city, world).length} in der Stadt
          </div>
        </button>
        {(
          [
            ['landmark', '🏛️ Wahrzeichen', monument ? `${monument.name}: ${partCheck(city, monument.age).built} von 8` : 'alle erreichbaren stehen'],
            ['university', '🎓 Universität', openPaths ? `${openPaths} ${openPaths === 1 ? 'Weg' : 'Wege'} offen` : 'alles erforscht'],
            ['trip', '🧭 Expedition', city.trip ? `Station ${city.trip.done + 1} von 3 wartet` : `diese Woche noch ${tripsLeft(city, now)}`],
            ['museum', '🏺 Museum', `${Object.keys(city.finds ?? {}).length} von ${FINDS.length} Fundstücken`],
          ] as const
        ).map(tile)}
      </div>
      <SectionTitle>Handel und Leben</SectionTitle>
      <div className="grid grid-cols-2 gap-2">
        {(
          [
            ['bank', '🏦 Bank', city.bank ? (isMature(city.bank, now) ? 'Auszahlung liegt bereit' : `Anlage läuft noch ${daysLeft(city.bank, now)} ${daysLeft(city.bank, now) === 1 ? 'Tag' : 'Tage'}`) : 'keine Anlage'],
            ['fair', '🎪 Jahrmarkt', booths ? `${booths} ${booths === 1 ? 'Bude' : 'Buden'} offen` : 'morgen wieder'],
            ['ship', '⚓ Kontor', `„${shipName(shipAt(now))}“ ist da`],
            ['people', '🏘️ Bewohner', `${Object.keys(city.residents ?? {}).length} von ${RESIDENTS.length} eingezogen`],
            ['games', '🎲 Zwischendurch', 'Wahr oder falsch · Paare finden'],
          ] as const
        ).map(tile)}
      </div>

      <OrderBoard city={city} world={world} now={now} onJob={onJob} onHouse={setHouse} />

      <SectionTitle>Nächste Meilensteine</SectionTitle>
      <ul className="space-y-1.5 text-sm">
        {nextMilestones(city).map((m) => (
          <li key={m.id} className="flex items-baseline justify-between gap-3 rounded-xl border border-line bg-surface px-3 py-2">
            <span>{m.title}</span>
            <span className="shrink-0 text-right text-xs text-muted">{m.reward}</span>
          </li>
        ))}
      </ul>
      {overlays}
    </div>
  );
}

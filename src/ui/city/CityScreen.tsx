/** Reiter „Stadt“: Karte, Einsammeln, Aufträge, Meilensteine – oder die Gründung beim ersten Besuch. */
import { AGES, PRICES, SCENES, accrue, cityHour, collect, nextMilestones, sceneById, storageFullAt, weatherOf, type CityJob, type Scene } from '@core/city';
import type { SkillId } from '@core/ids';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../../app/context';
import { registry } from '../../app/registry';
import { clearSession, loadSession, type SessionSnapshot } from '../../app/services/resume';
import { startHouses, newCity, HOUR_MS } from '@core/city';
import { Bar, Button, Card, SectionTitle } from '../primitives';
import { Coins, fmt } from './coins';
import { CityMap } from './CityMap';
import { DistrictView } from './DistrictView';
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

export function CityScreen({ onJob, onResume }: { onJob: (j: CityJob) => void; onResume: (s: SessionSnapshot) => void }) {
  const { city, cityWorld: world, settings, updateCity } = useApp();
  const now = useNow();
  const [district, setDistrictState] = useState<string | undefined>(lastDistrict);
  const [house, setHouse] = useState<SkillId>();
  const [hall, setHall] = useState(false);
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
  const setDistrict = (d: string | undefined) => {
    lastDistrict = d;
    setDistrictState(d);
  };

  // Szenen: Einführung, erster Nebel, erstes Zelt, neues Zeitalter – jede genau einmal
  const scene = useMemo<Scene | undefined>(() => {
    if (!city?.dialogs) return undefined;
    const seen = new Set(city.seen);
    const due = (id: string): boolean =>
      id === 'intro' || (id === 'fog' && Object.keys(city.houses).some((h) => weatherOf(world, h, now) === 'fog')) || (id === 'tent' && city.tents.length > 0) || (id.startsWith('age-') && city.age >= Number(id.slice(4)));
    return SCENES.find((s) => !seen.has(s.id) && due(s.id));
  }, [city, world, now]);
  useEffect(() => {
    if (!burst) return;
    const t = window.setTimeout(() => setBurst(undefined), 1700);
    return () => clearTimeout(t);
  }, [burst]);

  if (!city) return <Founding />;

  const calm = settings.reducedMotion === true;
  const hour = cityHour(city, world, now);
  const pending = Math.floor(accrue(city, world, now).pending);
  const full = storageFullAt(city);
  const used = Math.min(1, (now - city.collectedAt) / (PRICES.storageHours * HOUR_MS));
  const left = Math.min(PRICES.storageHours, Math.max(0, Math.ceil((full - now) / HOUR_MS)));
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
      {house && <HouseSheet key={house} id={house} city={city} world={world} now={now} calm={calm} onJob={onJob} onHouse={setHouse} onClose={() => setHouse(undefined)} />}
      {hall && <HallSheet city={city} world={world} now={now} onJob={onJob} onStory={() => { setHall(false); setReplay(sceneById('intro')); }} onClose={() => setHall(false)} />}
      {replay ? (
        <SceneView scene={replay} town={city.name} onDone={() => setReplay(undefined)} />
      ) : (
        scene && !house && !hall && <SceneView key={scene.id} scene={scene} town={city.name} onDone={() => void updateCity((c) => ({ ...c, seen: [...new Set([...c.seen, scene.id])] }))} />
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
      <CityMap city={city} world={world} now={now} calm={calm} onDistrict={setDistrict} onHall={() => setHall(true)} burst={burst} />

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

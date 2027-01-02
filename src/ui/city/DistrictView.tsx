/** Ein Viertel von nahem: Gassen (Themenkarten) mit ihren Häusern. */
import { RESIDENTS, arrange, crestLevel, creatureById, districtById, statueOf, swapPlaces, type CityState, type CityWorld } from '@core/city';
import type { ModuleId, SkillId } from '@core/ids';
import { useState } from 'react';
import { useApp } from '../../app/context';
import { registry } from '../../app/registry';
import { hasField } from '../../app/services/field';
import { FieldCard } from '../dashboard/FieldPage';
import { Banner, GiantMonument } from './Crest';
import { sheetById } from '../../app/services/sheets';
import { isSkillHidden } from '../../app/services/tracks';
import { useBackLayer } from '../nav/backstack';
import { Art } from './art/Art';
import { decorShapes } from './art/decor';
import { CreatureGroup } from './CreatureArt';
import { DecorSheet } from './DecorSheet';
import { PeopleSheet } from './PeopleSheet';
import { PersonArt } from './Person';
import { landmarkShapes, lanternShapes, treeShapes } from './art/landmarks';
import { districtStat } from './CityMap';
import { MistDefs, PlotArt, plotKind } from './Plot';

const KIND_LABEL = { empty: 'frei', tent: 'Zelt', ready: 'Bauplatz', house: 'Haus', resting: 'ruht' } as const;

export function DistrictView({ id, city, world, now, calm, onHouse, onClose }: { id: string; city: CityState; world: CityWorld; now: number; calm: boolean; onHouse: (id: SkillId) => void; onClose: () => void }) {
  useBackLayer(true, onClose);
  const { settings, updateCity } = useApp();
  // Gestalten: Häuser tauschen und Schmuck aufstellen
  const [edit, setEdit] = useState(false);
  const [from, setFrom] = useState<string>();
  const [slot, setSlot] = useState<string>();
  const [person, setPerson] = useState<string>();
  const people = RESIDENTS.filter((r) => r.district === id && city.residents?.[r.id]);
  const d = districtById(id)!;
  const stat = districtStat(city, world, id, now);
  // Ganz ausgeblendete Skills erscheinen nur, wenn dort schon ein Haus steht
  const skills = world.skills.filter((s) => s.district === id && (city.houses[s.id] || !isSkillHidden(s.id, settings)));
  const lanes = [...new Set(skills.map((s) => s.lane))].sort((a, b) => laneIndex(a) - laneIndex(b));
  const ids = skills.map((s) => s.id as string);
  const at = arrange(ids, city.places);
  const tap = (plot: string) => {
    if (!edit) return onHouse(at.get(plot) as SkillId);
    if (from === undefined || from === plot) return setFrom(from === plot ? undefined : plot);
    setFrom(undefined);
    void updateCity((c) => swapPlaces(c, ids, from, plot));
  };
  const statue = statueOf(city, id);
  const decorated = city.milestones['lane-three'] !== undefined;
  return (
    <div className="flex h-full flex-col" data-testid="district">
      <div className="flex shrink-0 items-center gap-1 px-2 pt-1">
        <button type="button" onClick={onClose} aria-label="Zur Stadtkarte" className="flex h-11 w-11 items-center justify-center rounded-xl text-2xl text-muted">
          ‹
        </button>
        <div className="min-w-0 flex-1">
          <div className="text-[15px] font-semibold">{d.name}</div>
          <div className="text-xs text-muted">
            {registry.modules().find((m) => m.manifest.id === id)?.manifest.title} · {stat.built} von {stat.total} Häusern
            {stat.fog > 0 && ` · ${stat.fog} im Nebel`}
            {stat.haze > 0 && ` · ${stat.haze} im Dunst`}
          </div>
        </div>
        <button
          type="button"
          aria-pressed={edit}
          onClick={() => {
            setEdit(!edit);
            setFrom(undefined);
          }}
          className={`mr-1 min-h-10 shrink-0 rounded-xl border px-3 text-sm ${edit ? 'border-accent bg-accent text-accent-ink' : 'border-line'}`}
          data-testid="edit"
        >
          {edit ? 'Fertig' : 'Gestalten'}
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-6 pt-2">
        <figure className="relative overflow-hidden rounded-2xl" style={{ background: 'var(--city-land)' }}>
          <svg viewBox="0 -26 340 142" className="block w-full" aria-hidden>
            <path d="M170 6L330 62L170 118L10 62Z" fill="var(--city-plate)" />
            <g transform="translate(170 66) scale(1.25)">
              <Art shapes={landmarkShapes(id, city.age)} />
            </g>
            {[[40, 60], [300, 62], [86, 34], [262, 92]].map(([x, y]) => (
              <g key={x} transform={`translate(${x} ${y}) scale(1.2)`}>
                <Art shapes={treeShapes()} />
              </g>
            ))}
            {crestLevel(city, id) && (
              <g transform="translate(112 58) scale(1.5)" data-testid="crest">
                <Banner level={crestLevel(city, id)!} />
              </g>
            )}
            {id === 'gr' && city.milestones.giants !== undefined && (
              <g transform="translate(66 88)">
                <GiantMonument />
              </g>
            )}
            {statue && (
              <g transform="translate(236 62)" data-testid="statue">
                <path d="M-14 20L0 27L14 20V12L0 19L-14 12Z M-14 12L0 5L14 12L0 19Z" fill="#c9ced4" stroke="#6b7580" strokeWidth={1} />
                <g transform="translate(0 -2) scale(0.62)" style={{ filter: 'grayscale(1) brightness(1.15)' }}>
                  <CreatureGroup c={creatureById(statue)!} />
                </g>
              </g>
            )}
          </svg>
          <figcaption className="absolute left-3 top-2 rounded-full bg-surface/90 px-2.5 py-0.5 text-xs">{d.landmarks[city.age]}</figcaption>
        </figure>
        {hasField(id) && !edit && <FieldCard id={id as ModuleId} className="mt-2" />}
        {people.length > 0 && !edit && (
          <div className="mt-2 flex gap-2" data-testid="people">
            {people.map((r) => (
              <button key={r.id} type="button" onClick={() => setPerson(r.id)} className="flex min-w-0 flex-1 items-center gap-1.5 rounded-xl border border-line bg-surface px-2 py-1 text-left active:bg-surface2" aria-label={`${r.name}, ${r.job}`}>
                <PersonArt id={r.id} className="h-9 w-7 shrink-0" />
                <span className="min-w-0 truncate text-xs">{r.name.split(' ')[0]}</span>
              </button>
            ))}
          </div>
        )}
        {person && <PeopleSheet city={city} world={world} now={now} district={id} start={person} onClose={() => setPerson(undefined)} />}
        {edit && (
          <p className="mt-2 rounded-2xl border border-accent/40 bg-accent/10 p-2.5 text-sm" role="status" data-testid="edit-hint">
            {from === undefined ? 'Tippe zwei Grundstücke nacheinander an, dann tauschen sie den Platz. Auf ein ＋ stellst du Schmuck.' : `${registry.skill(at.get(from) as SkillId)?.title} ausgewählt. Tippe jetzt den neuen Platz an.`}
          </p>
        )}
        {lanes.map((lane) => {
          const sheet = sheetById(lane);
          const inLane = skills.filter((s) => s.lane === lane);
          // Schmuckplätze füllen die letzte Reihe auf; ist sie voll, kommt beim Gestalten eine dazu
          const used = Object.keys(city.decor ?? {}).filter((k) => k.startsWith(`${lane}/`)).map((k) => Number(k.slice(lane.length + 1)));
          const spots = Math.max(edit ? (4 - (inLane.length % 4)) % 4 || 4 : 0, ...used.map((k) => k + 1));
          return (
            <section key={lane} className="mt-3 rounded-2xl p-2" style={{ background: 'var(--city-land)' }} aria-label={sheet?.title ?? d.name}>
              <div className="flex items-center gap-2 px-1">
                <span className="rounded-md bg-surface/90 px-2 py-0.5 text-xs font-semibold">
                  {sheet?.icon} {sheet?.title ?? d.name}
                </span>
                {decorated && (
                  <svg viewBox="-20 -18 40 22" className="h-6" aria-hidden>
                    <g transform="translate(-9 0)">
                      <Art shapes={treeShapes()} />
                    </g>
                    <g transform="translate(9 0)">
                      <Art shapes={lanternShapes()} />
                    </g>
                  </svg>
                )}
              </div>
              <div className="mt-1 grid grid-cols-4 gap-x-0.5 gap-y-1">
                {inLane.map((plot) => {
                  const s = { id: at.get(plot.id) as SkillId };
                  const kind = plotKind(city, world, s.id);
                  const title = registry.skill(s.id)!.title;
                  return (
                    <button key={plot.id} type="button" onClick={() => tap(plot.id)} data-house={s.id} data-plot={plot.id} data-kind={kind} aria-label={`${title}${world.skill(s.id)?.trick ? ', Rechenhilfe' : ''}: ${KIND_LABEL[kind]}${city.houses[s.id] ? ` Stufe ${city.houses[s.id]!.level}` : ''}`} className={`flex min-w-0 flex-col items-center rounded-xl pb-1 active:bg-black/10 ${from === plot.id ? 'bg-accent/30 ring-2 ring-accent' : edit ? 'outline-dashed outline-1 -outline-offset-2 outline-[var(--city-ink)]/30' : ''}`}>
                      <svg viewBox="-38 -43 76 69" className="w-full max-w-28 overflow-visible" aria-hidden>
                        <MistDefs />
                        <PlotArt city={city} world={world} id={s.id} now={now} calm={calm} />
                      </svg>
                      <span className="line-clamp-2 w-full hyphens-auto break-words px-0.5 text-center text-[11px] font-medium leading-tight" lang="de" style={{ color: 'var(--city-ink)' }}>
                        {title}
                      </span>
                    </button>
                  );
                })}
                {Array.from({ length: spots }, (_, k) => {
                  const key = `${lane}/${k}`;
                  const id = city.decor?.[key];
                  const art = id && (
                    <svg viewBox="-38 -43 76 69" className="w-full max-w-28" aria-hidden>
                      <Art shapes={decorShapes(id)} />
                    </svg>
                  );
                  return edit ? (
                    <button key={key} type="button" onClick={() => setSlot(key)} aria-label={id ? 'Schmuck ändern' : 'Schmuck aufstellen'} data-slot={key} className="flex min-h-16 items-center justify-center rounded-xl text-2xl outline-dashed outline-1 -outline-offset-2 outline-[var(--city-ink)]/30" style={{ color: 'var(--city-ink)' }}>
                      {art || '＋'}
                    </button>
                  ) : (
                    <div key={key} data-decor={id}>
                      {art}
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
        {slot && <DecorSheet slot={slot} city={city} world={world} now={now} onClose={() => setSlot(undefined)} />}
        <p className="mt-3 px-1 text-xs text-muted">Zelt: nur geschnuppert, zählt nicht. Bauplatz: in der täglichen Übung, Hütte noch nicht gebaut. Punkte unter dem Haus zeigen die Stufe.{skills.some((s) => s.trick) && ' 💡 auf goldenem Boden: Hier übst du eine Rechenhilfe, also einen Trick, der dir Arbeit spart.'}</p>
      </div>
    </div>
  );
}

const order = new Map<string, number>();
function laneIndex(lane: string): number {
  if (!order.size) registry.modules().flatMap((m) => m.sheets ?? []).forEach((s, i) => order.set(s.id, i));
  return order.get(lane) ?? 999;
}

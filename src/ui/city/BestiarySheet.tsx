/** Miras Bestiarium: alle Nebelwesen, nach Vierteln geordnet. */
import { CREATURE, CREATURES, CREATURE_HOMES, HUNT_ONLY, caughtCount, isGiant, creatureById, creaturesInTown, districtById, statueOf, type CityJob, type CityState, type CityWorld, type Creature } from '@core/city';
import type { BugPatternId, SkillId } from '@core/ids';
import { useState } from 'react';
import { registry } from '../../app/registry';
import { sheetForSkill } from '../../app/services/sheets';
import { negatedLaw } from '@core/cas/verdict';
import { useKnowledgeNav } from '../knowledge/nav';
import { MathStatic } from '../math/MathStatic';
import { Bar, Button } from '../primitives';
import { CreatureArt } from './CreatureArt';
import { Sheet } from './Sheet';

export const homeName = (home: string): string => districtById(home)?.name ?? 'Überall in der Stadt';

/** Eine Seite: unbekannt, gesehen oder gefangen. */
export function CreaturePage({ id, city, world, onJob, onClose }: { id: string; city: CityState; world: CityWorld; onJob: (j: CityJob) => void; onClose: () => void }) {
  const nav = useKnowledgeNav();
  const c = creatureById(id)!;
  const s = city.creatures?.[id];
  const here = creaturesInTown(city, world).find((x) => x.id === id);
  const pattern = registry.bugPattern(id as BugPatternId);
  const skill = (s?.at ?? world.lairs?.(id)[0] ?? pattern?.remediationSkills[0]) as SkillId | undefined;
  const sheet = skill && sheetForSkill(skill);
  if (!s)
    return (
      <Sheet title="Noch unbekannt" sub={homeName(c.home)} onClose={onClose}>
        <div className="flex flex-col items-center gap-2 py-4 text-center">
          <CreatureArt c={c} shadow className="h-32 w-32" />
          <p className="text-sm text-muted">Dieses Wesen hat sich noch nicht gezeigt. Jede Woche tauchen zwei neue auf, die zu deinen täglichen Skills passen.</p>
        </div>
      </Sheet>
    );
  return (
    <Sheet title={c.name} sub={homeName(c.home)} onClose={onClose}>
      <div className={`flex justify-center rounded-2xl border-2 py-3 ${s.gold ? 'border-[#d99a1c]' : 'border-transparent'}`} style={{ background: 'var(--city-land)' }}>
        <CreatureArt c={c} className="h-32 w-32" />
      </div>
      <dl className="mt-3 space-y-2 text-sm">
        <div className="rounded-xl bg-bad/5 p-3">
          <dt className="text-xs text-bad">So rechnet es falsch</dt>
          <dd className="mt-0.5 text-[15px]">{c.wrong}</dd>
        </div>
        {pattern && (
          <div className="rounded-xl bg-ok/5 p-3">
            <dt className="text-xs text-ok">Was wirklich gilt</dt>
            <dd className="mt-1">
              <div className="overflow-x-auto">
                <MathStatic latex={pattern.correctLaw} className="!text-base text-ok" />
              </div>
              <div className="overflow-x-auto opacity-70">
                <MathStatic latex={negatedLaw(pattern.wrongLaw)} className="!text-sm text-bad" />
              </div>
              <p className="mt-1 text-muted">{pattern.misconception}</p>
            </dd>
          </div>
        )}
        {s.caught && (
          <div className="rounded-xl border border-[#d99a1c]/60 p-3">
            <dt className="text-xs text-muted">Merksatz</dt>
            <dd className="mt-0.5 text-[15px] font-semibold">{c.motto}</dd>
          </div>
        )}
      </dl>
      {here && (
        <div className="mt-3 rounded-2xl border border-line p-3 text-sm">
          <div className="flex justify-between gap-2">
            <span>Sitzt auf {registry.skill(here.at as SkillId)?.title}</span>
            <span className="shrink-0 tabular-nums">
              {here.state.hits} von {CREATURE.hits}
            </span>
          </div>
          <div className="mt-1.5">
            <Bar value={here.state.hits / CREATURE.hits} tone="ok" />
          </div>
          {isGiant(id) ? (
            <p className="mt-2 rounded-xl bg-violet/10 px-2.5 py-2 text-xs" data-testid="giant-hint">
              <b>Ein Riese.</b> Sein Fehler passiert erst bei großen Zahlen. Große Aufgaben und die Jagd zählen als Treffer, höchstens {CREATURE.hitsPerDay} am Tag. Sind alle fünf gefangen, bekommt die Altstadt ein Denkmal.
            </p>
          ) : HUNT_ONLY.has(id) ? (
            <p className="mt-2 rounded-xl bg-violet/10 px-2.5 py-2 text-xs" data-testid="hunt-only">
              <b>Dieses Wesen triffst du nur auf der Jagd.</b> Sein Fehler kommt in den normalen Aufgaben nicht vor. Höchstens {CREATURE.hitsPerDay} Treffer am Tag zählen.
            </p>
          ) : (
            <p className="mt-2 text-xs text-muted">Jede Aufgabe, in der dieser Fehler möglich war und dir nicht passiert ist, ist ein Treffer. Höchstens {CREATURE.hitsPerDay} am Tag zählen.</p>
          )}
          <Button
            className="mt-2 w-full"
            data-testid="hunt"
            onClick={() => {
              onClose();
              onJob({ kind: 'hunt', creature: id, skillId: here.at as SkillId });
            }}
          >
            🕸️ Jagen · 3 Aufgaben
          </Button>
        </div>
      )}
      {s.caught && registry.trapFor(id as BugPatternId)?.sizes?.includes('big') && (
        <div className="mt-3 rounded-2xl border border-line p-3 text-sm" data-testid="hunt-stages">
          <div className="flex justify-between gap-2">
            <span>✓ Erkennen</span>
            <span className={s.big ? '' : 'text-muted'}>{s.big ? '✓' : '○'} Übertragen auf große Zahlen</span>
          </div>
          {!s.big && here === undefined && skill && (
            <>
              <p className="mt-2 text-xs text-muted">Derselbe Fehler, größere Zahlen. Ein Überschlag entlarvt die falschen Antworten. Zwei von drei Aufgaben reichen, dafür gibt es ein Viertel mehr Lohn.</p>
              <Button
                className="mt-2 w-full"
                data-testid="hunt-big"
                onClick={() => {
                  onClose();
                  onJob({ kind: 'hunt', creature: id, skillId: (world.lairs?.(id)[0] ?? skill) as SkillId, big: true });
                }}
              >
                🏗️ Mit großen Zahlen jagen · 3 Aufgaben
              </Button>
            </>
          )}
        </div>
      )}
      {s.waiting && <p className="mt-3 text-sm text-muted">Es wartet im Nebel, bis in der Stadt Platz ist.</p>}
      {s.caught && (
        <p className="mt-3 px-1 text-xs text-muted">
          Gefangen am {new Date(s.caught).toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' })}
          {s.gold && `, noch einmal am ${new Date(s.gold).toLocaleDateString('de-DE', { day: 'numeric', month: 'long' })}`}.
        </p>
      )}
      {sheet && (
        <Button tone="quiet" className="mt-2 w-full text-sm" onClick={() => nav.openSheet(sheet.id)}>
          Themenkarte: {sheet.title}
        </Button>
      )}
    </Sheet>
  );
}

function Tile({ c, city, onOpen }: { c: Creature; city: CityState; onOpen: () => void }) {
  const s = city.creatures?.[c.id];
  return (
    <button type="button" onClick={onOpen} data-creature={c.id} data-state={!s ? 'unknown' : s.caught ? 'caught' : 'seen'} aria-label={s ? `${c.name}${s.caught ? ', gefangen' : ', gesehen'}` : 'Noch unbekanntes Wesen'} className={`flex min-w-0 flex-col items-center rounded-xl border-2 p-1 active:bg-surface2 ${s?.gold ? 'border-[#d99a1c]' : s?.caught ? 'border-ok/50' : 'border-line'}`}>
      <CreatureArt c={c} shadow={!s} className="h-14 w-14" />
      <span className="line-clamp-2 w-full hyphens-auto break-words text-center text-[10.5px] leading-tight" lang="de">
        {s ? c.name : '?'}
      </span>
    </button>
  );
}

export function BestiarySheet({ city, world, onJob, onClose }: { city: CityState; world: CityWorld; onJob: (j: CityJob) => void; onClose: () => void }) {
  const [page, setPage] = useState<string>();
  const here = creaturesInTown(city, world);
  const caught = caughtCount(city);
  return (
    <>
      <Sheet title="Bestiarium" sub={`${caught} von ${CREATURES.length} gefangen · ${Object.keys(city.creatures ?? {}).length} gesehen`} onClose={onClose}>
        <Bar value={caught / CREATURES.length} tone="ok" />
        <p className="mt-2 text-xs text-muted">Jedes Wesen stellt genau einen typischen Rechenfehler an. Durchschaust du ihn dreimal, ist es gefangen. Es kostet nie Einkommen oder Stufen.</p>
        {here.length > 0 && (
          <section className="mt-3">
            <h3 className="px-1 text-sm font-semibold">Gerade in der Stadt</h3>
            <ul className="mt-1.5 space-y-1.5">
              {here.map((x) => (
                <li key={x.id}>
                  <button type="button" onClick={() => setPage(x.id)} className="flex w-full items-center gap-3 rounded-2xl border border-line bg-surface p-2 pr-3 text-left text-sm active:bg-surface2" data-testid="creature-here">
                    <CreatureArt c={creatureById(x.id)!} className="h-12 w-12 shrink-0" />
                    <span className="min-w-0 flex-1">
                      <b>{creatureById(x.id)!.name}</b>
                      <span className="block truncate text-xs text-muted">{registry.skill(x.at as SkillId)?.title}</span>
                    </span>
                    <span className="shrink-0 text-xs tabular-nums">
                      {x.state.hits}/{CREATURE.hits} ›
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}
        {CREATURE_HOMES.map((home) => {
          const all = CREATURES.filter((c) => c.home === home);
          const got = all.filter((c) => city.creatures?.[c.id]?.caught).length;
          return (
            <section key={home} className="mt-4">
              <h3 className="flex justify-between px-1 text-sm font-semibold">
                <span>
                  {homeName(home)}
                  {statueOf(city, home) && ' 🗿'}
                </span>
                <span className="text-xs font-normal text-muted">
                  {got} von {all.length}
                </span>
              </h3>
              <div className="mt-1.5 grid grid-cols-4 gap-1.5">
                {all.map((c) => (
                  <Tile key={c.id} c={c} city={city} onOpen={() => setPage(c.id)} />
                ))}
              </div>
            </section>
          );
        })}
      </Sheet>
      {page && (
        <CreaturePage
          id={page}
          city={city}
          world={world}
          onJob={(j) => {
            onClose();
            onJob(j);
          }}
          onClose={() => setPage(undefined)}
        />
      )}
    </>
  );
}

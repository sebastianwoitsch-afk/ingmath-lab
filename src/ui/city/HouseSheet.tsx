/** Ein Grundstück im Detail: Stand, Ausbau, Kleinauftrag, Schnuppern, Aufnehmen und Herausnehmen. */
import { CREATURE, PRICES, SITE, build, buildCheck, chainBonus, chainOf, creatureById, creaturesInTown, fogStart, houseIncome, isHalfWage, orderWage, weatherOf, type CityJob, type CityState, type CityWorld } from '@core/city';
import type { SkillId } from '@core/ids';
import { useEffect, useState } from 'react';
import { useApp } from '../../app/context';
import { registry } from '../../app/registry';
import { sheetForSkill } from '../../app/services/sheets';
import { entryText } from '../../app/services/entry-text';
import { openPrerequisites, withDaily, withoutDaily } from '../../app/services/tracks';
import { useKnowledgeNav } from '../knowledge/nav';
import { RichText } from '../math/MathStatic';
import { Button } from '../primitives';
import { AppealCard } from '../session/JobResult';
import { Coins } from './coins';
import { CreatureArt } from './CreatureArt';
import { LookPanel } from './LookPanel';
import { MistDefs, PlotArt, plotKind } from './Plot';
import { Sheet } from './Sheet';

export const LEVEL_NAME = ['', 'Hütte', 'Haus', 'Werkstatt', 'Manufaktur', 'Meisterhaus'] as const;
const RESIDENTS = ['', 'Lehrlinge', 'Gesellen', 'Handwerker', 'Ingenieure', 'Gelehrte'] as const;
const dec = (n: number): string => n.toLocaleString('de-DE', { maximumFractionDigits: 1 });
const titleOf = (id: string): string => registry.skill(id as SkillId)?.title ?? id;

function Check({ ok, children }: { ok: boolean; children: React.ReactNode }) {
  return (
    <li className="flex gap-2">
      <span className={ok ? 'text-ok' : 'text-warn'} aria-hidden>
        {ok ? '✓' : '○'}
      </span>
      <span className={ok ? '' : 'text-muted'}>{children}</span>
    </li>
  );
}

/** Gerüst und Staub während des Ausbaus. */
function Scaffold({ onSkip }: { onSkip: () => void }) {
  return (
    <g onClick={onSkip} data-testid="scaffold">
      <path d="M0 -4L30 11L0 26L-30 11Z" fill="var(--city-plate)" />
      <g className="scaffold" stroke="#8a5a2b" strokeWidth={2} strokeLinecap="round" fill="none">
        {[-22, 0, 22].map((x) => (
          <path key={x} d={`M${x} ${18 - Math.abs(x) / 3}V-34`} />
        ))}
        {[6, -10, -26].map((y) => (
          <path key={y} d={`M-24 ${y}H24`} />
        ))}
        <path d="M-22 6L0 -10M0 6L22 -10M-22 -10L0 -26M0 -10L22 -26" strokeWidth={1.2} />
      </g>
      {[[-20, 14, 0], [18, 16, 200], [0, 20, 420], [-8, 4, 640], [12, 2, 820]].map(([x, y, d]) => (
        <circle key={d} className="dust" cx={x} cy={y} r={7} fill="#d8cdb8" style={{ animationDelay: `${d}ms` }} />
      ))}
    </g>
  );
}

export function HouseSheet({ id, city, world, now, calm, onJob, onHouse, onCreature, onClose }: { id: SkillId; city: CityState; world: CityWorld; now: number; calm: boolean; onJob: (j: CityJob) => void; onHouse: (id: SkillId) => void; onCreature: (id: string) => void; onClose: () => void }) {
  const { settings, saveSettings, states, updateCity } = useApp();
  const nav = useKnowledgeNav();
  const [leave, setLeave] = useState(false);
  const [look, setLook] = useState(false);
  // Baugerüst: zwei Sekunden, ein Tipp überspringt es
  const [works, setWorks] = useState(false);
  useEffect(() => {
    if (!works) return;
    const t = window.setTimeout(() => setWorks(false), 2000);
    return () => clearTimeout(t);
  }, [works]);
  const site = city.sites?.[id];
  const guests = creaturesInTown(city, world).filter((x) => x.at === id);
  const skill = registry.skill(id)!;
  const kind = plotKind(city, world, id);
  const level = city.houses[id]?.level ?? 0;
  const weather = weatherOf(world, id, now);
  const chain = chainOf(city, world, id, now);
  const check = buildCheck(city, world, id);
  const sheet = sheetForSkill(id);
  const state = world.state(id);
  const practised = !!state && state.phase !== 'new';
  const open = openPrerequisites(id, settings, states);
  const go = (job: CityJob) => {
    onClose();
    onJob(job);
  };
  const half = weather === 'clear' && isHalfWage(city, id, now);
  const wage = Math.max(1, Math.round(orderWage(city, world, Math.max(1, level), now, 'small') * (half ? PRICES.halfWageFactor : 1)));

  const entry = kind === 'resting' ? undefined : entryText(states.get(id), now);
  const status =
    kind === 'house'
      ? weather === 'fog'
        ? `Im Nebel: nur halbes Einkommen, bis du ${entry ? 'den Einstiegstermin geschafft' : 'eine Aufgabe gelöst'} hast.`
        : weather === 'haze'
          ? 'Dunst: heute fällig, noch ohne Nachteil.'
          : `Nebelfrei${state ? ` bis ${new Date(fogStart(state.due) - 1).toLocaleDateString('de-DE', { day: 'numeric', month: 'long' })}` : ''}.`
      : kind === 'ready'
        ? practised
          ? 'In der täglichen Übung. Die Hütte kann gebaut werden.'
          : 'Aufgenommen. Nach der ersten Übung kannst du die Hütte bauen.'
        : kind === 'resting'
          ? 'Ruht: nicht in der täglichen Übung. Stufe und Lernstand bleiben erhalten.'
          : kind === 'tent'
            ? 'Hier hast du schon geschnuppert. Nichts davon wird fällig.'
            : 'Noch frei. Du kannst schnuppern, ohne dass etwas fällig wird.';

  return (
    <Sheet title={skill.title} sub={<RichText text={skill.canDo} />} onClose={onClose}>
      <div className="flex items-center gap-3 rounded-2xl p-2" style={{ background: 'var(--city-land)' }}>
        <svg viewBox="-38 -54 76 82" className="h-28 w-28 shrink-0 overflow-visible" aria-hidden>
          <MistDefs />
          {works ? <Scaffold onSkip={() => setWorks(false)} /> : <PlotArt city={city} world={world} id={id} now={now} calm={calm} />}
        </svg>
        <div className="min-w-0 text-sm" style={{ color: 'var(--city-ink)' }}>
          <div className="font-semibold">{level ? `${LEVEL_NAME[level]} · Stufe ${level}` : kind === 'tent' ? 'Zelt' : kind === 'ready' ? 'Bauplatz' : 'Freies Grundstück'}</div>
          {world.skill(id)?.trick && <div className="text-xs font-medium">💡 Rechenhilfe</div>}
          {kind === 'house' && (
            <div>
              {RESIDENTS[level]} · {dec(houseIncome(city, world, id, now))} Münzen je Stunde
            </div>
          )}
          <p className="mt-1 text-xs opacity-90" data-testid="house-status">
            {status}
            {entry && ` Im Einstieg, ${entry}.`}
          </p>
        </div>
      </div>

      {guests.map((g) => {
        const c = creatureById(g.id)!;
        return (
          <button key={g.id} type="button" onClick={() => onCreature(g.id)} className="mt-3 flex w-full items-center gap-3 rounded-2xl border border-violet/40 bg-violet/5 p-2 pr-3 text-left text-sm active:bg-violet/10" data-testid="house-creature">
            <CreatureArt c={c} className="h-14 w-14 shrink-0" />
            <span className="min-w-0 flex-1">
              <b>{c.name}</b> sitzt hier
              <span className="block text-xs text-muted">
                {g.state.hits} von {CREATURE.hits} Treffern. Antippen zum Jagen.
              </span>
            </span>
            <span aria-hidden>›</span>
          </button>
        );
      })}

      {site && kind === 'house' && (
        <section className="mt-3 rounded-2xl border border-warn/40 bg-warn/10 p-3 text-sm" data-testid="site">
          <div className="font-semibold">
            🚧 Baustelle: Etappe {site.done + 1} von {site.lost}
          </div>
          <p className="mt-0.5 text-muted">
            {SITE.tasks} Aufgaben: {site.bug && creatureById(site.bug) ? `erst gegen den Fehler, an dem es lag (${creatureById(site.bug)!.name})` : 'erst die Grundlage'}, dann der Skill selbst. {SITE.pass} richtige geben eine Stufe zurück, wenn mindestens eine davon zum Skill selbst gehört. Kein Lohn, dafür sind alle Hinweise gratis.
          </p>
          <Button className="mt-2 w-full" onClick={() => go({ kind: 'site', skillId: id, stage: site.done })} data-testid="rebuild">
            Weiterbauen · {SITE.tasks} Aufgaben
          </Button>
          {city.fall?.skillId === id && (
            <div className="mt-2">
              <AppealCard />
            </div>
          )}
        </section>
      )}

      {(kind === 'house' || (kind === 'ready' && practised)) && !site && (
        <>
          {check.next ? (
            <section className="mt-3 rounded-2xl border border-line p-3">
              <div className="flex items-baseline justify-between gap-2">
                <div className="text-sm font-semibold">
                  {level ? `Ausbau ${check.next % 3 === 2 ? 'zum' : 'zur'} ${LEVEL_NAME[check.next]}` : 'Hütte bauen'}
                </div>
                <span className="text-xs text-muted">{dec(PRICES.houseIncome[check.next]!)} Münzen je Stunde</span>
              </div>
              <ul className="mt-2 space-y-1 text-sm">
                <Check ok={!check.learn}>
                  {check.learn ? `Lernstand reicht noch nicht. Regelmäßig üben hebt ihn auf Stufe ${check.next}.` : `Lernstand reicht für Stufe ${check.next}`}
                </Check>
                {PRICES.foundation[check.next]! > 0 && (
                  <Check ok={!check.foundation.length}>
                    {check.foundation.length ? (
                      <>
                        Fundament: braucht mindestens Stufe {PRICES.foundation[check.next]} bei{' '}
                        {check.foundation.map((p, i) => (
                          <span key={p}>
                            {i > 0 && ', '}
                            <button type="button" className="font-medium text-accent" onClick={() => onHouse(p)}>
                              {titleOf(p)}
                            </button>
                          </span>
                        ))}
                      </>
                    ) : (
                      'Fundament trägt'
                    )}
                  </Check>
                )}
                <Check ok={!check.missingCoins}>{check.coupon ? '🎟️ Dein Baugutschein bezahlt diesen Ausbau' : check.missingCoins ? `Es fehlen noch ${check.missingCoins.toLocaleString('de-DE')} Münzen` : 'Genug Münzen'}</Check>
              </ul>
              <Button className="mt-3 flex w-full items-center justify-center gap-2" disabled={!check.ok} onClick={() => { if (!calm) setWorks(true); void updateCity((c, w, t) => build(c, w, id, t)); }} data-testid="build">
                {level ? 'Ausbauen' : 'Hütte bauen'} · <Coins n={check.cost} />
              </Button>
            </section>
          ) : (
            <p className="mt-3 rounded-2xl border border-ok/40 bg-ok/10 p-3 text-sm">Höchste Stufe erreicht. Jetzt geht es nur noch darum, das Meisterhaus vom Nebel freizuhalten.</p>
          )}
        </>
      )}

      {kind === 'house' && (
        <p className="mt-3 px-1 text-xs text-muted">
          <b className="text-text">Lieferkette:</b>{' '}
          {chain.state === 'ok' ? (
            `alles nebelfrei${weather === 'fog' ? ' bei den Zulieferern' : `, ${Math.round(chainBonus(city) * 100)} % Bonus`}.`
          ) : (
            <>
              {chain.state === 'fog' ? 'Zulieferer im Nebel, der Bonus entfällt: ' : 'Hier fehlt noch ein Haus: '}
              {chain.by.map((p, i) => (
                <span key={p}>
                  {i > 0 && ', '}
                  <button type="button" className="font-medium text-accent" onClick={() => onHouse(p as SkillId)}>
                    {titleOf(p)}
                  </button>
                </span>
              ))}
            </>
          )}
        </p>
      )}

      <div className="mt-3 grid gap-2">
        {(kind === 'house' || kind === 'ready') && (
          <Button tone={weather === 'clear' && kind === 'house' ? 'ghost' : 'primary'} onClick={() => go({ kind: 'small', skillId: id })} data-testid="small-job">
            {practised ? (weather === 'clear' ? 'Kleinauftrag' : 'Nebel vertreiben') : 'Erste Übung'} · 3 Aufgaben
            <span className="block text-xs font-normal opacity-80">
              je <Coins n={wage} /> für jede richtige{half ? ' – heute schon oft geübt, darum halber Lohn' : ''}
            </span>
          </Button>
        )}
        {(kind === 'empty' || kind === 'tent' || kind === 'resting') && (
          <>
            {open.length > 0 && kind !== 'resting' && (
              <p className="px-1 text-xs text-muted">
                Baut auf {open.map(titleOf).join(', ')} auf. Schnuppern geht trotzdem.
              </p>
            )}
            <Button onClick={() => go({ kind: 'trial', skillId: id })} data-testid="trial">
              ⛺ Schnuppern · 3 Aufgaben
              <span className="block text-xs font-normal opacity-80">zählt nicht für den Lernstand, bringt aber Lohn</span>
            </Button>
            <Button tone="ghost" onClick={() => void saveSettings(withDaily(settings, [id]))} data-testid="accept">
              {kind === 'resting' ? 'Wieder aufnehmen' : 'In die tägliche Übung aufnehmen'}
            </Button>
          </>
        )}
        <div className="grid grid-cols-2 gap-2">
          {sheet && (
            <Button tone="quiet" className="text-sm" onClick={() => nav.openSheet(sheet.id)}>
              Themenkarte
            </Button>
          )}
          {(kind === 'house' || kind === 'resting') && (
            <Button tone="quiet" className="text-sm" aria-expanded={look} onClick={() => setLook(!look)} data-testid="look-open">
              🎨 Aussehen
            </Button>
          )}
          {(kind === 'house' || kind === 'ready') && (
            <Button tone="quiet" className={`text-sm !text-muted ${sheet && kind === 'house' ? 'col-span-2' : ''}`} onClick={() => setLeave(true)} data-testid="leave">
              Herausnehmen
            </Button>
          )}
        </div>
        {look && (kind === 'house' || kind === 'resting') && <LookPanel id={id} city={city} world={world} now={now} />}
        {leave && (kind === 'house' || kind === 'ready') && (
          <div className="rounded-2xl border border-warn/40 bg-warn/10 p-3 text-sm">
            Der Skill wird nicht mehr fällig{level ? ' und sein Haus ruht: kein Einkommen, kein Nebel. Stufe und' : '. Dein'} Lernstand {level ? 'bleiben' : 'bleibt'} gespeichert.
            <div className="mt-2 grid grid-cols-2 gap-2">
              <Button
                tone="ghost"
                onClick={() => {
                  setLeave(false);
                  void saveSettings(withoutDaily(settings, id));
                }}
              >
                Herausnehmen
              </Button>
              <Button onClick={() => setLeave(false)}>Behalten</Button>
            </div>
          </div>
        )}
      </div>
    </Sheet>
  );
}

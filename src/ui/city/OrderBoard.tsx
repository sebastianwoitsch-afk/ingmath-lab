/** Auftragsbrett: offene Bauaufträge, Angebote des Tages und das dringendste Haus. */
import { BIG, SIZE_BONUS, STAGE, bigOffer, bigStep, byUrgency, comeback, fogForecast, landmarkDone, openOrders, orderOffers, orderWage, takeOrder, weatherOf, workHouses, type BuildOrder, type CityJob, type CityState, type CityWorld } from '@core/city';
import type { SkillId } from '@core/ids';
import { useState } from 'react';
import { useApp } from '../../app/context';
import { registry } from '../../app/registry';
import { orderTitles, projectTitles } from '../../app/services/city';
import { Button, SectionTitle } from '../primitives';
import { AcceptanceSheet } from './AcceptanceSheet';
import { Coins } from './coins';

const title = (id: string): string => registry.skill(id as SkillId)?.title ?? id;

function OrderCard({ order, wage, action }: { order: BuildOrder; wage: (id: string) => number; action: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-line bg-surface p-3" data-testid="order">
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-[15px] font-semibold">{order.title}</span>
        {order.size && (
          <span className="shrink-0 rounded-full bg-warn/15 px-2 py-0.5 text-xs font-medium text-warn" data-testid="crane">
            {order.size === 'big' ? '🏗️ Große Zahlen' : '🔧 Werkstatt'}
          </span>
        )}
        {order.big && <span className="shrink-0 rounded-full bg-violet/15 px-2 py-0.5 text-xs font-medium text-violet">Großprojekt</span>}
      </div>
      {order.big && <p className="mt-0.5 text-xs text-muted">Abschlussbonus nach jeder Etappe, am Ende {BIG.prints === 1 ? 'eine Blaupause' : `${BIG.prints} Blaupausen`} 📐. Zeit hast du, so lange du willst.</p>}
      {order.size && <p className="mt-0.5 text-xs text-muted">{order.size === 'big' ? 'Häuser, die es schon können, bekommen große Zahlen. Dafür gibt es 25 % mehr Lohn.' : 'Krumme Werte mit Einheit, erst überschlagen, dann rechnen. Dafür gibt es 50 % mehr Lohn.'}</p>}
      <ol className="mt-2 space-y-1.5 text-sm">
        {order.stages.map((s, i) => (
          <li key={i} className={`flex items-baseline gap-2 ${i < order.done ? 'text-muted' : ''}`}>
            <span className={`w-4 shrink-0 text-center ${i < order.done ? 'text-ok' : i === order.done ? 'text-accent' : 'text-muted'}`}>{i < order.done ? '✓' : i + 1}</span>
            <span className="min-w-0 flex-1">
              {order.big ? `${bigStep(order, i)}: ` : s.final ? 'Abnahme: ' : ''}
              {STAGE.tasks} × {title(s.skillId)}
            </span>
            <span className="shrink-0 text-xs text-muted">
              je <Coins n={Math.round(wage(s.skillId) * (order.size ? SIZE_BONUS[order.size] : 1))} />
            </span>
          </li>
        ))}
      </ol>
      <div className="mt-3">{action}</div>
    </div>
  );
}

export function OrderBoard({ city, world, now, onJob, onHouse }: { city: CityState; world: CityWorld; now: number; onJob: (j: CityJob) => void; onHouse: (id: SkillId) => void }) {
  const { updateCity } = useApp();
  const [asking, setAsking] = useState<string>();
  const asked = city.orders.find((o) => o.id === asking);
  const siteOf = (o: BuildOrder) => (o.stages[o.done]!.final && city.sites?.[o.stages[o.done]!.skillId] ? o.stages[o.done]!.skillId : undefined);
  const houses = workHouses(city, world);
  const wage = (id: string) => orderWage(city, world, city.houses[id]?.level ?? 1, now, 'build');
  const urgent = byUrgency(world, houses, now).filter((id) => weatherOf(world, id, now) !== 'clear');
  const offers = orderOffers(city, world, orderTitles, now);
  const forecast = fogForecast(city, world, now);
  const big = bigOffer(city, world, projectTitles, now);
  const back = comeback(city, world, now);
  const full = openOrders(city) >= STAGE.maxOpenOrders;
  return (
    <div data-testid="orders">
      {!back && urgent.length > 0 && (
        <>
          <SectionTitle>Heute dran</SectionTitle>
          <div className="space-y-2">
            {urgent.slice(0, 3).map((id) => (
              <button key={id} type="button" onClick={() => onHouse(id)} className="flex min-h-12 w-full items-center justify-between gap-3 rounded-2xl border border-line bg-surface px-3 text-left text-sm active:bg-surface2">
                <span className="min-w-0 truncate font-medium">{title(id)}</span>
                <span className={`shrink-0 text-xs ${weatherOf(world, id, now) === 'fog' ? 'text-warn' : 'text-muted'}`}>{weatherOf(world, id, now) === 'fog' ? 'im Nebel' : 'im Dunst'} ›</span>
              </button>
            ))}
            {urgent.length > 3 && <p className="px-1 text-xs text-muted">und {urgent.length - 3} weitere. Im Training stellt „Sitzung starten“ sie dir zusammen.</p>}
          </div>
        </>
      )}
      {landmarkDone(city, 3) && (
        <>
          <SectionTitle>Aus der Sternwarte</SectionTitle>
          <div className="rounded-2xl border border-line bg-surface p-3 text-sm" data-testid="forecast">
            {forecast.length === 0 ? (
              <p className="text-muted">In den nächsten 3 Tagen zieht kein neuer Nebel auf.</p>
            ) : (
              <>
                <p className="text-xs text-muted">Hier zieht in den nächsten 3 Tagen dichter Nebel auf, wenn du nicht übst:</p>
                <ul className="mt-1">
                  {forecast.slice(0, 8).map((f) => (
                    <li key={f.id}>
                      <button type="button" onClick={() => onHouse(f.id as SkillId)} className="flex min-h-10 w-full items-center justify-between gap-3 text-left">
                        <span className="min-w-0 truncate">{title(f.id)}</span>
                        <span className="shrink-0 text-xs text-muted">ab {new Date(f.at).toLocaleDateString('de-DE', { weekday: 'long' })} ›</span>
                      </button>
                    </li>
                  ))}
                </ul>
                {forecast.length > 8 && <p className="text-xs text-muted">und {forecast.length - 8} weitere</p>}
              </>
            )}
          </div>
        </>
      )}
      {city.orders.length > 0 && (
        <>
          <SectionTitle>Offene Bauaufträge</SectionTitle>
          <div className="space-y-2">
            {city.orders.map((o) => (
              <OrderCard
                key={o.id}
                order={o}
                wage={wage}
                action={
                  siteOf(o) ? (
                    <Button tone="ghost" className="w-full" onClick={() => onHouse(siteOf(o)!)}>
                      Erst die Baustelle fertig bauen
                    </Button>
                  ) : (
                    <Button className="w-full" onClick={() => (o.stages[o.done]!.final && !o.attempt ? setAsking(o.id) : onJob({ kind: 'build', orderId: o.id, stage: o.done }))} data-testid="stage">
                      {o.attempt ? `Abnahme fortsetzen (Risiko ${o.attempt.risk}, noch ${STAGE.tasks - o.attempt.log.length})` : o.stages[o.done]!.final ? 'Zur Abnahme bei Frau Null' : `Etappe ${o.done + 1} von ${o.stages.length} beginnen`}
                    </Button>
                  )
                }
              />
            ))}
          </div>
        </>
      )}
      {asked && <AcceptanceSheet order={asked} city={city} world={world} now={now} onJob={onJob} onClose={() => setAsking(undefined)} />}
      {big && (
        <>
          <SectionTitle>Großprojekt der Woche</SectionTitle>
          <OrderCard
            order={big}
            wage={wage}
            action={
              <Button tone="ghost" className="w-full" onClick={() => void updateCity((c, _w, t) => takeOrder(c, big, t))} data-testid="take-big">
                Annehmen
              </Button>
            }
          />
        </>
      )}
      {offers.length > 0 && (
        <>
          <SectionTitle>Angebote von heute</SectionTitle>
          {full && <p className="mb-2 px-1 text-xs text-muted">Drei Bauaufträge sind das Höchste. Schließ erst einen ab, offene verfallen nie.</p>}
          <div className="space-y-2">
            {offers.map((o) => (
              <OrderCard
                key={o.id}
                order={o}
                wage={wage}
                action={
                  <Button tone="ghost" className="w-full" disabled={full} onClick={() => void updateCity((c, _w, t) => takeOrder(c, o, t))} data-testid="take">
                    Annehmen
                  </Button>
                }
              />
            ))}
          </div>
        </>
      )}
      {houses.length < 2 && <p className="mt-4 rounded-2xl border border-dashed border-line p-3 text-sm text-muted">Bauaufträge gibt es ab zwei Häusern. Kleinaufträge findest du direkt am Haus.</p>}
    </div>
  );
}

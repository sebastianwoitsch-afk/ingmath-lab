/** Vor der Abnahme: eigene Stufe oder Risiko, mit Einsatz, Lohn und Versicherung. */
import { bestPass, passesOf, riskOffer, startRisk, type BuildOrder, type CityJob, type CityState, type CityWorld, type Risk, type RiskOption } from '@core/city';
import { useState } from 'react';
import { useApp } from '../../app/context';
import { registry } from '../../app/registry';
import { Button } from '../primitives';
import { Coins } from './coins';
import { Sheet } from './Sheet';

const taskText = (o: RiskOption): string => `Aufgaben der Stufe ${o.level}${o.mixed ? ', gemischt mit Nachbar-Skills' : ''}. ${o.need === 3 ? 'Alle 3 müssen stimmen.' : '2 von 3 müssen stimmen.'}`;

export function AcceptanceSheet({ order, city, world, now, onJob, onClose }: { order: BuildOrder; city: CityState; world: CityWorld; now: number; onJob: (j: CityJob) => void; onClose: () => void }) {
  const { updateCity } = useApp();
  const skillId = order.stages.at(-1)!.skillId;
  const offer = riskOffer(city, world, skillId, now);
  const [risk, setRisk] = useState<Risk>(0);
  const [insured, setInsured] = useState(false);
  const chosen = offer.options.find((o) => o.risk === risk) ?? offer.options[0]!;
  const level = city.houses[skillId]?.level ?? 1;
  const loss = Math.max(0, chosen.loss - (insured ? 1 : 0));
  const pass = bestPass(city, 'insurance', level);
  const poor = insured && pass === undefined && risk > 0 && city.coins < offer.insurance;
  const begin = async () => {
    if (risk) await updateCity((c, w, t) => startRisk(c, w, order.id, risk, insured, t, true));
    onClose();
    onJob({ kind: 'build', orderId: order.id, stage: order.done });
  };
  return (
    <Sheet title="Abnahme bei Frau Null" sub={`${registry.skill(skillId)?.title} · Haus auf Stufe ${level}`} onClose={onClose}>
      <p className="text-sm text-muted">Drei Aufgaben, je zwei Versuche, bei Auswahlaufgaben einer. Erlaubt ist nur der Denkanstoß. Ein Zeitlimit gibt es nicht.</p>
      <div className="mt-3 space-y-2" role="radiogroup" aria-label="Wie schwer soll die Abnahme werden?">
        {offer.options.map((o) => {
          const blocked = o.risk > 0 && offer.foggy;
          return (
            <button
              key={o.risk}
              type="button"
              role="radio"
              aria-checked={risk === o.risk}
              disabled={blocked}
              onClick={() => setRisk(o.risk)}
              data-testid={`risk-${o.risk}`}
              className={`w-full rounded-2xl border p-3 text-left disabled:opacity-50 ${risk === o.risk ? 'border-accent bg-accent/10' : 'border-line bg-surface'}`}
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-semibold">{o.risk === 0 ? 'Eigene Stufe' : `Risiko ${o.risk}`}</span>
                <span className="text-sm">
                  je <Coins n={o.pay} className="font-semibold" />
                </span>
              </div>
              <div className="mt-0.5 text-sm text-muted">{taskText(o)}</div>
              <div className={`mt-0.5 text-xs ${o.loss ? 'text-warn' : 'text-muted'}`}>
                {o.loss === 0 ? 'Klappt es nicht, entfällt nur der Lohn.' : `Klappt es nicht, fällt das Haus um ${o.loss} ${o.loss === 1 ? 'Stufe' : 'Stufen'}.`}
                {o.risk === 2 && (level < 5 ? ' Dazu gibt es einen Baugutschein für dieses Haus.' : ' Dazu gibt es eine Blaupause.')}
              </div>
            </button>
          );
        })}
      </div>
      {offer.options.length === 1 && <p className="mt-2 px-1 text-xs text-muted">Riskieren kannst du ab Stufe 2. Eine Hütte hat keine Stufe, die du einsetzen könntest.</p>}
      {offer.foggy && offer.options.length > 1 && <p className="mt-2 px-1 text-xs text-warn">Riskieren geht nur ohne Dunst und Nebel. Lös zuerst die fällige Aufgabe am Haus.</p>}
      {risk > 0 && (
        <label className="mt-3 flex items-center gap-3 rounded-2xl border border-line p-3 text-sm">
          <input type="checkbox" checked={insured} onChange={(e) => setInsured(e.target.checked)} className="h-5 w-5 accent-[var(--c-accent)]" data-testid="insure" />
          <span className="min-w-0 flex-1">
            {pass === undefined ? (
              <>
                Versicherung für <Coins n={offer.insurance} className="font-semibold" />
              </>
            ) : (
              <span data-testid="insurance-pass">Versicherung mit deinem Schein bis Stufe {pass} (du hast {passesOf(city, 'insurance').length})</span>
            )}
            <span className="block text-xs text-muted">Erspart bei Misserfolg genau eine Stufe. Rechnerisch lohnt sie sich ab etwa 44 % Misserfolg.</span>
          </span>
        </label>
      )}
      <Button className="mt-3 w-full" disabled={poor} onClick={() => void begin()} data-testid="begin-acceptance">
        {risk === 0 ? 'Zur Abnahme' : loss === 0 ? 'Abnahme beginnen, Haus ist sicher' : `Riskieren: ${loss} ${loss === 1 ? 'Stufe' : 'Stufen'} im Einsatz`}
      </Button>
      {poor && <p className="mt-1 text-center text-xs text-warn">Für die Versicherung reichen die Münzen nicht.</p>}
      {risk > 0 && <p className="mt-2 text-center text-xs text-muted">Dein Lernstand ist nie im Einsatz, nur das Haus.</p>}
    </Sheet>
  );
}

/** Bank: Einsatz, Zinsart und Laufzeit wählen; laufende Anlage auszahlen oder kündigen. */
import { BANK, deposit, depositEnd, depositMax, isMature, payout, withdraw, type CityState, type CityWorld, type Deposit } from '@core/city';
import { useState } from 'react';
import { useApp } from '../../app/context';
import { Bar, Button } from '../primitives';
import { Coins, fmt } from './coins';
import { Sheet } from './Sheet';

const KINDS: readonly { readonly id: Deposit['kind']; readonly name: string; readonly rule: string }[] = [
  { id: 'fixed', name: 'Fester Zins', rule: 'Jeden Tag 2 % vom Einsatz.' },
  { id: 'compound', name: 'Zinseszins', rule: 'Jeden Tag 1,8 % von allem, was schon da ist.' },
];
const DAY = 86_400_000;
export const daysLeft = (d: Deposit, now: number): number => Math.min(d.days, Math.max(0, Math.ceil((depositEnd(d) - now) / DAY)));
const dayWord = (n: number): string => `${n} ${n === 1 ? 'Tag' : 'Tage'}`;

function Running({ d, now }: { d: Deposit; now: number }) {
  const { updateCity } = useApp();
  const [sure, setSure] = useState(false);
  const mature = isMature(d, now);
  const end = payout(d.kind, d.amount, d.days);
  const close = () => void updateCity((c, _w, t) => withdraw(c, t).city);
  return (
    <div className="rounded-2xl border border-line p-3 text-sm" data-testid="deposit">
      <div className="flex justify-between gap-2">
        <span className="font-semibold">{KINDS.find((k) => k.id === d.kind)!.name}</span>
        <span className="text-muted">{mature ? 'fertig' : `noch ${dayWord(daysLeft(d, now))}`}</span>
      </div>
      <div className="mt-2">
        <Bar value={Math.min(1, Math.max(0, now - d.start) / (d.days * DAY))} tone={mature ? 'ok' : 'accent'} />
      </div>
      <dl className="mt-3 space-y-1">
        <div className="flex justify-between"><dt className="text-muted">Einsatz</dt><dd><Coins n={d.amount} /></dd></div>
        <div className="flex justify-between"><dt className="text-muted">Laufzeit</dt><dd>{dayWord(d.days)}</dd></div>
        <div className="flex justify-between font-semibold"><dt>Auszahlung</dt><dd><Coins n={end} /></dd></div>
      </dl>
      {mature ? (
        <Button className="mt-3 w-full" onClick={close} data-testid="payout">
          <Coins n={end} /> auszahlen
        </Button>
      ) : sure ? (
        <div className="mt-3 rounded-xl border border-warn/40 bg-warn/5 p-3">
          <p>Kündigst du jetzt, bekommst du nur deinen Einsatz zurück. Die Zinsen von {fmt(end - d.amount)} Münzen entfallen.</p>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <Button tone="ghost" className="text-sm" onClick={close} data-testid="cancel-sure">
              Kündigen
            </Button>
            <Button className="text-sm" onClick={() => setSure(false)}>
              Liegen lassen
            </Button>
          </div>
        </div>
      ) : (
        <Button tone="quiet" className="mt-2 w-full text-sm" onClick={() => setSure(true)} data-testid="cancel">
          Vorzeitig kündigen
        </Button>
      )}
    </div>
  );
}

export function BankSheet({ city, world, now, onClose }: { city: CityState; world: CityWorld; now: number; onClose: () => void }) {
  const { updateCity } = useApp();
  const [kind, setKind] = useState<Deposit['kind']>('fixed');
  const [days, setDays] = useState(7);
  const [share, setShare] = useState(50);
  const max = depositMax(city, world, now);
  const amount = Math.max(max ? 1 : 0, Math.floor((max * share) / 100));
  const end = payout(kind, amount, days);
  return (
    <Sheet title="Bank" sub="Sicher, aber nicht spannend. Sagt die Bank." onClose={onClose}>
      {city.bank ? (
        <Running d={city.bank} now={now} />
      ) : (
        <>
          <div className="space-y-2" role="radiogroup" aria-label="Zinsart">
            {KINDS.map((k) => (
              <button key={k.id} type="button" role="radio" aria-checked={kind === k.id} onClick={() => setKind(k.id)} data-testid={`rate-${k.id}`} className={`w-full rounded-2xl border p-3 text-left ${kind === k.id ? 'border-accent bg-accent/10' : 'border-line'}`}>
                <div className="font-semibold">{k.name}</div>
                <div className="text-sm text-muted">{k.rule}</div>
              </button>
            ))}
          </div>
          <label className="mt-4 block text-sm">
            <span className="flex justify-between">
              <span>Laufzeit</span>
              <span className="font-semibold tabular-nums" data-testid="days">{dayWord(days)}</span>
            </span>
            <input type="range" min={1} max={BANK.maxDays} value={days} onChange={(e) => setDays(Number(e.target.value))} className="mt-1 h-8 w-full accent-[var(--c-accent)]" aria-label="Laufzeit in Tagen" />
          </label>
          <label className="mt-2 block text-sm">
            <span className="flex justify-between">
              <span>Einsatz</span>
              <Coins n={amount} className="font-semibold" />
            </span>
            <input type="range" min={5} max={100} step={5} value={share} onChange={(e) => setShare(Number(e.target.value))} className="mt-1 h-8 w-full accent-[var(--c-accent)]" aria-label="Einsatz in Prozent des Höchstbetrags" />
          </label>
          <p className="text-xs text-muted">Höchstens so viel, wie deine Stadt gerade in 48 Stunden verdient. Es läuft immer nur eine Anlage.</p>
          <div className="mt-3 flex items-baseline justify-between rounded-2xl bg-surface2 p-3 text-sm" data-testid="preview">
            <span>Nach {dayWord(days).replace('Tage', 'Tagen')} bekommst du</span>
            <span className="text-right">
              <Coins n={end} className="text-base font-semibold" />
              <span className="block text-xs text-muted">{fmt(end - amount)} davon Zinsen</span>
            </span>
          </div>
          <Button className="mt-3 w-full" disabled={amount < 1} onClick={() => void updateCity((c, w, t) => deposit(c, w, kind, Math.min(amount, depositMax(c, w, t)), days, t))} data-testid="deposit-go">
            <Coins n={amount} /> anlegen
          </Button>
          <p className="mt-2 text-xs text-muted">Welche Zinsart ist wann besser? Probier verschiedene Laufzeiten aus. Kündigen geht jederzeit, dann ohne Zinsen. Wächst deine Stadt inzwischen, sind dieselben Münzen weniger Stadtstunden wert.</p>
        </>
      )}
    </Sheet>
  );
}

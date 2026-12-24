/** Jahrmarkt: Buden beurteilen, auf Wunsch setzen, dann auflösen. */
import { FAIR, boothsOf, expected, judge, playBooth, roundOf, stakeCoins, stakeLeft, verdictOf, type Booth, type CityState, type CityWorld, type Verdict } from '@core/city';
import { useApp } from '../../app/context';
import { Button } from '../primitives';
import { Coins } from './coins';
import { Sheet } from './Sheet';

const WORD: Record<Verdict, string> = { bad: 'ungünstig', fair: 'fair', good: 'günstig' };
const de = (n: number, digits = 3): string => n.toLocaleString('de-DE', { maximumFractionDigits: digits });
const HOURS: Record<number, string> = { 0.5: '½ Stadtstunde', 1: '1 Stadtstunde', 2: '2 Stadtstunden' };
/** Rechnung zum Mitlesen: 1/8 · 4 + 2/8 · 1,5 = 0,875 */
const working = (b: Booth): string => {
  const e = expected(b);
  const exact = Math.abs(e * 1000 - Math.round(e * 1000)) < 1e-9;
  return `${b.wins.map((w) => `${w.num}/${w.den} · ${de(w.factor)}`).join(' + ')} ${exact ? '=' : '≈'} ${exact ? de(e) : de(e, 2)}`;
};

function BoothCard({ b, city, world, now }: { b: Booth; city: CityState; world: CityWorld; now: number }) {
  const { updateCity } = useApp();
  const round = roundOf(city, b, now);
  const r = round?.result;
  const left = stakeLeft(city, now);
  const play = (hours: number) => {
    const roll = Math.random();
    void updateCity((c, w, t) => playBooth(c, w, b, hours, roll, t));
  };
  return (
    <section className="rounded-2xl border border-line p-3" data-testid="booth" data-booth={b.id}>
      <div className="flex items-start gap-3">
        <span className="text-3xl" aria-hidden>{b.icon}</span>
        <div className="min-w-0">
          <div className="font-semibold">{b.title}</div>
          <p className="text-sm text-muted">{b.game}</p>
        </div>
      </div>
      <ul className="mt-2 rounded-xl bg-surface2 px-3 py-2 text-sm">
        {b.wins.map((w) => (
          <li key={w.on} className="flex justify-between gap-3">
            <span>{w.on}</span>
            <b className="shrink-0">{de(w.factor)}-facher Einsatz</b>
          </li>
        ))}
        <li className="flex justify-between gap-3 text-muted">
          <span>alles andere</span>
          <span>Einsatz weg</span>
        </li>
      </ul>
      {!round && (
        <div className="mt-3">
          <div className="text-xs text-muted">Wie steht es auf lange Sicht für den, der hier spielt?</div>
          <div className="mt-1.5 grid grid-cols-3 gap-1.5">
            {(['bad', 'fair', 'good'] as const).map((v) => (
              <Button key={v} tone="ghost" className="!px-1 text-sm" onClick={() => void updateCity((c, _w, t) => judge(c, b, v, t))} data-testid={`judge-${v}`}>
                {WORD[v]}
              </Button>
            ))}
          </div>
        </div>
      )}
      {round && !r && (
        <div className="mt-3 text-sm" data-testid="stake">
          <p>
            Dein Urteil: <b>{WORD[round.verdict]}</b>. Möchtest du vor der Auflösung setzen?
          </p>
          <div className="mt-2 grid grid-cols-3 gap-1.5">
            {FAIR.stakes.map((h) => {
              const coins = stakeCoins(city, world, h, now);
              return (
                <Button key={h} tone="ghost" className="!flex-col !px-1 !py-1 text-xs" disabled={h > left || coins > city.coins} onClick={() => play(h)} aria-label={`${HOURS[h]} setzen`} data-testid={`stake-${h}`}>
                  <Coins n={coins} />
                </Button>
              );
            })}
          </div>
          <Button className="mt-2 w-full text-sm" onClick={() => play(0)} data-testid="stake-0">
            Ohne Einsatz auflösen
          </Button>
        </div>
      )}
      {round && r && (
        <div className={`mt-3 rounded-xl border p-3 text-sm ${r.correct ? 'border-ok/40 bg-ok/10' : 'border-warn/40 bg-warn/5'}`} data-testid="result">
          <div className="font-semibold">{r.correct ? `✓ Richtig, die Bude ist ${WORD[round.verdict]}.` : `Die Bude ist ${WORD[verdictOf(b)]}, nicht ${WORD[round.verdict]}.`}</div>
          <p className="mt-1">
            {working(b)}. Je eingesetzter Münze {expected(b) === 1 ? 'kommt im Schnitt genau eine zurück.' : `${expected(b) < 1 ? 'kommt im Schnitt weniger' : 'kommt im Schnitt mehr'} als eine zurück.`}
          </p>
          {r.correct && (
            <p className="mt-1">
              Lohn fürs Urteil: <Coins n={r.wage} plus className="font-semibold" />
            </p>
          )}
          {r.stake > 0 && (
            <p className="mt-1" data-testid="outcome">
              {r.factor > 0 ? <>Treffer, {de(r.factor)}-fach: Aus <Coins n={r.stake} /> werden <Coins n={r.won} />.</> : <>Kein Treffer: <Coins n={r.stake} /> Einsatz sind weg.</>}
            </p>
          )}
        </div>
      )}
    </section>
  );
}

export function FairSheet({ city, world, now, onClose }: { city: CityState; world: CityWorld; now: number; onClose: () => void }) {
  const left = stakeLeft(city, now);
  return (
    <Sheet title="Jahrmarkt" sub={`Heute noch ${de(left)} ${left === 1 ? 'Stadtstunde' : 'Stadtstunden'} Einsatz für alle Buden zusammen`} onClose={onClose}>
      <p className="mb-3 text-sm text-muted">
        Ein richtiges Urteil bringt <Coins n={Math.round(FAIR.wageHours * stakeCoins(city, world, 1, now))} />. Es zählt nur das erste. Setzen musst du nie.
      </p>
      <div className="space-y-3">
        {boothsOf(now).map((b) => (
          <BoothCard key={b.id} b={b} city={city} world={world} now={now} />
        ))}
      </div>
      <p className="mt-3 text-xs text-muted">Morgen stehen hier drei andere Buden.</p>
    </Sheet>
  );
}

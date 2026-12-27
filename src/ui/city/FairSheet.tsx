/** Jahrmarkt: Buden beurteilen, auf Wunsch setzen, dann auflösen. */
import { FAIR, answerOk, boothsOf, expected, fairCard, fairSteps, fairSummary, hitTip, show, judge, playBooth, roundOf, stakeCoins, stakeLeft, verdictOf, type Booth, type CityState, type CityWorld, type Verdict } from '@core/city';
import { useState } from 'react';
import { useKnowledgeNav } from '../knowledge/nav';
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

/** Der Trick, mit einem Beispiel, das nie als Bude vorkommt. Offen, bis einmal ein Urteil gefallen ist. */
function HowTo({ open }: { open: boolean }) {
  const nav = useKnowledgeNav();
  return (
    <details open={open} className="mb-3 rounded-2xl border border-accent/40 bg-accent/5 p-3 text-sm" data-testid="fair-howto">
      <summary className="cursor-pointer font-semibold">💡 So findest du das Urteil</summary>
      <p className="mt-2">Einmal spielen sagt nichts, da entscheidet das Glück. Spiel deshalb in Gedanken so oft, dass <b>jedes Ergebnis genau einmal</b> vorkommt, und setz jedes Mal eine Münze.</p>
      <ol className="mt-2 list-decimal space-y-1 pl-5">
        <li><b>Zählen:</b> Wie viele Ergebnisse gibt es? So viele Münzen zahlst du.</li>
        <li><b>Malnehmen:</b> Wie viele davon sind Treffer? Mal Gewinn, das kommt zurück.</li>
        <li><b>Vergleichen:</b> weniger zurück heißt ungünstig, gleich viel heißt fair, mehr heißt günstig.</li>
      </ol>
      <div className="mt-2 rounded-xl bg-surface p-2.5">
        <b>Beispiel:</b> Ein Rad hat 4 Felder. Auf einem gewinnst du den 3-fachen Einsatz. In 4 Runden zahlst du <b>4 Münzen</b>. Ein Treffer bringt 1 · 3 = <b>3 Münzen</b> zurück. Es fehlt eine, die Bude ist <b>ungünstig</b>.
      </div>
      <p className="mt-2 text-muted">Bei jeder Bude hilft dir „Schritt für Schritt rechnen“. Dein Lohn bleibt gleich.</p>
      <Button tone="quiet" className="mt-1 w-full text-sm" onClick={() => nav.openSheet('st/binomial', 'expectation')}>
        Themenkarte: Erwartungswert und faires Spiel
      </Button>
    </details>
  );
}

/** Rechnung zur Bude, ein Schritt nach dem anderen. Das Urteil bleibt beim Spieler. */
function Coach({ b }: { b: Booth }) {
  const nav = useKnowledgeNav();
  const steps = fairSteps(b);
  const [done, setDone] = useState(0);
  const [value, setValue] = useState('');
  const [wrong, setWrong] = useState(0);
  const [tip, setTip] = useState(false);
  const step = steps[done];
  const next = () => { setDone(done + 1); setValue(''); setWrong(0); setTip(false); };
  const [card, section, label] = fairCard(b);
  return (
    <div className="mt-3 rounded-2xl border border-accent/40 bg-accent/5 p-3 text-sm" data-testid="fair-coach">
      <ol className="space-y-1.5">
        {steps.slice(0, done).map((s) => (
          <li key={s.ask} className="flex items-baseline justify-between gap-3 rounded-xl border border-ok/40 bg-ok/5 px-3 py-1.5">
            <span className="min-w-0">{s.ask}</span>
            <b className="shrink-0 tabular-nums">{show(s.want as number)}</b>
          </li>
        ))}
      </ol>
      {step ? (
        <form className={done ? 'mt-2' : ''} onSubmit={(e) => { e.preventDefault(); if (!value.trim()) return; if (answerOk(step, value.trim())) next(); else setWrong(wrong + 1); }}>
          <label className="block text-[15px]" htmlFor={`coach-${b.id}`}>{step.ask}</label>
          <div className="mt-2 grid grid-cols-[1fr_auto] gap-2">
            <input id={`coach-${b.id}`} value={value} onChange={(e) => setValue(e.target.value)} inputMode="decimal" autoComplete="off" className={`h-11 w-full min-w-0 rounded-xl border bg-bg px-3 text-base ${wrong ? 'border-bad' : 'border-line'}`} data-testid="coach-value" />
            <Button type="submit" data-testid="coach-check">Prüfen</Button>
          </div>
          {wrong > 0 && <p className="mt-2 text-warn" role="alert">Das passt noch nicht.</p>}
          {tip || wrong > 1 ? (
            <p className="mt-2 rounded-xl bg-surface p-2.5" data-testid="coach-tip">💡 {step.tip}</p>
          ) : (
            <button type="button" className="mt-1 min-h-11 text-accent" onClick={() => setTip(true)}>Tipp zeigen</button>
          )}
        </form>
      ) : (
        <p className="mt-2 font-medium" data-testid="coach-end">{fairSummary(b)} Was heißt das für dein Urteil?</p>
      )}
      <button type="button" className="mt-1 min-h-11 text-left text-accent underline decoration-accent/40 underline-offset-2" onClick={() => nav.openSheet(card, section)}>Zum Nachlesen: {label}</button>
    </div>
  );
}

function BoothCard({ b, city, world, now }: { b: Booth; city: CityState; world: CityWorld; now: number }) {
  const { updateCity } = useApp();
  const [coach, setCoach] = useState(false);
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
      {!round && !coach && (
        <Button tone="quiet" className="mt-2 w-full text-sm" onClick={() => setCoach(true)} data-testid="open-coach">
          🧮 Schritt für Schritt rechnen
        </Button>
      )}
      {!round && coach && <Coach b={b} />}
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
          <details className="mt-2" open={!r.correct} data-testid="fair-why">
            <summary className="cursor-pointer text-accent">Warum?</summary>
            <ul className="mt-1 list-disc space-y-1 pl-5">
              <li>{fairSteps(b)[0]!.tip}</li>
              {b.wins.map((w) => <li key={w.on}><b>{w.on}:</b> {hitTip(w.on)} Mal {de(w.factor)} sind {de(w.num * w.factor)} Münzen.</li>)}
              <li>{fairSummary(b)}</li>
            </ul>
          </details>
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
      <HowTo open={!Object.keys(city.fair?.rounds ?? {}).length} />
      <div className="space-y-3">
        {boothsOf(now).map((b) => (
          <BoothCard key={b.id} b={b} city={city} world={world} now={now} />
        ))}
      </div>
      <p className="mt-3 text-xs text-muted">Morgen stehen hier drei andere Buden.</p>
    </Sheet>
  );
}

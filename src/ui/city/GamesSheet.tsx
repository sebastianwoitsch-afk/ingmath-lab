/** Bank vor dem Rathaus: zwei kurze Spiele für zwischendurch, ohne Einfluss auf den Lernstand. */
import { MINI, halfWageFrom, miniWage, payMini, workHouses, type CityState, type CityWorld, type MiniRound } from '@core/city';
import { createRng } from '@core/learning/generator/rng';
import { useEffect, useMemo, useState } from 'react';
import { useApp } from '../../app/context';
import { registry } from '../../app/registry';
import { claims, pairs, type Claim, type Pair } from '../../app/services/minigames';
import { signal } from '../feedback/signal';
import { MathStatic, RichText } from '../math/MathStatic';
import { Button } from '../primitives';
import { Coins } from './coins';
import { Sheet } from './Sheet';

type Game = 'claims' | 'pairs';
type Done = (r: MiniRound) => void;

const TITLE: Record<Game, string> = { claims: '🎲 Wahr oder falsch', pairs: '🎲 Paare finden' };
const skillName = (id: string) => registry.skill(id as never)?.title ?? id;

function Claims({ list, onDone }: { list: readonly Claim[]; onDone: Done }) {
  const { settings } = useApp();
  const [i, setI] = useState(0);
  const [answer, setAnswer] = useState<boolean>();
  const [right, setRight] = useState(0);
  const c = list[i]!;
  const ok = answer === c.isTrue;
  const choose = (v: boolean) => {
    if (answer !== undefined) return;
    setAnswer(v);
    if (v === c.isTrue) setRight((n) => n + 1);
    signal(v === c.isTrue ? 'ok' : 'bad', settings);
  };
  const next = () => {
    if (i + 1 >= list.length) return onDone({ skills: list.map((x) => x.skillId), right, wrong: list.length - right, total: list.length });
    setI(i + 1);
    setAnswer(undefined);
  };
  return (
    <div data-testid="game-claims" data-true={String(c.isTrue)}>
      <div className="flex justify-between gap-3 text-xs text-muted">
        <span>
          Frage {i + 1} von {list.length}
        </span>
        <span className="truncate">{skillName(c.skillId)}</span>
      </div>
      {c.context && (
        <p className="mt-3 rounded-xl bg-surface2 p-2.5 text-sm">
          <RichText text={c.context} />
        </p>
      )}
      <p className="mt-3 text-[15px] font-medium">{c.prompt}</p>
      <div className="mt-2 rounded-2xl border border-line bg-surface p-4 text-center">
        <MathStatic latex={c.latex} fit className="!text-xl" />
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {[true, false].map((v) => (
          <button key={String(v)} type="button" disabled={answer !== undefined} onClick={() => choose(v)} data-testid={`claim-${v}`} className={`min-h-14 rounded-2xl border text-lg font-semibold ${answer === undefined ? 'border-line bg-surface' : v === c.isTrue ? 'border-ok bg-ok/10 text-ok' : v === answer ? 'border-bad bg-bad/10 text-bad' : 'border-line bg-surface opacity-50'}`}>
            {v ? 'Stimmt' : 'Stimmt nicht'}
          </button>
        ))}
      </div>
      {answer !== undefined && (
        <div className={`anim-pop mt-3 rounded-2xl border p-3 text-sm ${ok ? 'border-ok/40 bg-ok/10' : 'border-bad/40 bg-bad/5'}`} role="status">
          <div className="font-semibold">{ok ? 'Richtig!' : c.isTrue ? 'Doch, das stimmt.' : 'Nein, das stimmt nicht.'}</div>
          {!c.isTrue && c.truth && (
            <div className="mt-1">
              Richtig ist: <MathStatic latex={c.truth} fit className="block text-lg" />
            </div>
          )}
          {!c.isTrue && c.why && (
            <p className="mt-1 text-muted">
              <RichText text={c.why} />
            </p>
          )}
          <Button className="mt-3 w-full" onClick={next} data-testid="claim-next">
            {i + 1 < list.length ? 'Weiter' : 'Runde auswerten'}
          </Button>
        </div>
      )}
    </div>
  );
}

function Pairs({ list, order, onDone }: { list: readonly Pair[]; order: readonly number[]; onDone: Done }) {
  const { settings } = useApp();
  const [pick, setPick] = useState<{ side: 'l' | 'r'; k: number }>();
  const [found, setFound] = useState<readonly number[]>([]);
  const [wrong, setWrong] = useState(0);
  const [miss, setMiss] = useState<{ l: number; r: number }>();
  useEffect(() => {
    if (!miss) return;
    const t = window.setTimeout(() => setMiss(undefined), 900);
    return () => clearTimeout(t);
  }, [miss]);
  const tap = (side: 'l' | 'r', k: number) => {
    setMiss(undefined);
    if (!pick || pick.side === side) return setPick(pick?.k === k && pick.side === side ? undefined : { side, k });
    setPick(undefined);
    if (pick.k === k) {
      setFound([...found, k]);
      signal('ok', settings);
    } else {
      setWrong(wrong + 1);
      setMiss(side === 'l' ? { l: k, r: pick.k } : { l: pick.k, r: k });
      signal('bad', settings);
    }
  };
  const all = found.length === list.length;
  const cell = (side: 'l' | 'r', k: number) => {
    const got = found.includes(k);
    const on = pick?.side === side && pick.k === k;
    const bad = miss?.[side] === k;
    return (
      <button key={`${side}${k}`} type="button" disabled={got} aria-pressed={on} onClick={() => tap(side, k)} data-testid={`pair-${side}${k}`} className={`flex min-h-16 w-full min-w-0 items-center justify-center overflow-hidden rounded-2xl border px-1.5 py-2 ${got ? 'border-ok/50 bg-ok/10 opacity-60' : bad ? 'border-bad bg-bad/10' : on ? 'border-accent bg-accent/10' : 'border-line bg-surface'}`}>
        <MathStatic latex={side === 'l' ? list[k]!.left : list[k]!.right} fit className="block w-full text-center !text-base" />
      </button>
    );
  };
  return (
    <div data-testid="game-pairs">
      <p className="text-sm">Tipp links und rechts an, was zusammengehört.</p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <div className="min-w-0 space-y-2">{list.map((_, k) => cell('l', k))}</div>
        <div className="min-w-0 space-y-2">{order.map((k) => cell('r', k))}</div>
      </div>
      <p className="mt-3 text-center text-xs text-muted" role="status">
        {miss ? 'Das passt nicht zusammen.' : `${found.length} von ${list.length} Paaren, ${wrong} ${wrong === 1 ? 'Fehlversuch' : 'Fehlversuche'}`}
      </p>
      {all && (
        <Button className="mt-2 w-full" onClick={() => onDone({ skills: list.map((p) => p.skillId), right: list.length, wrong, total: list.length })} data-testid="pairs-done">
          Runde auswerten
        </Button>
      )}
    </div>
  );
}

export function GamesSheet({ city, world, now, onClose }: { city: CityState; world: CityWorld; now: number; onClose: () => void }) {
  const { settings, updateCity } = useApp();
  const [game, setGame] = useState<Game>();
  const [seed, setSeed] = useState(0);
  const [data, setData] = useState<{ claims: readonly Claim[]; pairs: readonly Pair[]; order: readonly number[] }>();
  const [result, setResult] = useState<{ round: MiniRound; pay: number }>();
  const skills = useMemo(() => workHouses(city, world), [city, world]);

  const start = (g: Game) => {
    setGame(g);
    setResult(undefined);
    setData(undefined);
    setSeed((Math.random() * 2 ** 30) >>> 0);
  };
  useEffect(() => {
    if (!game || !seed) return;
    // Erst zeichnen, dann mischen: Das Erzeugen dauert einen Moment
    const t = window.setTimeout(() => {
      const ps = game === 'pairs' ? pairs(skills, MINI.pairs, seed, settings) : [];
      const rng = createRng(seed);
      let order = rng.shuffle(ps.map((_, k) => k));
      for (let i = 0; i < 5 && order.every((k, j) => k === j); i++) order = rng.shuffle(order);
      setData({ claims: game === 'claims' ? claims(skills, MINI.claims, seed, settings) : [], pairs: ps, order });
    }, 30);
    return () => clearTimeout(t);
  }, [game, seed]); // eslint-disable-line react-hooks/exhaustive-deps

  const finish: Done = (round) => {
    let pay = 0;
    void updateCity((c, w, t) => {
      const r = payMini(c, w, round, t);
      pay = r.pay;
      return r.city;
    }).then(() => setResult({ round, pay }));
  };
  const enough = data && (game === 'claims' ? data.claims.length >= 4 : data.pairs.length >= MINI.minPairs);
  const wage = miniWage(city, world, [], now);

  return (
    <Sheet title={game ? TITLE[game] : '🎲 Zwischendurch'} sub="Bank vor dem Rathaus" onClose={onClose}>
      {!game && (
        <>
          <p className="text-sm">Zwei kurze Spiele mit deinen ausgewählten Skills. Eine fehlerfreie Runde bringt bis zu <Coins n={wage} className="font-semibold" />, das ist der halbe Lohn der Stufe 1.</p>
          <div className="mt-3 grid gap-2">
            {(
              [
                ['claims', '✅ Wahr oder falsch', `${MINI.claims} Aussagen: stimmt sie, oder steckt ein typischer Fehler darin?`],
                ['pairs', '🔗 Paare finden', `${MINI.pairs} Paare: Aufgabe und Ergebnis oder die zwei Seiten eines Gesetzes.`],
              ] as const
            ).map(([g, title, text]) => (
              <button key={g} type="button" disabled={!skills.length} onClick={() => start(g)} className="rounded-2xl border border-line bg-surface p-3 text-left active:bg-surface2 disabled:opacity-50" data-testid={`play-${g}`}>
                <div className="font-semibold">{title}</div>
                <div className="text-sm text-muted">{text}</div>
              </button>
            ))}
          </div>
          {!skills.length && <p className="mt-2 text-sm text-warn">Dafür brauchst du mindestens ein Haus, dessen Skill du täglich übst.</p>}
          <p className="mt-3 text-xs text-muted">Jede falsche Antwort hebt eine richtige auf. Für Lernstand, Nebel und Übungstage zählen die Spiele nicht, wohl aber für den Schutz vor Münzenjagd: Ab der {halfWageFrom(city)}. Aufgabe am Tag zum selben Skill gibt es weniger.</p>
        </>
      )}
      {game && !data && <p className="py-10 text-center text-sm text-muted">Wird gemischt …</p>}
      {game && data && !enough && (
        <div className="py-6 text-center text-sm">
          <p>Zu deinen Skills gibt es dafür gerade zu wenig Passendes. Mit mehr Häusern klappt es.</p>
          <Button tone="ghost" className="mt-3" onClick={() => setGame(undefined)}>
            Zurück
          </Button>
        </div>
      )}
      {game && data && enough && !result && (game === 'claims' ? <Claims key={seed} list={data.claims} onDone={finish} /> : <Pairs key={seed} list={data.pairs} order={data.order} onDone={finish} />)}
      {result && (
        <div className="anim-pop py-4 text-center" data-testid="game-result">
          <div className="text-lg font-semibold">
            {game === 'claims' ? `${result.round.right} von ${result.round.total} richtig` : `Alle ${result.round.total} Paare gefunden${result.round.wrong ? `, ${result.round.wrong} ${result.round.wrong === 1 ? 'Fehlversuch' : 'Fehlversuche'}` : ', ohne Fehlversuch'}`}
          </div>
          <p className="mt-1 text-sm">
            {result.pay > 0 ? (
              <>
                Lohn: <Coins n={result.pay} plus className="font-semibold" />
              </>
            ) : (
              'Diesmal ohne Lohn: Die Fehler haben die richtigen Antworten aufgehoben.'
            )}
          </p>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <Button tone="ghost" onClick={() => setGame(undefined)}>
              Anderes Spiel
            </Button>
            <Button onClick={() => start(game!)} data-testid="play-again">
              Noch eine Runde
            </Button>
          </div>
        </div>
      )}
    </Sheet>
  );
}

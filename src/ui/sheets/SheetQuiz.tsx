/**
 * Mini-Übung einer Themenkarte: Antwort eintippen oder auswählen, die App prüft sofort. Die Tastatur
 * erscheint unten in der Karte (QuizDock), solange eine Frage offen ist. Nichts davon zählt für den Lernstand.
 */
import { checkAnswer, parseAsk, type QuizAsk } from '@core/knowledge/sheet-answer';
import type { QuizItem } from '@core/knowledge/sheet';
import type { ModuleId } from '@core/ids';
import { parseLatex } from '@core/cas/adapter/latex-parser';
import { createRng } from '@core/learning/generator/rng';
import { variables } from '@core/math/ast';
import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useApp } from '../../app/context';
import { registry } from '../../app/registry';
import { signal } from '../feedback/signal';
import { Keypad } from '../keypad/Keypad';
import { MathField, type MathFieldHandle } from '../math/MathField';
import { MathStatic } from '../math/MathStatic';
import { SheetText } from './SheetText';

export const QuizDock = createContext<{ readonly dock: HTMLElement | null; readonly moduleId: ModuleId | undefined }>({ dock: null, moduleId: undefined });

type Value = Extract<QuizAsk, { kind: 'value' }>;
/** `tries` zählt falsche Versuche, `shown` heißt: Lösung angesehen. */
interface Done {
  readonly tries: number;
  readonly shown: boolean;
}

function Typed({ q, ask, onDone, onTry, tries }: { q: QuizItem; ask: Value; tries: number; onTry: () => void; onDone: () => void }) {
  const { settings } = useApp();
  const { dock, moduleId } = useContext(QuizDock);
  const field = useRef<MathFieldHandle>(null);
  const box = useRef<HTMLDivElement>(null);
  const [found, setFound] = useState<readonly number[]>([]);
  const [message, setMessage] = useState<{ tone: 'bad' | 'warn' | 'ok'; text: string }>();
  const open = ask.parts.map((_, i) => i).filter((i) => !found.includes(i));
  const label = ask.parts[open[0] ?? 0]!.label;
  useEffect(() => {
    // Platz für die Tastatur ist erst nach dem Zeichnen vergeben
    requestAnimationFrame(() => box.current?.scrollIntoView?.({ block: 'center' }));
  }, []);
  const names = useMemo(() => {
    const out = new Set<string>();
    for (const p of ask.parts) for (const v of variables(parseLatex(p.want))) out.add(v);
    return [...out].sort();
  }, [ask]);

  const submit = () => {
    const input = field.current?.getValue() ?? '';
    const r = checkAnswer(ask, open, input, q.q);
    if (r.state === 'right') {
      const next = [...found, r.part];
      setFound(next);
      signal('ok', settings);
      if (next.length === ask.parts.length) return onDone();
      field.current?.setValue('');
      setMessage({ tone: 'ok', text: ask.anyOrder ? 'Stimmt. Es gibt noch eine weitere Lösung.' : 'Stimmt. Jetzt der nächste Wert.' });
      return;
    }
    if (r.state === 'wrong') {
      signal('bad', settings);
      onTry();
      const again = ask.anyOrder && found.length > 0 && checkAnswer(ask, found, input).state === 'right';
      setMessage({ tone: 'bad', text: again ? 'Die hast du schon. Gesucht ist noch eine andere.' : tries ? 'Noch nicht. Rechne in Ruhe nach oder sieh dir die Lösung an.' : 'Noch nicht. Schau noch einmal hin.' });
      return;
    }
    setMessage({ tone: 'warn', text: r.note });
  };
  const spec = moduleId && registry.module(moduleId)?.keypad;
  return (
    <div ref={box} className="mt-2" data-testid="quiz-input">
      {found.length > 0 && (
        <p className="mb-1.5 flex flex-wrap gap-2 text-sm text-ok">
          {found.map((i) => (
            <span key={i}>
              ✓ <MathStatic latex={`${ask.parts[i]!.label ? `${ask.parts[i]!.label}=` : ''}${ask.parts[i]!.want}`} />
            </span>
          ))}
        </p>
      )}
      <div className="flex items-center gap-2">
        {label && (
          <span className="shrink-0">
            <MathStatic latex={`${label}=`} />
          </span>
        )}
        <div className="min-w-0 flex-1">
          <MathField ref={field} ariaLabel="Deine Antwort" onEnter={submit} />
        </div>
        {(ask.unit || ask.base) && <span className="shrink-0 text-sm text-muted">{ask.unit ?? `Basis ${ask.base}`}</span>}
      </div>
      {message && (
        <p role="status" className={`mt-2 text-sm ${message.tone === 'bad' ? 'text-bad' : message.tone === 'ok' ? 'text-ok' : 'text-warn'}`}>
          {message.text}
        </p>
      )}
      {dock && spec && createPortal(<Keypad spec={spec} variables={names} field={() => field.current} haptics={settings.haptics} onSubmit={submit} submitLabel="Prüfen" />, dock)}
    </div>
  );
}

function Pick({ q, options, onDone, onTry }: { q: QuizItem; options: readonly string[]; onDone: () => void; onTry: () => void }) {
  const { settings } = useApp();
  const [wrong, setWrong] = useState<readonly number[]>([]);
  // Feste, aber gemischte Reihenfolge: die richtige Möglichkeit steht in den Daten vorn
  const order = useMemo(() => createRng([...q.q].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7)).shuffle(options.map((_, i) => i)), [q.q, options]);
  return (
    <div className={`mt-2 grid gap-1.5 ${options.every((o) => o.length < 9) ? 'grid-cols-2' : ''}`} data-testid="quiz-pick">
      {order.map((i) => (
        <button
          key={i}
          type="button"
          disabled={wrong.includes(i)}
          data-testid={i === 0 ? 'pick-right' : 'pick-wrong'}
          onClick={() => {
            signal(i === 0 ? 'ok' : 'bad', settings);
            if (i === 0) return onDone();
            setWrong([...wrong, i]);
            onTry();
          }}
          className={`min-h-11 rounded-xl border px-3 py-1.5 text-left text-[15px] ${wrong.includes(i) ? 'border-bad/50 bg-bad/10 opacity-60' : 'border-line bg-surface2 active:bg-accent/10'}`}
        >
          <SheetText text={options[i]!} terms={false} />
        </button>
      ))}
    </div>
  );
}

export function Quiz({ items }: { items: readonly QuizItem[] }) {
  const asks = useMemo(() => items.map((q) => (q.ask ? parseAsk(q.ask) : undefined)), [items]);
  const [done, setDone] = useState<ReadonlyMap<number, Done>>(new Map());
  const [tries, setTries] = useState<ReadonlyMap<number, number>>(new Map());
  const [active, setActive] = useState<number>();
  const { dock } = useContext(QuizDock);
  const finish = (i: number, shown: boolean) => {
    setDone((m) => new Map(m).set(i, { tries: tries.get(i) ?? 0, shown }));
    // Folgt gleich die nächste Frage zum Eintippen, bleibt die Tastatur offen
    const next = i + 1;
    setActive(!shown && active === i && asks[next]?.kind === 'value' && !done.has(next) ? next : undefined);
  };
  const clean = [...done.values()].filter((d) => !d.tries && !d.shown).length;
  return (
    <>
      <p className="text-sm text-muted">Rechne im Kopf oder auf Papier und gib dein Ergebnis ein. Die Übung zählt nicht für deinen Lernstand.</p>
      <ol className="space-y-2">
        {items.map((q, i) => {
          const d = done.get(i);
          const ask = asks[i];
          return (
            <li key={i} className={`rounded-xl border p-3 ${d ? (d.shown ? 'border-warn/40 bg-warn/5' : 'border-ok/40 bg-ok/5') : active === i ? 'border-accent bg-surface' : 'border-line bg-surface'}`} data-testid={`quiz-${i}`}>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[15px]">
                  {i + 1}. <SheetText text={q.q} />
                </span>
                {!d && (
                  <button type="button" className="min-h-9 shrink-0 rounded-lg px-2 text-sm text-muted" onClick={() => finish(i, true)}>
                    Lösung
                  </button>
                )}
                {d && !d.shown && (
                  <span className="shrink-0 text-ok" aria-label="richtig">
                    ✓
                  </span>
                )}
              </div>
              {!d && ask?.kind === 'pick' && <Pick q={q} options={ask.options} onDone={() => finish(i, false)} onTry={() => setTries((m) => new Map(m).set(i, (m.get(i) ?? 0) + 1))} />}
              {!d && ask?.kind === 'value' && active !== i && dock && (
                <button type="button" className="mt-2 min-h-11 w-full rounded-xl border border-dashed border-line px-3 text-left text-sm text-accent active:bg-surface2" onClick={() => setActive(i)} data-testid="quiz-open">
                  ✎ Antwort eingeben
                </button>
              )}
              {!d && ask?.kind === 'value' && active === i && <Typed q={q} ask={ask} tries={tries.get(i) ?? 0} onTry={() => setTries((m) => new Map(m).set(i, (m.get(i) ?? 0) + 1))} onDone={() => finish(i, false)} />}
              {d && (
                <div className="mt-1 border-t border-line pt-1">
                  <MathStatic latex={q.answer} fit />
                </div>
              )}
            </li>
          );
        })}
      </ol>
      {done.size === items.length && (
        <p className="anim-pop rounded-xl border border-accent/40 bg-accent/5 p-3 text-sm" role="status" data-testid="quiz-summary">
          <b>
            {clean} von {items.length} auf Anhieb richtig.
          </b>{' '}
          {clean === items.length ? 'Das sitzt, du kannst mit echten Aufgaben weitermachen.' : clean > items.length / 2 ? 'Gut dabei. Sieh dir die übrigen noch einmal in Ruhe an.' : 'Lies am besten die passenden Abschnitte oben noch einmal, bevor du übst.'}
        </p>
      )}
    </>
  );
}

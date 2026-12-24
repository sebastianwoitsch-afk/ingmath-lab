/** Ein Rechenschema: Zahlen eintragen, dann Feld für Feld rechnen; jeder Schritt wird nachgeprüft. */
import { schemeById, stepOk, parseNumber, show, type Raw, type Scheme } from '@core/city';
import { useState } from 'react';
import { PhiTable } from '../knowledge/PhiTable';
import { RichText } from '../math/MathStatic';
import { Button } from '../primitives';
import { Sheet } from './Sheet';

const field = 'h-11 w-full min-w-0 rounded-xl border bg-bg px-3 text-base';

export function SchemeRunner({ scheme: s, onUse }: { scheme: Scheme; onUse?: () => void }) {
  const [raw, setRaw] = useState<Raw>({});
  const [ready, setReady] = useState<Raw>();
  const [problem, setProblem] = useState<string>();
  const [done, setDone] = useState<readonly string[]>([]);
  const [asked, setAsked] = useState<readonly string[]>([]);
  const [value, setValue] = useState('');
  const [wrong, setWrong] = useState(0);

  const start = () => {
    const v: Record<string, string> = {};
    for (const i of s.inputs) {
      const t = (raw[i.key] ?? '').trim();
      const x = t === '' && i.empty !== undefined ? i.empty : t;
      if (x === '' && i.empty === undefined) return setProblem(`Hier fehlt noch etwas: ${i.label}`);
      if (!i.text && x !== '' && parseNumber(x) === undefined) return setProblem(`Das ist keine Zahl: ${i.label}. Brüche schreibst du als 3/4, Kommazahlen als 0,75.`);
      v[i.key] = x;
    }
    const p = s.problem?.(v);
    setProblem(p);
    if (!p) setReady(v);
  };
  const reset = () => {
    setReady(undefined);
    setDone([]);
    setAsked([]);
    setValue('');
    setWrong(0);
  };
  const step = ready && s.next(ready, done);
  const accept = (a: string) => {
    if (!done.length) onUse?.();
    setAsked((x) => [...x, step!.ask]);
    setDone((x) => [...x, a]);
    setValue('');
    setWrong(0);
  };
  const check = () => {
    if (!value.trim() || !step) return;
    if (stepOk(step.want, value, step.tol)) accept(value.trim());
    else setWrong((n) => n + 1);
  };
  const wanted = step?.want === undefined ? '' : typeof step.want === 'number' ? show(step.want) : step.want.replace('-', '−');

  return (
    <div data-testid="scheme-runner">
      <p className="text-sm">
        <span className="text-muted">Form: </span>
        <RichText text={s.form} />
      </p>
      {!ready ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            start();
          }}
        >
          <div className={`mt-3 grid gap-2 ${s.inputs.length > 6 ? 'grid-cols-4' : 'grid-cols-2'}`}>
            {s.inputs.map((i) => (
              <label key={i.key} className="min-w-0 text-xs text-muted">
                <span className="block min-h-8 leading-tight">
                  <RichText text={i.label} />
                </span>
                <input value={raw[i.key] ?? ''} onChange={(e) => setRaw({ ...raw, [i.key]: e.target.value })} placeholder={i.example && `z. B. ${i.example}`} autoComplete="off" autoCapitalize="characters" className={`${field} border-line text-text`} data-field={i.key} />
              </label>
            ))}
          </div>
          {problem && (
            <p className="mt-2 rounded-xl bg-warn/10 p-2.5 text-sm text-warn" role="alert">
              <RichText text={problem} />
            </p>
          )}
          <Button type="submit" className="mt-3 w-full">
            Los geht’s
          </Button>
        </form>
      ) : (
        <>
          <p className="mt-2 text-sm">
            {s.inputs.filter((i) => ready[i.key] !== '').map((i) => (
              <span key={i.key} className="mr-3 inline-block">
                <RichText text={i.label.replace(/ \(.*$/, '').replace(/ …( %)?$/, '')} /> = <b>{ready[i.key]!.replace('-', '−')}</b>
              </span>
            ))}
            <button type="button" className="text-accent" onClick={reset}>
              ändern
            </button>
          </p>
          <ol className="mt-3 space-y-1.5 text-sm">
            {done.map((d, i) => (
              <li key={i} className="flex items-baseline justify-between gap-3 rounded-xl border border-ok/40 bg-ok/5 px-3 py-2">
                <span className="min-w-0">{asked[i]}</span>
                <b className="shrink-0 tabular-nums">{d.replace('-', '−')}</b>
              </li>
            ))}
          </ol>
          {step ? (
            <form
              className="mt-2 rounded-2xl border border-accent/50 bg-accent/5 p-3"
              onSubmit={(e) => {
                e.preventDefault();
                check();
              }}
            >
              <label className="block text-[15px]" htmlFor="scheme-value">
                {step.ask}
              </label>
              <div className="mt-2 grid grid-cols-[1fr_auto] gap-2">
                <input id="scheme-value" value={value} onChange={(e) => setValue(e.target.value)} autoComplete="off" autoCapitalize="characters" className={`${field} ${wrong ? 'border-bad' : 'border-line'}`} data-testid="scheme-value" />
                <Button type="submit" data-testid="scheme-check">
                  Prüfen
                </Button>
              </div>
              {step.table === 'phi' && (
                <details className="mt-2 text-sm">
                  <summary className="cursor-pointer text-accent">Φ-Tafel aufklappen</summary>
                  <div className="mt-2 max-h-72 overflow-auto rounded-xl border border-line bg-bg p-2">
                    <PhiTable onPick={setValue} />
                  </div>
                </details>
              )}
              {(wrong > 0 || step.tip) && (
                <p className={`mt-2 text-xs ${wrong ? 'text-bad' : 'text-muted'}`} role={wrong ? 'alert' : undefined}>
                  {wrong > 0 && 'Das passt noch nicht. '}
                  {step.tip}
                </p>
              )}
              {wrong > 1 && step.want !== undefined && (
                <button type="button" className="mt-1 text-sm text-accent" onClick={() => accept(wanted)}>
                  Zeig mir den Wert
                </button>
              )}
            </form>
          ) : (
            <div className="anim-pop mt-3 rounded-2xl border border-ok/40 bg-ok/10 p-3 text-[15px] font-semibold" data-testid="scheme-result">
              <RichText text={s.result(ready, done)} />
            </div>
          )}
        </>
      )}
      <p className="mt-4 rounded-xl bg-surface2 p-3 text-xs text-muted">
        <b className="text-text">Der schnellere Weg:</b> {s.faster}
      </p>
    </div>
  );
}

export function SchemeSheet({ id, onUse, onClose }: { id: string; onUse?: () => void; onClose: () => void }) {
  const s = schemeById(id)!;
  return (
    <Sheet title={`${s.icon} ${s.title}`} sub={`Klappt bei ${s.works}. Nachteil: ${s.drawback}.`} onClose={onClose}>
      <SchemeRunner scheme={s} {...(onUse ? { onUse } : {})} />
    </Sheet>
  );
}

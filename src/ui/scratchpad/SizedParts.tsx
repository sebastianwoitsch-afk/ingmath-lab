/** Was große Aufgaben zusätzlich haben: Kennzeichen, Schätzen mit einem Tipp, Hilfe daneben, Probe auf Wunsch. */
import type { Exercise } from '@core/learning/types';
import { useState } from 'react';
import { useKnowledgeNav } from '../knowledge/nav';
import { RichText } from '../math/MathStatic';
import { useTaskRules } from '../session/limits';

const number = (x: number): string => String(Math.abs(x)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0').replace(/^/, x < 0 ? '−' : '');
export const sizeText = { big: 'Große Zahlen', shop: 'Werkstatt' } as const;

/** Kennzeichen, passende Hilfe und in der Werkstatt der Rechner. */
export function SizeBar({ exercise }: { exercise: Exercise }) {
  const nav = useKnowledgeNav();
  const { help, strict } = useTaskRules();
  if (!exercise.size) return null;
  return (
    <div className="mt-3 flex flex-wrap items-center gap-1.5 text-xs" data-testid="size-bar">
      <span className="rounded-full bg-violet/15 px-2.5 py-1 font-medium text-violet">{exercise.size === 'big' ? '🏗️' : '🔧'} {sizeText[exercise.size]}</span>
      {help && (
        <button type="button" onClick={help.open} className="min-h-9 rounded-full border border-accent/50 px-2.5 font-medium text-accent active:bg-accent/10" aria-label={`Hilfe: ${help.title}`} data-testid="task-help">
          {exercise.size === 'shop' ? `${help.icon} ${help.title}` : `${help.icon} Hilfe: ${help.title}`}
        </button>
      )}
      {exercise.size === 'shop' && !strict && (
        <button type="button" onClick={() => nav.openCalculator()} className="min-h-9 rounded-full border border-line px-2.5 font-medium active:bg-surface2" data-testid="task-calc">
          🖩 Rechner
        </button>
      )}
    </div>
  );
}

/** Schätzfrage: ein Tipp, keine Folgen. Danach bleibt die Schätzung als Vergleich stehen. */
export function EstimateBox({ exercise, onPicked }: { exercise: Exercise; onPicked: (value: number | undefined) => void }) {
  const { estimate } = useTaskRules();
  const [picked, setPicked] = useState<number | 'skip'>();
  const e = exercise.estimate;
  if (!e || !estimate?.ask) return null;
  if (picked === 'skip') return null;
  if (picked !== undefined) {
    const hit = picked === e.right;
    return (
      <p className={`mt-3 rounded-xl px-3 py-2 text-sm ${hit ? 'bg-ok/10 text-ok' : 'bg-warn/10 text-warn'}`} role="status" data-testid="estimate-result">
        {hit ? `Gut geschätzt: rund ${number(e.right)}.` : `Eher rund ${number(e.right)}. Behalt das im Kopf und rechne jetzt genau.`}
      </p>
    );
  }
  return (
    <div className="mt-3 rounded-2xl border border-line bg-surface p-3" data-testid="estimate">
      <div className="flex items-baseline justify-between gap-2 text-sm">
        <span className="font-medium">Wie groß wird es ungefähr?</span>
        <button type="button" className="-my-2 min-h-9 px-1 text-xs text-muted" onClick={() => { setPicked('skip'); onPicked(undefined); }}>
          überspringen
        </button>
      </div>
      <div className="mt-2 grid grid-cols-3 gap-2">
        {e.options.map((x) => (
          <button
            key={x}
            type="button"
            className="min-h-11 rounded-xl border border-line bg-bg px-1 text-sm font-medium tabular-nums active:bg-surface2"
            data-estimate={x === e.right ? 'right' : 'wrong'}
            onClick={() => {
              setPicked(x);
              estimate.note(x === e.right);
              onPicked(x === e.right ? x : e.right);
            }}
          >
            {number(x)}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Probe auf Wunsch nach dem Lösen. */
export function ProofBox({ text }: { text: string | undefined }) {
  if (!text) return null;
  return (
    <details className="mt-3 rounded-xl border border-line bg-surface p-3 text-sm font-normal" data-testid="proof">
      <summary className="cursor-pointer font-medium">🔎 Probe machen</summary>
      <p className="mt-1.5">
        <RichText text={text} terms />
      </p>
    </details>
  );
}

/** Beispiele auf Themenkarten: Rechenweg, Leitbild, Alltagsbeispiel und Lückenbeispiel. */
import { useState } from 'react';
import type { SheetBlock, SheetStep } from '@core/knowledge/sheet';
import { asLatex } from '@core/math/types';
import { MathStatic } from '../math/MathStatic';
import { SheetText } from './SheetText';

const isStatement = (s: SheetStep) => /=|\\lor(?![a-z])|\\leq?(?![a-z])|\\geq?(?![a-z])|[<>]/.test(s.latex);
/** Gleichungen folgen mit ⇔ aufeinander, Terme mit =. */
const mark = (s: SheetStep) => (s.rel === 'implies' ? '⇒' : s.rel === 'skip' ? '→' : isStatement(s) ? '⇔' : '=');

/** Rechenweg; ab Zeile `visible` stehen Platzhalter. */
export function StepLines({ steps, visible = steps.length }: { steps: readonly SheetStep[]; visible?: number }) {
  return (
    <div>
      {steps.map((s, i) => (
        <div key={i} className="flex flex-wrap items-baseline justify-between gap-x-3">
          <span className="flex min-w-0 max-w-full items-center py-1.5">
            {i > 0 && <span className="mr-1.5 shrink-0 text-muted">{mark(s)}</span>}
            <span className="min-w-0">
            {i < visible ? <MathStatic latex={s.approx ? asLatex(`${s.latex}\\approx ${s.approx.replace('.', '{,}')}`) : s.latex} fit /> : <span className="rounded border border-dashed border-line px-6 text-muted">?</span>}
            </span>
          </span>
          {s.why && i < visible && (
            <span className="ml-auto text-right text-xs text-muted">
              <SheetText text={s.why} terms={false} />
            </span>
          )}
        </div>
      ))}
    </div>
  );
}

export function AnalogyView({ b }: { b: Extract<SheetBlock, { kind: 'analogy' }> }) {
  return (
    <div className="space-y-3 rounded-xl border border-accent/30 bg-accent/5 p-3" data-testid="sheet-analogy">
      <div className="text-[15px] font-semibold">💭 Stell dir vor: {b.title}</div>
      <p className="text-[15px] leading-relaxed">
        <SheetText text={b.picture} />
      </p>
      <div className="space-y-1.5">
        <div className="text-xs text-muted">Im Bild → in der Formel</div>
        {b.map.map(([a, m], i) => (
          <div key={i} className="grid grid-cols-2 gap-2 border-t border-line pt-1.5 text-sm">
            <SheetText text={a} />
            <SheetText text={m} />
          </div>
        ))}
      </div>
      <p className="border-t border-line pt-2 text-sm">
        <span className="font-semibold">Wo das Bild endet: </span>
        <SheetText text={b.limit} />
      </p>
    </div>
  );
}

export function LifeView({ b }: { b: Extract<SheetBlock, { kind: 'life' }> }) {
  const label = 'text-xs font-semibold text-accent';
  return (
    <details className="rounded-xl border border-line bg-surface2/40 p-3" data-testid="sheet-life">
      <summary className="cursor-pointer text-[15px] font-medium">
        {b.icon} {b.title}
      </summary>
      <div className="mt-2 space-y-3 text-[15px] leading-relaxed">
        <p>
          <span className={`block ${label}`}>Situation</span>
          <SheetText text={b.situation} />
        </p>
        <div>
          <span className={`block ${label}`}>So wird daraus Mathe</span>
          <SheetText text={b.model} />
          {b.formula && (
            <div className="mt-1 overflow-x-auto overflow-y-hidden rounded-lg bg-surface2 px-3 py-3 text-center">
              <MathStatic latex={b.formula} fit />
            </div>
          )}
        </div>
        <div className="space-y-2">
          <span className={`block ${label}`}>Rechnung</span>
          {b.calc.map((c, i) => (
            <div key={i} className="rounded-lg border border-line bg-surface p-2.5">
              {c.title && (
                <div className="mb-1 text-xs text-muted">
                  <SheetText text={c.title} />
                </div>
              )}
              <StepLines steps={c.steps} />
            </div>
          ))}
        </div>
        <p>
          <span className={`block ${label}`}>Ergebnis</span>
          <SheetText text={b.result} />
        </p>
        <p>
          <span className={`block ${label}`}>Was du daraus mitnimmst</span>
          <SheetText text={b.insight} />
        </p>
      </div>
    </details>
  );
}

export function FadedView({ b }: { b: Extract<SheetBlock, { kind: 'faded' }> }) {
  const [shown, setShown] = useState(b.steps.length - b.hide);
  const left = b.steps.length - shown;
  return (
    <div className="space-y-2 rounded-xl border border-line bg-surface p-3" data-testid="sheet-faded">
      <div className="text-[15px]">
        <span className="font-semibold">{b.title}: </span>
        <SheetText text={b.task} />
      </div>
      <StepLines steps={b.steps} visible={shown} />
      {left > 0 && (
        <button type="button" className="min-h-10 w-full rounded-lg border border-line text-sm text-accent active:bg-surface2" onClick={() => setShown((n) => n + 1)}>
          {left === 1 ? 'Letzte Zeile aufdecken' : `Nächste Zeile aufdecken (noch ${left})`}
        </button>
      )}
    </div>
  );
}

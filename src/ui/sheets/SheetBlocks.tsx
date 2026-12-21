/** Darstellung der Bausteine einer Themenkarte (Absatz, Tabelle, Formel, Rechenweg …). */
import { useState } from 'react';
import type { SheetBlock } from '@core/knowledge/sheet';
import { MathStatic, RichText } from '../math/MathStatic';
import { useKnowledgeNav } from '../knowledge/nav';

/** RichText mit **fett**. */
export function SheetText({ text, className = '' }: { text: string; className?: string }) {
  const parts = text.split(/\*\*(.+?)\*\*/g);
  return (
    <span className={className}>
      {parts.map((p, i) => (i % 2 === 1 ? <strong key={i} className="font-semibold"><RichText text={p} /></strong> : <RichText key={i} text={p} terms />))}
    </span>
  );
}

function Quiz({ items }: { items: Extract<SheetBlock, { kind: 'quiz' }>['items'] }) {
  const [open, setOpen] = useState<ReadonlySet<number>>(new Set());
  return (
    <ol className="space-y-2">
      {items.map((q, i) => (
        <li key={i} className="rounded-xl border border-line bg-surface p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[15px]">
              {i + 1}. <SheetText text={q.q} />
            </span>
            {!open.has(i) && (
              <button type="button" className="min-h-9 shrink-0 rounded-lg px-2 text-sm text-accent" onClick={() => setOpen((s) => new Set(s).add(i))}>
                Lösung
              </button>
            )}
          </div>
          {open.has(i) && (
            <div className="mt-1 border-t border-line pt-1">
              <MathStatic latex={q.answer} />
            </div>
          )}
        </li>
      ))}
    </ol>
  );
}

export function SheetBlockView({ b }: { b: SheetBlock }) {
  const nav = useKnowledgeNav();
  switch (b.kind) {
    case 'p':
      return <p className="text-[15px] leading-relaxed"><SheetText text={b.text} /></p>;
    case 'h':
      return <h4 className="pt-1 text-[15px] font-semibold">{b.text}</h4>;
    case 'list': {
      const Tag = b.ordered ? 'ol' : 'ul';
      return (
        <Tag className={`space-y-1.5 pl-5 text-[15px] leading-relaxed ${b.ordered ? 'list-decimal' : 'list-disc'}`}>
          {b.items.map((t, i) => (
            <li key={i}>
              <SheetText text={t} />
            </li>
          ))}
        </Tag>
      );
    }
    case 'table':
      return (
        <div className="overflow-x-auto rounded-xl border border-line">
          <table className="w-full border-collapse text-sm">
            <thead className="bg-surface2">
              <tr>
                {b.head.map((h, i) => (
                  <th key={i} className="whitespace-nowrap px-2 py-1.5 text-left font-medium">
                    <SheetText text={h} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {b.rows.map((row, i) => (
                <tr key={i} className="border-t border-line align-top">
                  {row.map((c, k) => (
                    <td key={k} className="px-2 py-1.5">
                      <SheetText text={c} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case 'formula':
      return b.law ? (
        <button type="button" onClick={() => nav.openLaw(b.law!)} className="block w-full overflow-x-auto rounded-xl border border-accent/30 bg-accent/5 px-3 py-2 text-center active:bg-accent/10" aria-label="Formel – Wissenskarte öffnen">
          <MathStatic latex={b.latex} className="text-lg" />
        </button>
      ) : (
        <div className="overflow-x-auto rounded-xl bg-surface2 px-3 py-2 text-center">
          <MathStatic latex={b.latex} className="text-lg" />
        </div>
      );
    case 'steps':
      return (
        <div className="rounded-xl border border-line bg-surface p-3">
          <div className="mb-1 text-xs text-muted">
            Beispiel: <SheetText text={b.title} />
          </div>
          <div className="space-y-1">
            {b.steps.map((s, i) => (
              <div key={i} className="flex items-baseline justify-between gap-3">
                <span className="min-w-0 overflow-x-auto">
                  {i > 0 && <span className="mr-1 text-muted">{s.rel === 'implies' ? '⇒' : s.rel === 'skip' ? '→' : '='}</span>}
                  <MathStatic latex={s.latex} />
                </span>
                {s.why && <span className="shrink-0 text-right text-xs text-muted">{s.why}</span>}
              </div>
            ))}
          </div>
        </div>
      );
    case 'wrong':
      return (
        <div className="rounded-xl border border-bad/30 bg-bad/5 p-3 text-sm">
          <div className="flex items-center gap-2">
            <span className="text-bad">✗</span>
            <MathStatic latex={b.wrong} />
          </div>
          <div className="mt-1 text-muted">
            <SheetText text={b.counter} />
          </div>
          <div className="mt-1 flex items-center gap-2">
            <span className="text-ok">✓</span>
            <MathStatic latex={b.right} />
          </div>
        </div>
      );
    case 'note':
      return (
        <div className={`rounded-xl border p-3 text-sm ${b.tone === 'warn' ? 'border-warn/40 bg-warn/5' : 'border-accent/30 bg-accent/5'}`}>
          <SheetText text={b.text} />
        </div>
      );
    case 'quiz':
      return <Quiz items={b.items} />;
    case 'box':
      return (
        <div className="space-y-1.5 rounded-xl border-2 border-accent/40 bg-accent/5 p-3">
          {b.lines.map((l, i) => (
            <div key={i} className="overflow-x-auto">
              <MathStatic latex={l} />
            </div>
          ))}
        </div>
      );
  }
}

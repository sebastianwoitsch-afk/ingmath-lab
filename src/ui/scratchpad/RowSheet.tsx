/** Gauß-Blatt: Zeile antippen, neue Zeile eintragen, die App rechnet jede Umformung nach. Fehler zählen hier nicht. */
import { useState } from 'react';
import { checkRow, goalReached, nextRowStep, ROMAN, swapRows } from '@core/learning/row-work';
import { num, numR } from '@core/math/ast';
import { toLatex } from '@core/math/latex';
import type { Mat } from '@core/math/matrix';
import { toFraction } from '@core/learning/generator/grid';
import type { RowWork } from '@core/learning/types';
import { MathStatic } from '../math/MathStatic';

const tex = (x: number): string => { const q = toFraction(x); return toLatex(q.den === 1 ? num(q.num) : numR(q)); };
interface Note { readonly tone: 'ok' | 'bad' | 'warn'; readonly text: string }

export function useRowSheet(work: RowWork | undefined) {
  const [steps, setSteps] = useState<readonly { readonly m: Mat; readonly op: string }[]>(() => (work ? [{ m: work.matrix, op: '' }] : []));
  const [row, setRow] = useState<number>();
  const [draft, setDraft] = useState<readonly (number | undefined)[]>([]);
  const [col, setCol] = useState(0);
  const [note, setNote] = useState<Note>();
  const m = steps.at(-1)?.m ?? [];
  const cols = work?.bar ?? m[0]?.length ?? 0;
  const reached = !!work && goalReached(m, work.goal, cols);
  const stop = () => { setRow(undefined); setDraft([]); };
  const push = (next: Mat, op: string) => {
    setSteps([...steps, { m: next, op }]);
    stop();
    setNote({ tone: 'ok', text: goalReached(next, work!.goal, cols) ? `${op} stimmt. ${work!.goal === 'echelon' ? 'Die Zeilenstufenform steht' : 'Links ist alles fertig'}, jetzt kannst du unten eintragen.` : `${op} stimmt.` });
  };
  return {
    work, steps, m, row, col, draft, note, reached,
    active: row !== undefined,
    start: (i: number) => { setRow(i); setDraft(m[i]!.map(() => undefined)); setCol(0); setNote(undefined); },
    pick: setCol,
    stop,
    undo: () => { setSteps(steps.slice(0, -1)); stop(); setNote(undefined); },
    swap: (j: number) => push(swapRows(m, row!, j), `${ROMAN[row!]} und ${ROMAN[j]} tauschen`),
    tip: () => setNote({ tone: 'warn', text: nextRowStep(m, work!.goal, cols) ?? 'Hier ist nichts mehr umzuformen. Trag unten die Antwort ein.' }),
    unreadable: () => setNote({ tone: 'warn', text: 'Bitte eine Zahl eingeben (Bruch oder Dezimalzahl).' }),
    /** Eintrag übernehmen; ist die Zeile voll, wird sie geprüft. */
    enter(value: number) {
      if (row === undefined) return;
      const next = draft.map((x, i) => (i === col ? value : x));
      setDraft(next);
      const open = next.findIndex((x) => x === undefined);
      if (open >= 0) { setCol(open); setNote(undefined); return; }
      const r = checkRow(m, row, next as number[]);
      if (r.ok) push(m.map((x, i) => (i === row ? (next as number[]) : x)), r.op);
      else { setNote({ tone: 'bad', text: r.text }); if (r.col !== undefined) setCol(r.col); }
    },
  };
}
export type RowSheetState = ReturnType<typeof useRowSheet>;

export function RowSheet({ s, onTip, children }: { s: RowSheetState; onTip?: (() => void) | undefined; children?: React.ReactNode }) {
  const bar = s.work!.bar;
  const line = (c: number) => (c === bar ? 'border-l-2 border-l-muted pl-1' : '');
  return (
    <section className="mt-3 rounded-2xl border border-line bg-surface2/50 p-2.5" aria-label="Gauß-Blatt" data-testid="row-sheet">
      <div className="flex items-baseline justify-between gap-2 text-xs text-muted">
        <span>{s.active ? 'Trag die neue Zeile ein.' : 'Gauß-Blatt: Tipp die Zeile an, die du ändern willst.'}</span>
        {s.steps.length > 1 && !s.active && <button type="button" className="shrink-0 text-accent" onClick={s.undo}>Zurück</button>}
      </div>
      {s.steps.length > 1 && (
        <p className="mt-1 text-xs text-muted" data-testid="row-steps">
          {s.steps.slice(1).map((x, i) => <span key={i} className="mr-2 whitespace-nowrap">{i + 1}. {x.op}</span>)}
        </p>
      )}
      <table className="mt-1 w-full table-fixed border-separate border-spacing-1 text-center">
        <tbody>
          {s.m.map((r, i) => (
            <tr key={i}>
              <th className="w-9">
                <button type="button" disabled={s.active && s.row !== i} aria-label={`Zeile ${ROMAN[i]} ändern`} onClick={() => (s.row === i ? s.stop() : s.start(i))} className={`h-10 w-9 rounded-lg border text-sm font-semibold disabled:opacity-40 ${s.row === i ? 'border-accent bg-accent/10 text-accent' : 'border-line bg-surface text-accent'}`}>
                  {ROMAN[i]}
                </button>
              </th>
              {r.map((x, c) => (
                <td key={c} className={line(c)}>
                  {s.row === i ? (
                    <button type="button" aria-label={`Neue Zeile, Spalte ${c + 1}`} onClick={() => s.pick(c)} className={`relative h-10 w-full rounded-lg border ${s.col === c ? 'border-accent bg-accent/10' : 'border-dashed border-line'}`}>
                      {s.draft[c] !== undefined ? <MathStatic latex={tex(s.draft[c]!)} /> : <span className="opacity-35"><MathStatic latex={tex(x)} /></span>}
                    </button>
                  ) : (
                    <button type="button" tabIndex={-1} disabled={s.active} onClick={() => s.start(i)} className="h-10 w-full rounded-lg bg-surface"><MathStatic latex={tex(x)} /></button>
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {s.active && (
        <div className="mt-1 flex flex-wrap gap-2">
          {s.m.map((_, j) => j !== s.row && <button key={j} type="button" className="rounded-full border border-line bg-surface px-3 py-1 text-xs text-accent" onClick={() => s.swap(j)}>Mit {ROMAN[j]} tauschen</button>)}
          <button type="button" className="px-2 py-1 text-xs text-muted" onClick={s.stop}>Abbrechen</button>
        </div>
      )}
      {s.note && <p className={`mt-2 rounded-xl border p-2 text-sm ${s.note.tone === 'bad' ? 'border-bad/40 bg-bad/5' : s.note.tone === 'warn' ? 'border-warn/40 bg-warn/5' : 'border-ok/40 bg-ok/5'}`}>{s.note.text}</p>}
      {children}
      {onTip && !s.reached && <button type="button" className="mt-1 text-sm text-accent" onClick={onTip}>Tipp: nächste Umformung</button>}
    </section>
  );
}

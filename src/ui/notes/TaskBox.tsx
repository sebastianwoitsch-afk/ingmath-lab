/** Die laufende Aufgabe oben auf dem freien Schmierblatt. Nur, was auch in der Aufgabe steht: keine Lösungen. */
import type { Exercise } from '@core/learning/types';
import { startShown } from '../../app/services/notes';
import { MathStatic, RichText } from '../math/MathStatic';
import { FunctionPlot } from '../math/FunctionPlot';

/** Eine Formel der Aufgabe: Antippen setzt sie in die Zeile unten. */
function Take({ latex, onTake }: { latex: string; onTake: (l: string) => void }) {
  return (
    <button type="button" onClick={() => onTake(latex)} aria-label="In die Zeile übernehmen" data-testid="note-take" className="flex min-h-11 max-w-full items-center gap-2 rounded-xl border border-line bg-bg px-3 active:bg-surface2">
      <span className="min-w-0 overflow-x-auto">
        <MathStatic latex={latex} className="text-lg" />
      </span>
      <span aria-hidden className="shrink-0 text-accent">
        ⤵
      </span>
    </button>
  );
}

export function ExerciseBox({ exercise: e, onTake }: { exercise: Exercise; onTake: (l: string) => void }) {
  const table = e.mode === 'scratchpad' ? e.table : undefined;
  const choice = e.mode === 'scratchpad' ? (e.choice ?? (e.guide && !e.guide.setup ? undefined : e.guide?.before)) : undefined;
  return (
    <div className="space-y-2 text-[15px]">
      <p>
        <RichText text={e.instruction} />
      </p>
      {startShown(e) && 'start' in e && <Take latex={e.start.latex} onTake={onTake} />}
      {(e.mode === 'bug-hunt' || e.mode === 'gap-fill') && (
        <ol className="space-y-1">
          {e.lines.map((l, i) => (
            <li key={i}>{e.mode === 'gap-fill' && e.gaps.includes(i) ? <span className="px-3 text-muted">… (Lücke)</span> : <Take latex={l.latex} onTake={onTake} />}</li>
          ))}
        </ol>
      )}
      {e.plot && <FunctionPlot spec={e.plot} />}
      {table && (
        <div className="overflow-x-auto">
          <table className="border-separate border-spacing-1 text-center text-sm">
            <thead>
              <tr>
                <th>{table.corner && <MathStatic latex={table.corner} />}</th>
                {table.colHeads.map((h, j) => (
                  <th key={j} className="px-2 font-medium">
                    <MathStatic latex={h} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {table.cells.map((row, i) => (
                <tr key={i}>
                  <th className="text-left font-medium">
                    <MathStatic latex={table.rowHeads[i]!} />
                  </th>
                  {row.map((c, j) => (
                    <td key={j} className="min-w-9 rounded-lg bg-surface2 px-2 py-1">
                      {'given' in c ? <MathStatic latex={c.given} /> : <span className="text-muted">?</span>}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {choice && (
        <ul className="list-disc space-y-0.5 pl-5 text-sm text-muted">
          {choice.options.map((o, i) => (
            <li key={i}>
              <RichText text={o.text} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function SchemeBox({ title, form, values, latex, onTake }: { title: string; form: string; values: readonly { readonly label: string; readonly value: string }[]; latex?: string; onTake: (l: string) => void }) {
  return (
    <div className="space-y-2 text-[15px]">
      <p>
        <b>{title}</b> <RichText text={form} />
      </p>
      {values.length > 0 && (
        <p className="text-sm">
          {values.map((v, i) => (
            <span key={i} className="mr-3 inline-block">
              <RichText text={v.label} /> = <b>{v.value}</b>
            </span>
          ))}
        </p>
      )}
      {latex && <Take latex={latex} onTake={onTake} />}
    </div>
  );
}

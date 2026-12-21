/** Tafel der kumulierten Binomialverteilung F(n; p; k) = P(X ≤ k) – wie in der Formelsammlung, 4 Stellen. */
import { useState } from 'react';
import { TABLE_N, TABLE_P, tableColumn } from '@core/cas/prob/tables';

const pLabel = (p: number) => String(p).replace('.', ',');

export function BinomialTable({ n: n0, p: p0, compact = false, onPick }: { n?: number; p?: number; compact?: boolean; onPick?: (latex: string) => void }) {
  const [n, setN] = useState<number>(n0 ?? 20);
  const [p, setP] = useState<number>(p0 ?? 0.1);
  const col = tableColumn(n, p);
  return (
    <div className="text-sm">
      {!compact && (
        <div className="mb-2 flex flex-wrap gap-1.5">
          <label className="flex items-center gap-1">
            n
            <select value={n} onChange={(e) => setN(Number(e.target.value))} className="rounded-lg bg-surface2 px-2 py-1" aria-label="n wählen">
              {TABLE_N.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-1">
            p
            <select value={p} onChange={(e) => setP(Number(e.target.value))} className="rounded-lg bg-surface2 px-2 py-1" aria-label="p wählen">
              {TABLE_P.map((x) => (
                <option key={x} value={x}>
                  {pLabel(x)}
                </option>
              ))}
            </select>
          </label>
        </div>
      )}
      <div className="text-xs text-muted">
        F(k) = P(X ≤ k) für n = {n}, p = {pLabel(p)}
      </div>
      <table className="mt-1 w-full max-w-xs border-collapse font-mono tabular-nums" aria-label={`Binomialtafel n ${n} p ${pLabel(p)}`}>
        <thead>
          <tr className="text-xs text-muted">
            <th className="py-0.5 text-left">k</th>
            <th className="py-0.5 text-right">F(k)</th>
          </tr>
        </thead>
        <tbody>
          {col.map((r) => (
            <tr key={r.k} className="border-t border-line/50">
              <td className="py-0.5">{r.k}</td>
              <td className="py-0 text-right">
                {onPick ? (
                  <button type="button" className="min-h-7 w-full text-right" onClick={() => onPick(r.f.replace(',', '{,}'))} aria-label={`F von ${r.k} ist ${r.f}, übernehmen`}>
                    {r.f}
                  </button>
                ) : (
                  r.f
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-1 text-xs text-muted">Ab hier ist F(k) = 1,0000 (auf 4 Stellen).</p>
    </div>
  );
}

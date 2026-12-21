/**
 * Tafel der Standardnormalverteilung Φ(z) – wie in der Formelsammlung: Zeile = z auf eine
 * Stelle, Spalte = zweite Nachkommastelle, Werte auf 4 Stellen. Oben ein Suchfeld für z;
 * Tippen auf einen Wert übernimmt ihn (onPick), z. B. in die aktuelle Schmierblatt-Zeile.
 */
import { useMemo, useState } from 'react';
import { phiRow, phiValue } from '@core/math/normal';
import * as Q from '@core/math/rational';
import type { Rational } from '@core/math/types';

const fmt = (r: Rational): string => (r.num / r.den).toFixed(4).replace('.', ',');

/** „1,5“ / „-0.25“ → Rational mit höchstens zwei Stellen; undefined bei Unsinn. */
function parseZ(s: string): Rational | undefined {
  const t = s.trim().replace(',', '.');
  if (!/^-?\d(\.\d{0,2})?$/.test(t)) return undefined;
  return Q.rat(Math.round(Number(t) * 100), 100);
}

export function PhiTable({ onPick }: { onPick?: (value: string) => void }) {
  const rows = useMemo(() => Array.from({ length: 40 }, (_, i) => phiRow(i)), []);
  const [query, setQuery] = useState('');
  const z = parseZ(query);
  const hit = z && phiValue(z);
  const zAbs = z ? Math.abs(z.num / z.den) : undefined;
  const hitRow = zAbs !== undefined ? Math.floor(zAbs * 10 + 1e-9) : -1;
  const hitCol = zAbs !== undefined ? Math.round(zAbs * 100) % 10 : -1;
  const pick = (v: string) => onPick?.(v.replace(',', '{,}'));

  return (
    <div className="text-sm">
      <label className="flex items-center gap-2">
        <span>z =</span>
        <input inputMode="decimal" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="z. B. 1,64" className="w-24 rounded-lg bg-surface px-2 py-1" aria-label="z-Wert suchen" />
        {hit && (
          <button
            type="button"
            className="rounded-lg bg-accent/10 px-2 py-1 font-mono tabular-nums text-accent"
            onClick={() => pick(fmt(hit))}
            aria-label={`Φ von z ist ${fmt(hit)}${onPick ? ', übernehmen' : ''}`}
          >
            Φ = {fmt(hit)}
          </button>
        )}
      </label>
      {z && z.num < 0 && <p className="mt-1 text-xs text-muted">Negatives z: Φ(−z) = 1 − Φ(z), die Tafel enthält nur z ≥ 0.</p>}
      <div className="mt-2 max-h-64 overflow-auto">
        <table className="border-collapse font-mono text-xs tabular-nums" aria-label="Tafel der Standardnormalverteilung">
          <thead className="sticky top-0 bg-surface2">
            <tr className="text-muted">
              <th className="sticky left-0 bg-surface2 px-1 py-0.5 text-left">z</th>
              {Array.from({ length: 10 }, (_, j) => (
                <th key={j} className="px-1 py-0.5 text-right">
                  ,x{j}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={r.z} className="border-t border-line/50">
                <th className="sticky left-0 bg-surface2 px-1 py-0.5 text-left font-normal text-muted">{r.z}</th>
                {r.values.map((v, j) => {
                  const mark = i === hitRow && j === hitCol;
                  return (
                    <td key={j} className={`px-0 py-0 text-right ${mark ? 'bg-accent/20 font-semibold' : ''}`}>
                      <button type="button" className="min-h-7 w-full px-1" onClick={() => pick(v)} aria-label={`Φ von ${r.z}${j} ist ${v}`} tabIndex={onPick ? 0 : -1}>
                        {v}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-1 text-xs text-muted">Spalte = zweite Nachkommastelle: Φ(1,64) steht in Zeile 1,6, Spalte ,x4.</p>
    </div>
  );
}

/** Bilder aus Rechtecken: Streifen, Flächenbild, Raster, Kästchenreihen. */
import type { Drawing, Tone } from '@core/knowledge/picture/types';
import { Box, MUTED, Svg, T, TEXT, W, textWidth } from './tone';

type Of<K extends Drawing['kind']> = Extract<Drawing, { kind: K }>;

export function Strips({ d, label }: { d: Of<'strips'>; label: string }) {
  const left = Math.min(110, Math.max(...d.rows.map((r) => textWidth(r.label))) + 10);
  const full = Math.max(...d.rows.map((r) => r.cells.reduce((s, c) => s + c.w, 0)));
  const k = (W - left - 2) / full;
  return (
    <Svg h={d.rows.length * 38 - 6} label={label}>
      {d.rows.map((r, i) => {
        let x = left;
        return (
          <g key={i}>
            <T x={left - 8} y={i * 38 + 16} anchor="end">{r.label}</T>
            {r.cells.map((c, j) => {
              const at = x;
              x += c.w * k;
              return (
                <g key={j}>
                  <Box x={at + 0.7} y={i * 38 + 1} w={c.w * k - 1.4} h={30} tone={c.tone} />
                  {c.text && <T x={at + (c.w * k) / 2} y={i * 38 + 16} size={Math.min(12, (c.w * k) / (c.text.length * 0.6))}>{c.text}</T>}
                </g>
              );
            })}
          </g>
        );
      })}
    </Svg>
  );
}

export function Area({ d, label }: { d: Of<'area'>; label: string }) {
  const cw = d.cols.reduce((s, [, w]) => s + w, 0);
  const rh = d.rows.reduce((s, [, h]) => s + h, 0);
  const left = Math.max(...d.rows.map(([t]) => textWidth(t))) + 16;
  const k = Math.min((W - left - 30) / cw, 180 / rh);
  const x0 = (W - left - cw * k) / 2 + left;
  const xs = d.cols.map((_, i) => x0 + d.cols.slice(0, i).reduce((s, [, w]) => s + w, 0) * k);
  const ys = d.rows.map((_, i) => 22 + d.rows.slice(0, i).reduce((s, [, h]) => s + h, 0) * k);
  return (
    <Svg h={rh * k + 26} label={label}>
      {d.cols.map(([t, w], i) => <T key={t + i} x={xs[i]! + (w * k) / 2} y={10} bold>{t}</T>)}
      {d.rows.map(([t, h], i) => <T key={t + i} x={x0 - 8} y={ys[i]! + (h * k) / 2} anchor="end" bold>{t}</T>)}
      {d.cells.map((row, i) =>
        row.map(([t, tone], j) => {
          const [w, h] = [d.cols[j]![1] * k, d.rows[i]![1] * k];
          return (
            <g key={`${i}-${j}`}>
              <Box x={xs[j]! + 1} y={ys[i]! + 1} w={w - 2} h={h - 2} tone={tone} />
              {t && <T x={xs[j]! + w / 2} y={ys[i]! + h / 2} size={Math.min(14, (w - 6) / (t.length * 0.56))}>{t}</T>}
            </g>
          );
        }),
      )}
    </Svg>
  );
}

const CELL: Record<string, Tone> = { a: 'a', b: 'b', c: 'c', d: 'd', '.': 'off' };
export function Grid({ d, label }: { d: Of<'grid'>; label: string }) {
  const [rows, cols] = [d.map.length, d.map[0]!.length];
  const s = Math.min(30, 200 / Math.max(rows, cols));
  const heads = d.heads ? 16 : 0;
  const x0 = Math.max((W - cols * s) / 2, d.side ? textWidth(d.side) + heads + 12 : 0);
  const mid = x0 + (cols * s) / 2;
  const y0 = (d.top ? 20 : 2) + heads;
  const y1 = y0 + rows * s;
  return (
    <Svg h={y1 + 4 + (d.legend?.length ?? 0) * 19} label={label}>
      {d.top && <T x={mid} y={9}>{d.top}</T>}
      {d.side && <T x={x0 - heads - 8} y={y0 + (rows * s) / 2} anchor="end">{d.side}</T>}
      {d.heads && Array.from({ length: cols }, (_, i) => <T key={i} x={x0 + (i + 0.5) * s} y={y0 - 8} size={11} fill={MUTED}>{i + 1}</T>)}
      {d.heads && Array.from({ length: rows }, (_, i) => <T key={i} x={x0 - 9} y={y0 + (i + 0.5) * s} size={11} fill={MUTED}>{i + 1}</T>)}
      {d.map.map((r, i) => [...r].map((c, j) => <Box key={`${i}-${j}`} x={x0 + j * s + 0.7} y={y0 + i * s + 0.7} w={s - 1.4} h={s - 1.4} tone={CELL[c]!} r={2} />))}
      {d.legend?.map(([tone, text], i) => {
        const x = mid - 80;
        const y = y1 + 15 + i * 19;
        return (
          <g key={text}>
            <Box x={x} y={y - 6} w={12} h={12} tone={tone} r={2} />
            <T x={x + 18} y={y} anchor="start">{text}</T>
          </g>
        );
      })}
    </Svg>
  );
}

export function Cells({ d, label }: { d: Of<'cells'>; label: string }) {
  const row = d.rows[0]!.cells;
  const left = Math.max(...d.rows.map((r) => textWidth(r.label))) + 10;
  const gap = 14;
  const gaps = row.filter((c) => c === '|').length;
  const s = Math.min(d.wide ? 72 : 36, (W - left - gaps * gap) / (row.length - gaps));
  const x0 = left + (W - left - gaps * gap - (row.length - gaps) * s) / 2;
  const at = (j: number) => { const g = row.slice(0, j).filter((c) => c === '|').length; return x0 + (j - g) * s + g * gap; };
  const hs = d.rows.map((r) => (r.plain ? 22 : 34));
  return (
    <Svg h={hs.reduce((a, b) => a + b, 0)} label={label}>
      {d.rows.map((r, i) => {
        const y = hs.slice(0, i).reduce((a, b) => a + b, 0);
        const h = hs[i]!;
        return (
          <g key={i}>
            <T x={x0 - 8} y={y + h / 2} anchor="end" fill={r.plain ? MUTED : TEXT}>{r.label}</T>
            {r.cells.map((c, j) =>
              c === '|' ? null : (
                <g key={j}>
                  {!r.plain && <Box x={at(j) + 1.5} y={y + 1.5} w={s - 3} h={h - 4} tone={c ? (r.tone ?? 'a') : 'gap'} />}
                  <T x={at(j) + s / 2} y={y + h / 2 - (r.plain ? 0 : 0.5)} size={r.plain ? 12 : 15} fill={r.plain ? MUTED : TEXT} bold={!r.plain}>{c}</T>
                </g>
              ),
            )}
          </g>
        );
      })}
    </Svg>
  );
}

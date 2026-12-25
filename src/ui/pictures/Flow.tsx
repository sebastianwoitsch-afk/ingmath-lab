/** Abläufe: Maschine mit Rückweg, Fragen der Reihe nach. */
import type { Drawing } from '@core/knowledge/picture/types';
import { Arrow, Box, INK, MUTED, Svg, T, W } from './tone';

export function Flow({ d, label }: { d: Extract<Drawing, { kind: 'flow' }>; label: string }) {
  const n = d.nodes.length;
  const w = 68;
  const gap = (W - 4 - n * w) / (n - 1);
  const x = (i: number) => 2 + i * (w + gap);
  const y = d.back ? 58 : 48;
  return (
    <Svg h={d.back ? 116 : 72} label={label}>
      {d.nodes.map((t, i) => (
        <g key={i}>
          <Box x={x(i)} y={y - 18} w={w} h={36} tone={i === 0 ? 'a' : i === n - 1 ? 'b' : 'off'} r={8} />
          <T x={x(i) + w / 2} y={y} size={14} bold>{t}</T>
        </g>
      ))}
      {d.go.map((t, i) => {
        const [a, b] = [x(i) + w, x(i + 1)];
        const up = d.back ? 8 : 0;
        return (
          <g key={i}>
            <Arrow x1={a + 4} y1={y - up} x2={b - 4} y2={y - up} color={INK.a} />
            <T x={(a + b) / 2} y={y - 32} size={12} fill={INK.a} bold>{t}</T>
            {d.back && <Arrow x1={b - 4} y1={y + 8} x2={a + 4} y2={y + 8} color={INK.b} />}
            {d.back && <T x={(a + b) / 2} y={y + 34} size={12} fill={INK.b} bold>{d.back[i]}</T>}
          </g>
        );
      })}
    </Svg>
  );
}

export function Decide({ d, label }: { d: Extract<Drawing, { kind: 'decide' }>; label: string }) {
  const ROW = 56;
  return (
    <Svg h={d.asks.length * ROW + 32} label={label}>
      {d.asks.map(([ask, yes], i) => {
        const y = i * ROW + 17;
        return (
          <g key={ask}>
            <Box x={1} y={y - 16} w={172} h={32} tone="a" r={8} />
            <T x={87} y={y} size={Math.min(12, 164 / (ask.length * 0.54))}>{ask}</T>
            <Arrow x1={175} y1={y} x2={211} y2={y} color={INK.d} />
            <T x={192} y={y - 9} size={11} fill={INK.d} bold>ja</T>
            <Box x={213} y={y - 16} w={106} h={32} tone="d" r={8} />
            <T x={266} y={y} size={Math.min(12, 100 / (yes.length * 0.54))} bold>{yes}</T>
            <Arrow x1={87} y1={y + 17} x2={87} y2={y + ROW - 17} color={MUTED} />
            <T x={96} y={y + ROW / 2} size={11} anchor="start" fill={MUTED} bold>nein</T>
          </g>
        );
      })}
      <Box x={1} y={d.asks.length * ROW + 1} w={172} h={30} tone="d" r={8} />
      <T x={87} y={d.asks.length * ROW + 16} bold>{d.last}</T>
    </Svg>
  );
}

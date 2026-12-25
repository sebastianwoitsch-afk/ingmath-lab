/** Zahlenstrahl mit Punkten, Sprüngen und Bereichen. */
import type { Drawing } from '@core/knowledge/picture/types';
import { INK, MUTED, Svg, T, W } from './tone';

export function Axis({ d, label }: { d: Extract<Drawing, { kind: 'line' }>; label: string }) {
  const PAD = 18;
  const px = (v: number) => PAD + ((v - d.from) / (d.to - d.from)) * (W - 2 * PAD);
  const jumps = d.jumps ?? [];
  const height = (j: { from: number; to: number }) => Math.min(38, 14 + Math.abs(px(j.to) - px(j.from)) * 0.16);
  const named = (d.points ?? []).some((q) => q.label);
  const y = Math.max(jumps.length ? Math.max(...jumps.map(height)) + 18 : 14, named ? 30 : 0);
  const sub = d.ticks.some((t) => t.sub);
  // Beschriftung ausdünnen, wenn sie sich berühren würde
  const longest = Math.max(...d.ticks.map((t) => t.label.length)) * 6.2 + 4;
  const every = Math.ceil(longest / ((px(d.to) - px(d.from)) / Math.max(1, d.ticks.length - 1)));
  const zero = Math.max(0, d.ticks.findIndex((t) => t.at === 0)) % every;
  return (
    <Svg h={y + (sub ? 44 : 28)} label={label}>
      <line x1={4} x2={W - 6} y1={y} y2={y} stroke={MUTED} strokeWidth={1.4} />
      <path d={`M${W - 2} ${y} l-7 -4 v8 z`} fill={MUTED} />
      {d.ranges?.map((r, i) => <line key={i} x1={r.from === undefined ? 4 : px(r.from)} x2={r.to === undefined ? W - 8 : px(r.to)} y1={y} y2={y} stroke={INK.a} strokeWidth={6} opacity={0.75} />)}
      {d.ticks.map((t, i) => (
        <g key={t.at}>
          <line x1={px(t.at)} x2={px(t.at)} y1={y - 4} y2={y + 4} stroke={MUTED} />
          {i % every === zero && <T x={px(t.at)} y={y + 16} size={11}>{t.label}</T>}
          {t.sub && <T x={px(t.at)} y={y + 34} size={11} fill={MUTED}>{t.sub}</T>}
        </g>
      ))}
      {jumps.map((j, i) => {
        const [a, b] = [px(j.from), px(j.to)];
        const h = height(j);
        const c = INK[j.tone ?? 'a'];
        const dir = Math.sign(b - a);
        const lift = 6;
        // Bei gleichem Mittelpunkt (Spiegelung) die Beschriftung versetzen
        const mid = (a + b) / 2;
        return (
          <g key={i}>
            <path d={`M${a} ${y - lift} C${a + dir * 4} ${y - lift - h * 1.25} ${b - dir * 4} ${y - lift - h * 1.25} ${b} ${y - lift}`} fill="none" stroke={c} strokeWidth={1.8} strokeDasharray={j.tone === 'gap' ? '4 3' : undefined} />
            <polygon points={`${b},${y - lift + 2} ${b - dir * 1 - 4},${y - lift - 6} ${b - dir * 1 + 4},${y - lift - 6}`} fill={c} />
            <T x={mid} y={y - lift - h * 0.94 - 8} size={11} fill={c} bold>{j.label}</T>
          </g>
        );
      })}
      {d.points?.map((q, i) => {
        const c = INK[q.tone ?? 'a'];
        // Zwei nahe Beschriftungen: abwechselnd nach außen
        const next = d.points![i + 1] ?? d.points![i - 1];
        const close = q.label && next?.label && Math.abs(px(next.at) - px(q.at)) < 34;
        return (
          <g key={i}>
            <circle cx={px(q.at)} cy={y} r={5} fill={q.open ? 'var(--c-surface)' : c} stroke={c} strokeWidth={2} />
            {q.label && <T x={px(q.at)} y={y - 16} size={12} fill={c} bold anchor={close ? (next!.at > q.at ? 'end' : 'start') : 'middle'}>{q.label}</T>}
          </g>
        );
      })}
    </Svg>
  );
}

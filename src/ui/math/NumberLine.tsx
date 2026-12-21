/** Zahlenstrahl mit markierter Lösungsmenge (Intervalle, offene und geschlossene Ränder). */
import type { IntervalSet } from '@core/cas/solve/intervals';

const W = 320;
const H = 56;
const fmt = (v: number) => (Number.isInteger(v) ? String(v) : v.toFixed(2).replace('.', ','));

export function NumberLine({ set, variable = 'x', label }: { set: IntervalSet; variable?: string; label?: string }) {
  const finite = set.flatMap((i) => [i.lo.value, i.hi.value]).filter(Number.isFinite);
  const lo = Math.floor(Math.min(-3, ...finite.map((v) => v - 2)));
  const hi = Math.ceil(Math.max(3, ...finite.map((v) => v + 2)));
  const px = (v: number) => 16 + ((Math.max(lo, Math.min(hi, v)) - lo) / (hi - lo)) * (W - 32);
  const y = 26;
  const step = hi - lo > 16 ? Math.ceil((hi - lo) / 8) : 1;
  const ticks: number[] = [];
  for (let t = Math.ceil(lo / step) * step; t <= hi; t += step) ticks.push(t);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={label ?? `Lösungsmenge für ${variable} auf dem Zahlenstrahl`}>
      <line x1={8} y1={y} x2={W - 8} y2={y} stroke="var(--c-muted)" strokeWidth={1.5} />
      <path d={`M${W - 8} ${y} l-7 -4 v8 z`} fill="var(--c-muted)" />
      {ticks.map((t) => (
        <g key={t}>
          <line x1={px(t)} y1={y - 4} x2={px(t)} y2={y + 4} stroke="var(--c-muted)" />
          <text x={px(t)} y={y + 18} textAnchor="middle" fontSize={10} fill="var(--c-muted)">
            {t}
          </text>
        </g>
      ))}
      {set.map((i, k) => {
        const a = px(i.lo.value);
        const b = px(i.hi.value);
        const point = i.lo.value === i.hi.value;
        return (
          <g key={k}>
            {!point && <line x1={a} y1={y} x2={b} y2={y} stroke="var(--c-accent)" strokeWidth={5} strokeLinecap="butt" opacity={0.85} />}
            {Number.isFinite(i.lo.value) && <circle cx={a} cy={y} r={5} fill={i.lo.closed || point ? 'var(--c-accent)' : 'var(--c-bg)'} stroke="var(--c-accent)" strokeWidth={2} />}
            {Number.isFinite(i.hi.value) && !point && <circle cx={b} cy={y} r={5} fill={i.hi.closed ? 'var(--c-accent)' : 'var(--c-bg)'} stroke="var(--c-accent)" strokeWidth={2} />}
            {Number.isFinite(i.lo.value) && !Number.isInteger(i.lo.value) && (
              <text x={a} y={y - 10} textAnchor="middle" fontSize={10} fill="var(--c-accent)">
                {fmt(i.lo.value)}
              </text>
            )}
          </g>
        );
      })}
      {set.length === 0 && (
        <text x={W / 2} y={y - 10} textAnchor="middle" fontSize={11} fill="var(--c-muted)">
          leere Menge – keine Lösung
        </text>
      )}
    </svg>
  );
}

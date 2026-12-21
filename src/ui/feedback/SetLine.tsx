/** Zwei Lösungsmengen auf einem kleinen Zahlenstrahl: vorher (oben) und jetzt (unten). */
import { contains, type IntervalSet } from '@core/cas/solve/intervals';
import { setToLatex, type IntervalStyle } from '@core/cas/solve/notation';
import { MathStatic } from '../math/MathStatic';

const W = 320;

function bounds(sets: readonly IntervalSet[]): [number, number] {
  const pts = sets.flatMap((s) => s.flatMap((i) => [i.lo.value, i.hi.value])).filter(Number.isFinite);
  if (!pts.length) return [-5, 5];
  const lo = Math.min(...pts);
  const hi = Math.max(...pts);
  const pad = Math.max(2, (hi - lo) * 0.25);
  return [Math.floor(lo - pad), Math.ceil(hi + pad)];
}

function Row({ set, y, lo, hi, color }: { set: IntervalSet; y: number; lo: number; hi: number; color: string }) {
  const X = (v: number) => 10 + ((Math.max(lo, Math.min(hi, v)) - lo) / (hi - lo)) * (W - 20);
  return (
    <g>
      <line x1={10} x2={W - 10} y1={y} y2={y} stroke="var(--c-muted)" strokeOpacity={0.4} />
      {set.map((i, k) =>
        i.lo.value === i.hi.value ? (
          <circle key={k} cx={X(i.lo.value)} cy={y} r={4} fill={color} />
        ) : (
          <g key={k}>
            <line x1={X(i.lo.value)} x2={X(i.hi.value)} y1={y} y2={y} stroke={color} strokeWidth={5} strokeLinecap="butt" />
            {Number.isFinite(i.lo.value) && <circle cx={X(i.lo.value)} cy={y} r={4} fill={i.lo.closed ? color : 'var(--c-bg)'} stroke={color} strokeWidth={2} />}
            {Number.isFinite(i.hi.value) && <circle cx={X(i.hi.value)} cy={y} r={4} fill={i.hi.closed ? color : 'var(--c-bg)'} stroke={color} strokeWidth={2} />}
          </g>
        ),
      )}
    </g>
  );
}

export function SetComparison({ unknown, before, after, style, labels = ['vorher', 'jetzt'], symbol = 'L' }: { unknown: string; before: IntervalSet; after: IntervalSet; style: IntervalStyle; labels?: readonly [string, string]; symbol?: 'L' | 'D' | 'W' }) {
  const [lo, hi] = bounds([before, after]);
  const ticks = Array.from({ length: hi - lo + 1 }, (_, k) => lo + k).filter((v) => (hi - lo > 14 ? v % 5 === 0 : true));
  const X = (v: number) => 10 + ((v - lo) / (hi - lo)) * (W - 20);
  return (
    <div className="rounded-xl border border-line bg-surface2 p-2">
      <svg viewBox={`0 0 ${W} 74`} className="h-auto w-full" role="img" aria-label={`Lösungsmengen für ${unknown}`}>
        <Row set={before} y={14} lo={lo} hi={hi} color="var(--c-muted)" />
        <Row set={after} y={40} lo={lo} hi={hi} color="var(--c-accent)" />
        {ticks.map((t) => (
          <text key={t} x={X(t)} y={66} fontSize={9} textAnchor="middle" fill="var(--c-muted)">
            {t}
          </text>
        ))}
      </svg>
      <div className="grid grid-cols-[auto_1fr] gap-x-2 text-xs">
        <span className="text-muted">{labels[0]}</span>
        <MathStatic latex={`${symbol}=${setToLatex(before, style)}`} />
        <span className="text-accent">{labels[1]}</span>
        <MathStatic latex={`${symbol}=${setToLatex(after, style)}`} />
      </div>
    </div>
  );
}

export { contains };

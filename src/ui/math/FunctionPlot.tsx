/** Funktionsgraph als SVG: Gitter, Achsen, Kurven, markierte Punkte, Asymptoten (gestrichelt). */
import { useId, useMemo } from 'react';
import { fieldMarks, sampleSpec, tickStep, type PlotSpec } from '@core/cas/plot';
import { Bars, PlotLines, labelAt } from './PlotMarks';

const TONE: Record<string, string> = {
  main: 'var(--c-accent)',
  ghost: 'var(--c-muted)',
  second: 'var(--c-violet)',
  third: 'var(--c-warn)',
};

/** π-Beschriftung: 0, π/2, π, 3π/2 … */
function piLabel(k: number): string {
  if (k === 0) return '0';
  const sign = k < 0 ? '−' : '';
  const a = Math.abs(k);
  if (a % 2 === 0) return `${sign}${a / 2 === 1 ? '' : a / 2}π`;
  return `${sign}${a === 1 ? '' : a}π/2`;
}

export function FunctionPlot({ spec, height = 220, label }: { spec: PlotSpec; height?: number; label?: string }) {
  const W = 320;
  const H = height;
  const [x0, x1] = spec.x;
  const [y0, y1] = spec.y;
  const sx = (x: number) => ((x - x0) / (x1 - x0)) * W;
  const sy = (y: number) => H - ((y - y0) / (y1 - y0)) * H;
  const sampled = useMemo(() => sampleSpec(spec), [spec]);
  const clip = `plot-clip-${useId().replace(/:/g, '')}`;

  const xs: { v: number; t: string }[] = [];
  if (spec.piAxis) {
    for (let k = Math.ceil(x0 / (Math.PI / 2)); k * (Math.PI / 2) <= x1; k++) xs.push({ v: (k * Math.PI) / 2, t: piLabel(k) });
  } else {
    const s = spec.xStep ?? tickStep(x0, x1);
    for (let k = Math.ceil(x0 / s - 1e-9); k * s <= x1 + 1e-9; k++) { const v = Math.round(k * s * 1e6) / 1e6; xs.push({ v, t: String(Math.round(v * 100) / 100).replace('.', ',') }); }
  }
  const ys: number[] = [];
  const t = spec.yStep ?? tickStep(y0, y1);
  for (let v = Math.ceil(y0 / t) * t; v <= y1 + 1e-9; v += t) ys.push(v);
  const ax = x0 <= 0 && x1 >= 0 && !(spec.bars && spec.bareY !== false) ? sx(0) : undefined;
  const ay = y0 <= 0 && y1 >= 0 ? sy(0) : undefined;

  // Stehen die y-Zahlen am linken Rand, brauchen sie Platz (auch „−2,5“)
  const pad = (ax ?? 0) < 12 && !spec.bareY ? 24 : 14;
  // Ein Name unter der Achse ersetzt die Achsenzahl dort
  const named = (v: number) => spec.points?.some((p) => p.place === 'below' && p.y === 0 && Math.abs(p.x - v) < (x1 - x0) * 0.09);

  return (
    <svg viewBox={`${-pad} -6 ${W + pad + 10} ${H + 22}`} className="w-full select-none" role="img" aria-label={label ?? 'Funktionsgraph'} data-testid="function-plot">
      <rect x={0} y={0} width={W} height={H} fill="var(--c-surface)" />
      {xs.map((g) => (
        <line key={`gx${g.v}`} x1={sx(g.v)} x2={sx(g.v)} y1={0} y2={H} stroke="var(--c-line)" strokeWidth={0.6} />
      ))}
      {ys.map((v) => (
        <line key={`gy${v}`} x1={0} x2={W} y1={sy(v)} y2={sy(v)} stroke="var(--c-line)" strokeWidth={0.6} />
      ))}
      {ay !== undefined && <line x1={0} x2={W} y1={ay} y2={ay} stroke="var(--c-muted)" strokeWidth={1.1} />}
      {ax !== undefined && <line x1={ax} x2={ax} y1={0} y2={H} stroke="var(--c-muted)" strokeWidth={1.1} />}
      {xs
        .filter((g) => (g.v !== 0 || (spec.bars && spec.bareY !== false)) && !named(g.v))
        .map((g) => (
          <text key={`tx${g.v}`} x={sx(g.v)} y={(ay ?? H) + 11} fontSize={8.5} textAnchor="middle" fill="var(--c-muted)">
            {g.t}
          </text>
        ))}
      {ys
        .filter((v) => v !== 0 && !spec.bareY)
        .map((v) => (
          <text key={`ty${v}`} x={(ax ?? 0) - 3} y={sy(v) + 3} fontSize={8.5} textAnchor="end" fill="var(--c-muted)">
            {String(v).replace('.', ',')}
          </text>
        ))}
      {spec.asymptotes?.map((a, i) =>
        a.kind === 'v' ? (
          <line key={`as${i}`} x1={sx(a.at)} x2={sx(a.at)} y1={0} y2={H} stroke="var(--c-bad)" strokeWidth={1} strokeDasharray="4 3" />
        ) : (
          <line key={`as${i}`} x1={0} x2={W} y1={sy(a.at)} y2={sy(a.at)} stroke="var(--c-bad)" strokeWidth={1} strokeDasharray="4 3" />
        ),
      )}
      <g clipPath={`url(#${clip})`}>
        <clipPath id={clip}>
          <rect x={0} y={0} width={W} height={H} />
        </clipPath>
        {spec.areas?.map((a, i) =>
          (sampled[a.curve]?.segments ?? []).map((seg, k) => {
            const inside = seg.filter(([x]) => x >= a.from && x <= a.to);
            if (inside.length < 2) return null;
            const other = a.against === undefined ? undefined : sampled[a.against]?.segments.flat().filter(([x]) => x >= a.from && x <= a.to);
            const pts = other?.length ? [...inside, ...[...other].reverse()] : [[inside[0]![0], 0] as const, ...inside, [inside.at(-1)![0], 0] as const];
            return <polygon key={`ar${i}-${k}`} points={pts.map(([x, y]) => `${sx(x).toFixed(1)},${sy(y).toFixed(1)}`).join(' ')} fill="var(--c-accent)" opacity={0.28} />;
          }),
        )}
        {fieldMarks(spec).map(({ x, y, m }) => {
          // gleiche Strichlänge auf dem Bildschirm, egal wie die Achsen gestreckt sind
          const [dx, dy] = [W / (x1 - x0), (-m * H) / (y1 - y0)];
          const k = 7.5 / Math.hypot(dx, dy);
          return <line key={`${x}|${y}`} x1={sx(x) - dx * k} x2={sx(x) + dx * k} y1={sy(y) - dy * k} y2={sy(y) + dy * k} stroke="var(--c-muted)" strokeWidth={1.3} strokeLinecap="round" opacity={0.75} />;
        })}
        <Bars spec={spec} sx={sx} sy={sy} />
        {sampled.map(({ curve, segments }, ci) =>
          segments.map((seg, si) => (
            <polyline
              key={`c${ci}s${si}`}
              points={seg.map(([x, y]) => `${sx(x).toFixed(1)},${sy(y).toFixed(1)}`).join(' ')}
              fill="none"
              stroke={TONE[curve.tone ?? 'main']}
              strokeWidth={curve.tone === 'ghost' ? 1.4 : 2.2}
              strokeDasharray={curve.dashed ? '5 4' : undefined}
              strokeLinejoin="round"
              strokeLinecap="round"
              opacity={curve.tone === 'ghost' ? 0.7 : 1}
            />
          )),
        )}
      </g>
      <PlotLines spec={spec} sx={sx} sy={sy} />
      {/* Punkte außerhalb des Ausschnitts nicht als halbe Beschriftung am Rand zeigen */}
      {spec.points?.filter((p) => p.x >= x0 - 1e-6 && p.x <= x1 + 1e-6 && p.y >= y0 - 1e-6 && p.y <= y1 + 1e-6).map((p, i) => (
        <g key={`p${i}`}>
          <circle cx={sx(p.x)} cy={sy(p.y)} r={3.4} fill={p.open ? 'var(--c-surface)' : 'var(--c-text)'} stroke="var(--c-text)" strokeWidth={1.3} />
          {p.label && (
            <text {...labelAt(p, sx, sy, W)} fontSize={spec.points!.some((q) => q.place) || spec.lines || spec.bars ? 11 : 10} fill="var(--c-text)" stroke="var(--c-surface)" strokeWidth={3} paintOrder="stroke">
              {p.label}
            </text>
          )}
        </g>
      ))}
    </svg>
  );
}

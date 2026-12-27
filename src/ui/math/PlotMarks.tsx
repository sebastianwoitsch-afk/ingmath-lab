/** Zusätze im Graphen: Säulen, Hilfslinien mit Beschriftung, Lage der Punktnamen. */
import type { PlotPoint, PlotSpec } from '@core/cas/plot';

type Map1 = (v: number) => number;
interface Props {
  readonly spec: PlotSpec;
  readonly sx: Map1;
  readonly sy: Map1;
}

/** Punktname rechts oben; am rechten Rand oder auf Wunsch links, sonst unter dem Punkt. */
export function labelAt(p: PlotPoint, sx: Map1, sy: Map1, width: number): { x: number; y: number; textAnchor: 'start' | 'middle' | 'end' } {
  const [x, y] = [sx(p.x), sy(p.y)];
  if (p.place === 'below') return { x, y: y + 15, textAnchor: 'middle' };
  const left = p.place === 'left' || x + 7 + (p.label?.length ?? 0) * 6 > width;
  return { x: left ? x - 7 : x + 7, y: Math.max(8, y - 6), textAnchor: left ? 'end' : 'start' };
}

export function Bars({ spec, sx, sy }: Props) {
  return (
    <>
      {spec.bars?.map((b, i) => {
        const ghost = b.tone === 'ghost';
        // schmale Streifen ohne Lücke
        const [w, gap] = [(b.w ?? 1) / 2, b.w ? 0 : 0.8];
        const color = ghost ? 'var(--c-muted)' : 'var(--c-accent)';
        return (
          <g key={i}>
            <rect x={sx(b.x - w) + gap} y={sy(Math.max(b.h, 0))} width={sx(b.x + w) - sx(b.x - w) - 2 * gap} height={Math.abs(sy(0) - sy(b.h))} fill={b.h < 0 ? 'var(--c-bad)' : color} fillOpacity={b.on ? 0.9 : ghost ? 0.3 : 0.18} stroke={color} strokeWidth={0.8} />
            {b.label && (
              <text x={sx(b.x)} y={sy(b.h) - 5} fontSize={11} textAnchor="middle" fill="var(--c-text)">
                {b.label}
              </text>
            )}
          </g>
        );
      })}
    </>
  );
}

export function PlotLines({ spec, sx, sy }: Props) {
  return (
    <>
      {spec.lines?.map((l, i) => {
        const [x1, y1, x2, y2] = [sx(l.from[0]), sy(l.from[1]), sx(l.to[0]), sy(l.to[1])];
        const upright = Math.abs(x2 - x1) < Math.abs(y2 - y1);
        const a = Math.atan2(y2 - y1, x2 - x1);
        const tip = (d: number) => `${x2 - 7 * Math.cos(a + d)},${y2 - 7 * Math.sin(a + d)}`;
        return (
          <g key={i}>
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--c-warn)" strokeWidth={1.8} strokeDasharray={l.dashed ? '4 3' : undefined} />
            {l.arrow && <polygon points={`${x2},${y2} ${tip(0.45)} ${tip(-0.45)}`} fill="var(--c-warn)" />}
            {l.label && (
              <text x={(x1 + x2) / 2 + (upright ? 6 : 0)} y={(y1 + y2) / 2 + (upright ? 4 : l.arrow ? -6 : 14)} fontSize={11} fontWeight={600} textAnchor={upright ? 'start' : 'middle'} fill="var(--c-warn)" stroke="var(--c-surface)" strokeWidth={3} paintOrder="stroke">
                {l.label}
              </text>
            )}
          </g>
        );
      })}
    </>
  );
}

/** Zeichnet ein Nebelwesen (als Gruppe im SVG oder als eigenes Bild). */
import type { Creature } from '@core/city';
import { creatureLook } from './art/creature';

export function CreatureGroup({ c, shadow = false }: { c: Creature; shadow?: boolean }) {
  const l = creatureLook(c);
  const [body, dark, belly] = shadow ? ['#5b6673', '#5b6673', '#5b6673'] : l.colors;
  if (shadow)
    return (
      <g fill={body}>
        {l.top.filter((t) => t.fill).map((t, i) => (
          <path key={i} d={t.d} />
        ))}
        <path d={l.body} />
        <text x={0} y={6} textAnchor="middle" fontSize={22} fontWeight={800} fill="#ffffff" opacity={0.75}>
          ?
        </text>
      </g>
    );
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      {l.feet > 0 && [-10, 10].map((x) => <ellipse key={x} cx={x} cy={25} rx={l.feet === 1 ? 7 : 5} ry={3.4} fill={dark} />)}
      {l.top.map((t, i) => (
        <path key={i} d={t.d} fill={t.fill ? body : 'none'} stroke={dark} strokeWidth={1.8} />
      ))}
      <path d={l.body} fill={body} stroke={dark} strokeWidth={1.8} />
      <ellipse cx={0} cy={l.bellyY} rx={14.5} ry={7.6} fill={belly} />
      <text x={0} y={l.bellyY + 3.3} textAnchor="middle" fontSize={[...c.glyph].length > 4 ? 7.4 : [...c.glyph].length > 3 ? 8.4 : 9.6} fontWeight={800} fill={dark}>
        {c.glyph}
      </text>
      {l.eyes.map(([x, y, r], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={r} fill="#ffffff" stroke={dark} strokeWidth={1.3} />
          <circle cx={x + r * 0.2} cy={y + r * 0.15} r={r * 0.48} fill="#1b222b" />
          <circle cx={x + r * 0.38} cy={y - r * 0.15} r={r * 0.16} fill="#ffffff" />
        </g>
      ))}
    </g>
  );
}

export const CreatureArt = ({ c, shadow = false, className = 'h-16 w-16' }: { c: Creature; shadow?: boolean; className?: string }) => (
  <svg viewBox="-36 -46 72 78" className={className} aria-hidden>
    <CreatureGroup c={c} shadow={shadow} />
  </svg>
);

/** Farben und Bausteine, die alle Bilder gemeinsam haben. Farben kommen aus dem Thema (hell/dunkel). */
import type { ReactNode } from 'react';
import type { Tone } from '@core/knowledge/picture/types';

export const W = 320;
export const INK: Record<Tone, string> = { a: 'var(--c-accent)', b: 'var(--c-violet)', c: 'var(--c-warn)', d: 'var(--c-ok)', gap: 'var(--c-muted)', off: 'var(--c-muted)' };
export const TEXT = 'var(--c-text)';
export const MUTED = 'var(--c-muted)';

export function Svg({ h, w = W, label, children }: { h: number; w?: number; label: string; children: ReactNode }) {
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="mx-auto w-full max-w-md select-none" role="img" aria-label={label}>
      {children}
    </svg>
  );
}
/** Rechteck in einer Farbrolle; „gap“ gestrichelt, „off“ leer. */
export function Box({ x, y, w, h, tone, r = 3 }: { x: number; y: number; w: number; h: number; tone: Tone; r?: number }) {
  const flat = tone === 'off' || tone === 'gap';
  return <rect x={x} y={y} width={w} height={h} rx={r} fill={flat ? 'var(--c-surface2)' : INK[tone]} fillOpacity={tone === 'gap' ? 0 : flat ? 0.6 : 0.28} stroke={flat ? (tone === 'gap' ? MUTED : 'var(--c-line)') : INK[tone]} strokeWidth={1.2} strokeDasharray={tone === 'gap' ? '4 3' : undefined} />;
}
/** Text, senkrecht auf y zentriert. */
export function T({ x, y, children, size = 12, anchor = 'middle', fill = TEXT, bold = false }: { x: number; y: number; children: ReactNode; size?: number; anchor?: 'start' | 'middle' | 'end'; fill?: string; bold?: boolean }) {
  return (
    <text x={x} y={y + size * 0.36} fontSize={size} textAnchor={anchor} fill={fill} fontWeight={bold ? 600 : undefined}>
      {children}
    </text>
  );
}
/** Pfeil mit Spitze am Ende. */
export function Arrow({ x1, y1, x2, y2, color = MUTED }: { x1: number; y1: number; x2: number; y2: number; color?: string }) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const tip = (d: number) => `${x2 - 7 * Math.cos(a + d)},${y2 - 7 * Math.sin(a + d)}`;
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2 - 4 * Math.cos(a)} y2={y2 - 4 * Math.sin(a)} stroke={color} strokeWidth={1.5} />
      <polygon points={`${x2},${y2} ${tip(0.45)} ${tip(-0.45)}`} fill={color} />
    </g>
  );
}
/** Ungefähre Textbreite, damit Kästen passen. */
export const textWidth = (s: string, size = 12) => s.length * size * 0.56;

/** Zeichnet die Pfade eines Gebäudes. */
import type { Shape } from './iso';

export function Art({ shapes }: { shapes: readonly Shape[] }) {
  return shapes.map((s, k) => <path key={k} d={s.d} fill={s.fill} {...(s.o !== undefined ? { opacity: s.o } : {})} {...(s.s ? { stroke: s.s, strokeWidth: s.w, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const } : {})} />);
}

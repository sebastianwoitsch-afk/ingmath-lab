/** Lab „Kräfte am Haken“: zwei Seile ziehen, das Bild zeigt beide Kräfte, ihre Summe und ob die Last schwebt. */
import type { LabModel, LabShape } from '@core/plugin/lab';
import { parseLatex } from '@core/cas/adapter/latex-parser';
import { VG, vgLab, vgSkill } from '../ids';

type K = 'f1' | 'w1' | 'f2' | 'w2' | 'load';
const DEG = Math.PI / 180;
const O = { x: 180, y: 196 }; const S = 17;
const n1 = (v: number): number => Math.round(v * 10) / 10 + 0;
const de = (v: number): string => n1(v).toLocaleString('de-DE').replace('-', '−');
const tex = (v: number): string => String(n1(v)).replace('.', '{,}');

/** Beide Seilkräfte und was nach Abzug der Last übrig bleibt (x nach rechts, y nach oben). */
export function forces(p: Readonly<Record<K, number>>) {
  const a = [-p.f1 * Math.cos(p.w1 * DEG), p.f1 * Math.sin(p.w1 * DEG)] as const;
  const b = [p.f2 * Math.cos(p.w2 * DEG), p.f2 * Math.sin(p.w2 * DEG)] as const;
  return { a, b, sum: [a[0] + b[0], a[1] + b[1]] as const, rest: [a[0] + b[0], a[1] + b[1] - p.load] as const };
}
export function verdict(rest: readonly [number, number]): string {
  const [x, y] = rest;
  if (Math.hypot(x, y) < 0.35) return 'Gleichgewicht. Die Last schwebt ruhig.';
  const side = Math.abs(x) < 0.25 ? '' : x > 0 ? 'nach rechts' : 'nach links';
  const up = Math.abs(y) < 0.25 ? '' : y > 0 ? 'nach oben' : 'nach unten';
  return `Die Last wird ${[side, up].filter(Boolean).join(' und ')} gezogen.`;
}

export const hookLab: LabModel<K> = {
  id: vgLab('hook'), moduleId: VG, title: 'Kräfte am Haken', decimals: true, fixedFormula: true,
  skills: [vgSkill('combine'), vgSkill('length'), vgSkill('project')],
  params: [
    { key: 'f1', label: 'Linkes Seil, Kraft in kN', min: 0, max: 10, step: 0.1, initial: 5 },
    { key: 'w1', label: 'Linkes Seil, Winkel in Grad', min: 0, max: 90, step: 1, initial: 37 },
    { key: 'f2', label: 'Rechtes Seil, Kraft in kN', min: 0, max: 10, step: 0.1, initial: 5 },
    { key: 'w2', label: 'Rechtes Seil, Winkel in Grad', min: 0, max: 90, step: 1, initial: 60 },
    { key: 'load', label: 'Last in kN', min: 0, max: 8, step: 0.1, initial: 6 },
  ],
  toTerm: (p) => { const { sum } = forces(p); return parseLatex(`\\sqrt{(${tex(sum[0])})^2+${tex(sum[1])}^2}`); },
  fromTerm: () => null,
  scene(p) {
    const { a, b, sum, rest } = forces(p);
    const shapes: LabShape[] = [];
    const seg = (x1: number, y1: number, x2: number, y2: number, role: 'result' | 'muted' | 'factor-a' | 'factor-b' | 'cross-term') => shapes.push({ type: 'segment', x1, y1, x2, y2, role });
    // Passt ein Pfeil nicht ins Bild, wird alles gleich verkleinert
    const k = Math.min(S, 172 / Math.max(sum[1], a[1], b[1], 1), 168 / Math.max(Math.abs(a[0]), Math.abs(b[0]), 1));
    const to = (v: readonly [number, number]) => [O.x + k * v[0], O.y - k * v[1]] as const;
    const arrow = (from: readonly [number, number], end: readonly [number, number], role: 'result' | 'factor-a' | 'factor-b' | 'cross-term') => {
      const len = Math.hypot(end[0] - from[0], end[1] - from[1]); if (len < 3) return;
      seg(from[0], from[1], end[0], end[1], role); const t = Math.atan2(end[1] - from[1], end[0] - from[0]);
      for (const s of [2.65, -2.65]) seg(end[0], end[1], end[0] + 9 * Math.cos(t + s), end[1] + 9 * Math.sin(t + s), role);
    };
    const [A, B, C, Z] = [to(a), to(b), to(sum), [O.x, O.y] as const];
    seg(10, O.y, 350, O.y, 'muted');
    seg(A[0], A[1], C[0], C[1], 'muted'); seg(B[0], B[1], C[0], C[1], 'muted');
    arrow(Z, A, 'factor-a'); arrow(Z, B, 'factor-b'); arrow(Z, C, 'result'); arrow(Z, [O.x, O.y + Math.min(k, 9) * p.load], 'cross-term');
    shapes.push({ type: 'rect', x: O.x - 5, y: O.y - 5, w: 10, h: 10, role: 'exponent' });
    shapes.push({ type: 'label', x: 180, y: 296, text: `Beide Seile zusammen: (${de(sum[0])} | ${de(sum[1])}) kN`, role: 'result' });
    shapes.push({ type: 'label', x: 180, y: 316, text: `Mit der Last bleibt: (${de(rest[0])} | ${de(rest[1])}) kN`, role: 'muted' });
    shapes.push({ type: 'label', x: 180, y: 338, text: verdict(rest), role: 'cross-term' });
    return { width: 360, height: 348, shapes };
  },
};

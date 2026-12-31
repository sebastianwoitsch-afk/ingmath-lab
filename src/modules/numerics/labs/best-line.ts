/** Lab „Die beste Gerade“: Steigung und Höhe einstellen, bis die Quadrate der Abstände zusammen am kleinsten sind. */
import type { LabModel, LabShape } from '@core/plugin/lab';
import { parseLatex } from '@core/cas/adapter/latex-parser';
import { NU, nuLab, nuSkill } from '../ids';

type K = 'm' | 'b' | 'last';
const XS = [1, 2, 3, 4] as const;
const YS = [2, 4, 3] as const;
/** Gleicher Maßstab in beide Richtungen, damit die Quadrate wirklich Quadrate sind. */
const S = 30; const O = { x: 78, y: 262 };
const px = (x: number, y: number) => [O.x + x * S, O.y - y * S] as const;
const de = (v: number): string => (Math.round(v * 100) / 100 + 0).toLocaleString('de-DE', { maximumFractionDigits: 2 }).replace('-', '−');
const n = (v: number): string => String(Math.round(v * 100) / 100).replace('.', '{,}');

export const squares = (m: number, b: number, last: number): number => XS.reduce((s, x, i) => s + ((YS[i] ?? last) - m * x - b) ** 2, 0);
/** Die wirklich beste Gerade zu den Punkten. */
export const best = (last: number): { m: number; b: number } => { const ys = [...YS, last]; const my = ys.reduce((s, y) => s + y, 0) / 4; const m = XS.reduce((s, x, i) => s + (x - 2.5) * (ys[i]! - my), 0) / 5; return { m, b: my - 2.5 * m }; };

export const bestLineLab: LabModel<K> = {
  id: nuLab('best-line'),
  moduleId: NU,
  title: 'Die beste Gerade',
  decimals: true,
  fixedFormula: true,
  skills: [nuSkill('line-fit'), nuSkill('curve-fit')],
  params: [
    { key: 'm', label: 'Steigung m', min: -1, max: 2, step: 0.1, initial: 0.3 },
    { key: 'b', label: 'Höhe bei 0, b', min: 0, max: 5, step: 0.1, initial: 3 },
    { key: 'last', label: 'Letzter Messwert', min: 0, max: 7, step: 0.5, initial: 5 },
  ],
  toTerm: ({ m, b }) => parseLatex(`${n(m)}x+${n(b)}`),
  fromTerm: () => null,
  scene({ m, b, last }) {
    const ys = [...YS, last];
    const shapes: LabShape[] = [];
    const seg = (p: readonly [number, number], q: readonly [number, number], role: 'result' | 'muted' | 'factor-b') => shapes.push({ type: 'segment', x1: p[0], y1: p[1], x2: q[0], y2: q[1], role });
    seg(px(-0.4, 0), px(6.4, 0), 'muted'); seg(px(0, -0.2), px(0, 8), 'muted');
    // Quadrate über den Abständen, rechts vom Punkt
    XS.forEach((x, i) => { const [y, g] = [ys[i]!, m * x + b]; const a = Math.abs(y - g); if (a > 0.03) { const [l, t] = px(x, Math.max(y, g)); shapes.push({ type: 'rect', x: l, y: t, w: a * S, h: a * S, role: 'factor-a' }); } });
    // Gerade, auf den Zeichenbereich begrenzt
    const inside = [-0.4, 6.4, ...(m ? [(-0.2 - b) / m, (8 - b) / m] : [])].filter((x) => x >= -0.4 && x <= 6.4 && m * x + b >= -0.21 && m * x + b <= 8.01).sort((p, q) => p - q);
    if (inside.length > 1) seg(px(inside[0]!, m * inside[0]! + b), px(inside.at(-1)!, m * inside.at(-1)! + b), 'result');
    XS.forEach((x, i) => { const [u, v] = px(x, ys[i]!); shapes.push({ type: 'rect', x: u - 4, y: v - 4, w: 8, h: 8, role: 'exponent' }); });
    const B = best(last); const [Q, Q0] = [squares(m, b, last), squares(B.m, B.b, last)];
    shapes.push({ type: 'label', x: 180, y: 292, text: `Alle Quadrate zusammen: ${de(Q)}`, role: 'result' });
    shapes.push({ type: 'label', x: 180, y: 314, text: Q - Q0 < 0.02 ? 'Besser geht es nicht!' : `Es geht bis ${de(Q0)} hinunter.`, role: 'muted' });
    return { width: 360, height: 324, shapes };
  },
};

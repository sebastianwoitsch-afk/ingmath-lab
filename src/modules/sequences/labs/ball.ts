/** Lab „Der springende Ball“: Höhen als Säulen, darunter der Weg, der sich seinem Endwert nähert. */
import { parseLatex } from '@core/cas/adapter/latex-parser';
import type { LabModel, LabShape } from '@core/plugin/lab';
import { SQ, sqLab, sqSkill } from '../ids';

type K = 'h' | 'q' | 'n';
const W = 360;
const de = (v: number): string => (Math.round(v * 100) / 100).toLocaleString('de-DE', { maximumFractionDigits: 2 });
const tex = (v: number): string => String(Math.round(v * 100) / 100).replace('.', '{,}');

/** Weg nach dem ersten Fall und n Sprüngen (hinauf und hinunter). */
export const wayAfter = (h: number, q: number, n: number): number => h + (2 * h * q * (1 - q ** n)) / (1 - q);
export const wayTotal = (h: number, q: number): number => h + (2 * h * q) / (1 - q);

export const ballLab: LabModel<K> = {
  id: sqLab('ball'),
  moduleId: SQ,
  title: 'Der springende Ball',
  decimals: true,
  fixedFormula: true,
  skills: [sqSkill('geometric'), sqSkill('arith-geo')],
  params: [
    { key: 'h', label: 'Fallhöhe in m', min: 1, max: 8, step: 1, initial: 4 },
    { key: 'q', label: 'Rücksprung (Anteil der Höhe)', min: 0.1, max: 0.9, step: 0.1, initial: 0.5 },
    { key: 'n', label: 'gezählte Sprünge', min: 0, max: 12, step: 1, initial: 3 },
  ],
  toTerm: ({ h, q }) => parseLatex(`s=${h}+2\\cdot\\frac{${h}\\cdot ${tex(q)}}{1-${tex(q)}}`),
  fromTerm: () => null,
  scene({ h, q: q0, n: n0 }) {
    const q = Math.round(q0 * 10) / 10;
    const n = Math.round(n0);
    const shapes: LabShape[] = [];
    const [top, base, cw] = [30, 160, (W - 20) / 13];
    const scale = (base - top) / 8;
    for (let k = 0; k <= 12; k++) {
      const y = h * q ** k;
      if (y * scale < 0.6) break;
      shapes.push({ type: 'rect', x: 10 + k * cw + 3, y: base - y * scale, w: cw - 6, h: y * scale, role: k === 0 ? 'factor-a' : k <= n ? 'factor-b' : 'muted' });
      if (y * scale > 5 || k <= n) shapes.push({ type: 'label', x: 10 + (k + 0.5) * cw, y: base - y * scale - 6, text: de(y), role: k <= n ? 'result' : 'muted' });
    }
    shapes.push({ type: 'segment', x1: 6, y1: base, x2: W - 6, y2: base, role: 'base' });
    const [way, total] = [wayAfter(h, q, n), wayTotal(h, q)];
    const bar = W - 24;
    shapes.push({ type: 'label', x: W / 2, y: 180, text: 'Höhe vor jedem Aufprall in m', role: 'muted' });
    shapes.push({ type: 'rect', x: 12, y: 194, w: bar, h: 18, role: 'muted' });
    shapes.push({ type: 'rect', x: 12, y: 194, w: (bar * way) / total, h: 18, role: 'result' });
    shapes.push({ type: 'label', x: W / 2, y: 232, text: `Weg nach ${n} ${n === 1 ? 'Sprung' : 'Sprüngen'}: ${de(way)} m von ${de(total)} m`, role: 'result' });
    shapes.push({ type: 'label', x: W / 2, y: 252, text: `Es fehlen noch ${de(total - way)} m`, role: 'muted' });
    return { width: W, height: 262, shapes };
  },
};

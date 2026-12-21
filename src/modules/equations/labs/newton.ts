/**
 * Lab „Newton und Bisektion“: Graph einer Funktion mit Nullstelle zwischen 1 und 3.
 * Newton: Tangente in xₙ schneidet die x-Achse in xₙ₊₁. Bisektion: das Intervall halbiert sich
 * Schritt für Schritt. Formel = die gewählte Funktion; die Tabelle zeigt die Näherungen.
 */
import { parseLatex } from '@core/cas/adapter/latex-parser';
import { key } from '@core/math/ast';
import type { LabModel, LabShape } from '@core/plugin/lab';
import { EQ, eqLab, eqSkill } from '../ids';

type K = 'fn' | 'mode' | 'steps';
const W = 360;
const FNS = [
  { latex: 'x^{2}-2', f: (x: number) => x * x - 2, fp: (x: number) => 2 * x, x0: 2, a: 1, b: 2 },
  { latex: 'x^{2}-5', f: (x: number) => x * x - 5, fp: (x: number) => 2 * x, x0: 3, a: 2, b: 3 },
  { latex: 'x^{3}-2x-5', f: (x: number) => x ** 3 - 2 * x - 5, fp: (x: number) => 3 * x * x - 2, x0: 3, a: 2, b: 3 },
] as const;
const keys = FNS.map((f) => key(parseLatex(f.latex)));

const X0 = 30;
const X1 = 340;
const XMIN = 0;
const XMAX = 3.5;
const YMIN = -6;
const YMAX = 14;
const X = (x: number) => X0 + ((x - XMIN) / (XMAX - XMIN)) * (X1 - X0);
const Y = (y: number) => 200 - ((y - YMIN) / (YMAX - YMIN)) * 180;
const fmt = (v: number) => v.toFixed(4).replace('.', ',');

export const newtonLab: LabModel<K> = {
  id: eqLab('newton'),
  moduleId: EQ,
  title: 'Newton und Bisektion',
  skills: [eqSkill('newton'), eqSkill('bisection'), eqSkill('poly-division')],
  params: [
    { key: 'fn', label: 'Funktion (0: x²−2, 1: x²−5, 2: x³−2x−5)', min: 0, max: 2, step: 1, initial: 0 },
    { key: 'mode', label: 'Verfahren (0 Newton, 1 Bisektion)', min: 0, max: 1, step: 1, initial: 0 },
    { key: 'steps', label: 'Schritte', min: 1, max: 4, step: 1, initial: 2 },
  ],
  toTerm: ({ fn }) => parseLatex(FNS[fn]!.latex),
  fromTerm(ast) {
    const i = keys.indexOf(key(ast));
    return i < 0 ? null : { fn: i, mode: 0, steps: 2 };
  },
  scene({ fn, mode, steps }) {
    const F = FNS[fn]!;
    const shapes: LabShape[] = [
      { type: 'segment', x1: X0, y1: Y(0), x2: X1, y2: Y(0), role: 'muted' },
      { type: 'segment', x1: X(0), y1: Y(YMIN), x2: X(0), y2: Y(YMAX), role: 'muted' },
    ];
    for (let t = 1; t <= 3; t++) shapes.push({ type: 'label', x: X(t), y: Y(0) + 14, text: String(t), role: 'muted' });
    for (let i = 0; i < 70; i++) {
      const a = XMIN + (i / 70) * (XMAX - XMIN);
      const b = XMIN + ((i + 1) / 70) * (XMAX - XMIN);
      const ya = F.f(a);
      const yb = F.f(b);
      if (ya < YMIN || ya > YMAX || yb < YMIN || yb > YMAX) continue;
      shapes.push({ type: 'segment', x1: X(a), y1: Y(ya), x2: X(b), y2: Y(yb), role: 'base' });
    }
    const rows: string[] = [];
    if (mode === 0) {
      let x: number = F.x0;
      for (let k = 0; k < steps; k++) {
        const y = F.f(x);
        const nx = x - y / F.fp(x);
        if (y <= YMAX && y >= YMIN) {
          shapes.push({ type: 'segment', x1: X(x), y1: Y(0), x2: X(x), y2: Y(y), role: 'muted' });
          shapes.push({ type: 'segment', x1: X(x), y1: Y(y), x2: X(nx), y2: Y(0), role: 'exponent' });
        }
        rows.push(`x${k + 1} = ${fmt(nx)}`);
        x = nx;
      }
    } else {
      let a: number = F.a;
      let b: number = F.b;
      for (let k = 0; k < steps; k++) {
        const m = (a + b) / 2;
        const yb = Y(0) + 26 + k * 10;
        shapes.push({ type: 'rect', x: X(a), y: yb, w: X(b) - X(a), h: 6, role: k === steps - 1 ? 'result' : 'factor-a' });
        if (F.f(m) > 0) b = m;
        else a = m;
        rows.push(`[${fmt(a)}; ${fmt(b)}]`);
      }
    }
    shapes.push({ type: 'label', x: W / 2, y: 14, text: `f(x) = ${F.latex.replace('^{2}', '²').replace('^{3}', '³')}  ·  ${mode === 0 ? `Newton ab x0 = ${F.x0}` : `Bisektion ab [${F.a}; ${F.b}]`}`, role: 'base' });
    rows.forEach((r, i) => shapes.push({ type: 'label', x: W / 2, y: 262 + i * 18, text: r, role: i === rows.length - 1 ? 'result' : 'muted' }));
    return { width: W, height: 270 + rows.length * 18, shapes };
  },
};

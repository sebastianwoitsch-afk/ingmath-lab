/**
 * Lab „Sinus“: f(x) = a·sin(b(x − c)) + d mit Einheitskreis daneben. Der Punkt auf dem Kreis gehört
 * zum Winkel t; seine Höhe sin t ist zugleich die Höhe der Grundkurve bei x = t. Periode und
 * Mittellinie sind markiert.
 */
import { parseLatex } from '@core/cas/adapter/latex-parser';
import type { LabModel, LabShape } from '@core/plugin/lab';
import { asLatex } from '@core/math/types';
import { FN, fnLab, fnSkill } from '../ids';
import { matches, rhsOf } from './shared';

type K = 'a' | 'b' | 'c' | 'd' | 't';

const piFrac = (q: number): string => {
  // q in Vielfachen von π/4
  if (q === 0) return '0';
  const sign = q < 0 ? '-' : '';
  const n = Math.abs(q);
  const g = n % 4 === 0 ? 4 : n % 2 === 0 ? 2 : 1;
  const num = n / g;
  const den = 4 / g;
  const top = num === 1 ? '\\pi' : `${num}\\pi`;
  return den === 1 ? `${sign}${top}` : `${sign}\\frac{${top}}{${den}}`;
};
const gcd = (x: number, y: number): number => (y === 0 ? Math.abs(x) : gcd(y, x % y));
/** (n/m)·π als Text: π/3, 2π, 0 … */
const piOf = (n: number, m: number): string => {
  if (n === 0) return '0';
  const g = gcd(n, m);
  const p = n / g;
  const q = m / g;
  return `${p === 1 ? '' : p}π${q === 1 ? '' : `/${q}`}`;
};

function sineLatex(a: number, b: number, cq: number, d: number): string {
  const inner = cq === 0 ? 'x' : `x${cq > 0 ? '-' : '+'}${piFrac(Math.abs(cq))}`;
  const arg = b === 1 ? inner : cq === 0 ? `${b}x` : `${b}\\left(${inner}\\right)`;
  const pre = a === 1 ? '' : a === -1 ? '-' : `${a}\\cdot `;
  return `${pre}\\sin\\left(${arg}\\right)${d === 0 ? '' : d > 0 ? `+${d}` : d}`;
}

export const sineLab: LabModel<K> = {
  id: fnLab('sine'),
  moduleId: FN,
  title: 'Sinus',
  skills: [fnSkill('sinusoid'), fnSkill('trig-basics')],
  params: [
    { key: 'a', label: 'a (Amplitude)', min: -3, max: 3, step: 1, initial: 2 },
    { key: 'b', label: 'b', min: 1, max: 4, step: 1, initial: 2 },
    { key: 'c', label: 'c (in π/4)', min: -4, max: 4, step: 1, initial: 1 },
    { key: 'd', label: 'd (Mittellinie)', min: -2, max: 2, step: 1, initial: 0 },
    { key: 't', label: 'Winkel t (in π/6)', min: 0, max: 12, step: 1, initial: 2 },
  ],
  toTerm: ({ a, b, c, d }) => parseLatex(`y=${sineLatex(a === 0 ? 1 : a, b, c, d)}`),
  fromTerm(ast) {
    const term = rhsOf(ast);
    for (let b = 1; b <= 4; b++)
      for (const c of [0, 1, -1, 2, -2, 3, -3, 4, -4])
        for (const a of [1, 2, 3, -1, -2, -3])
          for (let d = -2; d <= 2; d++) if (matches(term, (x) => a * Math.sin(b * (x - (c * Math.PI) / 4)) + d)) return { a, b, c, d, t: 2 };
    return null;
  },
  scene({ a, b, c, d, t }) {
    const aa = a === 0 ? 1 : a;
    const cx = (c * Math.PI) / 4;
    const p = (2 * Math.PI) / b;
    // Einheitskreis als Formen (links), Winkel t
    const R = 36;
    const ox = 50;
    const oy = 46;
    const ang = (t * Math.PI) / 6;
    const shapes: LabShape[] = [
      { type: 'segment', x1: ox - R - 6, y1: oy, x2: ox + R + 6, y2: oy, role: 'muted' },
      { type: 'segment', x1: ox, y1: oy - R - 6, x2: ox, y2: oy + R + 6, role: 'muted' },
    ];
    for (let i = 0; i < 48; i++) {
      const u = (i / 48) * 2 * Math.PI;
      const v = ((i + 1) / 48) * 2 * Math.PI;
      shapes.push({ type: 'segment', x1: ox + R * Math.cos(u), y1: oy - R * Math.sin(u), x2: ox + R * Math.cos(v), y2: oy - R * Math.sin(v), role: 'base' });
    }
    const px = ox + R * Math.cos(ang);
    const py = oy - R * Math.sin(ang);
    shapes.push({ type: 'segment', x1: ox, y1: oy, x2: px, y2: py, role: 'factor-a' });
    shapes.push({ type: 'segment', x1: px, y1: oy, x2: px, y2: py, role: 'result' });
    shapes.push({ type: 'rect', x: px - 3, y: py - 3, w: 6, h: 6, role: 'result' });
    const sinT = Math.sin(ang);
    const fmt = (v: number) => (Math.abs(v - Math.round(v)) < 1e-9 ? String(Math.round(v)) : v.toFixed(3).replace('.', ','));
    shapes.push({ type: 'label', x: 250, y: 22, text: `t = ${piOf(t, 6)}`, role: 'factor-a' });
    shapes.push({ type: 'label', x: 250, y: 44, text: `sin t ${Math.abs(sinT * 2 - Math.round(sinT * 2)) < 1e-9 ? '=' : '≈'} ${fmt(sinT)} (Höhe des Punkts)`, role: 'result' });
    shapes.push({ type: 'label', x: 250, y: 66, text: `Periode 2π/${b} = ${piOf(2, b)}`, role: 'exponent' });
    shapes.push({ type: 'label', x: 250, y: 88, text: `|a| = ${Math.abs(aa)} · y = ${d} · c = ${c === 0 ? '0' : `${c > 0 ? '' : '−'}${piOf(Math.abs(c), 4)}`}`, role: 'muted' });
    return {
      width: 360,
      height: 100,
      shapes,
      plot: {
        curves: [
          { latex: asLatex('\\sin\\left(x\\right)'), tone: 'ghost', label: 'sin x' },
          { latex: asLatex(sineLatex(aa, b, c, d)), tone: 'main', label: 'f' },
          { latex: asLatex(String(d)), tone: 'ghost', dashed: true, label: 'Mittellinie' },
        ],
        x: [-Math.PI / 2, 2 * Math.PI],
        y: [d - Math.abs(aa) - 1, d + Math.abs(aa) + 1],
        piAxis: true,
        points: [
          { x: ang <= 2 * Math.PI ? ang : 0, y: sinT, label: 't' },
          { x: cx, y: d, label: 'Start' },
          ...(cx + p <= 2 * Math.PI ? [{ x: cx + p, y: d, label: 'p' }] : []),
        ],
      },
    };
  },
};

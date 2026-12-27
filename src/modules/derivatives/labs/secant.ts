/** Lab „Aus der Sekante wird die Tangente“: Der zweite Punkt rückt heran, die Gerade kippt in die Tangente. */
import { parseLatex } from '@core/cas/adapter/latex-parser';
import type { LabModel } from '@core/plugin/lab';
import { asLatex } from '@core/math/types';
import { DF, dfLab, dfSkill } from '../ids';

type K = 'f' | 'a' | 'h';
const de = (v: number): string => (Math.round(v * 1000) / 1000).toLocaleString('de-DE', { maximumFractionDigits: 3 }).replace('-', '−');
const tex = (v: number): string => String(Math.round(v * 1000) / 1000).replace('.', '{,}');
const F = [
  { name: 'x²', tex: 'x^2', y: [-2, 10] as const, f: (x: number) => x * x, d: (x: number) => 2 * x },
  { name: 'x³ : 3', tex: '\\frac{x^3}{3}', y: [-9, 9] as const, f: (x: number) => x ** 3 / 3, d: (x: number) => x * x },
  { name: 'sin x', tex: '\\sin(x)', y: [-2, 2] as const, f: Math.sin, d: Math.cos },
];
export const secantSlope = (i: number, a: number, h: number): number => (Math.abs(h) < 1e-9 ? F[i]!.d(a) : (F[i]!.f(a + h) - F[i]!.f(a)) / h);

export const secantLab: LabModel<K> = {
  id: dfLab('secant'),
  moduleId: DF,
  title: 'Aus der Sekante wird die Tangente',
  decimals: true,
  fixedFormula: true,
  skills: [dfSkill('rate'), dfSkill('tangent')],
  params: [
    { key: 'f', label: 'Kurve (0: x², 1: x³ : 3, 2: sin x)', min: 0, max: 2, step: 1, initial: 0 },
    { key: 'a', label: 'fester Punkt bei x =', min: -2, max: 2, step: 0.5, initial: 1 },
    { key: 'h', label: 'Abstand h zum zweiten Punkt', min: 0, max: 2, step: 0.1, initial: 1 },
  ],
  toTerm({ f, a, h }) {
    const i = Math.round(f);
    const m = secantSlope(i, a, Math.round(h * 10) / 10);
    const b = F[i]!.f(a) - m * a;
    return parseLatex(`y=${tex(m)}\\cdot x${b < 0 ? '-' : '+'}${tex(Math.abs(b))}`);
  },
  fromTerm: () => null,
  scene({ f, a, h: h0 }) {
    const i = Math.round(f);
    const g = F[i]!;
    const h = Math.round(h0 * 10) / 10;
    const m = secantSlope(i, a, h);
    const b = g.f(a) - m * a;
    const line = `${tex(m)}\\cdot x${b < 0 ? '-' : '+'}${tex(Math.abs(b))}`;
    return {
      width: 360,
      height: 54,
      shapes: [
        { type: 'label', x: 180, y: 14, text: h ? `Steigung zwischen den Punkten: ${de(m)}` : `Steigung genau bei x = ${de(a)}: ${de(m)}`, role: 'result' },
        { type: 'label', x: 180, y: 36, text: h ? `Schieb h gegen 0: Es läuft auf ${de(g.d(a))} zu` : 'Die Gerade berührt nur noch: Das ist die Tangente', role: 'muted' },
      ],
      plot: {
        curves: [{ latex: asLatex(g.tex), tone: 'main', label: 'f' }, { latex: asLatex(line), tone: 'second', label: h ? 'Sekante' : 'Tangente' }],
        x: [-4, 4],
        y: g.y,
        points: [{ x: a, y: g.f(a) }, ...(h ? [{ x: a + h, y: g.f(a + h) }] : [])],
      },
    };
  },
};

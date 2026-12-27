/** Lab „Näher heran mit Taylor“: Mit jedem Grad schmiegt sich das Polynom länger an die Kurve. */
import { parseLatex } from '@core/cas/adapter/latex-parser';
import type { LabModel } from '@core/plugin/lab';
import { asLatex } from '@core/math/types';
import { DF, dfLab, dfSkill } from '../ids';

type K = 'f' | 'n' | 'x';
const de = (v: number, digits = 3): string => v.toLocaleString('de-DE', { maximumFractionDigits: digits }).replace('-', '−');
const fact = (n: number): number => (n <= 1 ? 1 : n * fact(n - 1));
const F = [
  { tex: '\\sin(x)', y: [-2.5, 2.5] as const, f: Math.sin, c: (k: number) => [0, 1, 0, -1][k % 4]! / fact(k), nom: (k: number) => [0, 1, 0, -1][k % 4]!, den: fact },
  { tex: '\\cos(x)', y: [-2.5, 2.5] as const, f: Math.cos, c: (k: number) => [1, 0, -1, 0][k % 4]! / fact(k), nom: (k: number) => [1, 0, -1, 0][k % 4]!, den: fact },
  { tex: 'e^x', y: [-1, 8] as const, f: Math.exp, c: (k: number) => 1 / fact(k), nom: () => 1, den: fact },
];
/** Taylorpolynom vom Grad n an der Stelle 0. */
export const taylorAt = (i: number, n: number, x: number): number => Array.from({ length: n + 1 }, (_, k) => F[i]!.c(k) * x ** k).reduce((a, b) => a + b, 0);
export function taylorTex(i: number, n: number): string {
  let s = '';
  for (let k = 0; k <= n; k++) {
    const a = F[i]!.nom(k);
    if (!a) continue;
    const p = k === 0 ? '1' : k === 1 ? 'x' : `\\frac{x^${k}}{${F[i]!.den(k)}}`;
    s += `${a < 0 ? '-' : s ? '+' : ''}${p}`;
  }
  return s || '0';
}

export const taylorLab: LabModel<K> = {
  id: dfLab('taylor'),
  moduleId: DF,
  title: 'Näher heran mit Taylor',
  decimals: true,
  fixedFormula: true,
  skills: [dfSkill('taylor'), dfSkill('taylor-error')],
  params: [
    { key: 'f', label: 'Kurve (0: sin x, 1: cos x, 2: e hoch x)', min: 0, max: 2, step: 1, initial: 1 },
    { key: 'n', label: 'Grad des Polynoms', min: 0, max: 8, step: 1, initial: 2 },
    { key: 'x', label: 'Vergleichen bei x =', min: -4, max: 4, step: 0.5, initial: 1 },
  ],
  toTerm: ({ f, n }) => parseLatex(`T=${taylorTex(Math.round(f), Math.round(n))}`),
  fromTerm: () => null,
  scene({ f, n: n0, x }) {
    const [i, n] = [Math.round(f), Math.round(n0)];
    const [a, b] = [F[i]!.f(x), taylorAt(i, n, x)];
    const gap = Math.abs(a - b);
    return {
      width: 360,
      height: 54,
      shapes: [
        { type: 'label', x: 180, y: 14, text: `bei x = ${de(x)}: Kurve ${de(a)}, Polynom ${de(b)}`, role: 'result' },
        { type: 'label', x: 180, y: 36, text: gap < 0.0005 ? 'Abstand kleiner als 0,0005' : `Abstand ${de(gap)}. Erhöh den Grad oder geh näher an 0.`, role: 'muted' },
      ],
      plot: {
        curves: [{ latex: asLatex(F[i]!.tex), tone: 'main', label: 'f' }, { latex: asLatex(taylorTex(i, n)), tone: 'second', label: `Grad ${n}` }],
        x: [-5, 5],
        y: F[i]!.y,
        points: [{ x, y: a }, ...(b >= F[i]!.y[0] && b <= F[i]!.y[1] && gap > 0.05 ? [{ x, y: b }] : [])],
      },
    };
  },
};

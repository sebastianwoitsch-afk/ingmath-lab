/** Lab „Fläche aus immer schmaleren Streifen“: Rechtecke unter der Kurve, ihre Summe läuft auf das Integral zu. */
import { parseLatex } from '@core/cas/adapter/latex-parser';
import type { LabModel } from '@core/plugin/lab';
import { asLatex } from '@core/math/types';
import { IT, itLab, itSkill } from '../ids';

type K = 'f' | 'b' | 'n';
const de = (v: number, d = 3): string => (Math.round(v * 10 ** d) / 10 ** d + 0).toLocaleString('de-DE', { maximumFractionDigits: d }).replace('-', '−');
const CURVES = [
  { name: 'x²', tex: 'x^2', a: 0, y: [-1, 17] as const, f: (x: number) => x * x, F: (x: number) => x ** 3 / 3 },
  { name: '4 − x²', tex: '4-x^2', a: 0, y: [-13, 5] as const, f: (x: number) => 4 - x * x, F: (x: number) => 4 * x - x ** 3 / 3 },
  { name: '2 sin x', tex: '2\\sin(x)', a: 0, y: [-2.5, 2.5] as const, f: (x: number) => 2 * Math.sin(x), F: (x: number) => -2 * Math.cos(x) },
];
/** Streifenzahl je Reglerstellung. */
const COUNT = [2, 4, 8, 16, 32, 64] as const;
export const stripSum = (i: number, b: number, n: number): number => {
  const c = CURVES[i]!;
  const w = (b - c.a) / n;
  return Array.from({ length: n }, (_, k) => c.f(c.a + (k + 0.5) * w) * w).reduce((s, x) => s + x, 0);
};
export const exactArea = (i: number, b: number): number => CURVES[i]!.F(b) - CURVES[i]!.F(CURVES[i]!.a);

export const stripsLab: LabModel<K> = {
  id: itLab('strips'),
  moduleId: IT,
  title: 'Fläche aus immer schmaleren Streifen',
  decimals: true,
  fixedFormula: true,
  skills: [itSkill('definite'), itSkill('area')],
  params: [
    { key: 'f', label: 'Kurve (0: x², 1: 4 − x², 2: 2 sin x)', min: 0, max: 2, step: 1, initial: 0 },
    { key: 'b', label: 'obere Grenze b', min: 1, max: 4, step: 0.5, initial: 3 },
    { key: 'n', label: 'Streifen halbieren (0: 2 Streifen, 5: 64)', min: 0, max: 5, step: 1, initial: 1 },
  ],
  toTerm: ({ f, b }) => parseLatex(`\\int_0^{${String(b).replace('.', '{,}')}}(${CURVES[Math.round(f)]!.tex})\\,dx`),
  fromTerm: () => null,
  scene({ f, b, n: step }) {
    const i = Math.round(f);
    const c = CURVES[i]!;
    const n = COUNT[Math.round(step)]!;
    const w = (b - c.a) / n;
    const mid = Array.from({ length: n }, (_, k) => c.a + (k + 0.5) * w);
    const [sum, exact] = [stripSum(i, b, n), exactArea(i, b)];
    const below = mid.some((x) => c.f(x) < 0);
    return {
      width: 360,
      height: 54,
      shapes: [
        { type: 'label', x: 180, y: 14, text: `${n} Streifen: ${de(sum)}, genau: ${de(exact)}`, role: 'result' },
        { type: 'label', x: 180, y: 36, text: below ? 'Rote Streifen liegen unter der Achse und zählen negativ' : `Noch ${de(Math.abs(exact - sum))} daneben. Doppelt so viele Streifen: nur ein Viertel davon`, role: 'muted' },
      ],
      plot: {
        curves: [{ latex: asLatex(c.tex), tone: 'main', label: 'f' }],
        x: [-0.5, 4.5],
        y: c.y,
        xStep: 1,
        bareY: false,
        bars: mid.map((x) => ({ x, h: c.f(x), w })),
      },
    };
  },
};

/**
 * Lab „Wachstum“: exponentiell a·e^{kt}, beschränkt S − (S − a)e^{−kt} und logistisch S/(1 + b e^{−kt})
 * im Vergleich. Markiert: Schranke S und – beim exponentiellen Modell – die Verdopplungszeit ln 2 / k.
 */
import { numR } from '@core/math/ast';
import { toLatex } from '@core/math/latex';
import { rat } from '@core/math/rational';
import { parseLatex } from '@core/cas/adapter/latex-parser';
import type { LabModel } from '@core/plugin/lab';
import { asLatex } from '@core/math/types';
import { FN, fnLab, fnSkill } from '../ids';
import { matches, rhsOf } from './shared';

type K = 'model' | 'a' | 'k' | 'S';

const kTex = (k: number) => String(k).replace('.', '{,}');
const fmt = (v: number) => (Number.isInteger(v) ? String(v) : v.toFixed(2).replace('.', ','));
const MODELS = ['exponentiell', 'beschränkt', 'logistisch'] as const;

function curve(model: number, a: number, k: number, S: number, v = 'x'): string {
  if (model === 0) return `${a === 1 ? '' : `${a}\\cdot `}e^{${kTex(k)}${v}}`;
  if (model === 1) return `${S}-${S - a}\\cdot e^{-${kTex(k)}${v}}`;
  const b = toLatex(numR(rat(S - a, a)));
  return `\\frac{${S}}{1+${b}\\cdot e^{-${kTex(k)}${v}}}`;
}
function value(model: number, a: number, k: number, S: number, t: number): number {
  if (model === 0) return a * Math.exp(k * t);
  if (model === 1) return S - (S - a) * Math.exp(-k * t);
  return S / (1 + (S / a - 1) * Math.exp(-k * t));
}

export const growthLab: LabModel<K> = {
  id: fnLab('growth'),
  moduleId: FN,
  title: 'Wachstum',
  decimals: true,
  skills: [fnSkill('growth'), fnSkill('bounded-growth'), fnSkill('exp')],
  params: [
    { key: 'model', label: 'Modell (0 exponentiell, 1 beschränkt, 2 logistisch)', min: 0, max: 2, step: 1, initial: 0 },
    { key: 'a', label: 'Anfangswert f(0)', min: 1, max: 9, step: 1, initial: 1 },
    { key: 'k', label: 'k', min: 0.1, max: 1, step: 0.1, initial: 0.3 },
    { key: 'S', label: 'Schranke S', min: 10, max: 20, step: 1, initial: 15 },
  ],
  toTerm: ({ model, a, k, S }) => parseLatex(`y=${curve(Math.round(model), a, Math.round(k * 10) / 10, S)}`),
  fromTerm(ast) {
    const term = rhsOf(ast);
    for (let model = 0; model <= 2; model++)
      for (let a = 1; a <= 9; a++)
        for (let ki = 1; ki <= 10; ki++)
          for (let S = 10; S <= 20; S++) {
            const k = ki / 10;
            if (matches(term, (x) => value(model, a, k, S, x))) return { model, a, k, S };
            if (model === 0) break; // S spielt keine Rolle
          }
    return null;
  },
  scene({ model, a, k, S }) {
    const md = Math.round(model);
    const kk = Math.round(k * 10) / 10;
    const T = Math.log(2) / kk;
    const text =
      md === 0
        ? `Verdopplungszeit ln 2 / k ≈ ${fmt(T)} – von ${a} auf ${2 * a} auf ${4 * a} …`
        : md === 1
          ? `Zunahme ∝ Abstand zur Schranke: am Anfang ${fmt(kk * (S - a))} pro Zeiteinheit, dann immer weniger`
          : `S-Kurve: am steilsten bei f = S/2 = ${fmt(S / 2)}`;
    const half = md === 2 ? Math.log(S / a - 1) / kk : undefined;
    return {
      width: 360,
      height: 54,
      shapes: [
        { type: 'label', x: 180, y: 14, text: `${MODELS[md]}`, role: 'factor-a' },
        { type: 'label', x: 180, y: 36, text, role: 'result' },
      ],
      plot: {
        curves: [{ latex: asLatex(curve(md, a, kk, S)), tone: 'main', label: 'f' }],
        x: [0, 15],
        y: [0, md === 0 ? Math.max(20, 2 * a + 2) : S + 3],
        ...(md === 0 ? {} : { asymptotes: [{ kind: 'h' as const, at: S }] }),
        points:
          md === 0
            ? [
                { x: 0, y: a, label: `${a}` },
                ...(T <= 15 && 2 * a <= 20 ? [{ x: T, y: 2 * a, label: '2a' }] : []),
              ]
            : half !== undefined && half > 0 && half < 15
              ? [{ x: half, y: S / 2, label: 'S/2' }]
              : [{ x: 0, y: a, label: `${a}` }],
      },
    };
  },
};

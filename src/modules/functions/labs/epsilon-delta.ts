/**
 * Lab „ε-δ“: f(x) = m·x + t an der Stelle x₀. Um f(x₀) liegt das ε-Band, um x₀ das δ-Band mit
 * δ = ε/|m|. Der Graph verlässt das Rechteck nur oben/unten am Rand – genau dann passt δ.
 */
import { parseLatex } from '@core/cas/adapter/latex-parser';
import type { LabModel } from '@core/plugin/lab';
import { asLatex } from '@core/math/types';
import { FN, fnLab, fnSkill } from '../ids';
import { matches, rhsOf } from './shared';

type K = 'm' | 't' | 'x0' | 'eps' | 'delta';

const fmt = (v: number) => (Math.abs(v - Math.round(v)) < 1e-9 ? String(Math.round(v)) : v.toFixed(2).replace('.', ','));

export const epsilonDeltaLab: LabModel<K> = {
  id: fnLab('epsilon-delta'),
  moduleId: FN,
  title: 'ε-δ',
  skills: [fnSkill('epsilon-delta'), fnSkill('continuity')],
  params: [
    { key: 'm', label: 'Steigung m', min: 1, max: 5, step: 1, initial: 2 },
    { key: 't', label: 't', min: -3, max: 3, step: 1, initial: 1 },
    { key: 'x0', label: 'x₀', min: -2, max: 2, step: 1, initial: 1 },
    { key: 'eps', label: 'ε', min: 0.25, max: 2, step: 0.25, initial: 1 },
    { key: 'delta', label: 'dein δ', min: 0.05, max: 1.5, step: 0.05, initial: 0.8 },
  ],
  toTerm: ({ m, t }) => parseLatex(`y=${m === 1 ? '' : m}x${t === 0 ? '' : t > 0 ? `+${t}` : t}`),
  fromTerm(ast) {
    const term = rhsOf(ast);
    for (let m = 1; m <= 5; m++) for (let t = -3; t <= 3; t++) if (matches(term, (x) => m * x + t)) return { m, t, x0: 1, eps: 1, delta: 0.8 };
    return null;
  },
  scene({ m, t, x0, eps, delta }) {
    const y0 = m * x0 + t;
    const need = eps / m;
    const ok = delta <= need + 1e-9;
    const lo = x0 - delta;
    const hi = x0 + delta;
    return {
      width: 360,
      height: 44,
      shapes: [
        { type: 'label', x: 180, y: 14, text: `nötig: δ ≤ ε/m = ${fmt(eps)}/${m} = ${fmt(need)}`, role: 'exponent' },
        { type: 'label', x: 180, y: 34, text: ok ? `δ = ${fmt(delta)} passt: |f(x) − ${fmt(y0)}| < ${m}·δ ≤ ε` : `δ = ${fmt(delta)} ist zu groß: am Rand weicht f um ${fmt(m * delta)} > ε ab`, role: ok ? 'result' : 'factor-b' },
      ],
      plot: {
        curves: [
          { latex: asLatex(`${m}x${t === 0 ? '' : t > 0 ? `+${t}` : t}`), tone: 'main', label: 'f' },
          { latex: asLatex(String(y0 + eps)), tone: 'ghost', dashed: true, label: 'f(x₀) + ε' },
          { latex: asLatex(String(y0 - eps)), tone: 'ghost', dashed: true, label: 'f(x₀) − ε' },
          { latex: asLatex(`${m}x${t === 0 ? '' : t > 0 ? `+${t}` : t}`), tone: ok ? 'second' : 'third', from: lo, to: hi, label: 'x ∈ ]x₀ − δ; x₀ + δ[' },
        ],
        x: [x0 - 2.5, x0 + 2.5],
        y: [y0 - 3, y0 + 3],
        asymptotes: [
          { kind: 'v', at: lo },
          { kind: 'v', at: hi },
        ],
        points: [{ x: x0, y: y0, label: 'P' }],
      },
    };
  },
};

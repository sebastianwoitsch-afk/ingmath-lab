/**
 * Lab „Umkehrfunktion“: f und f⁻¹ als Spiegelbilder an y = x. Ein Punkt P(t | f(t)) und sein
 * Bild P'(f(t) | t) machen die Vertauschung von x und y sichtbar. Parabeln werden rechts vom
 * Scheitel eingeschränkt.
 */
import type { LabModel } from '@core/plugin/lab';
import { asLatex } from '@core/math/types';
import { FN, fnLab, fnSkill } from '../ids';
import { matches, rhsOf } from './shared';
import { parseLatex } from '@core/cas/adapter/latex-parser';

type K = 'f' | 'k' | 't';

interface Pair {
  readonly name: string;
  readonly f: (k: number) => string;
  readonly inv: (k: number) => string;
  readonly num: (k: number) => (x: number) => number;
  readonly invNum: (k: number) => (x: number) => number;
  /** Definitionsbereich von f (für die Einschränkung). */
  readonly from?: (k: number) => number;
  readonly invFrom?: (k: number) => number;
}

const sg = (k: number) => (k === 0 ? '' : k > 0 ? `+${k}` : `${k}`);
const sh = (k: number) => (k === 0 ? 'x' : k > 0 ? `x-${k}` : `x+${-k}`);

const PAIRS: readonly Pair[] = [
  { name: 'linear 2x + k', f: (k) => `2x${sg(k)}`, inv: (k) => `\\frac{${sh(k)}}{2}`, num: (k) => (x) => 2 * x + k, invNum: (k) => (x) => (x - k) / 2 },
  { name: 'Parabel x² + k (x ≥ 0)', f: (k) => `x^2${sg(k)}`, inv: (k) => `\\sqrt{${sh(k)}}`, num: (k) => (x) => (x >= 0 ? x * x + k : NaN), invNum: (k) => (x) => (x >= k ? Math.sqrt(x - k) : NaN), from: () => 0, invFrom: (k) => k },
  { name: 'eˣ + k', f: (k) => `e^{x}${sg(k)}`, inv: (k) => `\\ln\\left(${sh(k)}\\right)`, num: (k) => (x) => Math.exp(x) + k, invNum: (k) => (x) => (x > k ? Math.log(x - k) : NaN) },
  { name: 'x³ + k', f: (k) => `x^3${sg(k)}`, inv: (k) => `\\sqrt[3]{${sh(k)}}`, num: (k) => (x) => x ** 3 + k, invNum: (k) => (x) => Math.cbrt(x - k) },
];

const pair = (i: number) => PAIRS[Math.max(0, Math.min(PAIRS.length - 1, Math.round(i)))]!;
const fmt = (v: number) => (Number.isInteger(v) ? String(v) : v.toFixed(2).replace('.', ','));

export const inverseLab: LabModel<K> = {
  id: fnLab('inverse'),
  moduleId: FN,
  title: 'Umkehrfunktion',
  skills: [fnSkill('inverse')],
  params: [
    { key: 'f', label: 'f (0 linear, 1 Parabel, 2 eˣ, 3 x³)', min: 0, max: PAIRS.length - 1, step: 1, initial: 1 },
    { key: 'k', label: 'k', min: -3, max: 3, step: 1, initial: -2 },
    { key: 't', label: 'Punkt t', min: -2, max: 2, step: 0.5, initial: 1.5 },
  ],
  toTerm: ({ f, k }) => parseLatex(`y=${pair(f).inv(k)}`),
  fromTerm(ast) {
    const term = rhsOf(ast);
    for (let i = 0; i < PAIRS.length; i++)
      for (let k = -3; k <= 3; k++) {
        const p = PAIRS[i]!;
        if (matches(term, p.invNum(k))) return { f: i, k, t: 1.5 };
      }
    return null;
  },
  scene({ f, k, t }) {
    const p = pair(f);
    const tt = p.from ? Math.max(p.from(k), t) : t;
    const y = p.num(k)(tt);
    const ok = Number.isFinite(y) && Math.abs(y) <= 7;
    return {
      width: 360,
      height: 60,
      shapes: [
        { type: 'label', x: 180, y: 20, text: "f und f⁻¹ liegen spiegelbildlich zu y = x", role: 'muted' },
        { type: 'label', x: 180, y: 44, text: ok ? `P(${fmt(tt)} | ${fmt(y)}) ↦ P'(${fmt(y)} | ${fmt(tt)}): x und y getauscht` : 'Punkt außerhalb des Bildes', role: 'result' },
      ],
      plot: {
        curves: [
          { latex: asLatex('x'), tone: 'ghost', dashed: true, label: 'y = x' },
          { latex: asLatex(p.f(k)), tone: 'main', label: 'f', ...(p.from ? { from: p.from(k) } : {}) },
          { latex: asLatex(p.inv(k)), tone: 'second', label: 'f⁻¹', ...(p.invFrom ? { from: p.invFrom(k) } : {}) },
        ],
        x: [-6, 6],
        y: [-6, 6],
        points: ok
          ? [
              { x: tt, y, label: 'P' },
              { x: y, y: tt, label: "P'" },
            ]
          : [],
      },
    };
  },
};

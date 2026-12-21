/**
 * Lab „Rationale Funktionen“: f(x) = k·(x − a)(x − h)/((x − c)(x − h)) mit Nullstelle a, Pol c und
 * zuschaltbarer hebbarer Lücke h. Markiert: senkrechte und waagerechte Asymptote, das Loch und die
 * einseitigen Grenzwerte am Pol.
 */
import { parseLatex } from '@core/cas/adapter/latex-parser';
import type { LabModel } from '@core/plugin/lab';
import { asLatex } from '@core/math/types';
import { FN, fnLab, fnSkill } from '../ids';
import { matches, rhsOf } from './shared';
import { evalFloat } from '@core/math/evaluate';

type K = 'k' | 'a' | 'c' | 'h';

const fac = (r: number) => (r === 0 ? 'x' : `\\left(x${r > 0 ? '-' : '+'}${Math.abs(r)}\\right)`);
const pre = (k: number) => (k === 1 ? '' : k === -1 ? '-' : `${k}`);

function latexOf(k: number, a: number, c: number, h: number, hole: boolean): string {
  return hole ? `\\frac{${pre(k)}${fac(a)}${fac(h)}}{${fac(c)}${fac(h)}}` : `\\frac{${pre(k)}${fac(a)}}{${fac(c)}}`;
}

export const rationalLab: LabModel<K> = {
  id: fnLab('rational'),
  moduleId: FN,
  title: 'Rationale Funktionen',
  skills: [fnSkill('rational'), fnSkill('limits'), fnSkill('continuity')],
  params: [
    { key: 'k', label: 'k (Asymptote y = k)', min: -3, max: 3, step: 1, initial: 1 },
    { key: 'a', label: 'Nullstelle a', min: -4, max: 4, step: 1, initial: -2 },
    { key: 'c', label: 'Pol c', min: -4, max: 4, step: 1, initial: 1 },
    { key: 'h', label: 'Lücke h (gleich c: keine)', min: -4, max: 4, step: 1, initial: 3 },
  ],
  toTerm: ({ k, a, c, h }) => parseLatex(`y=${latexOf(k === 0 ? 1 : k, a, c, h, h !== c && h !== a)}`),
  fromTerm(ast) {
    const term = rhsOf(ast);
    for (const k of [1, 2, 3, -1, -2, -3])
      for (let a = -4; a <= 4; a++)
        for (let c = -4; c <= 4; c++) {
          if (a === c) continue;
          if (!matches(term, (x) => (k * (x - a)) / (x - c))) continue;
          // Lücke: Stelle ≠ c, an der der eingegebene Term nicht definiert ist
          for (let h = -4; h <= 4; h++) {
            if (h === c || h === a) continue;
            const v = evalFloat(term, { x: h });
            if (v === undefined || !Number.isFinite(v)) return { k, a, c, h };
          }
          return { k, a, c, h: c };
        }
    return null;
  },
  scene({ k, a, c, h }) {
    const kk = k === 0 ? 1 : k;
    const hole = h !== c && h !== a;
    const holeY = hole ? (kk * (h - a)) / (h - c) : 0;
    const leftSign = (kk * (c - 0.001 - a)) / (-0.001) > 0 ? '+∞' : '−∞';
    const rightSign = leftSign === '+∞' ? '−∞' : '+∞';
    const fmt = (v: number) => (Number.isInteger(v) ? String(v) : v.toFixed(2).replace('.', ','));
    return {
      width: 360,
      height: 44,
      shapes: [
        { type: 'label', x: 180, y: 14, text: `Pol x = ${c}: links ${leftSign}, rechts ${rightSign} · Asymptote y = ${kk}`, role: 'result' },
        { type: 'label', x: 180, y: 34, text: hole ? `Lücke bei x = ${h}: (x ${h > 0 ? '−' : '+'} ${Math.abs(h)}) kürzt sich, Loch bei (${h} | ${fmt(holeY)})` : `Nullstelle x = ${a}, keine hebbare Lücke`, role: 'muted' },
      ],
      plot: {
        curves: [{ latex: asLatex(latexOf(kk, a, c, h, false)), tone: 'main', label: 'f' }],
        x: [-7, 7],
        y: [-8, 8],
        asymptotes: [
          { kind: 'v', at: c },
          { kind: 'h', at: kk },
        ],
        points: [{ x: a, y: 0, label: 'N' }, ...(hole && Math.abs(holeY) <= 8 ? [{ x: h, y: holeY, label: 'Loch' }] : [])],
      },
    };
  },
};

/**
 * Lab „Transformationen“: g(x) = a·f(b(x − c)) + d mit wählbarer Grundfunktion.
 * Der Ausgangsgraph bleibt blass sichtbar; der markierte Punkt (c | d) zeigt, wohin f's Ursprung wandert.
 */
import type { LabModel } from '@core/plugin/lab';
import { asLatex } from '@core/math/types';
import { FN, fnLab, fnSkill } from '../ids';
import { BASE_FNS, matches, rhsOf, transformedAst, transformedLatex } from './shared';

type K = 'f' | 'a' | 'b' | 'c' | 'd';

const base = (i: number) => BASE_FNS[Math.max(0, Math.min(BASE_FNS.length - 1, Math.round(i)))]!;

export const transformLab: LabModel<K> = {
  id: fnLab('transform'),
  moduleId: FN,
  title: 'Transformationen',
  skills: [fnSkill('transformations'), fnSkill('quadratic')],
  params: [
    { key: 'f', label: 'f (0 x², 1 √x, 2 |x|, 3 eˣ, 4 x³)', min: 0, max: BASE_FNS.length - 1, step: 1, initial: 0 },
    { key: 'a', label: 'a', min: -3, max: 3, step: 1, initial: 1 },
    { key: 'b', label: 'b', min: 1, max: 3, step: 1, initial: 1 },
    { key: 'c', label: 'c', min: -5, max: 5, step: 1, initial: 2 },
    { key: 'd', label: 'd', min: -5, max: 5, step: 1, initial: -1 },
  ],
  toTerm: ({ f, a, b, c, d }) => transformedAst(base(f), a === 0 ? 1 : a, b, c, d),
  fromTerm(ast) {
    const term = rhsOf(ast);
    for (let fi = 0; fi < BASE_FNS.length; fi++) {
      const bf = BASE_FNS[fi]!;
      for (const a of [1, -1, 2, -2, 3, -3])
        for (const b of [1, 2, 3])
          for (let c = -5; c <= 5; c++)
            for (let d = -5; d <= 5; d++) if (matches(term, (x) => a * bf.f(b * (x - c)) + d)) return { f: fi, a, b, c, d };
    }
    return null;
  },
  scene({ f, a, b, c, d }) {
    const bf = base(f);
    const aa = a === 0 ? 1 : a;
    const g = transformedLatex(bf, aa, b, c, d);
    const parts = [
      c !== 0 ? `${Math.abs(c)} nach ${c > 0 ? 'rechts' : 'links'}` : '',
      d !== 0 ? `${Math.abs(d)} nach ${d > 0 ? 'oben' : 'unten'}` : '',
      aa < 0 ? 'an der x-Achse gespiegelt' : '',
      Math.abs(aa) > 1 ? `in y-Richtung ×${Math.abs(aa)}` : '',
      b > 1 ? `in x-Richtung gestaucht (×1/${b})` : '',
    ].filter(Boolean);
    return {
      width: 360,
      height: 40,
      shapes: [{ type: 'label', x: 180, y: 22, text: parts.length ? parts.join(' · ') : 'unverändert: g = f', role: 'result' }],
      plot: {
        curves: [
          { latex: asLatex(transformedLatex(bf, 1, 1, 0, 0)), tone: 'ghost', label: `f(x) = ${bf.label}` },
          { latex: asLatex(g), tone: 'main', label: 'g' },
        ],
        x: [-7, 7],
        y: [-7, 7],
        points: [{ x: c, y: d, label: '(c|d)' }],
      },
    };
  },
};

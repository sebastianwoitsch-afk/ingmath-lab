/** Lab „Richtungsfeld“: Startpunkt verschieben und der Strömung folgen. */
import { parseLatex } from '@core/cas/adapter/latex-parser';
import type { LabModel } from '@core/plugin/lab';
import { asLatex } from '@core/math/types';
import { DG, dgLab, dgSkill } from '../ids';

type K = 'g' | 'y0';
const de = (v: number, d = 2): string => (Math.round(v * 10 ** d) / 10 ** d + 0).toLocaleString('de-DE', { maximumFractionDigits: d }).replace('-', '−');
const EQS = [
  { name: "y′ = −0,5 · (y − 2)", rhs: '-0{,}5(y-2)', text: 'Alle Kurven laufen auf 2 zu, wie Kaffee auf die Raumtemperatur', solution: (c: number) => `2+(${c})\\cdot e^{-0{,}5x}`, start: (y0: number) => y0 - 2, end: (y0: number) => 2 + (y0 - 2) * Math.exp(-3) },
  { name: 'y′ = 0,3 · y', rhs: '0{,}3y', text: 'Wer größer ist, wächst schneller. Nur bei 0 passiert nichts', solution: (c: number) => `(${c})\\cdot e^{0{,}3x}`, start: (y0: number) => y0, end: (y0: number) => y0 * Math.exp(1.8) },
  { name: 'y′ = x − y', rhs: 'x-y', text: 'Alle Kurven schmiegen sich an die Gerade x − 1', solution: (c: number) => `x-1+(${c})\\cdot e^{-x}`, start: (y0: number) => y0 + 1, end: (y0: number) => 5 + (y0 + 1) * Math.exp(-6) },
] as const;
export const fieldEquations = EQS;

export const fieldLab: LabModel<K> = {
  id: dgLab('field'),
  moduleId: DG,
  title: 'Richtungsfeld: Folge der Strömung',
  decimals: true,
  fixedFormula: true,
  skills: [dgSkill('check'), dgSkill('separate'), dgSkill('initial'), dgSkill('apply')],
  params: [
    { key: 'g', label: 'Gleichung (0: Abkühlen, 1: Wachsen, 2: mit Antrieb)', min: 0, max: 2, step: 1, initial: 0 },
    { key: 'y0', label: 'Startwert y(0)', min: -2, max: 6, step: 0.5, initial: 5 },
  ],
  toTerm: ({ g }) => parseLatex(`y'=${EQS[Math.round(g)]!.rhs}`),
  fromTerm: () => null,
  scene({ g, y0 }) {
    const e = EQS[Math.round(g)]!;
    const c = String(e.start(y0)).replace('.', '{,}');
    return {
      width: 360,
      height: 54,
      shapes: [
        { type: 'label', x: 180, y: 14, text: `Start bei ${de(y0)}, bei x = 6 ist y ungefähr ${de(e.end(y0))}`, role: 'result' },
        { type: 'label', x: 180, y: 36, text: e.text, role: 'muted' },
      ],
      plot: { field: asLatex(e.rhs), curves: [{ latex: asLatex(e.solution(c as unknown as number)), tone: 'main', label: 'y', from: 0 }], x: [-0.5, 6.5], y: [-3, 7], xStep: 1, yStep: 1, points: [{ x: 0, y: y0 }] },
    };
  },
};

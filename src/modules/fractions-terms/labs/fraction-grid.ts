/**
 * Lab „Bruchgitter“: (n₁/d₁)·(n₂/d₂) als Anteil eines Quadrats.
 * Zeilen markieren n₁ von d₁, Spalten n₂ von d₂ – die Überlappung sind
 * n₁·n₂ von d₁·d₂ Zellen. Das ist B4 „Zähler mal Zähler, Nenner mal Nenner“.
 */
import { div, isNum, isOp, mul, num } from '@core/math/ast';
import type { ExprNode } from '@core/math/types';
import type { LabModel, LabShape } from '@core/plugin/lab';
import { FR, frLab, frSkill } from '../ids';
import * as Q from '@core/math/rational';

type K = 'n1' | 'd1' | 'n2' | 'd2';
const S = 240;
const O = 40;

function asFraction(e: ExprNode): [number, number] | null {
  if (isNum(e)) return e.value.num >= 0 ? [e.value.num, e.value.den] : null;
  if (isOp(e, 'Divide') && isNum(e.args[0]!) && isNum(e.args[1]!) && e.args[0].value.den === 1 && e.args[1].value.den === 1) return [e.args[0].value.num, e.args[1].value.num];
  return null;
}

export const fractionGridLab: LabModel<K> = {
  id: frLab('fraction-grid'),
  moduleId: FR,
  title: 'Bruchgitter',
  skills: [frSkill('fraction-multiply'), frSkill('fraction-reduce')],
  params: [
    { key: 'n1', label: 'Zähler 1', min: 0, max: 8, step: 1, initial: 2 },
    { key: 'd1', label: 'Nenner 1', min: 1, max: 8, step: 1, initial: 3 },
    { key: 'n2', label: 'Zähler 2', min: 0, max: 8, step: 1, initial: 3 },
    { key: 'd2', label: 'Nenner 2', min: 1, max: 8, step: 1, initial: 4 },
  ],
  toTerm: ({ n1, d1, n2, d2 }) => mul(div(num(Math.min(n1, d1)), num(d1)), div(num(Math.min(n2, d2)), num(d2))),
  fromTerm(ast) {
    if (!isOp(ast, 'Multiply') || ast.args.length !== 2) return null;
    const a = asFraction(ast.args[0]!);
    const b = asFraction(ast.args[1]!);
    if (!a || !b) return null;
    const [n1, d1] = a;
    const [n2, d2] = b;
    const ok = (n: number, d: number) => d >= 1 && d <= 8 && n >= 0 && n <= d;
    return ok(n1, d1) && ok(n2, d2) ? { n1, d1, n2, d2 } : null;
  },
  scene(p) {
    const d1 = p.d1;
    const d2 = p.d2;
    const n1 = Math.min(p.n1, d1);
    const n2 = Math.min(p.n2, d2);
    const ch = S / d1;
    const cw = S / d2;
    const shapes: LabShape[] = [];
    for (let r = 0; r < d1; r++) {
      for (let c = 0; c < d2; c++) {
        const inRow = r < n1;
        const inCol = c < n2;
        const role = inRow && inCol ? 'result' : inRow ? 'factor-a' : inCol ? 'factor-b' : 'muted';
        shapes.push({ type: 'rect', x: O + c * cw, y: O + r * ch, w: cw, h: ch, role });
      }
    }
    shapes.push({ type: 'label', x: O + S / 2, y: O - 14, text: `Spalten: ${n2} von ${d2}`, role: 'factor-b' });
    shapes.push({ type: 'label', x: O + S / 2, y: O + S + 20, text: `Zeilen: ${n1} von ${d1}`, role: 'factor-a' });
    const r = Q.rat(n1 * n2, d1 * d2);
    const reduced = r.den !== d1 * d2 && r.num !== 0 ? ` = ${r.num}/${r.den}` : '';
    shapes.push({
      type: 'label',
      x: O + S / 2,
      y: O + S + 42,
      text: `${n1}/${d1} · ${n2}/${d2} = ${n1 * n2}/${d1 * d2}${reduced}  (${n1 * n2} von ${d1 * d2} Zellen)`,
      role: 'result',
    });
    return { width: S + 2 * O, height: S + O + 54, shapes };
  },
};

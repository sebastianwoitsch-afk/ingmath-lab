/**
 * Lab „Logarithmus zählt Faktoren“: Auf einer Leiter steht über jeder Stufe der Exponent,
 * darunter die Potenz b^j. Der Logarithmus log_b(y) ist die Stufe, auf der y steht (L1).
 * Bidirektional: \log_{2}\left(32\right) → Basis 2, Stufe 5.
 */
import { labId } from '@core/ids';
import { isNum, isOp, num, op } from '@core/math/ast';
import { logExact } from '@core/math/evaluate';
import type { LabModel, LabShape } from '@core/plugin/lab';
import { PR, prSkill } from '../ids';

type K = 'b' | 'k';
const W = 360;
const X0 = 30;
const X1 = 330;
const MAXK = 6;

export const logScaleLab: LabModel<K> = {
  id: labId(PR, 'log-scale'),
  moduleId: PR,
  title: 'Logarithmus zählt Faktoren',
  skills: [prSkill('log-definition'), prSkill('log-laws')],
  params: [
    { key: 'b', label: 'Basis b', min: 2, max: 10, step: 1, initial: 2 },
    { key: 'k', label: 'Exponent k', min: 0, max: MAXK, step: 1, initial: 3 },
  ],
  toTerm: ({ b, k }) => op('Log', num(b ** k), num(b)),
  fromTerm(ast) {
    if (!isOp(ast, 'Log') || !isNum(ast.args[0]!) || !isNum(ast.args[1]!)) return null;
    const y = ast.args[0].value;
    const b = ast.args[1].value;
    if (b.den !== 1 || b.num < 2 || b.num > 10) return null;
    const k = logExact(y, b);
    return typeof k !== 'string' && k.den === 1 && k.num >= 0 && k.num <= MAXK ? { b: b.num, k: k.num } : null;
  },
  scene({ b, k }) {
    const step = (X1 - X0) / MAXK;
    const yAxis = 90;
    const shapes: LabShape[] = [{ type: 'segment', x1: X0 - 10, y1: yAxis, x2: X1 + 10, y2: yAxis, role: 'muted' }];
    for (let j = 0; j <= MAXK; j++) {
      const x = X0 + j * step;
      const on = j === k;
      shapes.push({ type: 'segment', x1: x, y1: yAxis - 6, x2: x, y2: yAxis + 6, role: on ? 'result' : 'muted' });
      shapes.push({ type: 'label', x, y: yAxis - 14, text: String(j), role: on ? 'exponent' : 'muted' });
      const v = b ** j;
      shapes.push({ type: 'label', x, y: yAxis + 24, text: v >= 1e5 ? `${b}^${j}` : String(v), role: on ? 'result' : 'muted' });
      if (j > 0 && j <= k) shapes.push({ type: 'label', x: x - step / 2, y: yAxis + 46, text: `·${b}`, role: 'factor-a' });
    }
    if (k > 0) shapes.push({ type: 'rect', x: X0, y: yAxis - 3, w: k * step, h: 6, role: 'exponent' });
    const y = b ** k;
    shapes.push({ type: 'label', x: W / 2, y: 26, text: `Exponent (Stufe)`, role: 'exponent' });
    shapes.push({ type: 'label', x: W / 2, y: 160, text: `${b}^${k} = ${y}   ⇔   log_${b}(${y}) = ${k}`, role: 'result' });
    shapes.push({ type: 'label', x: W / 2, y: 182, text: `${k} Faktoren ${b} ergeben ${y} – der Logarithmus zählt sie.`, role: 'muted' });
    return { width: W, height: 196, shapes };
  },
};

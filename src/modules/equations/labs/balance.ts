/**
 * Lab „Waage“: a·x + b = c·x + d als Balkenwaage. x-Kisten und Einzelgewichte;
 * dieselbe Operation auf beiden Seiten lässt die Waage im Gleichgewicht (E1, E2).
 */
import { add, isOp, mul, num, op, sym } from '@core/math/ast';
import * as Q from '@core/math/rational';
import type { ExprNode } from '@core/math/types';
import type { LabModel, LabShape } from '@core/plugin/lab';
import { EQ, eqLab, eqSkill } from '../ids';
import { toPoly } from '../rules/poly';

type K = 'a' | 'b' | 'c' | 'd';
const W = 360;

const side = (k: number, n: number): ExprNode => {
  const parts: ExprNode[] = [];
  if (k > 0) parts.push(k === 1 ? sym('x') : mul(num(k), sym('x')));
  if (n > 0 || parts.length === 0) parts.push(num(n));
  return parts.length === 1 ? parts[0]! : add(...parts);
};

export const balanceLab: LabModel<K> = {
  id: eqLab('balance'),
  moduleId: EQ,
  title: 'Waage',
  skills: [eqSkill('linear')],
  params: [
    { key: 'a', label: 'x-Kisten links', min: 0, max: 4, step: 1, initial: 3 },
    { key: 'b', label: 'Gewichte links', min: 0, max: 9, step: 1, initial: 2 },
    { key: 'c', label: 'x-Kisten rechts', min: 0, max: 4, step: 1, initial: 1 },
    { key: 'd', label: 'Gewichte rechts', min: 0, max: 15, step: 1, initial: 8 },
  ],
  toTerm: ({ a, b, c, d }) => op('Equal', side(a, b), side(c, d)),
  fromTerm(ast) {
    if (!isOp(ast, 'Equal')) return null;
    const l = toPoly(ast.args[0]!, 'x');
    const r = toPoly(ast.args[1]!, 'x');
    if (!l || !r || l.length > 2 || r.length > 2) return null;
    const vals = [l[1], l[0], r[1], r[0]].map((v) => v ?? { num: 0, den: 1 });
    if (vals.some((v) => v.den !== 1 || v.num < 0)) return null;
    const [a, b, c, d] = vals.map((v) => v.num) as [number, number, number, number];
    return a <= 4 && b <= 9 && c <= 4 && d <= 15 ? { a, b, c, d } : null;
  },
  scene({ a, b, c, d }) {
    const shapes: LabShape[] = [];
    const y = 120;
    shapes.push({ type: 'segment', x1: W / 2, y1: y, x2: W / 2, y2: y + 70, role: 'muted' });
    shapes.push({ type: 'segment', x1: 30, y1: y, x2: W - 30, y2: y, role: 'base' });
    const pan = (x0: number, k: number, n: number, role: 'factor-a' | 'factor-b') => {
      let x = x0;
      for (let i = 0; i < k; i++) {
        shapes.push({ type: 'rect', x, y: y - 34, w: 26, h: 30, role, label: 'x' });
        x += 30;
      }
      for (let i = 0; i < n; i++) {
        const row = Math.floor(i / 5);
        shapes.push({ type: 'rect', x: x + (i % 5) * 13, y: y - 14 - row * 13, w: 11, h: 11, role: 'muted' });
      }
    };
    pan(40, a, b, 'factor-a');
    pan(W / 2 + 15, c, d, 'factor-b');
    let text: string;
    if (a === c) text = b === d ? 'Für jedes x im Gleichgewicht' : 'Für kein x im Gleichgewicht';
    else {
      const x = Q.rat(d - b, a - c);
      text = `Gleichgewicht für x = ${x.den === 1 ? x.num : `${x.num}/${x.den}`}`;
    }
    shapes.push({ type: 'label', x: W / 2, y: y + 92, text, role: 'result' });
    shapes.push({ type: 'label', x: W / 2, y: 22, text: 'Gleiches auf beiden Seiten wegnehmen: die Waage bleibt im Gleichgewicht', role: 'muted' });
    return { width: W, height: y + 110, shapes };
  },
};

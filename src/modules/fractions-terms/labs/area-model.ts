/**
 * Lab „Flächenmodell“: (x + b)(x + d) als Rechteck aus vier Teilflächen
 * x², b·x, d·x und b·d. Für b = d entsteht das Quadrat der 1. binomischen
 * Formel – mit ZWEI gleichen Rechtecken b·x (das Mittelglied 2bx).
 * Rückrichtung: Auch die ausmultiplizierte Form x² + px + q wird erkannt (Vieta).
 */
import { isOp, mul, num, pow, sym } from '@core/math/ast';
import { expandProduct, polyCoeffs, sumOf } from '@core/math/polynomial';
import * as Q from '@core/math/rational';
import type { ExprNode } from '@core/math/types';
import type { LabModel, LabShape } from '@core/plugin/lab';
import { FR, frLab, frSkill } from '../ids';

type K = 'b' | 'd';
const MAX = 6;
const X = 130; // Länge von x in Pixeln
const U = 18; // eine Einheit
const O = 34; // Rand für Beschriftungen

const lin = (c: number): ExprNode => (c === 0 ? sym('x') : sumOf([sym('x'), num(c)]));

/** Koeffizienten [c0, c1, c2] eines quadratischen Terms – egal ob faktorisiert oder ausmultipliziert. */
function quadratic(ast: ExprNode): number[] | null {
  let e = ast;
  if (isOp(ast, 'Multiply') && ast.args.length === 2) e = sumOf(expandProduct(ast.args[0]!, ast.args[1]!));
  else if (isOp(ast, 'Power')) {
    const [base, ex] = ast.args as [ExprNode, ExprNode];
    if (ex.kind !== 'num' || !Q.eq(ex.value, Q.rat(2))) return null;
    e = sumOf(expandProduct(base, base));
  }
  const cs = polyCoeffs(e, 'x');
  if (!cs || cs.length !== 3 || cs.some((c) => c.den !== 1)) return null;
  return cs.map((c) => c.num);
}

export const areaModelLab: LabModel<K> = {
  id: frLab('area-model'),
  moduleId: FR,
  title: 'Flächenmodell',
  skills: [frSkill('distribute'), frSkill('binomial'), frSkill('factor-vieta'), frSkill('factor-binomial')],
  params: [
    { key: 'b', label: 'b', min: 0, max: MAX, step: 1, initial: 3 },
    { key: 'd', label: 'd', min: 0, max: MAX, step: 1, initial: 2 },
  ],
  toTerm: ({ b, d }) => (b === d ? pow(lin(b), num(2)) : mul(lin(b), lin(d))),
  fromTerm(ast) {
    const cs = quadratic(ast);
    if (!cs || cs[2] !== 1) return null;
    const [q, p] = [cs[0]!, cs[1]!];
    for (let b = 0; b <= MAX; b++) {
      const d = p - b;
      if (d >= b && d <= MAX && b * d === q) return { b, d };
    }
    return null;
  },
  scene({ b, d }) {
    const w = X + b * U;
    const h = X + d * U;
    const shapes: LabShape[] = [
      { type: 'rect', x: O, y: O, w: X, h: X, role: 'muted', label: 'x²' },
      { type: 'label', x: O + X / 2, y: O - 10, text: 'x', role: 'muted' },
      { type: 'label', x: O - 14, y: O + X / 2, text: 'x', role: 'muted' },
    ];
    if (b > 0) {
      shapes.push({ type: 'rect', x: O + X, y: O, w: b * U, h: X, role: 'factor-a', label: `${b}x` });
      shapes.push({ type: 'label', x: O + X + (b * U) / 2, y: O - 10, text: String(b), role: 'factor-a' });
    }
    if (d > 0) {
      shapes.push({ type: 'rect', x: O, y: O + X, w: X, h: d * U, role: 'factor-b', label: `${d}x` });
      shapes.push({ type: 'label', x: O - 14, y: O + X + (d * U) / 2, text: String(d), role: 'factor-b' });
    }
    if (b > 0 && d > 0) {
      shapes.push({ type: 'grid', x: O + X, y: O + X, cols: b, rows: d, cell: U, role: 'cross-term' });
      shapes.push({ type: 'label', x: O + X + (b * U) / 2, y: O + X + d * U + 16, text: String(b * d), role: 'cross-term' });
    }
    const p = b + d;
    const mid = p === 0 ? '' : ` + ${p === 1 ? '' : p}x`;
    const q = b * d === 0 ? '' : ` + ${b * d}`;
    shapes.push({
      type: 'label',
      x: O + w / 2,
      y: O + h + 40,
      text: `Fläche: x²${mid}${q}${b === d && b > 0 ? `  (2·${b}x: zwei gleiche Streifen)` : ''}`,
      role: 'result',
    });
    return { width: Math.max(O + w + 20, 340), height: O + h + 56, shapes };
  },
};

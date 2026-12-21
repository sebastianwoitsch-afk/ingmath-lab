/**
 * Lab „Zahlenstrahl“: |x − a| ? r als Abstand. „<“ heißt zwischen,
 * „>“ heißt außerhalb; ≤/≥ schließen die Ränder ein (gefüllte Punkte).
 */
import { add, isNum, isOp, num, op, sym } from '@core/math/ast';
import type { ExprNode } from '@core/math/types';
import type { LabModel, LabShape } from '@core/plugin/lab';
import { EQ, eqLab, eqSkill } from '../ids';
import { toPoly } from '../rules/poly';

type K = 'a' | 'r' | 'k';
const W = 360;
const OPS = ['Less', 'LessEqual', 'Greater', 'GreaterEqual'] as const;
const SYM = ['<', '≤', '>', '≥'];

const X = (v: number) => 20 + ((v + 10) / 20) * (W - 40);

export const numberLineLab: LabModel<K> = {
  id: eqLab('number-line'),
  moduleId: EQ,
  title: 'Zahlenstrahl',
  skills: [eqSkill('absolute'), eqSkill('ineq-absolute'), eqSkill('ineq-linear')],
  params: [
    { key: 'a', label: 'Mittelpunkt a', min: -6, max: 6, step: 1, initial: 2 },
    { key: 'r', label: 'Abstand r', min: 0, max: 4, step: 1, initial: 3 },
    { key: 'k', label: 'Zeichen: < ≤ > ≥', min: 0, max: 3, step: 1, initial: 1 },
  ],
  toTerm: ({ a, r, k }) => {
    const inner: ExprNode = a === 0 ? sym('x') : add(sym('x'), num(-a));
    return op(OPS[k]!, op('Abs', inner), num(r));
  },
  fromTerm(ast) {
    if (ast.kind !== 'op') return null;
    const k = OPS.indexOf(ast.op as (typeof OPS)[number]);
    const [l, r] = ast.args as [ExprNode, ExprNode];
    if (k < 0 || !isOp(l, 'Abs') || !isNum(r) || r.value.den !== 1) return null;
    const p = toPoly(l.args[0]!, 'x');
    if (!p || p.length !== 2 || p[1]!.num !== 1 || p[1]!.den !== 1 || p[0]!.den !== 1) return null;
    const a = -p[0]!.num;
    return Math.abs(a) <= 6 && r.value.num >= 0 && r.value.num <= 4 ? { a, r: r.value.num, k } : null;
  },
  scene({ a, r, k }) {
    const y = 70;
    const shapes: LabShape[] = [{ type: 'segment', x1: 20, y1: y, x2: W - 20, y2: y, role: 'muted' }];
    for (let v = -10; v <= 10; v += 2) {
      shapes.push({ type: 'segment', x1: X(v), y1: y - 4, x2: X(v), y2: y + 4, role: 'muted' });
      shapes.push({ type: 'label', x: X(v), y: y + 20, text: String(v), role: 'muted' });
    }
    const inside = k <= 1;
    const closed = k === 1 || k === 3;
    if (inside) shapes.push({ type: 'rect', x: X(a - r), y: y - 6, w: X(a + r) - X(a - r), h: 12, role: 'result' });
    else {
      shapes.push({ type: 'rect', x: X(-10), y: y - 6, w: X(a - r) - X(-10), h: 12, role: 'result' });
      shapes.push({ type: 'rect', x: X(a + r), y: y - 6, w: X(10) - X(a + r), h: 12, role: 'result' });
    }
    for (const e of [a - r, a + r]) shapes.push({ type: 'rect', x: X(e) - 6, y: y - 6, w: 12, h: 12, role: closed ? 'factor-a' : 'muted' });
    shapes.push({ type: 'segment', x1: X(a), y1: y - 22, x2: X(a + r), y2: y - 22, role: 'exponent' });
    shapes.push({ type: 'label', x: (X(a) + X(a + r)) / 2, y: y - 28, text: `r = ${r}`, role: 'exponent' });
    shapes.push({ type: 'rect', x: X(a) - 3, y: y - 3, w: 6, h: 6, role: 'factor-b' });
    const lo = a - r;
    const hi = a + r;
    const set = inside
      ? `${closed ? '[' : '('}${lo}, ${hi}${closed ? ']' : ')'}`
      : `(−∞, ${lo}${closed ? ']' : ')'} ∪ ${closed ? '[' : '('}${hi}, ∞)`;
    shapes.push({ type: 'label', x: W / 2, y: y + 48, text: `|x − ${a}| ${SYM[k]} ${r}: ${inside ? 'zwischen' : 'außerhalb'}, L = ${set}`, role: 'result' });
    shapes.push({ type: 'label', x: W / 2, y: 18, text: 'Betrag einer Differenz = Abstand zum Mittelpunkt', role: 'muted' });
    return { width: W, height: y + 64, shapes };
  },
};

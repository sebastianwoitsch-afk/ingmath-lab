/**
 * Lab „Parabel“: y = x² + p x + q. Scheitel bei x = −p/2, Nullstellen −p/2 ± √D,
 * D = (p/2)² − q. D < 0: Scheitel über der x-Achse – keine Lösung.
 */
import { add, isOp, mul, num, op, pow, sym } from '@core/math/ast';
import { expandProduct, sumOf } from '@core/math/polynomial';
import type { ExprNode } from '@core/math/types';
import type { LabModel, LabShape } from '@core/plugin/lab';
import { EQ, eqLab, eqSkill } from '../ids';
import { toPoly } from '../rules/poly';

type K = 'p' | 'q';
const W = 360;
const H = 300;
const X0 = W / 2;
const Y0 = 150;
const SX = 20; // px pro Einheit x
const SY = 10; // px pro Einheit y

const px = (x: number) => X0 + x * SX;
const py = (y: number) => Y0 - y * SY;

function quadratic(p: number, q: number): ExprNode {
  const parts: ExprNode[] = [pow(sym('x'), num(2))];
  if (p !== 0) parts.push(p === 1 ? sym('x') : mul(num(p), sym('x')));
  if (q !== 0) parts.push(num(q));
  return add(...parts);
}

export const parabolaLab: LabModel<K> = {
  id: eqLab('parabola'),
  moduleId: EQ,
  title: 'Parabel',
  skills: [eqSkill('pq'), eqSkill('complete-square'), eqSkill('pure-quadratic')],
  params: [
    { key: 'p', label: 'p', min: -8, max: 8, step: 1, initial: -2 },
    { key: 'q', label: 'q', min: -10, max: 10, step: 1, initial: -3 },
  ],
  toTerm: ({ p, q }) => op('Equal', quadratic(p, q), num(0)),
  fromTerm(ast) {
    if (!isOp(ast, 'Equal')) return null;
    let l = ast.args[0]!;
    if (isOp(l, 'Multiply') && l.args.length === 2) l = sumOf(expandProduct(l.args[0]!, l.args[1]!));
    const c = toPoly(add(l, op('Negate', ast.args[1]!)), 'x');
    if (!c || c.length !== 3 || c[2]!.num !== 1 || c[2]!.den !== 1 || c.some((v) => v.den !== 1)) return null;
    const p = c[1]!.num;
    const q = c[0]!.num;
    return Math.abs(p) <= 8 && Math.abs(q) <= 10 ? { p, q } : null;
  },
  scene({ p, q }) {
    const shapes: LabShape[] = [
      { type: 'segment', x1: 10, y1: Y0, x2: W - 10, y2: Y0, role: 'muted' },
      { type: 'segment', x1: X0, y1: 10, x2: X0, y2: H - 10, role: 'muted' },
    ];
    for (let x = -8; x <= 8; x += 2) if (x !== 0) shapes.push({ type: 'label', x: px(x), y: Y0 + 16, text: String(x), role: 'muted' });
    const f = (x: number) => x * x + p * x + q;
    let prev: [number, number] | undefined;
    for (let i = 0; i <= 160; i++) {
      const x = -8 + i * 0.1;
      const y = f(x);
      const pt: [number, number] = [px(x), py(y)];
      if (prev && Math.max(prev[1], pt[1]) > 0 && Math.min(prev[1], pt[1]) < H) shapes.push({ type: 'segment', x1: prev[0], y1: prev[1], x2: pt[0], y2: pt[1], role: 'factor-a' });
      prev = pt;
    }
    const vx = -p / 2;
    const vy = f(vx);
    const D = (p / 2) ** 2 - q;
    if (vy > -14 && vy < 14) shapes.push({ type: 'rect', x: px(vx) - 5, y: py(vy) - 5, w: 10, h: 10, role: 'exponent' });
    if (D >= 0) {
      for (const r of D === 0 ? [vx] : [vx - Math.sqrt(D), vx + Math.sqrt(D)]) {
        if (Math.abs(r) <= 8.5) shapes.push({ type: 'rect', x: px(r) - 5, y: Y0 - 5, w: 10, h: 10, role: 'result' });
      }
    }
    const fmt = (v: number) => (Number.isInteger(v) ? String(v) : v.toFixed(2));
    shapes.push({ type: 'label', x: W / 2, y: H + 4, text: `Scheitel (${fmt(vx)} | ${fmt(vy)}),  D = (p/2)² − q = ${fmt(D)}`, role: 'exponent' });
    shapes.push({
      type: 'label',
      x: W / 2,
      y: H + 24,
      text: D > 0 ? `zwei Lösungen: x = ${fmt(vx)} ± ${Number.isInteger(Math.sqrt(D)) ? Math.sqrt(D) : `√${fmt(D)}`}` : D === 0 ? `eine Lösung: x = ${fmt(vx)}` : 'D < 0: Scheitel über der x-Achse – keine Lösung',
      role: 'result',
    });
    return { width: W, height: H + 36, shapes };
  },
};

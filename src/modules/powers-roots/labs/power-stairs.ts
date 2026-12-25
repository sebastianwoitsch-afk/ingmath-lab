/**
 * Lab „Potenztreppe“: Auf einer logarithmischen Skala ist jede Multiplikation
 * mit a ein gleich großer Schritt. Negative Exponenten sind Schritte nach links
 * (Kehrwerte, F2), gebrochene Exponenten Zwischenschritte (Wurzeln, F4/F5).
 */
import { labId } from '@core/ids';
import { isNum, isOp, numR, pow } from '@core/math/ast';
import { evalExact } from '@core/math/evaluate';
import { rat } from '@core/math/rational';
import type { LabModel, LabShape } from '@core/plugin/lab';
import { PR, prSkill } from '../ids';

type K = 'a' | 'k';

const W = 360;
const X0 = 30;
const X1 = 330;
const MIN = -3;
const MAX = 3;
const x = (e: number): number => X0 + ((e - MIN) / (MAX - MIN)) * (X1 - X0);

function valueLabel(a: number, e: number): string {
  if (Number.isInteger(e)) return e >= 0 ? String(a ** e) : `1/${a ** -e}`;
  const v = a ** e;
  const root = Math.round(Math.sqrt(a) * 1000) / 1000;
  return `≈ ${v.toFixed(v < 1 ? 3 : 2)}${e === 0.5 ? ` (√${a} ≈ ${root})` : ''}`;
}

export const powerStairsLab: LabModel<K> = {
  id: labId(PR, 'power-stairs'),
  moduleId: PR,
  title: 'Potenztreppe',
  skills: [prSkill('zero-negative-exponent'), prSkill('rational-exponent'), prSkill('product-same-base')],
  params: [
    { key: 'a', label: 'Basis a', min: 2, max: 5, step: 1, initial: 2 },
    { key: 'k', label: 'Exponent k', min: MIN, max: MAX, step: 0.5, initial: 2 },
  ],
  toTerm: ({ a, k }) => pow(numR(rat(a)), numR(rat(Math.round(k * 2), 2))),
  fromTerm(ast) {
    if (!isOp(ast, 'Power') || !isNum(ast.args[0]!)) return null;
    const a = ast.args[0].value;
    // 3/2 kommt als Bruch „3 : 2“ an
    const e = evalExact(ast.args[1]!, {});
    if (typeof e === 'string') return null;
    if (a.den !== 1 || a.num < 2 || a.num > 5) return null;
    if (e.den !== 1 && e.den !== 2) return null;
    const k = e.num / e.den;
    return k >= MIN && k <= MAX ? { a: a.num, k } : null;
  },
  scene({ a, k }) {
    const y = 70;
    const shapes: LabShape[] = [{ type: 'segment', x1: X0 - 10, y1: y, x2: X1 + 10, y2: y, role: 'muted' }];
    for (let e = MIN; e <= MAX; e++) {
      shapes.push({ type: 'segment', x1: x(e), y1: y - 6, x2: x(e), y2: y + 6, role: e === 0 ? 'base' : 'muted' });
      shapes.push({ type: 'label', x: x(e), y: y + 24, text: valueLabel(a, e), role: e < 0 ? 'factor-b' : 'factor-a' });
      shapes.push({ type: 'label', x: x(e), y: y + 42, text: `a^${e}`, role: 'muted' });
      if (e < MAX) {
        // Bogen „· a“ zwischen zwei Stufen
        shapes.push({ type: 'label', x: (x(e) + x(e + 1)) / 2, y: y - 18, text: `·${a}`, role: 'exponent' });
      }
    }
    // Marker für a^k
    shapes.push({ type: 'rect', x: x(k) - 7, y: y - 7, w: 14, h: 14, role: 'result' });
    shapes.push({ type: 'segment', x1: x(0), y1: y + 58, x2: x(k), y2: y + 58, role: 'result' });
    shapes.push({
      type: 'label',
      x: W / 2,
      y: y + 82,
      text:
        k === 0
          ? `${a}^0 = 1: null Schritte vom Startpunkt`
          : `${a}^${k} ${valueLabel(a, k).startsWith('≈') ? '' : '= '}${valueLabel(a, k)}: ${Math.abs(k)} ${Math.abs(k) === 1 ? 'Schritt' : 'Schritte'} nach ${k > 0 ? 'rechts' : 'links'}`,
      role: 'result',
    });
    shapes.push({ type: 'label', x: W / 2, y: 18, text: 'Jeder Schritt nach rechts: mal a · nach links: durch a', role: 'muted' });
    return { width: W, height: y + 96, shapes };
  },
};

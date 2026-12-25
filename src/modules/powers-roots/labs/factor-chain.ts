/**
 * Lab „Faktor-Kette“: Potenzgesetze als Zählen von Faktoren.
 *  op 0: aᵐ·aⁿ   → m + n Faktoren hintereinander
 *  op 1: aᵐ/aⁿ   → n Faktoren kürzen sich weg
 *  op 2: (aᵐ)ⁿ   → n Gruppen à m Faktoren
 */
import { labId } from '@core/ids';
import { div, isNum, isOp, isSym, mul, num, pow, sym } from '@core/math/ast';
import type { ExprNode } from '@core/math/types';
import type { LabModel, LabScene, LabShape } from '@core/plugin/lab';
import { PR, prSkill } from '../ids';

type K = 'm' | 'n' | 'op';
const a = sym('a');
const p = (e: number): ExprNode => (e === 1 ? a : pow(a, num(e)));

const intExp = (n: ExprNode): number | undefined => {
  if (isSym(n) && n.name === 'a') return 1;
  if (isOp(n, 'Power') && isSym(n.args[0]!) && n.args[0].name === 'a' && isNum(n.args[1]!) && n.args[1].value.den === 1) return n.args[1].value.num;
  return undefined;
};
const inRange = (x: number | undefined): x is number => x !== undefined && x >= 1 && x <= 6;

const CHIP = 26;
const GAP = 4;
const W = 360;

function row(count: number, x0: number, y: number, role: LabShape extends { role: infer R } ? R : never, label = 'a'): LabShape[] {
  return Array.from({ length: count }, (_, i): LabShape[] => [
    { type: 'rect', x: x0 + i * (CHIP + GAP), y, w: CHIP, h: CHIP, role },
    { type: 'label', x: x0 + i * (CHIP + GAP) + CHIP / 2, y: y + CHIP / 2 + 5, text: label, role: 'muted' },
  ]).flat();
}

export const factorChainLab: LabModel<K> = {
  id: labId(PR, 'factor-chain'),
  moduleId: PR,
  title: 'Faktor-Kette',
  skills: [prSkill('product-same-base'), prSkill('quotient-same-base'), prSkill('power-of-power')],
  params: [
    { key: 'op', label: 'Gesetz', min: 0, max: 2, step: 1, initial: 0 },
    { key: 'm', label: 'm', min: 1, max: 6, step: 1, initial: 3 },
    { key: 'n', label: 'n', min: 1, max: 6, step: 1, initial: 2 },
  ],
  toTerm: ({ m, n, op }) => (op === 0 ? mul(p(m), p(n)) : op === 1 ? div(p(m), p(n)) : pow(p(m), num(n))),
  fromTerm(ast) {
    if (isOp(ast, 'Multiply') && ast.args.length === 2) {
      const [m, n] = ast.args.map(intExp);
      if (inRange(m) && inRange(n)) return { op: 0, m, n };
    }
    if (isOp(ast, 'Divide')) {
      const [m, n] = ast.args.map(intExp);
      if (inRange(m) && inRange(n)) return { op: 1, m, n };
    }
    if (isOp(ast, 'Power') && isNum(ast.args[1]!) && ast.args[1].value.den === 1) {
      const m = intExp(ast.args[0]!); // (a^m)^n – oder a^n als (a^1)^n
      const n = ast.args[1].value.num;
      if (inRange(m) && inRange(n)) return { op: 2, m, n };
    }
    return null;
  },
  scene({ m, n, op }): LabScene {
    const shapes: LabShape[] = [];
    const left = (count: number) => (W - (count * (CHIP + GAP) - GAP)) / 2;
    if (op === 0) {
      const total = m + n;
      shapes.push({ type: 'label', x: W / 2, y: 18, text: `${m} Faktoren · ${n} Faktoren`, role: 'muted' });
      shapes.push(...row(m, left(total), 34, 'factor-a'));
      shapes.push(...row(n, left(total) + m * (CHIP + GAP), 34, 'factor-b'));
      shapes.push({ type: 'label', x: W / 2, y: 104, text: `= ${total} Faktoren  →  a^(${m}+${n})`, role: 'result' });
      return { width: W, height: 120, shapes };
    }
    if (op === 1) {
      const cancel = Math.min(m, n);
      shapes.push(...row(m, left(m), 20, 'factor-a'));
      shapes.push({ type: 'segment', x1: 40, y1: 58, x2: W - 40, y2: 58, role: 'muted' });
      shapes.push(...row(n, left(n), 66, 'factor-b'));
      for (let i = 0; i < cancel; i++) {
        for (const [y, count] of [[20, m], [66, n]] as const) {
          const x = left(count) + i * (CHIP + GAP);
          shapes.push({ type: 'segment', x1: x, y1: y + CHIP, x2: x + CHIP, y2: y, role: 'cross-term' });
        }
      }
      const rest = m - n;
      shapes.push({
        type: 'label',
        x: W / 2,
        y: 120,
        text: rest === 0 ? 'alles kürzt sich: a^0 = 1' : rest > 0 ? `${rest === 1 ? '1 Faktor bleibt' : `${rest} Faktoren bleiben`} oben: a^(${m}−${n})` : `${rest === -1 ? '1 Faktor bleibt' : `${-rest} Faktoren bleiben`} unten: a^(${m}−${n}) = 1/a^${-rest}`,
        role: 'result',
      });
      return { width: W, height: 136, shapes };
    }
    // (a^m)^n: n Gruppen à m
    const groupW = m * (CHIP / 1.6 + 2) + 8;
    const perRow = Math.max(1, Math.floor((W - 20) / groupW));
    for (let g = 0; g < n; g++) {
      const gx = 10 + (g % perRow) * groupW;
      const gy = 16 + Math.floor(g / perRow) * 34;
      shapes.push({ type: 'rect', x: gx - 3, y: gy - 3, w: groupW - 4, h: CHIP / 1.6 + 6, role: 'muted' });
      for (let i = 0; i < m; i++) shapes.push({ type: 'rect', x: gx + i * (CHIP / 1.6 + 2), y: gy, w: CHIP / 1.6, h: CHIP / 1.6, role: g % 2 ? 'factor-b' : 'factor-a' });
    }
    const h = 16 + Math.ceil(n / perRow) * 34;
    shapes.push({ type: 'label', x: W / 2, y: h + 14, text: `${n} Gruppen × ${m} Faktoren = ${m * n}  →  a^(${m}·${n})`, role: 'result' });
    return { width: W, height: h + 26, shapes };
  },
};

/**
 * Lab „Wurzel-Quadrat“: √(k²·m) = k·√m geometrisch.
 * Ein Quadrat mit Fläche k²·m besteht aus k × k kleinen Quadraten der Fläche m –
 * jede kleine Seite ist √m lang, die große Seite also k·√m.
 */
import { labId } from '@core/ids';
import { isNum, isOp, mul, num, sqrt } from '@core/math/ast';
import { largestPowerFactor } from '@core/math/rational';
import type { LabModel, LabShape } from '@core/plugin/lab';
import { PR, prSkill } from '../ids';

type K = 'k' | 'm';

export const rootSquareLab: LabModel<K> = {
  id: labId(PR, 'root-square'),
  moduleId: PR,
  title: 'Wurzel-Quadrat',
  skills: [prSkill('root-laws'), prSkill('root-definition')],
  params: [
    { key: 'k', label: 'k', min: 1, max: 6, step: 1, initial: 3 },
    { key: 'm', label: 'm', min: 1, max: 7, step: 1, initial: 2 },
  ],
  toTerm: ({ k, m }) => sqrt(num(k * k * m)),
  fromTerm(ast) {
    if (isOp(ast, 'Sqrt') && isNum(ast.args[0]!) && ast.args[0].value.den === 1) {
      const n = ast.args[0].value.num;
      if (n < 1 || n > 252) return null;
      const k = largestPowerFactor(n, 2);
      const m = n / (k * k);
      return k <= 6 && m <= 7 ? { k, m } : null;
    }
    if (isOp(ast, 'Multiply') && ast.args.length === 2 && isNum(ast.args[0]!) && isOp(ast.args[1]!, 'Sqrt') && isNum(ast.args[1].args[0]!)) {
      const k = ast.args[0].value.num;
      const m = ast.args[1].args[0].value.num;
      return k >= 1 && k <= 6 && m >= 1 && m <= 7 ? { k, m } : null;
    }
    return null;
  },
  scene({ k, m }) {
    const side = 200;
    const x0 = 36;
    const y0 = 14;
    const cell = side / k;
    const shapes: LabShape[] = [{ type: 'grid', x: x0, y: y0, cols: k, rows: k, cell, role: 'factor-b' }];
    // eine Zelle hervorheben: Fläche m, Seite √m
    shapes.push({ type: 'rect', x: x0, y: y0, w: cell, h: cell, role: 'factor-a', label: `${m}` });
    shapes.push({ type: 'segment', x1: x0, y1: y0 + side + 10, x2: x0 + side, y2: y0 + side + 10, role: 'result' });
    shapes.push({ type: 'label', x: x0 + side / 2, y: y0 + side + 28, text: k === 1 ? `Seite √${m}` : `Seite ${k}·√${m}`, role: 'result' });
    shapes.push({ type: 'label', x: x0 + cell / 2, y: y0 + cell / 2 + 5, text: `${m}`, role: 'muted' });
    const lx = x0 + side + (360 - x0 - side) / 2;
    shapes.push({ type: 'label', x: lx, y: y0 + side / 2 - 6, text: `Fläche`, role: 'muted' });
    shapes.push({ type: 'label', x: lx, y: y0 + side / 2 + 12, text: `${k * k}·${m} = ${k * k * m}`, role: 'factor-b' });
    return { width: 360, height: y0 + side + 40, shapes };
  },
};

export const rootSquareExample = mul(num(3), sqrt(num(2)));

/** Wurzel-Zielformen: rationaler Nenner, teilweise radiziert. */
import { isNum, isOp, walk } from '../../math/ast';
import { largestPowerFactor } from '../../math/rational';
import type { ExprNode } from '../../math/types';
import type { TargetFormChecker, TargetFormViolation } from '../types';
import { isFractionalExponent, violation } from './structure';

const containsRoot = (n: ExprNode): boolean =>
  [...walk(n)].some(([m]) => isOp(m, 'Sqrt') || isOp(m, 'Root') || (isOp(m, 'Power') && isFractionalExponent(m.args[1]!)));

export const rationalDenominator: TargetFormChecker = {
  id: 'rational-denominator',
  label: 'Nenner ohne Wurzel',
  check(ast) {
    return [...walk(ast)]
      .filter(([n]) => isOp(n, 'Divide') && containsRoot(n.args[1]!))
      .map(([, p]) => violation(this.id, 'Im Nenner steht noch eine Wurzel – erweitere geschickt.', p));
  },
};

export const simplifiedRadical: TargetFormChecker = {
  id: 'simplified-radical',
  label: 'Wurzel teilweise gezogen',
  check(ast) {
    const out: TargetFormViolation[] = [];
    for (const [n, p] of walk(ast)) {
      const k = isOp(n, 'Sqrt') ? 2 : isOp(n, 'Root') && isNum(n.args[1]!) ? n.args[1].value.num : 0;
      if (k < 2 || n.kind !== 'op') continue;
      const radicand = n.args[0]!;
      if (isNum(radicand) && radicand.value.den === 1 && radicand.value.num > 1) {
        const f = largestPowerFactor(radicand.value.num, k);
        if (f > 1) out.push(violation(this.id, `Aus ${radicand.value.num} lässt sich ${f} herausziehen.`, p));
      }
      if (isOp(radicand, 'Power') && isNum(radicand.args[1]!) && radicand.args[1].value.den === 1 && radicand.args[1].value.num >= k) {
        out.push(violation(this.id, 'Potenz unter der Wurzel teilweise herausziehen.', p));
      }
    }
    return out;
  },
};

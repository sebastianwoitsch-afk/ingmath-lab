/** Zielformen des Moduls 1: zerlegter Logarithmus. */
import type { TargetFormChecker } from '@core/cas/types';
import { isNum, isOp, walk } from '@core/math/ast';
import { logExact } from '@core/math/evaluate';

/** Kein Logarithmus mehr von Produkt, Quotient oder Potenz; Logarithmen glatter Zahlen ausgerechnet. */
export const logExpanded: TargetFormChecker = {
  id: 'pr/log-expanded',
  label: 'Logarithmus zerlegt',
  check(ast) {
    for (const [n] of walk(ast)) {
      if (!isOp(n, 'Ln') && !isOp(n, 'Log')) continue;
      const arg = n.args[0]!;
      if (isOp(arg, 'Multiply') || isOp(arg, 'Divide') || isOp(arg, 'Power') || isOp(arg, 'Sqrt'))
        return [{ formId: 'pr/log-expanded', message: 'Im Logarithmus steht noch ein Produkt, ein Bruch oder eine Potenz – zerlege weiter.' }];
      const base = isOp(n, 'Log') ? n.args[1]! : undefined;
      if (isNum(arg) && base && isNum(base) && typeof logExact(arg.value, base.value) !== 'string')
        return [{ formId: 'pr/log-expanded', message: 'Dieser Logarithmus lässt sich ausrechnen.' }];
      if (arg.kind === 'const' && isOp(n, 'Ln')) return [{ formId: 'pr/log-expanded', message: 'ln e lässt sich ausrechnen.' }];
    }
    return [];
  },
};

export const PR_TARGET_FORMS: readonly TargetFormChecker[] = [logExpanded];

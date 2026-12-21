/** Zielformen der Stochastik. */
import { variables } from '@core/math/ast';
import type { TargetFormChecker } from '@core/cas/types';

/** Große Werte dürfen als Zahlenterm stehen bleiben – aber ohne P(…) oder andere Bezeichnungen. */
export const numbersOnly: TargetFormChecker = {
  id: 'st/numbers-only',
  label: 'als Zahlenterm',
  check(ast) {
    return variables(ast).size > 0 ? [{ formId: 'st/numbers-only', message: 'Setze die Wahrscheinlichkeiten bzw. Anzahlen als Zahlen ein.' }] : [];
  },
};

export const ST_TARGET_FORMS: readonly TargetFormChecker[] = [numbersOnly];

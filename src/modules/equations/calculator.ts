/** Rechnerwege (fx-87DE X) je Aufgabentyp: Gleichungen & Ungleichungen. Der Rechner löst nicht – er bestätigt eingesetzte Lösungen (MENU 7). */
import type { CalculatorKind } from '@core/plugin/types';

const EQ: CalculatorKind = 'equation';
export const EQ_CALCULATOR: Readonly<Record<string, CalculatorKind>> = {
  'eq.linear': EQ,
  'eq.fractions': EQ,
  'eq.formulas': 'none',
  'eq.system': EQ,
  'eq.gauss': EQ,
  'eq.gauss-special': 'none',
  'eq.pure': EQ,
  'eq.complete-square': EQ,
  'eq.pq': EQ,
  'eq.substitution': EQ,
  'eq.rational': EQ,
  'eq.radical': EQ,
  'eq.absolute': EQ,
  'eq.abs-multiple': EQ,
  'eq.exp-equation': EQ,
  'eq.polynomial': EQ,
  'eq.horner-table': 'none',
  'eq.horner-rest': 'term',
  'eq.newton': 'none',
  'eq.bisection': 'none',
  'eq.set-notation': 'none',
  'eq.ineq-linear': 'inequality',
  'eq.ineq-quadratic': 'inequality',
  'eq.ineq-absolute': 'inequality',
  'eq.ineq-rational': 'function',
  'eq.ineq-sign-table': 'function',
  'eq.ineq-rational-choice': 'function',
};

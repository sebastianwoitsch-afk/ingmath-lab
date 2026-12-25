/** Rechnerwege (fx-87DE X) je Aufgabentyp: Potenzen, Wurzeln, Logarithmen. Zahlterme werden nachgerechnet, Terme mit Variablen über die Wertetabelle. */
import type { CalculatorKind } from '@core/plugin/types';

const T: CalculatorKind = 'term';
export const PR_CALCULATOR: Readonly<Record<string, CalculatorKind>> = {
  'pr.power-value': T,
  'pr.root-value': T,
  'pr.root-of-sum': T,
  'pr.rational-power-value': T,
  'pr.same-exponent': T,
  'pr.root-to-power': T,
  'pr.power-to-root': T,
  'pr.partial-root': T,
  'pr.rationalize': T,
  'pr.log-value': T,
  'pr.log-combine': T,
  'pr.log-split': T,
  'pr.log-base-change': T,
  'pr.log-meaning': T,
  'pr.root-or-stay': 'none',
  'pr.split-exponent': 'none',
  'pr.log-or-stay': 'none',
  'pr.root-exists': 'none',
  'pr.product-same-base': T,
  'pr.quotient-same-base': T,
  'pr.power-of-power': T,
  'pr.negative-exponent': T,
  'pr.mixed': T,
};

/** Rechnerwege (fx-87DE X) je Aufgabentyp. Ableiten kann er nicht als Term, aber Werte einsetzen und vergleichen. */
import type { CalculatorKind } from '@core/plugin/types';

import { CURVE_CALCULATOR } from './curves/texts';

const kinds: Readonly<Record<CalculatorKind, readonly string[]>> = {
  value: ['rate-average', 'rate-limit', 'power-value', 'poly-ask', 'elementary-value', 'product-values', 'quotient-values', 'chain-value', 'higher-value', 'tangent-line', 'normal-line', 'tangent-approx', 'hospital-limit'],
  none: ['rate-meaning', 'elementary-choice', 'chain-parts', 'hospital-check', 'power-term', 'poly-derive', 'elementary-derive', 'product-derive', 'quotient-derive', 'chain-derive', 'combined-derive', 'second-derive'],
  ansatz: [], fraction: [], term: [], equation: [], inequality: [], phi: [], binomial: [], 'base-n': [], spreadsheet: [], function: [],
};
export const DF_CALCULATOR: Readonly<Record<string, CalculatorKind>> = { ...CURVE_CALCULATOR, ...Object.fromEntries(Object.entries(kinds).flatMap(([k, ids]) => ids.map((id) => [`df.${id}`, k as CalculatorKind]))) };

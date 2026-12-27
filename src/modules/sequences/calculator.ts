/** Rechnerwege (fx-87DE X) je Aufgabentyp: Folgen und Reihen. */
import type { CalculatorKind } from '@core/plugin/types';

export const SQ_CALCULATOR: Readonly<Record<string, CalculatorKind>> = Object.fromEntries(
  ['terms-explicit', 'terms-recursive', 'terms-rule', 'arith', 'geo', 'kind', 'limit-fraction', 'limit-kind', 'monotone-check', 'bounds', 'sigma-value', 'sigma-formula', 'sigma-read', 'geo-infinite', 'geo-finite', 'geo-story', 'null-test', 'ratio', 'leibniz-error', 'compare-series', 'induction-step', 'induction-logic', 'radius', 'radius-edge'].map((x) => [
    `sq.${x}`,
    ['terms-rule', 'kind', 'limit-kind', 'monotone-check', 'sigma-read', 'null-test', 'compare-series', 'induction-logic', 'radius-edge'].includes(x) ? 'none' : 'value',
  ]),
);

/** Rechnerwege (fx-87DE X) je Aufgabentyp: Grundrechnen. */
import type { CalculatorKind } from '@core/plugin/types';

export const GR_CALCULATOR: Readonly<Record<string, CalculatorKind>> = {
  'gr.signed-add': 'value',
  'gr.signed-mul': 'value',
  'gr.signed-life': 'value',
  'gr.order': 'value',
  'gr.order-build': 'none',
  'gr.gcd-lcm': 'value',
  'gr.prime-factors': 'value',
  'gr.decimal-calc': 'value',
  'gr.decimal-compare': 'none',
  'gr.round-value': 'none',
  'gr.estimate': 'value',
  'gr.convert-share': 'value',
  'gr.percent-match': 'none',
  'gr.percent-calc': 'value',
  'gr.percent-chain': 'value',
  'gr.rule-of-three': 'value',
  'gr.relation': 'none',
  'gr.scientific': 'value',
  'gr.prefixes': 'value',
  'gr.unit-convert': 'value',
  'gr.speed': 'value',
};

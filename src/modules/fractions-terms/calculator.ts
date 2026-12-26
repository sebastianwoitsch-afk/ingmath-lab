/** Rechnerwege (fx-87DE X) je Aufgabentyp: Brüche, Terme & Faktorisieren. */
import type { CalculatorKind } from '@core/plugin/types';

export const FR_CALCULATOR: Readonly<Record<string, CalculatorKind>> = {
  // Auswahl „Welche Zeile stimmt?“: im Kopf entscheiden
  'fr.reduce-or-stay': 'none',
  'fr.bracket-times-bracket': 'none',
  'fr.subtract-fraction': 'none',
  'fr.tempting-order': 'none',
  'fr.reduce': 'fraction',
  'fr.multiply': 'fraction',
  'fr.add': 'fraction',
  'fr.nested': 'fraction',
  'fr.distribute': 'term',
  'fr.binomial': 'term',
  'fr.factor-common': 'term',
  'fr.factor-binomial': 'term',
  'fr.vieta': 'term',
  'fr.rational-reduce': 'term',
  'fr.rational-add': 'term',
  'fr.partial-fractions': 'term',
  'fr.partial-fractions-double': 'term',
  'fr.partial-ansatz': 'none',
  'fr.partial-quadratic': 'term',
  'fr.partial-improper': 'term',
  'fr.partial-special-choice': 'none',
  'fr.opposite-difference': 'none',
  'fr.mental-square-five': 'value',
  'fr.mental-near-square': 'value',
  'fr.mental-conjugate': 'value',
  'fr.mental-times-25': 'value',
  'fr.mental-near-100': 'value',
  'fr.mental-percent-swap': 'value',
};

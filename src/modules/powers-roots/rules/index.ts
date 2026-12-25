import type { RewriteRule } from '@core/cas/types';
import { evaluateNumeric, productSameExponent, reduceFraction } from './numeric';
import { negativeExponent, powerOfPower, powerOfProduct, productSameBase, quotientSameBase, trivialExponent } from './powers';
import { partialRoot, powerToRoot, rationalExponentNumeric, rationalize, rootProduct, rootToPower } from './roots';
import { baseChange, LOG_RULES, logAsPower, logCombine, logOfBasePower, logPowerIn, logPowerOut, logSplit } from './logs';

export const PR_RULES: readonly RewriteRule[] = [
  trivialExponent,
  evaluateNumeric,
  productSameExponent,
  powerOfProduct,
  powerOfPower,
  productSameBase,
  quotientSameBase,
  negativeExponent,
  rootToPower,
  powerToRoot,
  rationalExponentNumeric,
  partialRoot,
  rootProduct,
  rationalize,
  reduceFraction,
  ...LOG_RULES,
];

/** Strategien = geordnete Regelfolgen je Aufgabentyp. */
export const STRATEGY = {
  /** Potenzterme mit Variablen → eine Potenz je Basis, ohne negative Exponenten */
  powers: [trivialExponent, evaluateNumeric, powerOfProduct, powerOfPower, productSameBase, quotientSameBase, negativeExponent],
  /** Quotienten: am Ende auch die Zahlen davor kürzen */
  quotient: [trivialExponent, evaluateNumeric, powerOfProduct, powerOfPower, productSameBase, quotientSameBase, reduceFraction, negativeExponent],
  /** Reine Zahlen */
  numeric: [productSameExponent, rationalExponentNumeric, evaluateNumeric, negativeExponent],
  /** Wurzel → Potenzschreibweise */
  toPowerNotation: [rootToPower, powerOfPower, productSameBase, quotientSameBase, trivialExponent],
  /** Potenz → Wurzelschreibweise */
  toRootNotation: [powerToRoot],
  /** Wurzelgesetze */
  roots: [rootProduct, evaluateNumeric, partialRoot],
  /** Nenner rational machen */
  rationalize: [rationalize, evaluateNumeric, reduceFraction],
  /** Logarithmen ausrechnen: Argument als Potenz der Basis, dann ablesen */
  logValue: [logOfBasePower, logAsPower, evaluateNumeric],
  /** Logarithmen zu einem zusammenfassen */
  logCombine: [logOfBasePower, logPowerIn, logCombine, logAsPower, evaluateNumeric],
  /** Logarithmus zerlegen */
  logSplit: [logSplit, logPowerOut, logOfBasePower, logAsPower],
  /** Basiswechsel */
  baseChange: [baseChange, logOfBasePower, logAsPower, evaluateNumeric],
} as const satisfies Record<string, readonly RewriteRule[]>;

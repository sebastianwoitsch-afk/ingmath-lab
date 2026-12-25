import { makeEvaluateAll, probeRule } from '@core/cas/rules/common';
import type { RewriteRule } from '@core/cas/types';
import { asLatex } from '@core/math/types';
import { eqRule, eqSkill } from '../ids';
import { clearFractions, divideCoefficient, LINEAR_RULES, simplifySides, sortLinear, swapSides } from './linear';
import {
  completeSquare,
  dropEmpty,
  factorOutX,
  factorSquares,
  factorVieta,
  isolateSquare,
  normalizeLead,
  pqFormula,
  splitPlusMinus,
  QUADRATIC_RULES,
  rootOdd,
  signRule,
  sqrtBoth,
  substitute,
  toZero,
  zeroProduct,
} from './quadratic';
import { absCases, chainSolve, flipNegated, isolateAbs, isolateRoot, multiplyDenominators, SPECIAL_RULES, squareBoth } from './special';
import { ineqOneFraction, RATIONAL_INEQ_RULES, signQuotient } from './rational-ineq';
import { eliminate, invertFor, substituteKnown, SYSTEM_RULES } from './system-formula';
import { absRegions, ADVANCED_RULES, expFactor, expIsolate, expLogBoth, expSameBase, expTakeLog, factorByRoot, gaussStep, solveLinearSymbolic, solveRegions } from './advanced';

export const evaluateNumbers = makeEvaluateAll(eqRule('evaluate'), asLatex('\\frac{300\\cdot 0{,}4}{120}=1'), [eqSkill('formulas')], { foldDivide: true });

/** Alle Regeln des Moduls (je ID einmal) – für Regel-Chips, Gesetze und Blitz-Optionen. */
export const EQ_RULES: readonly RewriteRule[] = [...LINEAR_RULES, ...QUADRATIC_RULES, ...SPECIAL_RULES, ...SYSTEM_RULES, ...ADVANCED_RULES, ...RATIONAL_INEQ_RULES, invertFor('x'), evaluateNumbers, probeRule];

const LINEAR = [clearFractions, simplifySides, sortLinear, divideCoefficient, swapSides];

export const EQ_STRATEGY = {
  linear: LINEAR,
  inequality: [clearFractions, simplifySides, sortLinear, divideCoefficient, swapSides],
  system: [eliminate, substituteKnown, simplifySides, sortLinear, divideCoefficient, swapSides],
  pure: [splitPlusMinus, sqrtBoth, zeroProduct, dropEmpty, factorOutX, factorVieta, isolateSquare, toZero, sortLinear, divideCoefficient, swapSides],
  completeSquare: [splitPlusMinus, sqrtBoth, completeSquare, normalizeLead, toZero, sortLinear, divideCoefficient, swapSides],
  pq: [splitPlusMinus, normalizeLead, pqFormula, toZero, sortLinear, divideCoefficient, swapSides],
  substitution: [splitPlusMinus, substitute, zeroProduct, dropEmpty, isolateSquare, sqrtBoth, sortLinear, swapSides],
  radical: [splitPlusMinus, isolateRoot, squareBoth, toZero, factorVieta, zeroProduct, normalizeLead, pqFormula, sortLinear, divideCoefficient, swapSides],
  rational: [splitPlusMinus, multiplyDenominators, toZero, factorOutX, factorVieta, zeroProduct, normalizeLead, pqFormula, simplifySides, sortLinear, divideCoefficient, swapSides],
  absolute: [isolateAbs, absCases, sortLinear, divideCoefficient, flipNegated, swapSides],
  absIneq: [isolateAbs, absCases, chainSolve, sortLinear, divideCoefficient, flipNegated],
  quadIneq: [signRule, factorVieta, factorSquares, toZero],
  rationalIneq: [ineqOneFraction, signQuotient],
  exponential: [expFactor, zeroProduct, expIsolate, expSameBase, expTakeLog, expLogBoth, simplifySides, sortLinear, divideCoefficient, solveLinearSymbolic, swapSides],
  gauss: [gaussStep, substituteKnown, simplifySides, sortLinear, divideCoefficient, swapSides],
  polynomial: [splitPlusMinus, factorOutX, factorByRoot, zeroProduct, factorVieta, normalizeLead, pqFormula, dropEmpty, toZero, sortLinear, divideCoefficient, swapSides],
  cubic: [rootOdd, invertFor('x'), sortLinear, divideCoefficient, swapSides],
  absMultiple: [absRegions, solveRegions],
  formula: (target: string, positive = false): readonly RewriteRule[] => [invertFor(target, positive), splitPlusMinus, evaluateNumbers, sortLinear, divideCoefficient],
} as const;

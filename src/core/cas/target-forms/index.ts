import type { ExprNode } from '../../math/types';
import type { TargetFormChecker, TargetFormId, TargetFormReport, TargetFormSpec } from '../types';
import { expanded, factored, fullyReduced, singlePower } from './algebra';
import { rationalDenominator, simplifiedRadical } from './radicals';
import {
  isolatedVariable,
  noNegativeExponents,
  noNestedFractions,
  numericValue,
  powerNotation,
  rootNotation,
  singleFraction,
} from './structure';

/** Alle Core-Zielformen außer 'fully-factored-z' (folgt mit dem Faktorisieren-Modul). */
export const CORE_TARGET_FORMS: readonly TargetFormChecker[] = [
  fullyReduced,
  singleFraction,
  noNestedFractions,
  factored,
  expanded,
  noNegativeExponents,
  singlePower,
  powerNotation,
  rootNotation,
  rationalDenominator,
  simplifiedRadical,
  isolatedVariable,
  numericValue,
];

export function checkTargetForms(
  ast: ExprNode,
  specs: readonly TargetFormSpec[],
  lookup: (id: TargetFormId) => TargetFormChecker | undefined,
): TargetFormReport {
  const results = specs.map((spec) => {
    const checker = lookup(spec.id);
    const violations = checker
      ? checker.check(ast, spec)
      : [{ formId: spec.id, message: `Unbekannte Zielform „${spec.id}“` }];
    return { spec, violations };
  });
  return { satisfied: results.every((r) => r.violations.length === 0), results };
}

export const coreTargetFormLookup = (id: TargetFormId): TargetFormChecker | undefined =>
  CORE_TARGET_FORMS.find((c) => c.id === id);

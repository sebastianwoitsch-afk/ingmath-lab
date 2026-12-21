/**
 * Plausibilitätsfehler bei Wertzeilen (Stochastik): Sie entstehen nicht aus
 * einer bestimmten falschen Regel, sondern werden am Ergebnis erkannt.
 */
import { bugPatternId } from '../../../ids';
import { asLatex } from '../../../math/types';
import type { BugPattern } from '../../types';

export const PROB_RANGE = bugPatternId('core', 'prob-range');

export const probRange: BugPattern = {
  id: PROB_RANGE,
  title: 'Wahrscheinlichkeit außerhalb von 0 bis 1',
  category: 'order-of-operations',
  misconception: 'Eine Wahrscheinlichkeit ist ein Anteil: nie negativ und nie größer als 1. Ein solcher Wert zeigt, dass im Ansatz addiert statt multipliziert oder ein Gegenereignis falsch gebildet wurde.',
  wrongLaw: asLatex('P(A)=\\frac{7}{6}'),
  correctLaw: asLatex('0\\le P(A)\\le 1'),
  applicableTo: [],
  remediationSkills: [],
  mutate: () => [],
};

/** Werden in der Registry mitgeführt, aber nicht per Mutation gesucht. */
export const CORE_VALUE_PATTERNS: readonly BugPattern[] = [probRange];

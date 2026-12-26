/**
 * Fehler, die erst an der Lösungs- bzw. Definitionsmenge sichtbar werden.
 * Sie entstehen nicht durch eine falsche Umformungsregel, sondern durch einen
 * vergessenen Abschlussschritt – die Engine erkennt sie beim Mengenvergleich.
 */
import { bugPatternId, type ModuleId } from '../../../ids';
import { asLatex } from '../../../math/types';
import type { BugPattern } from '../../types';

export const EXTRANEOUS_KEPT = bugPatternId('core', 'extraneous-kept');
export const DOMAIN_IGNORED = bugPatternId('core', 'domain-ignored');
export const SOLUTION_MISSING = bugPatternId('core', 'solution-missing');

/** Gehört zum Modul Gleichungen; die Engine erkennt es am Vergleich der Ränder. */
export const INTERVAL_BRACKET = bugPatternId('eq' as ModuleId, 'interval-bracket');

export const extraneousKept: BugPattern = {
  id: EXTRANEOUS_KEPT,
  title: 'Scheinlösung nicht verworfen',
  category: 'equation-solving',
  misconception: 'Nach Quadrieren oder Multiplizieren mit einem Term können Lösungen dazukommen, die die Ausgangsgleichung nicht erfüllen. Erst die Probe entscheidet.',
  wrongLaw: asLatex('a=b\\iff a^2=b^2'),
  correctLaw: asLatex('a=b\\implies a^2=b^2'),
  applicableTo: [],
  remediationSkills: [],
  mutate: () => [],
};

export const domainIgnored: BugPattern = {
  id: DOMAIN_IGNORED,
  title: 'Definitionsmenge nicht beachtet',
  category: 'equation-solving',
  misconception: 'Eine Zahl, für die ein Nenner null wird oder eine gerade Wurzel negativ, kann keine Lösung sein – auch wenn sie die umgeformte Gleichung erfüllt.',
  wrongLaw: asLatex('\\frac{a}{b}=c\\iff a=b\\cdot c'),
  correctLaw: asLatex('\\frac{a}{b}=c\\iff a=b\\cdot c\\land b\\neq 0'),
  applicableTo: [],
  remediationSkills: [],
  mutate: () => [],
};

export const solutionMissing: BugPattern = {
  id: SOLUTION_MISSING,
  title: 'Lösung vergessen',
  category: 'equation-solving',
  misconception: 'Die angegebene Menge ist zu klein: Eine Zahl erfüllt die Ausgangsaussage, steht aber nicht in L.',
  wrongLaw: asLatex('x^2=9\\iff x=3'),
  correctLaw: asLatex('x^2=9\\iff x=3\\lor x=-3'),
  applicableTo: [],
  remediationSkills: [],
  mutate: () => [],
};

/** Werden in der Registry mitgeführt, aber nicht per Mutation gesucht. */
export const CORE_SET_PATTERNS: readonly BugPattern[] = [extraneousKept, domainIgnored, solutionMissing];

import { SUM_ZERO_GENERATORS } from './sum-zero';
import { EQ_NEXT } from '../next';
import { CORE_BUG_PATTERNS, CORE_SET_PATTERNS } from '@core/cas/bugs/library';
import { defineGenerator } from '@core/learning/generator/factory';
import type { ExerciseGenerator } from '@core/learning/types';
import { EQ_BUG_PATTERNS } from '../bugs';
import { EQ } from '../ids';
import { EQ_RULES } from '../rules';
import { eqLookup } from './common';
import { fractionEqGen, formulaGen, ineqLinearGen, linearGen, systemGen } from './linear';
import { absMultipleGen, bisectionGen, expEquationGen, gaussGen, gaussSpecialGen, hornerRestGen, hornerTableGen, ineqRationalChoiceGen, ineqRationalGen, ineqSignTableGen, newtonGen, polynomialGen, setNotationGen } from './advanced';
import { absoluteGen, completeSquareGen, ineqAbsGen, ineqQuadGen, pqGen, pureGen, radicalGen, rationalGen, substitutionGen } from './quadratic';
import { EQ_STEP_GENERATORS } from './steps';

export { eqLookup, eqNumberPolicy } from './common';

const env = { next: EQ_NEXT, lawPool: EQ_RULES, bugPatterns: () => [...EQ_BUG_PATTERNS, ...CORE_BUG_PATTERNS, ...CORE_SET_PATTERNS], lookup: eqLookup };

export const EQ_GENERATORS: readonly ExerciseGenerator[] = [
  linearGen,
  fractionEqGen,
  formulaGen,
  systemGen,
  pureGen,
  completeSquareGen,
  pqGen,
  substitutionGen,
  rationalGen,
  radicalGen,
  absoluteGen,
  ineqLinearGen,
  ineqQuadGen,
  ineqAbsGen,
  ineqRationalGen,
  ineqSignTableGen,
  ineqRationalChoiceGen,
  expEquationGen,
  gaussGen,
  gaussSpecialGen,
  polynomialGen,
  hornerTableGen,
  hornerRestGen,
  newtonGen,
  bisectionGen,
  absMultipleGen,
  setNotationGen,
  ...EQ_STEP_GENERATORS,
  ...SUM_ZERO_GENERATORS,
].map((spec) => defineGenerator({ ...spec, moduleId: EQ }, env));

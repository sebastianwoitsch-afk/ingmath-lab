import { GR_NEXT } from '../next';
import { CORE_BUG_PATTERNS } from '@core/cas/bugs/library';
import { coreTargetFormLookup } from '@core/cas/target-forms';
import { defineGenerator } from '@core/learning/generator/factory';
import type { ExerciseGenerator } from '@core/learning/types';
import { GR_BUG_PATTERNS } from '../bugs';
import { GR } from '../ids';
import { GR_RULES } from '../rules';
import { percentChainGen, percentGen, prefixGen, relationGen, ruleOfThreeGen, scientificGen, speedGen, unitGen } from './applied';
import { convertGen, decimalCalcGen, decimalCompareGen, estimateGen, roundingGen, samePercentGen } from './decimals';
import { gcdGen, orderBuildGen, orderGen, primeGen, signedAddGen, signedLifeGen, signedMulGen } from './numbers';

import { CHECK_GENERATORS } from './checks';
import { BIG } from './sized/big';
import { SHOP } from './sized/shop';
import { TRICK_GENERATORS } from './tricks';

export { grNumberPolicy } from './common';

/** Große Zahlen und Werkstatt stehen je Aufgabentyp in `sized/`. */
const sizedFor = (id: string) => {
  const key = id.slice(id.indexOf('.') + 1);
  const sized = { ...BIG[key], ...SHOP[key] };
  return Object.keys(sized).length ? { sized } : {};
};

const env = { next: GR_NEXT, lawPool: GR_RULES, bugPatterns: () => [...CORE_BUG_PATTERNS, ...GR_BUG_PATTERNS], lookup: coreTargetFormLookup };

export const GR_GENERATORS: readonly ExerciseGenerator[] = [
  signedAddGen,
  signedMulGen,
  signedLifeGen,
  orderGen,
  orderBuildGen,
  gcdGen,
  primeGen,
  decimalCalcGen,
  decimalCompareGen,
  roundingGen,
  estimateGen,
  convertGen,
  samePercentGen,
  percentGen,
  percentChainGen,
  ruleOfThreeGen,
  relationGen,
  scientificGen,
  prefixGen,
  unitGen,
  speedGen,
  ...TRICK_GENERATORS,
  ...CHECK_GENERATORS,
].map((spec) => defineGenerator({ ...spec, ...sizedFor(spec.id), moduleId: GR }, env));

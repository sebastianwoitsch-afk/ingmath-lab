/** Kennungen der Skills „Sachaufgaben“ und „Welches Verfahren passt?“. Sie gehören zu bestehenden Bereichen. */
import { generatorId } from '@core/ids';
import { eqBug, eqGen, eqSkill } from '../equations/ids';
import { frBug, frGen, frSkill } from '../fractions-terms/ids';
import { PR, prBug, prSkill } from '../powers-roots/ids';
import { stGen, stSkill } from '../stochastics/ids';

export const WORD = {
  fractions: frSkill('word-fractions'),
  linear: eqSkill('word-linear'),
  system: eqSkill('word-system'),
  quadratic: eqSkill('word-quadratic'),
  growth: prSkill('word-growth'),
} as const;

export const CHOOSE = {
  quadratic: eqSkill('choose-quadratic'),
  equation: eqSkill('choose-equation'),
  factor: frSkill('choose-factor'),
  power: prSkill('choose-power'),
  model: stSkill('choose-model'),
} as const;

export const B = {
  wrongWhole: frBug('wrong-whole'),
  restOrPart: frBug('rest-or-part'),
  flipped: eqBug('more-than-flipped'),
  edgeOnce: eqBug('edge-once'),
  impossible: eqBug('impossible-answer'),
  countsAsValues: eqBug('counts-as-values'),
  rootOrLog: eqBug('root-or-log'),
  growthAdded: prBug('growth-added'),
} as const;

export const prGen = (slug: string) => generatorId(PR, slug);
export { eqGen, frGen, stGen };

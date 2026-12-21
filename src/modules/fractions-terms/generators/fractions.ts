/** Generatoren für Bruchrechnung mit Zahlen. */
import { bugPatternId } from '@core/ids';
import { add, div, mul, num } from '@core/math/ast';
import { asLatex } from '@core/math/types';
import { frBug, frGen, frSkill } from '../ids';
import { FR_STRATEGY } from '../rules';
import { ALL, fraction, gcd, lcm, minus, NUMERIC, type Spec } from './common';

const REDUCED = [{ id: 'fully-reduced' as const }, { id: 'single-fraction' as const }];

export const reduceGen: Spec = {
  id: frGen('reduce'),
  skills: [frSkill('fraction-reduce')],
  modes: ['scratchpad', 'blitz'],
  difficulties: ALL,
  provokes: [frBug('reduce-one-side')],
  strategy: FR_STRATEGY.fractions,
  makeCore(rng, d) {
    let p = 1;
    let q = 1;
    while (gcd(p, q) !== 1 || p === q) [p, q] = [rng.int(1, 9), rng.int(2, 12)];
    const k = rng.int(2, 2 + d);
    return { start: fraction(p * k, q * k), instruction: 'Kürze vollständig.', targetForms: REDUCED, domain: NUMERIC };
  },
};

export const multiplyGen: Spec = {
  id: frGen('multiply'),
  skills: [frSkill('fraction-multiply')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'gap-fill'],
  difficulties: ALL,
  provokes: [frBug('reduce-one-side')],
  strategy: FR_STRATEGY.fractions,
  makeCore(rng, d) {
    for (;;) {
      const [a, b, c, e] = [rng.int(1, 9), rng.int(2, 9), rng.int(1, 9), rng.int(2, 9)];
      if (gcd(a * c, b * e) === 1 || a === b || c === e) continue;
      const start = d >= 3 && rng.chance(0.5) ? mul(fraction(a, b), num(c)) : mul(fraction(a, b), fraction(c, e));
      return { start, instruction: 'Multipliziere und kürze.', targetForms: REDUCED, domain: NUMERIC };
    }
  },
};

export const addGen: Spec = {
  id: frGen('add'),
  skills: [frSkill('fraction-add')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'target-challenge', 'gap-fill'],
  difficulties: ALL,
  provokes: [bugPatternId('core', 'fraction-add-across')],
  strategy: FR_STRATEGY.fractions,
  makeCore(rng, d) {
    for (;;) {
      const [b, e] = [rng.int(2, 6 + d), rng.int(2, 6 + d)];
      if (b === e || lcm(b, e) > (d <= 2 ? 24 : 60)) continue;
      const [a, c] = [rng.int(1, b + 2), rng.int(1, e + 2)];
      const second = fraction(c, e);
      const start = d >= 2 && rng.chance(0.5) ? add(fraction(a, b), minus(second)) : add(fraction(a, b), second);
      return { start, instruction: 'Fasse zu einem vollständig gekürzten Bruch zusammen.', targetForms: REDUCED, domain: NUMERIC, targetShape: asLatex('\\frac{p}{q}') };
    }
  },
};

export const nestedGen: Spec = {
  id: frGen('nested'),
  skills: [frSkill('nested-fraction')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'gap-fill'],
  difficulties: ALL,
  provokes: [frBug('divide-without-reciprocal'), frBug('nested-fraction-flip')],
  strategy: FR_STRATEGY.fractions,
  makeCore(rng, d, mode) {
    for (;;) {
      const [a, b, c, e] = [rng.int(1, 9), rng.int(2, 9), rng.int(1, 9), rng.int(2, 9)];
      if (a === b || c === e) continue;
      const simple = d <= 1 && mode !== 'bug-hunt';
      const start = simple ? div(fraction(a, b), num(c)) : div(fraction(a, b), fraction(c, e));
      if (!simple && gcd(a * e, b * c) === 1) continue; // es soll etwas zu kürzen geben
      return {
        start,
        instruction: 'Löse den Doppelbruch auf und kürze.',
        targetForms: [...REDUCED, { id: 'no-nested-fractions' as const }],
        domain: NUMERIC,
      };
    }
  },
};

/** Generatoren für Potenzgesetze mit Variablen. */
import { bugPatternId } from '@core/ids';
import { div, mul, num, pow } from '@core/math/ast';
import { asLatex } from '@core/math/types';
import { prBug, prSkill } from '../ids';
import { STRATEGY } from '../rules';
import { ALL_LEVELS, gid, nonZero, p, pickVar, positive, type Spec } from './common';

const ONE_POWER = [{ id: 'single-power' as const }];
const CLEAN = [{ id: 'single-power' as const }, { id: 'no-negative-exponents' as const }];

export const productSameBaseGen: Spec = {
  id: gid('product-same-base'),
  skills: [prSkill('product-same-base')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'target-challenge', 'gap-fill'],
  difficulties: ALL_LEVELS,
  provokes: [bugPatternId('core', 'product-multiplies-exponents')],
  strategy: STRATEGY.powers,
  makeCore(rng, d, mode) {
    const a = pickVar(rng);
    const [m, n] = [rng.int(2, 3 + d), rng.int(2, 3 + d)];
    const coef = d >= 2 || (mode === 'bug-hunt' || mode === 'gap-fill');
    const c1 = coef ? rng.int(2, 4) : 1;
    const c2 = coef ? rng.int(2, 4) : 1;
    const left = [...(c1 > 1 ? [num(c1)] : []), p(a, m)];
    const right = [...(c2 > 1 ? [num(c2)] : []), p(a, n)];
    const b = pickVar(rng, [a]);
    if (d >= 3) {
      left.push(p(b, rng.int(1, 3)));
      right.push(p(b, rng.int(2, 4)));
    }
    if ((mode === 'bug-hunt' || mode === 'gap-fill') && d < 3) right.push(p(a, rng.int(1, 3)));
    return {
      start: mul(...left, ...right),
      instruction: 'Fasse zu möglichst wenigen Potenzen zusammen.',
      targetForms: ONE_POWER,
      domain: positive('a', 'b', 'x', 'y'),
      targetShape: asLatex(d >= 3 ? `k\\cdot ${a}^{p}${b}^{q}` : coef ? `k\\cdot ${a}^{p}` : `${a}^{p}`),
    };
  },
};

export const quotientSameBaseGen: Spec = {
  id: gid('quotient-same-base'),
  skills: [prSkill('quotient-same-base')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'gap-fill'],
  difficulties: ALL_LEVELS,
  provokes: [prBug('quotient-divides-exponents')],
  strategy: STRATEGY.powers,
  makeCore(rng, d) {
    const a = pickVar(rng);
    const n = rng.int(2, 3 + d);
    let m = rng.int(2, 4 + d);
    if (m === n) m += 2;
    const c2 = d >= 2 ? rng.int(2, 4) : 1;
    const c1 = c2 * rng.int(1, 3);
    const top = [...(c1 > 1 ? [num(c1)] : []), p(a, m)];
    if (d >= 3) top.push(p(pickVar(rng, [a]), rng.int(1, 3)));
    const bottom = c2 > 1 ? mul(num(c2), p(a, n)) : p(a, n);
    return {
      start: div(top.length > 1 ? mul(...top) : top[0]!, bottom),
      instruction: 'Vereinfache. Im Ergebnis keine negativen Exponenten.',
      targetForms: CLEAN,
      domain: positive('a', 'b', 'x', 'y'),
    };
  },
};

export const powerOfPowerGen: Spec = {
  id: gid('power-of-power'),
  skills: [prSkill('power-of-power')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'target-challenge', 'gap-fill'],
  difficulties: ALL_LEVELS,
  provokes: [prBug('power-of-power-adds'), bugPatternId('core', 'product-multiplies-exponents')],
  strategy: STRATEGY.powers,
  makeCore(rng, d) {
    const a = pickVar(rng);
    const [m, n, k] = [rng.int(2, 3), rng.int(2, 3), rng.int(1, 2 + d)];
    const inner = d >= 2 ? mul(num(rng.int(2, 3)), p(a, m)) : p(a, m);
    return {
      start: mul(pow(inner, num(n)), p(a, k)),
      instruction: 'Schreibe mit einer einzigen Potenz von ' + a + '.',
      targetForms: ONE_POWER,
      domain: positive(a),
      targetShape: asLatex(d >= 2 ? `k\\cdot ${a}^{p}` : `${a}^{p}`),
    };
  },
};

export const negativeExponentGen: Spec = {
  id: gid('negative-exponent'),
  skills: [prSkill('zero-negative-exponent')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'target-challenge', 'gap-fill'],
  difficulties: ALL_LEVELS,
  provokes: [bugPatternId('core', 'negative-exponent-sign')],
  strategy: STRATEGY.powers,
  makeCore(rng, d) {
    const a = pickVar(rng);
    const b = pickVar(rng, [a]);
    const m = rng.int(3, 4 + d);
    const n = rng.int(1, m - 1);
    const factors = [p(a, -m), p(a, n)];
    if (d >= 2) factors.push(p(b, rng.int(2, 3 + d)));
    if (d >= 4) factors.unshift(num(rng.int(2, 5)));
    return {
      start: mul(...factors),
      instruction: 'Vereinfache und schreibe ohne negative Exponenten.',
      targetForms: CLEAN,
      domain: positive(a, b),
      targetShape: asLatex(d >= 2 ? `\\frac{${b}^{q}}{${a}^{p}}` : `\\frac{1}{${a}^{p}}`),
    };
  },
};

export const mixedGen: Spec = {
  id: gid('mixed'),
  skills: [prSkill('mixed-simplification')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'gap-fill'],
  difficulties: [2, 3, 4, 5],
  provokes: [prBug('power-of-power-adds'), bugPatternId('core', 'product-multiplies-exponents'), bugPatternId('core', 'negative-exponent-sign')],
  strategy: STRATEGY.powers,
  makeCore(rng, d) {
    const a = pickVar(rng);
    const b = pickVar(rng, [a]);
    const n = rng.int(2, d >= 4 ? 3 : 2);
    const inner = mul(p(a, nonZero(rng, -2, 3)), p(b, nonZero(rng, -2, 2)));
    return {
      start: mul(pow(inner, num(n)), p(a, nonZero(rng, -4, 3)), p(b, nonZero(rng, -3, 4))),
      instruction: 'Vereinfache vollständig: jede Basis nur einmal, keine negativen Exponenten.',
      targetForms: CLEAN,
      domain: positive(a, b),
    };
  },
};

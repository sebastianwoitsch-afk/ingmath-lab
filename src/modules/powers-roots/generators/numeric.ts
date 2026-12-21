/** Generatoren mit reinen Zahlen – Kopfrechen-Garantie durch Rückwärts-Konstruktion. */
import { bugPatternId } from '@core/ids';
import { add, mul, num, pow, sqrt } from '@core/math/ast';
import { prBug, prSkill } from '../ids';
import { STRATEGY } from '../rules';
import { prNumberPolicy } from './common';
import { ALL_LEVELS, gid, NUMERIC, type Spec } from './common';

const VALUE = [{ id: 'numeric-value' as const }];

export const powerValueGen: Spec = {
  id: gid('power-value'),
  skills: [prSkill('power-definition')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'gap-fill'],
  difficulties: ALL_LEVELS,
  provokes: [prBug('base-times-exponent')],
  strategy: STRATEGY.numeric,
  makeCore(rng, d) {
    const term = () => {
      const base = d >= 3 && rng.chance(0.4) ? -rng.int(2, 3) : rng.int(2, d >= 2 ? 5 : 3);
      const e = rng.int(2, base === 2 || base === -2 ? 4 : 3);
      const k = rng.int(2, 3 + Math.min(d, 2));
      return mul(num(k), pow(num(base), num(e)));
    };
    return { start: add(term(), pow(num(rng.int(2, 3)), num(rng.int(2, 3)))), instruction: 'Berechne ohne Taschenrechner.', targetForms: VALUE, domain: NUMERIC };
  },
};

const TRIPLES: readonly (readonly [number, number])[] = [[3, 4], [4, 3], [6, 8], [8, 6], [5, 12], [12, 5], [9, 12], [8, 15]];

export const rootOfSumGen: Spec = {
  id: gid('root-of-sum'),
  skills: [prSkill('root-definition')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'gap-fill'],
  difficulties: ALL_LEVELS,
  provokes: [bugPatternId('core', 'root-of-sum')],
  strategy: STRATEGY.numeric,
  makeCore(rng, d) {
    const limit = prNumberPolicy(d).maxAbsCoefficient;
    const [x, y] = rng.pick(TRIPLES.filter(([u, v]) => Math.max(u, v) <= limit));
    return { start: sqrt(add(pow(num(x), num(2)), pow(num(y), num(2)))), instruction: 'Berechne.', targetForms: VALUE, domain: NUMERIC };
  },
};

export const rationalPowerValueGen: Spec = {
  id: gid('rational-power-value'),
  title: 'Potenzwert mit Bruch-Exponent',
  skills: [prSkill('rational-exponent')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'gap-fill'],
  difficulties: ALL_LEVELS,
  provokes: [prBug('rational-exponent-inverted'), bugPatternId('core', 'negative-exponent-sign')],
  strategy: STRATEGY.numeric,
  makeCore(rng, d) {
    const q = rng.pick(d >= 3 ? [2, 3, 4] : [2, 3]);
    const r = rng.int(2, q === 2 ? 5 : q === 3 ? 3 : 2); // Basis = r^q bleibt klein
    let pexp = rng.int(1, q === 2 ? 3 : 2);
    if (pexp % q === 0) pexp += 1;
    const negative = d >= 3 && rng.chance(0.4);
    return {
      start: pow(num(r ** q), num(negative ? -pexp : pexp, q)),
      instruction: 'Berechne ohne Taschenrechner.',
      targetForms: VALUE,
      domain: NUMERIC,
    };
  },
};

const PAIRS_10: readonly (readonly [number, number])[] = [[2, 5], [5, 2], [4, 25], [25, 4], [20, 5], [2, 50]];

export const sameExponentGen: Spec = {
  id: gid('same-exponent'),
  skills: [prSkill('same-exponent')],
  modes: ['scratchpad', 'blitz', 'gap-fill'],
  difficulties: ALL_LEVELS,
  provokes: [],
  strategy: STRATEGY.numeric,
  makeCore(rng, d) {
    const [x, y] = rng.pick(PAIRS_10.filter(([u, v]) => Math.max(u, v) <= prNumberPolicy(d).maxAbsCoefficient + 40));
    const n = rng.int(2, d >= 3 ? 3 : 2);
    return {
      start: mul(pow(num(x), num(n)), pow(num(y), num(n))),
      instruction: 'Berechne geschickt – ohne die Potenzen einzeln auszurechnen.',
      targetForms: VALUE,
      domain: NUMERIC,
    };
  },
};

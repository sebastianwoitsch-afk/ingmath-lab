/** Generatoren für Terme: Ausmultiplizieren, Binome, Faktorisieren, Bruchterme. */
import { bugPatternId } from '@core/ids';
import { add, div, mul, num, pow } from '@core/math/ast';
import { asLatex } from '@core/math/types';
import { frBug, frGen, frLaw, frSkill } from '../ids';
import { FR_STRATEGY } from '../rules';
import { ALL, gcd, lin, minus, nonZero, poly, realX, realXWithout, root, X, type Spec } from './common';

const EXPANDED = [{ id: 'expanded' as const }, { id: 'fr/collected' as const }];
const FACTORED = [{ id: 'fr/fully-factored' as const }];

export const distributeGen: Spec = {
  id: frGen('distribute'),
  skills: [frSkill('distribute')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'target-challenge', 'gap-fill'],
  difficulties: ALL,
  provokes: [frBug('distribute-partial'), bugPatternId('core', 'minus-distribution')],
  strategy: FR_STRATEGY.expand,
  makeCore(rng, d, mode) {
    const first = mul(num(rng.int(2, 5)), lin(rng.int(1, 4), nonZero(rng, -6, 6)));
    const inner = mul(num(rng.int(2, 4)), lin(rng.int(1, 3), nonZero(rng, -5, 5)));
    const second = d <= 1 && mode !== 'bug-hunt' ? num(nonZero(rng, -9, 9)) : rng.chance(0.6) ? minus(inner) : inner;
    return {
      start: add(first, second),
      instruction: 'Multipliziere aus und fasse zusammen.',
      targetForms: EXPANDED,
      domain: realX,
      targetShape: asLatex('p\\,x+q'),
    };
  },
};

export const binomialGen: Spec = {
  id: frGen('binomial'),
  skills: [frSkill('binomial')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'target-challenge', 'gap-fill'],
  difficulties: ALL,
  provokes: [bugPatternId('core', 'binomial-missing-cross-term')],
  strategy: FR_STRATEGY.expand,
  makeCore(rng, d) {
    const sq = (a: number, b: number) => pow(lin(a, b), num(2));
    let start;
    if (d <= 1) start = add(sq(1, nonZero(rng, -6, 6)), num(nonZero(rng, -9, 9)));
    else if (d <= 3 || rng.chance(0.5)) start = add(sq(rng.int(1, 3), nonZero(rng, -5, 5)), minus(sq(1, nonZero(rng, -4, 4))));
    else {
      const [a, b] = [rng.int(1, 3), rng.int(1, 6)];
      start = add(mul(lin(a, b), lin(a, -b)), mul(num(rng.int(2, 5)), X));
    }
    return { start, instruction: 'Multipliziere mit den binomischen Formeln aus und fasse zusammen.', targetForms: EXPANDED, domain: realX, targetShape: asLatex('a\\,x^2+b\\,x+c') };
  },
};

export const factorCommonGen: Spec = {
  id: frGen('factor-common'),
  skills: [frSkill('factor-common')],
  modes: ['scratchpad', 'blitz', 'target-challenge'],
  difficulties: ALL,
  provokes: [],
  strategy: FR_STRATEGY.factor,
  makeCore(rng, d) {
    for (;;) {
      const g = rng.int(2, 6);
      const k = d >= 2 ? rng.int(1, 2) : 0;
      const c1 = rng.int(1, 5);
      const c0 = nonZero(rng, -7, 7);
      const c2 = d >= 4 ? nonZero(rng, -3, 3) : 0;
      const inner = [c0, c1, c2];
      if (inner.filter((c) => c !== 0).reduce((acc, c) => gcd(acc, c), 0) !== 1) continue;
      const cs = Array.from({ length: k + 3 }, (_, i) => (i >= k ? g * (inner[i - k] ?? 0) : 0));
      return {
        start: poly(cs),
        instruction: 'Klammere den größtmöglichen gemeinsamen Faktor aus.',
        targetForms: FACTORED,
        domain: realX,
        targetShape: asLatex(k ? 'k\\,x^{m}\\left(\\ldots\\right)' : 'k\\left(\\ldots\\right)'),
      };
    }
  },
};

export const factorBinomialGen: Spec = {
  id: frGen('factor-binomial'),
  skills: [frSkill('factor-binomial')],
  modes: ['scratchpad', 'blitz', 'target-challenge', 'gap-fill'],
  difficulties: ALL,
  provokes: [bugPatternId('core', 'binomial-missing-cross-term')],
  strategy: FR_STRATEGY.factor,
  makeCore(rng, d, mode) {
    const a = d >= 2 ? rng.int(1, 3) : 1;
    const b = rng.int(1, 7);
    const g = d >= 3 || mode === 'gap-fill' ? rng.int(2, 4) : 1;
    const kind = rng.int(0, 2);
    // a²x² − b², a²x² + 2abx + b², a²x² − 2abx + b²
    const cs = kind === 0 ? [-b * b, 0, a * a] : kind === 1 ? [b * b, 2 * a * b, a * a] : [b * b, -2 * a * b, a * a];
    return {
      start: poly(cs.map((c) => c * g)),
      instruction: 'Faktorisiere vollständig.',
      targetForms: FACTORED,
      domain: realX,
      targetShape: asLatex(kind === 0 ? '(a-b)(a+b)' : '(a\\pm b)^2'),
    };
  },
};

export const vietaGen: Spec = {
  id: frGen('vieta'),
  skills: [frSkill('factor-vieta')],
  modes: ['scratchpad', 'blitz', 'target-challenge', 'gap-fill'],
  difficulties: ALL,
  provokes: [frBug('vieta-sign')],
  strategy: FR_STRATEGY.factor,
  shortcut: { rules: FR_STRATEGY.factor, lawId: frLaw('vieta'), label: 'Vieta: Nullstellen ablesen statt pq-Formel', longWay: (ls) => ls.some((l) => l.includes('\\pm') || l.includes('\\sqrt')) },
  makeCore(rng, d, mode) {
    for (;;) {
      const [r, s] = [nonZero(rng, -6, 6), nonZero(rng, -6, 6)];
      if (r + s === 0) continue; // sonst drittes Binom
      const g = d >= 3 || mode === 'gap-fill' ? rng.int(2, 3) : 1;
      return {
        start: poly([g * r * s, -g * (r + s), g]),
        instruction: 'Faktorisiere vollständig.',
        targetForms: FACTORED,
        domain: realX,
        targetShape: asLatex('(x-x_1)(x-x_2)'),
      };
    }
  },
};

export const rationalReduceGen: Spec = {
  id: frGen('rational-reduce'),
  skills: [frSkill('rational-reduce')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'gap-fill'],
  difficulties: ALL,
  provokes: [bugPatternId('core', 'cancel-across-sum'), frBug('vieta-sign')],
  strategy: FR_STRATEGY.rationalReduce,
  makeCore(rng) {
    for (;;) {
      const [r1, r2, r3] = [nonZero(rng, -5, 5), nonZero(rng, -5, 5), nonZero(rng, -5, 5)];
      if (new Set([r1, r2, r3]).size < 3 || r1 + r2 === 0 || r2 + r3 === 0) continue;
      const top = poly([r1 * r2, -(r1 + r2), 1]);
      const bottom = poly([r2 * r3, -(r2 + r3), 1]);
      return {
        start: div(top, bottom),
        instruction: 'Kürze den Bruchterm so weit wie möglich.',
        targetForms: [{ id: 'fully-reduced' as const }],
        domain: realXWithout(r2, r3),
      };
    }
  },
};

export const rationalAddGen: Spec = {
  id: frGen('rational-add'),
  skills: [frSkill('rational-add')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'gap-fill'],
  difficulties: ALL,
  provokes: [bugPatternId('core', 'fraction-add-across')],
  strategy: FR_STRATEGY.rationalAdd,
  makeCore(rng, d) {
    for (;;) {
      const [r, s] = [rng.int(-4, 4), rng.int(-4, 4)];
      if (r === s) continue;
      const [a, b] = [rng.int(1, 5), rng.int(1, 5)];
      const second = div(num(b), root(s));
      const start = add(div(num(a), root(r)), d >= 2 && rng.chance(0.5) ? minus(second) : second);
      return {
        start,
        instruction: 'Fasse zu einem einzigen Bruch zusammen.',
        targetForms: [{ id: 'single-fraction' as const }],
        domain: realXWithout(r, s),
      };
    }
  },
};

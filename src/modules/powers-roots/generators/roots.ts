/** Generatoren für Wurzelgesetze, rationale Exponenten und rationale Nenner. */
import { div, mul, num, pow, root, sqrt, sym } from '@core/math/ast';
import { asLatex, type ExprNode } from '@core/math/types';
import { prBug, prSkill } from '../ids';
import { STRATEGY } from '../rules';
import { ALL_LEVELS, gid, NUMERIC, p, pickVar, positive, type Spec } from './common';

const rootOf = (x: ExprNode, k: number): ExprNode => (k === 2 ? sqrt(x) : root(x, num(k)));

export const rootToPowerGen: Spec = {
  id: gid('root-to-power'),
  title: 'Wurzel → Potenz',
  skills: [prSkill('rational-exponent')],
  modes: ['target-challenge', 'scratchpad', 'bug-hunt', 'blitz', 'gap-fill'],
  difficulties: ALL_LEVELS,
  provokes: [prBug('rational-exponent-inverted')],
  strategy: STRATEGY.toPowerNotation,
  makeCore(rng, d, mode) {
    const x = pickVar(rng);
    const k = rng.pick(d >= 3 ? [2, 3, 4] : [2, 3]);
    let m = rng.int(1, k + 1);
    if (m === k) m += 1;
    const r = rootOf(p(x, m), k);
    const extra = rng.int(1, 2 + Math.min(d, 2));
    const start = d >= 2 || (mode === 'bug-hunt' || mode === 'gap-fill') ? (rng.chance(0.5) || (mode === 'bug-hunt' || mode === 'gap-fill') ? mul(r, p(x, extra)) : div(r, p(x, 1))) : r;
    return {
      start,
      instruction: 'Schreibe als eine Potenz mit rationalem Exponenten.',
      targetForms: [{ id: 'power-notation' }, { id: 'single-power' }],
      domain: positive(x),
      targetShape: asLatex(`${x}^{\\frac{p}{q}}`),
    };
  },
};

export const powerToRootGen: Spec = {
  id: gid('power-to-root'),
  title: 'Potenz → Wurzel',
  skills: [prSkill('rational-exponent')],
  modes: ['target-challenge', 'scratchpad', 'blitz'],
  difficulties: ALL_LEVELS,
  provokes: [prBug('rational-exponent-inverted')],
  strategy: STRATEGY.toRootNotation,
  makeCore(rng) {
    const x = pickVar(rng);
    const q = rng.pick([2, 3, 4, 5]);
    let pe = rng.int(1, q + 2);
    if (pe % q === 0) pe += 1;
    return {
      start: pow(sym(x), num(pe, q)),
      instruction: 'Schreibe in Wurzelschreibweise.',
      targetForms: [{ id: 'root-notation' }],
      domain: positive(x),
      targetShape: asLatex(`\\sqrt[q]{${x}^{p}}`),
    };
  },
};

const SQUARE_FREE = [2, 3, 5, 6, 7] as const;

export const partialRootGen: Spec = {
  id: gid('partial-root'),
  skills: [prSkill('root-laws')],
  modes: ['scratchpad', 'blitz', 'target-challenge'],
  difficulties: ALL_LEVELS,
  provokes: [],
  strategy: STRATEGY.roots,
  makeCore(rng, d) {
    if (d >= 2 && rng.chance(0.5)) {
      // √a · √b mit a·b = Quadratzahl
      const m = rng.pick(SQUARE_FREE);
      const [i, j] = [rng.int(1, 2), rng.int(2, 3)];
      return {
        start: mul(sqrt(num(m * i * i)), sqrt(num(m * j * j))),
        instruction: 'Berechne ohne Taschenrechner.',
        targetForms: [{ id: 'numeric-value' }],
        domain: NUMERIC,
        targetShape: asLatex('n'),
      };
    }
    const m = rng.pick(SQUARE_FREE);
    const k = rng.int(2, d >= 3 ? 6 : 4);
    return {
      start: sqrt(num(k * k * m)),
      instruction: 'Ziehe die Wurzel teilweise.',
      targetForms: [{ id: 'simplified-radical' }],
      domain: NUMERIC,
      targetShape: asLatex('k\\sqrt{m}'),
    };
  },
};

export const rationalizeGen: Spec = {
  id: gid('rationalize'),
  skills: [prSkill('rationalize-denominator')],
  modes: ['scratchpad', 'blitz', 'target-challenge', 'gap-fill'],
  difficulties: ALL_LEVELS,
  provokes: [],
  strategy: STRATEGY.rationalize,
  makeCore(rng, d) {
    const m = rng.pick(SQUARE_FREE);
    const t = rng.int(1, d >= 3 ? 4 : 2);
    const bottom = d >= 4 ? mul(num(rng.int(2, 3)), sqrt(num(m))) : sqrt(num(m));
    return {
      start: div(num(m * t * (d >= 4 ? 6 : 1)), bottom),
      instruction: 'Mache den Nenner rational und kürze.',
      targetForms: [{ id: 'rational-denominator' }, { id: 'fully-reduced' }],
      domain: NUMERIC,
      targetShape: asLatex('k\\sqrt{m}'),
    };
  },
};

/** L1–L2: Logarithmen ausrechnen, zusammenfassen, zerlegen, Basiswechsel – rückwärts aus glatten Werten. */
import { choiceCore, shuffle } from '@core/learning/generator/choice';
import type { TaskCore } from '@core/learning/types';
import { add, mul, neg, num, numR, op, pow, sym } from '@core/math/ast';
import * as Q from '@core/math/rational';
import type { ExprNode, Latex, Rational } from '@core/math/types';
import { prBug, prSkill } from '../ids';
import { STRATEGY } from '../rules';
import { E, mkLog } from '../rules/logs';
import { ALL_LEVELS, gid, NUMERIC, positive, type Spec } from './common';

const VALUE = [{ id: 'numeric-value' as const }];
const L = (arg: number | Rational, base: number): ExprNode => mkLog(typeof arg === 'number' ? num(arg) : numR(arg), num(base));
const ln = (a: ExprNode): ExprNode => op('Ln', a);

/** (Basis, Exponent) mit b^k im Kopfrechenbereich. */
const POWERS: readonly (readonly [number, number])[] = [
  [2, 2], [2, 3], [2, 4], [2, 5], [2, 6], [3, 2], [3, 3], [3, 4], [5, 2], [5, 3], [10, 2], [10, 3],
];

export const logValueGen: Spec = {
  id: gid('log-value'),
  title: 'Logarithmus berechnen',
  skills: [prSkill('log-definition')],
  modes: ['scratchpad', 'blitz', 'gap-fill'],
  difficulties: ALL_LEVELS,
  provokes: [prBug('log-wrong-definition')],
  strategy: STRATEGY.logValue,
  makeCore(rng, d, mode): TaskCore {
    const one = (): ExprNode => {
      const kind = d <= 1 || mode === 'bug-hunt' ? 'int' : d === 2 ? rng.pick(['int', 'ln'] as const) : d === 3 ? rng.pick(['int', 'neg', 'ln'] as const) : rng.pick(['neg', 'frac', 'ln', 'int'] as const);
      if (kind === 'ln') {
        const k = rng.pick(d <= 2 ? [2, 3, 4] : [2, 3, -1, -2]);
        return ln(pow(E, num(k)));
      }
      if (kind === 'frac') {
        const [b, a] = rng.pick([[4, 2], [8, 2], [9, 3], [25, 5], [27, 3], [16, 2]] as const);
        return L(a, b);
      }
      const [b, k] = rng.pick(POWERS.filter(([bb, kk]) => bb ** kk <= (d <= 2 ? 100 : 1000)));
      if (kind === 'neg') {
        const [bb, kk] = rng.pick([[2, 3], [2, 2], [3, 2], [5, 2], [10, 1], [2, 4]] as const);
        return L(Q.rat(1, bb ** kk), bb);
      }
      return L(b ** k, b);
    };
    const start = d >= 5 && mode !== 'bug-hunt' ? add(one(), neg(one())) : one();
    return { start, instruction: 'Berechne den Logarithmus ohne Taschenrechner.', targetForms: VALUE, domain: NUMERIC };
  },
};

/** Zusammenfassen: Summen und Vielfache von Logarithmen zu einer Zahl. */
const COMBINE: readonly { make: () => ExprNode; level: number }[] = [
  { level: 1, make: () => add(L(25, 10), L(4, 10)) },
  { level: 1, make: () => add(L(50, 10), L(2, 10)) },
  { level: 1, make: () => add(L(24, 2), neg(L(3, 2))) },
  { level: 2, make: () => add(L(40, 2), neg(L(5, 2))) },
  { level: 2, make: () => add(L(54, 3), neg(L(2, 3))) },
  { level: 2, make: () => add(L(6, 3), L(Q.rat(3, 2), 3)) },
  { level: 3, make: () => add(mul(num(2), L(5, 10)), L(4, 10)) },
  { level: 3, make: () => add(mul(num(2), L(6, 3)), neg(L(4, 3))) },
  { level: 3, make: () => add(mul(num(3), L(2, 10)), L(Q.rat(125, 1), 10)) },
  { level: 4, make: () => add(mul(num(2), L(12, 2)), neg(L(9, 2))) },
  { level: 4, make: () => add(mul(num(3), L(6, 2)), neg(L(27, 2))) },
];

export const logCombineGen: Spec = {
  id: gid('log-combine'),
  title: 'Logarithmen zusammenfassen',
  skills: [prSkill('log-laws')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'gap-fill'],
  difficulties: ALL_LEVELS,
  provokes: [prBug('log-sum-of-arguments'), prBug('log-power-outside')],
  strategy: STRATEGY.logCombine,
  makeCore(rng, d): TaskCore {
    const c = rng.pick(COMBINE.filter((x) => x.level <= Math.max(1, d) && x.level >= Math.min(d, 4) - 2));
    return { start: c.make(), instruction: 'Fasse mit den Logarithmengesetzen zusammen und berechne.', targetForms: VALUE, domain: NUMERIC };
  },
};

/** Zerlegen: ein Logarithmus mit Variable → Summe einfacher Logarithmen. */
export const logSplitGen: Spec = {
  id: gid('log-split'),
  title: 'Logarithmus zerlegen',
  skills: [prSkill('log-laws')],
  modes: ['scratchpad', 'target-challenge', 'gap-fill'],
  difficulties: [2, 3, 4, 5],
  provokes: [prBug('log-power-outside')],
  strategy: STRATEGY.logSplit,
  makeCore(rng, d): TaskCore {
    const x = sym('x');
    const pool = [
      () => ln(mul(pow(E, num(2)), x)),
      () => mkLog(mul(num(100), x), num(10)),
      () => mkLog(op('Divide', num(8), x), num(2)),
      () => ln(pow(x, num(3))),
      () => mkLog(mul(num(9), pow(x, num(2))), num(3)),
      () => ln(op('Divide', pow(x, num(2)), E)),
    ];
    const start = rng.pick(d <= 2 ? pool.slice(0, 4) : pool)();
    return {
      start,
      instruction: 'Zerlege mit den Logarithmengesetzen so weit wie möglich (x > 0).',
      targetForms: [{ id: 'pr/log-expanded' }],
      domain: positive('x'),
      targetShape: 'a+b\\cdot\\log x' as Latex,
    };
  },
};

/** Basiswechsel: log₄ 8 = log₂ 8 / log₂ 4. */
export const baseChangeGen: Spec = {
  id: gid('log-base-change'),
  title: 'Basiswechsel',
  skills: [prSkill('log-laws')],
  modes: ['scratchpad', 'blitz', 'gap-fill'],
  difficulties: [3, 4, 5],
  provokes: [prBug('log-quotient-as-difference')],
  strategy: STRATEGY.baseChange,
  makeCore(rng): TaskCore {
    const [a, b] = rng.pick([[8, 4], [4, 8], [32, 4], [27, 9], [9, 27], [16, 8], [125, 25], [32, 8]] as const);
    return { start: L(a, b), instruction: 'Berechne mit einem Basiswechsel (gemeinsame kleinere Basis).', targetForms: VALUE, domain: NUMERIC };
  },
};

/** L1: Potenzgleichung und Logarithmus sind zwei Lesarten derselben Aussage (Auswahl). */
export const logMeaningGen: Spec = {
  id: gid('log-meaning'),
  title: 'Bedeutung des Logarithmus (Auswahl)',
  skills: [prSkill('log-definition')],
  modes: ['scratchpad'],
  difficulties: [1, 2, 3],
  provokes: [prBug('log-wrong-definition')],
  strategy: STRATEGY.logValue,
  makeCore(rng): TaskCore {
    const [b, k] = rng.pick(POWERS.filter(([bb, kk]) => bb ** kk <= 1000 && bb !== kk));
    const v = b ** k;
    const m = (s: string) => `\\(${s}\\)`;
    if (rng.chance(0.5)) {
      return choiceCore({
        instruction: `Es gilt ${m(`${b}^{${k}}=${v}`)}.`,
        question: 'Wie lautet dieselbe Aussage als Logarithmus?',
        options: shuffle(rng, [
          { text: m(`\\log_{${b}} ${v}=${k}`), correct: true, feedback: `Richtig: Der Logarithmus fragt nach dem Exponenten – ${b} hoch ${k} ergibt ${v}.` },
          { text: m(`\\log_{${k}} ${v}=${b}`), correct: false, feedback: 'Basis und Exponent sind vertauscht. Die Basis der Potenz ist auch die Basis des Logarithmus.' },
          { text: m(`\\log_{${v}} ${b}=${k}`), correct: false, feedback: 'Basis und Argument sind vertauscht. log_b(x) fragt: b hoch wie viel ergibt x?' },
          { text: m(`\\log_{${b}} ${k}=${v}`), correct: false, feedback: 'Ergebnis und Argument sind vertauscht. Das Ergebnis des Logarithmus ist der Exponent.' },
        ]),
        explanation: 'b^x = y ist gleichbedeutend mit x = log_b(y): Der Logarithmus ist der gesuchte Exponent.',
      });
    }
    return choiceCore({
      instruction: `Es gilt ${m(`\\log_{${b}} ${v}=${k}`)}.`,
      question: 'Welche Potenz-Aussage ist gleichbedeutend?',
      options: shuffle(rng, [
        { text: m(`${b}^{${k}}=${v}`), correct: true, feedback: `Richtig: Der Logarithmus ${k} ist der Exponent zur Basis ${b}.` },
        { text: m(`${k}^{${b}}=${v}`), correct: false, feedback: 'Basis und Exponent sind vertauscht.' },
        { text: m(`${v}^{${k}}=${b}`), correct: false, feedback: 'Die Basis des Logarithmus ist die Basis der Potenz.' },
        { text: m(`${b}\\cdot ${k}=${v}`), correct: false, feedback: `Der Logarithmus ist keine Division: ${b} · ${k} = ${b * k}.`, bug: prBug('log-wrong-definition') },
      ]),
      explanation: 'log_b(y) = x heißt b^x = y.',
    });
  },
};

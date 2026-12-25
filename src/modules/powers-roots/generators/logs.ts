/** L1–L2: Logarithmen ausrechnen, zusammenfassen, zerlegen, Basiswechsel – rückwärts aus glatten Werten. */
import { again, askCore, tx } from '@core/learning/generator/ask';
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
  [4, 2], [4, 3], [6, 2], [7, 2], [8, 2], [9, 2], [12, 2], [6, 3],
];
/** log mit Basis als LaTeX; zur Basis 10 kurz lg. */
const lg = (b: number, arg: string | number): string => (b === 10 ? `\\lg ${arg}` : `\\log_{${b}} ${arg}`);
const isPower = (n: number, b: number): boolean => { for (let v = 1; v <= n; v *= b) if (v === n) return true; return false; };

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
      const kind = d <= 1 || mode === 'bug-hunt' ? 'int' : d === 2 ? 'mul' : d === 3 ? rng.pick(['neg', 'ln', 'neg'] as const) : rng.pick(['neg', 'frac', 'frac', 'ln'] as const);
      if (kind === 'mul') {
        const [b, k] = rng.pick(POWERS);
        return mul(num(rng.int(2, 5)), rng.chance(0.3) ? ln(pow(E, num(rng.int(2, 5)))) : L(b ** k, b));
      }
      if (kind === 'ln') {
        const k = rng.pick(d <= 2 ? [2, 3, 4] : [2, 3, -1, -2]);
        return ln(pow(E, num(k)));
      }
      if (kind === 'frac') {
        const [b, a] = rng.pick([[4, 2], [8, 2], [9, 3], [25, 5], [27, 3], [16, 2], [16, 8], [4, 8], [100, 10], [100, 1000], [8, 4], [9, 27], [27, 9], [49, 7]] as const);
        return L(a, b);
      }
      const [b, k] = rng.pick(POWERS.filter(([bb, kk]) => bb ** kk <= (d <= 2 ? 100 : 1000)));
      if (kind === 'neg') {
        const [bb, kk] = rng.pick([[2, 3], [2, 2], [3, 2], [5, 2], [10, 1], [2, 4], [10, 2], [3, 1], [4, 2], [7, 1], [2, 5]] as const);
        return L(Q.rat(1, bb ** kk), bb);
      }
      return L(b ** k, b);
    };
    const start = d >= 4 && mode !== 'bug-hunt' ? add(one(), rng.chance(0.5) ? one() : neg(one())) : one();
    return { start, instruction: 'Berechne den Logarithmus ohne Taschenrechner.', targetForms: VALUE, domain: NUMERIC };
  },
  asks: {
    5: again((rng) => {
      const [b, k] = rng.pick(POWERS);
      if (b === 10) return null;
      const kind = rng.int(0, 2);
      if (kind === 2 && b ** k > 130) return null;
      const v = b ** k;
      const eq = kind === 0 ? `${lg(b, 'a')}=${k}` : kind === 1 ? `\\log_{a} ${v}=${k}` : `${lg(b, 'a')}=-${k}`;
      const value = kind === 0 ? v : kind === 1 ? b : Q.rat(1, v);
      const as = kind === 1 ? `a^{${k}}=${v}` : `${b}^{${kind === 0 ? k : -k}}=a`;
      return askCore({
        instruction: `Welche Zahl gehört für ${tx('a')} hin? ${tx(eq)}`,
        find: [{ name: 'a', value, wrong: kind === 1 ? [[Q.rat(v, k), 'Der Logarithmus ist keine Division.', prBug('log-wrong-definition')]] : [[b * k, 'Der Logarithmus ist keine Multiplikation: Er nennt den Exponenten.', prBug('log-wrong-definition')], [k ** b, 'Basis und Exponent sind vertauscht.'], ...(kind === 2 ? [[-v, 'Ein negativer Exponent macht einen Bruch, keine negative Zahl.'] as const] : [])] }],
        check: eq,
        hints: ['Schreib die Zeile als Potenz: Basis hoch Ergebnis ergibt das, was hinter dem Logarithmus steht.', `${tx(as)}.`],
        solution: `${tx(as)}, also ${tx(`a=${kind === 2 ? `\\frac{1}{${v}}` : kind === 0 ? v : b}`)}.`,
      });
    }),
  },
};

/** Zusammenfassen: Summen und Vielfache von Logarithmen zu einer Zahl – rückwärts aus b^k gebaut. */
export const logCombineGen: Spec = {
  id: gid('log-combine'),
  title: 'Logarithmen zusammenfassen',
  skills: [prSkill('log-laws')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'gap-fill'],
  difficulties: ALL_LEVELS,
  provokes: [prBug('log-sum-of-arguments'), prBug('log-power-outside')],
  strategy: STRATEGY.logCombine,
  policy: () => ({ maxAbsCoefficient: 1000, maxAbsIntermediate: 1000, maxDenominator: 36, maxExponent: 10, allowNegative: true }),
  makeCore(rng, d): TaskCore {
    const base = { instruction: 'Fasse mit den Logarithmengesetzen zusammen und berechne.', targetForms: VALUE, domain: NUMERIC };
    for (;;) {
      const b = rng.pick([2, 3, 5, 6, 10, 10]);
      const k = rng.int(1, b === 2 ? 5 : b === 3 ? 4 : 3);
      const v = b ** k;
      const w = rng.int(2, 12);
      if (isPower(w, b)) continue;
      if (d <= 1) {
        // u · w = b^k
        if (v % w !== 0 || v / w < 2 || isPower(v / w, b)) continue;
        return { ...base, start: rng.chance(0.5) ? add(L(v / w, b), L(w, b)) : add(L(w, b), L(v / w, b)) };
      }
      if (d === 2) {
        if (v * w > 400) continue;
        return { ...base, start: add(L(v * w, b), neg(L(w, b))) };
      }
      const n = rng.int(2, 3);
      const p = w ** n;
      if (d === 3) {
        if (p > 1000) continue;
        const [x, y] = [Q.rat(v, p), Q.rat(p, v)];
        // n·log w + log(b^k/w^n) oder n·log w − log(w^n/b^k)
        if (x.den === 1 && x.num > 1 && x.num <= 500) return { ...base, start: add(mul(num(n), L(w, b)), L(x, b)) };
        if (y.den === 1 && y.num > 1) return { ...base, start: add(mul(num(n), L(w, b)), neg(L(y, b))) };
        continue;
      }
      // Stufe 4: drei Logarithmen, der erste mit Faktor
      const s = rng.int(2, 9);
      if (p * s > 500 || isPower(s, b)) continue;
      const rest = Q.rat(p * s, v);
      if (rest.den !== 1 || rest.num < 2) continue;
      return { ...base, start: add(mul(num(n), L(w, b)), L(s, b), neg(L(rest, b))) };
    }
  },
  asks: {
    5: again((rng) => {
      const b = rng.pick([2, 3, 5, 10]);
      const [a, w] = [rng.int(2, 15), rng.int(2, 9)];
      const kind = rng.int(0, 2);
      if (kind === 2) {
        const n = rng.int(2, 3);
        if (a > 10) return null;
        const eq = `${n}\\cdot ${lg(b, 'a')}=${lg(b, a ** n)}`;
        return askCore({
          instruction: `Welche positive Zahl gehört für ${tx('a')} hin? ${tx(eq)}`,
          find: [{ name: 'a', value: a, wrong: [[Q.rat(a ** n, n), 'Der Faktor vor dem Logarithmus wird zum Exponenten, nicht zum Faktor.', prBug('log-power-outside')], [a ** n, 'Der Faktor links fehlt noch.']] }],
          check: eq,
          hints: ['Zieh den Faktor als Exponenten in den Logarithmus.', `${tx(`a^{${n}}=${a ** n}`)}.`],
          solution: `Links steht ${tx(lg(b, `\\left(a^{${n}}\\right)`))}. Aus ${tx(`a^{${n}}=${a ** n}`)} folgt ${tx(`a=${a}`)}.`,
        });
      }
      const plus = kind === 0;
      const [left, right] = plus ? [w, a * w] : [a * w, w];
      const eq = plus ? `${lg(b, 'a')}+${lg(b, w)}=${lg(b, right)}` : `${lg(b, left)}-${lg(b, 'a')}=${lg(b, w)}`;
      return askCore({
        instruction: `Welche Zahl gehört für ${tx('a')} hin? ${tx(eq)}`,
        find: [{ name: 'a', value: a, wrong: [[a * w - w, `Logarithmen addieren heißt: die Zahlen darin malnehmen, nicht ${plus ? 'addieren' : 'subtrahieren'}.`, prBug('log-sum-of-arguments')]] }],
        check: eq,
        hints: [plus ? 'Plus vor dem Logarithmus bedeutet mal im Logarithmus.' : 'Minus vor dem Logarithmus bedeutet geteilt im Logarithmus.', `${tx(plus ? `a\\cdot ${w}=${a * w}` : `\\frac{${a * w}}{a}=${w}`)}.`],
        solution: `${tx(`a=${a * w}:${w}=${a}`)}.`,
      });
    }),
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
    const b = rng.pick([0, 2, 3, 5, 10]); // 0 steht für ln
    const k = rng.int(1, b === 0 ? 5 : b === 2 ? 6 : b === 3 ? 4 : 3);
    const c: ExprNode = b === 0 ? (k === 1 ? E : pow(E, num(k))) : num(b ** k);
    const log = (arg: ExprNode) => (b === 0 ? ln(arg) : mkLog(arg, num(b)));
    const xn = d >= 4 ? pow(x, num(rng.int(2, 5))) : x;
    const arg = d <= 2 ? (rng.chance(0.2) ? pow(x, num(rng.int(2, 6))) : mul(c, x)) : rng.chance(d >= 4 ? 0.3 : 0.5) ? op('Divide', c, xn) : d === 3 ? op('Divide', x, c) : rng.chance(0.5) ? mul(c, xn) : op('Divide', xn, c);
    return {
      start: log(arg),
      instruction: 'Zerlege mit den Logarithmengesetzen so weit wie möglich (x > 0).',
      targetForms: [{ id: 'pr/log-expanded' }],
      domain: positive('x'),
      targetShape: 'a+b\\cdot\\log x' as Latex,
    };
  },
  asks: {
    5(rng) {
      const b = rng.pick([2, 3, 5, 10]);
      const [k, n] = [rng.int(1, b === 2 ? 5 : 3), rng.int(2, 5)];
      const under = rng.chance(0.4);
      const v = b ** k;
      const eq = under ? `${lg(b, `\\left(\\frac{x^{${n}}}{${v}}\\right)`)}=p\\cdot ${lg(b, 'x')}+q` : `${lg(b, `\\left(${v}x^{${n}}\\right)`)}=p\\cdot ${lg(b, 'x')}+q`;
      const q = under ? -k : k;
      return askCore({
        instruction: `Welche Zahlen gehören für ${tx('p')} und ${tx('q')} hin? ${tx(eq)}`,
        find: [
          { name: 'p', value: n, wrong: [[k, `Das ist der Anteil von ${v}. p gehört zu x.`]] },
          { name: 'q', value: q, wrong: [[-q, under ? 'Geteilt im Logarithmus wird zu minus.' : 'Mal im Logarithmus wird zu plus.'], [under ? -v : v, `Der Logarithmus von ${v} ist gefragt, nicht ${v} selbst.`], [n * q, 'Der Exponent gehört nur zu x, nicht zur Zahl.', prBug('log-power-outside')]] },
        ],
        check: eq,
        hints: ['Zerlege erst Produkt oder Bruch, dann zieh den Exponenten nach vorn.', `Es bleiben ${tx(lg(b, `\\left(x^{${n}}\\right)`))} und ${tx(`${under ? '-' : ''}${lg(b, v)}`)}.`],
        solution: `${tx(`${lg(b, v)}=${k}`)}. Also ist ${tx(`p=${n}`)} und ${tx(`q=${q}`)}.`,
      });
    },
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
  makeCore(rng, d): TaskCore {
    for (;;) {
      const c = rng.pick([2, 2, 2, 3, 3, 5]);
      const max = c === 2 ? 7 : c === 3 ? 5 : 4;
      const [i, j] = [rng.int(1, max), rng.int(2, c === 2 ? 5 : 3)];
      if (i % j === 0) continue;
      const task = L(c ** i, c ** j);
      // Stufe 4: der Logarithmus steht mit einer Zahl davor
      return { start: d >= 4 ? mul(num(rng.int(2, 6)), task) : task, instruction: 'Berechne mit einem Basiswechsel (gemeinsame kleinere Basis).', plain: 'Berechne ohne Taschenrechner.', targetForms: VALUE, domain: NUMERIC };
    }
  },
  policy: () => ({ maxAbsCoefficient: 700, maxAbsIntermediate: 700, maxDenominator: 25, maxExponent: 10, allowNegative: true }),
  asks: {
    5: again((rng) => {
      const c = rng.pick([2, 2, 3, 5]);
      const [i, j] = [rng.int(1, c === 2 ? 6 : 4), rng.int(2, c === 2 ? 5 : 3)];
      if (i % j === 0 || Q.gcd(i, j) !== 1 || c ** i > 300 || c ** j > 300) return null;
      const eq = `\\log_{${c ** j}} a=\\frac{${i}}{${j}}`;
      return askCore({
        instruction: `Welche Zahl gehört für ${tx('a')} hin? ${tx(eq)}`,
        find: [{ name: 'a', value: c ** i, wrong: [[Q.rat(c ** j * i, j), 'Der Logarithmus nennt den Exponenten, nicht einen Faktor.', prBug('log-wrong-definition')]] }],
        check: eq,
        hints: ['Schreib die Zeile als Potenz mit Bruch im Exponenten.', `${tx(`a=${c ** j}^{\\frac{${i}}{${j}}}`)}, und ${tx(`${c ** j}=${c}^{${j}}`)}.`],
        solution: `${tx(`a=\\left(${c}^{${j}}\\right)^{\\frac{${i}}{${j}}}=${c}^{${i}}=${c ** i}`)}.`,
      });
    }),
  },
};

/** L1: Potenzgleichung und Logarithmus sind zwei Lesarten derselben Aussage (Auswahl). */
export const logMeaningGen: Spec = {
  id: gid('log-meaning'),
  title: 'Bedeutung des Logarithmus (Auswahl)',
  skills: [prSkill('log-definition')],
  modes: ['scratchpad'],
  difficulties: [1, 3],
  provokes: [prBug('log-wrong-definition')],
  strategy: STRATEGY.logValue,
  makeCore(rng, d): TaskCore {
    const [b, k0] = rng.pick(POWERS.filter(([bb, kk]) => bb ** kk <= 1000 && bb !== kk));
    // Ab Stufe 3 ist der Exponent negativ, das Argument also ein Bruch
    const k = d >= 3 ? -k0 : k0;
    const v = d >= 3 ? `\\frac{1}{${b ** k0}}` : `${b ** k0}`;
    const m = tx;
    if (rng.chance(0.5)) {
      return choiceCore({
        instruction: `Es gilt ${m(`${b}^{${k}}=${v}`)}.`,
        question: 'Wie lautet dieselbe Aussage als Logarithmus?',
        options: shuffle(rng, [
          { text: m(`\\log_{${b}} ${v}=${k}`), correct: true, feedback: `Richtig: Der Logarithmus fragt nach dem Exponenten – ${m(`${b}^{${k}}=${v}`)}.` },
          { text: m(d >= 3 ? `\\log_{${b}} ${v}=${k0}` : `\\log_{${k}} ${v}=${b}`), correct: false, feedback: d >= 3 ? 'Das Minus im Exponenten fehlt. Ohne Minus käme eine Zahl größer als 1 heraus.' : 'Basis und Exponent sind vertauscht. Die Basis der Potenz ist auch die Basis des Logarithmus.' },
          { text: m(d >= 3 ? `\\log_{${b}} ${b ** k0}=${k}` : `\\log_{${v}} ${b}=${k}`), correct: false, feedback: d >= 3 ? 'Hinter dem Logarithmus steht das Ergebnis der Potenz, hier also der Bruch.' : 'Basis und Argument sind vertauscht. log_b(x) fragt: b hoch wie viel ergibt x?' },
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
        { text: m(d >= 3 ? `${b}^{${k0}}=${v}` : `${k}^{${b}}=${v}`), correct: false, feedback: d >= 3 ? 'Das Minus im Exponenten fehlt.' : 'Basis und Exponent sind vertauscht.' },
        { text: m(`${d >= 3 ? `\\left(${v}\\right)` : v}^{${k}}=${b}`), correct: false, feedback: 'Die Basis des Logarithmus ist die Basis der Potenz.' },
        { text: m(`${b}\\cdot ${k < 0 ? `\\left(${k}\\right)` : k}=${v}`), correct: false, feedback: `Der Logarithmus ist kein Faktor: ${b} · ${k < 0 ? `(${k})` : k} = ${b * k}.`, bug: prBug('log-wrong-definition') },
      ]),
      explanation: 'log_b(y) = x heißt b^x = y.',
    });
  },
};

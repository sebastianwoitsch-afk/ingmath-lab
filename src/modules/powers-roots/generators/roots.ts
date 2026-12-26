/** Generatoren für Wurzelgesetze, rationale Exponenten und rationale Nenner. */
import { again, askCore, tx } from '@core/learning/generator/ask';
import { div, mul, num, pow, root, sqrt, sym } from '@core/math/ast';
import * as Q from '@core/math/rational';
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
    const practice = mode === 'bug-hunt' || mode === 'gap-fill';
    const k = rng.pick(d >= 3 ? [2, 3, 4] : [2, 3]);
    let m = rng.int(1, k + 1);
    if (m === k) m += 1;
    const r = rootOf(p(x, m), k);
    const extra = rng.int(1, 4);
    const start =
      d <= 1 && !practice
        ? rootOf(p(x, m + (rng.chance(0.4) ? k : 0)), k)
        : d <= 2 || practice
          ? mul(r, p(x, extra))
          : d === 3
            ? div(p(x, m + extra), rootOf(p(x, m), k)) // Stufe 3: die Wurzel steht im Nenner
            : mul(rootOf(sym(x), 2), rootOf(p(x, rng.pick([1, 2])), 3), ...(rng.chance(0.5) ? [p(x, rng.int(1, 3))] : [])); // zwei verschiedene Wurzeln
    return {
      start,
      instruction: 'Schreibe als eine Potenz mit rationalem Exponenten.',
      targetForms: [{ id: 'power-notation' }, { id: 'single-power' }],
      domain: positive(x),
      targetShape: asLatex(`${x}^{\\frac{p}{q}}`),
    };
  },
  asks: {
    5: again((rng) => {
      const x = pickVar(rng, ['a']);
      const [k, m] = [rng.pick([2, 3, 4]), rng.int(1, 3)];
      const total = rng.int(1, 4);
      const a = Q.sub(Q.rat(total), Q.rat(m, k));
      if (m % k === 0 || a.num <= 0) return null;
      const eq = `${k === 2 ? '\\sqrt' : `\\sqrt[${k}]`}{${m === 1 ? x : `${x}^{${m}}`}}\\cdot ${x}^{a}=${total === 1 ? x : `${x}^{${total}}`}`;
      const frac = `\\frac{${m}}{${k}}`;
      return askCore({
        instruction: `Welcher Bruch gehört für ${tx('a')} hin? ${tx(eq)}`,
        find: [{ name: 'a', value: a, wrong: [[Q.sub(Q.rat(total), Q.rat(k, m)), 'Zähler und Nenner sind vertauscht: Die Wurzelzahl steht unten.', prBug('rational-exponent-inverted')], [Q.rat(total * k, m), 'Beim Malnehmen werden Exponenten addiert.']] }],
        check: eq,
        hints: ['Schreib die Wurzel als Potenz mit Bruch im Exponenten.', `${tx(`${frac}+a=${total}`)}.`],
        solution: `${tx(`a=${total}-${frac}=${a.den === 1 ? a.num : `\\frac{${a.num}}{${a.den}}`}`)}.`,
      });
    }),
  },
};

export const powerToRootGen: Spec = {
  id: gid('power-to-root'),
  title: 'Potenz → Wurzel',
  skills: [prSkill('rational-exponent')],
  modes: ['target-challenge', 'scratchpad', 'blitz'],
  difficulties: [1, 2, 5],
  provokes: [prBug('rational-exponent-inverted')],
  strategy: STRATEGY.toRootNotation,
  makeCore(rng, d) {
    const x = pickVar(rng);
    const q = rng.pick([2, 3, 4, 5]);
    let pe = d <= 1 ? 1 : rng.int(2, q + 4);
    if (pe > 1 && pe % q === 0) pe += 1;
    const factor = rng.int(2, 9);
    const power = pow(sym(x), num(pe, q));
    return {
      start: rng.chance(d <= 1 ? 0.8 : 0.3) ? mul(num(factor), power) : power,
      instruction: 'Schreibe in Wurzelschreibweise.',
      targetForms: [{ id: 'root-notation' }],
      domain: positive(x),
      targetShape: asLatex(`\\sqrt[q]{${x}^{p}}`),
    };
  },
  asks: {
    5: again((rng) => {
      const x = pickVar(rng, ['n']);
      const [t, b, f] = [rng.int(1, 5), rng.int(2, 5), rng.int(2, 3)];
      if (Q.gcd(t, b) !== 1 || t * f > 12) return null;
      const root = rng.chance(0.5);
      const eq = root ? `\\sqrt[n]{${x}^{${t * f}}}=${x}^{\\frac{${t}}{${b}}}` : `\\sqrt[${b * f}]{${x}^{n}}=${x}^{\\frac{${t}}{${b}}}`;
      const value = root ? b * f : t * f;
      return askCore({
        instruction: `Welche Zahl gehört für ${tx('n')} hin? ${tx(eq)}`,
        find: [{ name: 'n', value, wrong: [[root ? b : t, 'So stünde es im gekürzten Bruch. Hier ist er noch erweitert.'], [root ? t * f : b * f, 'Oben steht der Exponent, unten die Wurzelzahl.', prBug('rational-exponent-inverted')]] }],
        ...(root ? {} : { check: eq }),
        hints: ['Schreib die Wurzel als Potenz mit Bruch im Exponenten.', `${tx(root ? `\\frac{${t * f}}{n}=\\frac{${t}}{${b}}` : `\\frac{n}{${b * f}}=\\frac{${t}}{${b}}`)}. Mit welcher Zahl wurde erweitert?`],
        solution: `Erweitert wurde mit ${f}: ${tx(`\\frac{${t}}{${b}}=\\frac{${t * f}}{${b * f}}`)}, also ${tx(`n=${value}`)}.`,
      });
    }),
  },
};

const SQUARE_FREE = [2, 3, 5, 6, 7, 10, 11] as const;

export const partialRootGen: Spec = {
  id: gid('partial-root'),
  title: 'Teilweise Wurzel ziehen',
  skills: [prSkill('root-laws')],
  modes: ['scratchpad', 'blitz', 'target-challenge'],
  difficulties: ALL_LEVELS,
  provokes: [],
  strategy: STRATEGY.roots,
  makeCore(rng, d) {
    const m = rng.pick(SQUARE_FREE);
    if (d === 2) {
      // √a · √b mit a·b = Quadratzahl
      const [i, j] = [rng.int(1, 2), rng.int(2, 3)];
      return {
        start: mul(sqrt(num(m * i * i)), sqrt(num(m * j * j))),
        instruction: 'Berechne ohne Taschenrechner.',
        targetForms: [{ id: 'numeric-value' }],
        domain: NUMERIC,
        targetShape: asLatex('n'),
      };
    }
    if (d >= 4) {
      // Stufe 4: erst zusammenfassen, dann teilweise ziehen
      const [a, b] = rng.pick([[2, 6], [3, 6], [2, 10], [5, 10], [6, 10], [3, 15], [5, 15], [6, 15], [10, 15], [2, 14], [7, 14], [6, 14], [3, 21], [7, 21]] as const);
      return {
        start: mul(...(rng.chance(0.5) ? [num(rng.int(2, 3))] : []), sqrt(num(a)), sqrt(num(b))),
        instruction: 'Fasse zu einer Wurzel zusammen und ziehe sie teilweise.',
        targetForms: [{ id: 'simplified-radical' }],
        domain: NUMERIC,
        targetShape: asLatex('k\\sqrt{m}'),
      };
    }
    const k = d <= 1 ? rng.int(2, 4) : rng.int(5, 9);
    return {
      start: sqrt(num(k * k * m)),
      instruction: 'Ziehe die Wurzel teilweise.',
      targetForms: [{ id: 'simplified-radical' }],
      domain: NUMERIC,
      targetShape: asLatex('k\\sqrt{m}'),
    };
  },
  asks: {
    5: again((rng) => {
      const m = rng.pick(SQUARE_FREE);
      const [i, j] = [rng.int(2, 5), rng.int(2, 5)];
      if (i === j) return null;
      if (rng.chance(0.4)) {
        const eq = `${i}\\sqrt{${m}}=\\sqrt{a}`;
        return askCore({
          instruction: `Welche Zahl gehört für ${tx('a')} hin? ${tx(eq)}`,
          find: [{ name: 'a', value: i * i * m, wrong: [[i * m, 'Unter die Wurzel kommt die Zahl nur zum Quadrat.'], [i * i + m, 'Die Zahlen unter der Wurzel werden malgenommen, nicht addiert.']] }],
          check: eq,
          hints: ['Schreib die Zahl davor selbst als Wurzel.', `${tx(`${i}=\\sqrt{${i * i}}`)}.`],
          solution: `${tx(`\\sqrt{${i * i}}\\cdot \\sqrt{${m}}=\\sqrt{${i * i * m}}`)}, also ${tx(`a=${i * i * m}`)}.`,
        });
      }
      const minus = i > j && rng.chance(0.5);
      const eq = `\\sqrt{${i * i * m}}${minus ? '-' : '+'}\\sqrt{${j * j * m}}=a\\cdot \\sqrt{${m}}`;
      const value = minus ? i - j : i + j;
      return askCore({
        instruction: `Welche Zahl gehört für ${tx('a')} hin? ${tx(eq)}`,
        find: [{ name: 'a', value, wrong: [[i * j, 'Gleiche Wurzeln werden wie x zusammengezählt, nicht malgenommen.'], [i, 'Die zweite Wurzel fehlt noch.']] }],
        check: eq,
        hints: [`Zieh beide Wurzeln teilweise, sodass ${tx(`\\sqrt{${m}}`)} übrig bleibt.`, `${tx(`${i}\\sqrt{${m}}${minus ? '-' : '+'}${j}\\sqrt{${m}}`)}. Das geht wie ${tx(`${i}x${minus ? '-' : '+'}${j}x`)}.`],
        solution: `${tx(`${i}\\sqrt{${m}}${minus ? '-' : '+'}${j}\\sqrt{${m}}=${value}\\sqrt{${m}}`)}, also ${tx(`a=${value}`)}.`,
      });
    }),
  },
};

export const rationalizeGen: Spec = {
  id: gid('rationalize'),
  title: 'Nenner rational machen',
  skills: [prSkill('rationalize-denominator')],
  modes: ['scratchpad', 'blitz', 'target-challenge', 'gap-fill'],
  difficulties: ALL_LEVELS,
  provokes: [],
  strategy: STRATEGY.rationalize,
  makeCore(rng, d) {
    const m = rng.pick(SQUARE_FREE);
    // Stufe 1: geht glatt auf, Stufe 2: ein Bruch bleibt, ab Stufe 3 steht noch eine Zahl im Nenner
    const c = rng.int(2, d >= 4 ? 5 : 3);
    let t = d === 2 ? rng.int(1, 11) : rng.int(1, 5);
    if (d === 2 && t % m === 0) t += 1;
    const top = d === 1 ? m * t : d === 2 ? t : d === 3 ? m * t * c : c * rng.int(0, 3) + rng.int(1, c - 1);
    return {
      start: div(num(top), d >= 3 ? mul(num(c), sqrt(num(m))) : sqrt(num(m))),
      instruction: 'Mache den Nenner rational und kürze.',
      targetForms: [{ id: 'rational-denominator' }, { id: 'fully-reduced' }],
      domain: NUMERIC,
      targetShape: asLatex('k\\sqrt{m}'),
    };
  },
  asks: {
    4: again((rng) => {
      // Drittes Binom im Nenner: 1/(√5 − 2) = √5 + 2
      const [m, b] = rng.pick([[2, 1], [5, 2], [3, 1], [6, 2], [10, 3], [7, 2], [7, 1], [5, 1], [11, 3], [6, 1], [13, 3], [17, 4]] as const);
      const d = m - b * b;
      const [t, up] = [rng.int(1, 3), rng.chance(0.5)];
      const eq = `\\frac{${t * d}}{\\sqrt{${m}}${up ? '+' : '-'}${b}}=${t === 1 ? '' : t}\\sqrt{${m}}+a`;
      const value = (up ? -1 : 1) * t * b;
      return askCore({
        instruction: `Welche Zahl gehört für ${tx('a')} hin? Erweitere so, dass die Wurzel aus dem Nenner verschwindet. ${tx(eq)}`,
        find: [{ name: 'a', value, wrong: [[-value, 'Erweitert wird mit dem umgekehrten Vorzeichen, damit das dritte Binom entsteht.']] }],
        check: eq,
        hints: ['Denk an das dritte Binom: (u − v)(u + v) = u² − v².', `Erweitere mit ${tx(`\\sqrt{${m}}${up ? '-' : '+'}${b}`)}. Im Nenner steht dann ${tx(`${m}-${b * b}=${d}`)}.`],
        solution: `Nach dem Erweitern steht dort ${tx(`\\frac{${t * d}\\left(\\sqrt{${m}}${up ? '-' : '+'}${b}\\right)}{${d}}=${t === 1 ? '' : t}\\sqrt{${m}}${value < 0 ? value : `+${value}`}`)}, also ${tx(`a=${value}`)}.`,
      });
    }),
    5(rng) {
      const [m, k, c] = [rng.pick(SQUARE_FREE), rng.int(1, 6), rng.int(2, 5)];
      const inTop = rng.chance(0.6);
      const right = `${k === 1 ? '' : k}\\sqrt{${m}}`;
      const eq = inTop ? `\\frac{a}{\\sqrt{${m}}}=${right}` : `\\frac{${m * k * c}}{a\\cdot \\sqrt{${m}}}=${right}`;
      return askCore({
        instruction: `Welche Zahl gehört für ${tx('a')} hin? ${tx(eq)}`,
        find: [{ name: 'a', value: inTop ? k * m : c, wrong: [[inTop ? k : k * c, inTop ? 'Beim Malnehmen mit der Wurzel entsteht noch ein Faktor: √m · √m = m.' : 'Der Faktor rechts steckt noch mit drin.']] }],
        check: eq,
        hints: [`Nimm beide Seiten mal ${tx(`\\sqrt{${m}}`)}.`, `${tx(`\\sqrt{${m}}\\cdot \\sqrt{${m}}=${m}`)}. ${inTop ? 'Damit steht a allein da.' : `Links bleibt ${tx(`\\frac{${m * k * c}}{a}`)}, rechts ${m * k}.`}`],
        solution: inTop ? `${tx(`a=${k}\\cdot ${m}=${k * m}`)}.` : `${tx(`a=${m * k * c}:${m * k}=${c}`)}.`,
      });
    },
  },
};

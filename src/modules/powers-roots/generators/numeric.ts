/** Generatoren mit reinen Zahlen – Kopfrechen-Garantie durch Rückwärts-Konstruktion. */
import { bugPatternId } from '@core/ids';
import { again, askCore, dec, tn, tx } from '@core/learning/generator/ask';
import { add, mul, neg, num, numR, pow, root, sqrt } from '@core/math/ast';
import * as Q from '@core/math/rational';
import type { NumberPolicy } from '@core/learning/types';
import type { ExprNode } from '@core/math/types';
import { prBug, prSkill } from '../ids';
import { STRATEGY } from '../rules';
import { ALL_LEVELS, gid, NUMERIC, type Spec } from './common';

const VALUE = [{ id: 'numeric-value' as const }];
/** Reine Zahlenaufgaben: Zwischenwerte höchstens vierstellig, Brüche mit kleinem Nenner. */
const numbers = (max: number, den = 25) => (): NumberPolicy => ({ maxAbsCoefficient: max, maxAbsIntermediate: max, maxDenominator: den, maxExponent: 10, allowNegative: true });
const asked = (name: string): string => `Welche Zahl gehört für ${tx(name)} hin?`;

export const powerValueGen: Spec = {
  id: gid('power-value'),
  skills: [prSkill('power-definition')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'gap-fill'],
  difficulties: ALL_LEVELS,
  provokes: [prBug('base-times-exponent')],
  strategy: STRATEGY.numeric,
  policy: numbers(700, 32),
  makeCore(rng, level, mode) {
    const d = mode === 'bug-hunt' ? Math.min(3, level) : level;
    const term = () => {
      const base = d === 3 ? -rng.int(2, 3) : rng.int(2, d >= 2 ? 5 : 3);
      const e = rng.int(2, Math.abs(base) === 2 ? 4 : 3);
      return mul(num(rng.int(2, 3 + Math.min(d, 2))), pow(num(base), num(e)));
    };
    const second = pow(num(rng.int(2, 3)), num(rng.int(2, 3)));
    if (d >= 4) {
      // Stufe 4: Das Minus gehört nur manchmal zur Basis, und die Basis darf ein Bruch sein
      const [b, e] = rng.pick([[2, 2], [2, 4], [3, 2], [4, 2], [5, 2], [2, 6], [10, 2]] as const);
      const [r, k] = [rng.int(1, 3), rng.int(2, 3)];
      const half = mul(num(k === 2 ? 4 * r : 8 * r), pow(numR(Q.rat(rng.pick([1, 3]), 2)), num(k)));
      return { start: add(neg(pow(num(b), num(e))), rng.chance(0.5) ? pow(num(-rng.int(2, 4)), num(rng.int(2, 3))) : half), instruction: 'Berechne ohne Taschenrechner.', targetForms: VALUE, domain: NUMERIC };
    }
    return { start: add(term(), second), instruction: 'Berechne ohne Taschenrechner.', targetForms: VALUE, domain: NUMERIC };
  },
  asks: {
    5: again((rng) => {
      const exponent = rng.chance(0.6);
      const [b, e] = rng.pick([[2, 3], [2, 4], [2, 5], [2, 6], [3, 2], [3, 3], [3, 4], [4, 3], [5, 2], [5, 3], [10, 3], [6, 2], [7, 2]] as const);
      const [c, k] = [rng.int(1, 4), rng.int(-9, 9)];
      if (!exponent && e % 2 === 0) return null; // sonst gäbe es zwei Lösungen
      const total = c * b ** e + k;
      if (total > 700) return null;
      const eq = `${c === 1 ? '' : `${c}\\cdot `}${exponent ? `${b}^{n}` : `n^{${e}}`}${k === 0 ? '' : k < 0 ? k : `+${k}`}=${total}`;
      return askCore({
        instruction: `${asked('n')} ${tx(eq)}`,
        find: [{ name: 'n', value: exponent ? e : b, wrong: exponent ? [[b ** e / b, `Du hast durch ${b} geteilt. Gefragt ist, wie oft ${b} mit sich malgenommen wird.`, prBug('base-times-exponent')]] : [[b ** e / e, `Du hast durch ${e} geteilt. Gesucht ist die Zahl, die ${e}-mal mit sich malgenommen wird.`, prBug('base-times-exponent')]] }],
        check: eq,
        hints: ['Räum erst alles weg, was nicht zur Potenz gehört.', `Dann bleibt ${tx(`${exponent ? `${b}^{n}` : `n^{${e}}`}=${b ** e}`)}.`],
        solution: `${tx(`${exponent ? `${b}^{n}` : `n^{${e}}`}=${b ** e}`)}, und ${tx(`${b}^{${e}}=${b ** e}`)}. Also ist ${tx(`n=${exponent ? e : b}`)}.`,
      });
    }),
  },
};

const TRIPLES: readonly (readonly [number, number, number])[] = [
  [3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13], [9, 12, 15], [12, 9, 15], [8, 15, 17], [15, 8, 17], [12, 16, 20], [16, 12, 20], [15, 20, 25], [7, 24, 25], [24, 7, 25], [10, 24, 26], [20, 21, 29], [18, 24, 30],
];

export const rootOfSumGen: Spec = {
  id: gid('root-of-sum'),
  title: 'Wurzel aus einer Summe',
  skills: [prSkill('root-definition')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'gap-fill'],
  difficulties: ALL_LEVELS,
  provokes: [bugPatternId('core', 'root-of-sum')],
  strategy: STRATEGY.numeric,
  policy: numbers(1000),
  makeCore(rng, level, mode) {
    const d = mode === 'bug-hunt' ? Math.max(2, level) : level;
    const base = { instruction: 'Berechne.', targetForms: VALUE, domain: NUMERIC };
    if (d <= 1) {
      // Quadratzahl + Rest = Quadratzahl; bei 9 + 16 lockt der Fehler √9 + √16
      const [x, y] = rng.pick([[9, 16], [16, 9], [36, 64], [64, 36], [25, 144], [144, 25], [81, 144], [4, 5], [16, 20], [25, 24], [36, 13], [49, 32], [9, 27], [4, 60]] as const);
      return { ...base, start: sqrt(add(num(x), num(y))) };
    }
    const [x, y] = rng.pick(TRIPLES.filter((t) => (d === 2 ? t[2] <= 13 : t[2] > 13)));
    // Stufe 4: Differenz unter der Wurzel, √(13² − 5²) = 12
    const [u, v, w] = rng.pick(TRIPLES);
    return { ...base, start: d >= 4 ? sqrt(add(pow(num(w), num(2)), neg(pow(num(rng.chance(0.5) ? u : v), num(2))))) : sqrt(add(pow(num(x), num(2)), pow(num(y), num(2)))) };
  },
  asks: {
    5(rng) {
      const [x, y, z] = rng.pick(TRIPLES);
      const hyp = rng.chance(0.3);
      const eq = hyp ? `\\sqrt{a^2-${y}^2}=${x}` : `\\sqrt{${y}^2+a^2}=${z}`;
      const value = hyp ? z : x;
      return askCore({
        instruction: `Welche positive Zahl gehört für ${tx('a')} hin? ${tx(eq)}`,
        find: [{ name: 'a', value, wrong: [[hyp ? x + y : z - y, 'Die Wurzel darf nicht einzeln aus jedem Summanden gezogen werden.', bugPatternId('core', 'root-of-sum')]] }],
        check: eq,
        hints: ['Nimm beide Seiten zum Quadrat, dann ist die Wurzel weg.', hyp ? `${tx(`a^2-${y * y}=${x * x}`)}.` : `${tx(`${y * y}+a^2=${z * z}`)}.`],
        solution: hyp ? `${tx(`a^2=${x * x}+${y * y}=${z * z}`)}, also ${tx(`a=${z}`)}.` : `${tx(`a^2=${z * z}-${y * y}=${x * x}`)}, also ${tx(`a=${x}`)}.`,
      });
    },
  },
};

/** Wurzelwerte im Kopf: Quadratwurzel, dritte und vierte Wurzel, Brüche und Kommazahlen. */
export const rootValueGen: Spec = {
  id: gid('root-value'),
  title: 'Wurzeln ausrechnen',
  skills: [prSkill('root-definition')],
  modes: ['scratchpad', 'blitz', 'gap-fill'],
  difficulties: ALL_LEVELS,
  provokes: [],
  strategy: STRATEGY.numeric,
  policy: numbers(1000, 144),
  makeCore(rng, d) {
    const square = () => sqrt(num(rng.int(2, 15) ** 2));
    const higher = () => {
      const [b, k] = rng.pick([[2, 3], [3, 3], [4, 3], [5, 3], [10, 3], [2, 4], [3, 4], [2, 5], [6, 3], [5, 4]] as const);
      return root(num(b ** k), num(k));
    };
    const fraction = () => {
      const [a, b] = rng.pick([[1, 2], [2, 3], [3, 4], [2, 5], [3, 5], [5, 6], [4, 7], [7, 10], [3, 10], [1, 4], [5, 3], [7, 2]] as const);
      return sqrt(numR(Q.rat(a * a, b * b)));
    };
    const start =
      d <= 1
        ? add(square(), num(rng.int(1, 9)))
        : d === 2
          ? mul(num(rng.int(2, 5)), higher())
          : d === 3
            ? add(square(), rng.chance(0.5) ? higher() : neg(higher()))
            : add(mul(num(rng.int(2, 6)), fraction()), rng.chance(0.5) ? higher() : neg(higher()));
    return { start, instruction: 'Berechne ohne Taschenrechner.', targetForms: VALUE, domain: NUMERIC };
  },
  asks: {
    4(rng) {
      const cube = rng.chance(0.35);
      const n = cube ? rng.int(1, 5) : rng.int(1, 12);
      const [arg, value] = cube ? [n ** 3 / 1000, n / 10] : rng.chance(0.75) ? [(n * n) / 100, n / 10] : [n * n * 100, n * 10];
      const expr = cube ? `\\sqrt[3]{${dec(arg)}}` : `\\sqrt{${dec(arg)}}`;
      return askCore({
        instruction: `Rechne im Kopf: ${tx(expr)}`,
        find: [{ name: expr, value, wrong: [[value * 10, 'Die Ziffern stimmen, das Komma nicht. Mach die Probe.'], [value / 10, 'Die Ziffern stimmen, das Komma nicht. Mach die Probe.'], [arg / (cube ? 3 : 2), 'Wurzel heißt nicht teilen: Welche Zahl ergibt mit sich malgenommen den Wert unter der Wurzel?']] }],
        decimal: true,
        hints: [`Denk dir ${arg > 100 ? 'die letzten zwei Nullen' : 'das Komma'} erst weg: ${tx(cube ? `\\sqrt[3]{${n ** 3}}` : `\\sqrt{${n * n}}`)}.`, cube ? 'Drei Stellen hinter dem Komma unter der dritten Wurzel werden zu einer.' : arg > 100 ? 'Zwei Nullen unter der Wurzel werden zu einer im Ergebnis.' : 'Zwei Stellen unter der Wurzel werden zu einer im Ergebnis.'],
        solution: `Probe: ${tx(`${dec(value)}^${cube ? 3 : 2}=${dec(arg)}`)}. Also ${tx(`${expr}=${dec(value)}`)}.`,
      });
    },
    5(rng) {
      const kind = rng.int(0, 2);
      if (kind === 0) {
        const n = rng.int(2, 15);
        return askCore({
          instruction: `Vorsicht, Vorzeichen: ${tx(`\\sqrt{\\left(-${n}\\right)^2}`)}`,
          find: [{ name: '\\text{Wert}', value: n, wrong: [[-n, 'Eine Quadratwurzel ist nie negativ. Es gilt √(x²) = |x|.', prBug('missing-absolute')], [n * n, 'Das ist erst das Quadrat. Die Wurzel fehlt noch.']] }],
          hints: ['Rechne von innen nach außen: erst quadrieren, dann die Wurzel.', `Unter der Wurzel steht ${n * n}. Die Wurzel ist die nicht negative Zahl dazu.`],
          solution: `${tx(`\\sqrt{${n * n}}=${n}`)}. Allgemein ist ${tx('\\sqrt{x^2}=|x|')}.`,
        });
      }
      const [k, v] = kind === 1 ? [2, rng.int(2, 12)] : rng.pick([[3, 2], [3, 3], [3, 4], [3, 5], [4, 2], [4, 3]] as const);
      const c = rng.int(-9, 9);
      const eq = `${k === 2 ? '\\sqrt' : `\\sqrt[${k}]`}{a${c === 0 ? '' : c < 0 ? c : `+${c}`}}=${v}`;
      const value = v ** k - c;
      return askCore({
        instruction: `${asked('a')} ${tx(eq)}`,
        find: [{ name: 'a', value, wrong: [[v * k - c, `Die Umkehrung ist hoch ${k}, nicht mal ${k}.`], [v ** k, 'Fast: Unter der Wurzel steht nicht nur a.'], [v ** k + c, 'Das Vorzeichen beim Umstellen ist verrutscht.']] }],
        check: eq,
        hints: [`Nimm beide Seiten hoch ${k}, dann ist die Wurzel weg.`, `${tx(`a${c === 0 ? '' : c < 0 ? c : `+${c}`}=${v}^{${k}}=${v ** k}`)}.`],
        solution: `${tx(`${v}^{${k}}=${v ** k}`)}, also ${tx(`a=${value}`)}.`,
      });
    },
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
  policy: numbers(1000, 125),
  makeCore(rng, level, mode) {
    const d = mode === 'bug-hunt' ? Math.max(2, level) : level;
    const q = d <= 1 ? 2 : d === 2 ? rng.pick([2, 3]) : rng.pick([2, 3, 4]);
    const r = rng.int(2, q === 2 ? (d <= 1 ? 12 : 6) : q === 3 ? 5 : 3); // Basis = r^q bleibt klein
    let pexp = d <= 1 ? 1 : rng.int(q === 2 ? 3 : 2, q === 4 ? 3 : q === 3 ? (r > 3 ? 2 : 4) : 3);
    if (pexp % q === 0) pexp += 1;
    const value = pow(num(r ** q), num(d >= 4 ? -pexp : pexp, q));
    return {
      // Stufe 1 und 3: noch eine Zahl davor
      start: d === 1 || d === 3 ? mul(num(rng.int(2, 4)), value) : value,
      instruction: 'Berechne ohne Taschenrechner.',
      targetForms: VALUE,
      domain: NUMERIC,
    };
  },
  asks: {
    5: again((rng) => {
      const b = rng.pick([2, 3, 5]);
      const [i, j] = [rng.int(1, b === 2 ? 5 : 3), rng.int(-3, b === 2 ? 5 : 3)];
      if (j === 0 || j % i === 0 || b ** i > 130 || b ** Math.abs(j) > 130) return null;
      const value = j > 0 ? `${b ** j}` : `\\frac{1}{${b ** -j}}`;
      const eq = `${b ** i}^{n}=${value}`;
      return askCore({
        instruction: `Welcher Bruch gehört für ${tx('n')} hin? ${tx(eq)}`,
        find: [{ name: 'n', value: Q.rat(j, i), wrong: [[Q.rat(i, j), 'Zähler und Nenner sind vertauscht: Die Wurzel steht unten.', prBug('rational-exponent-inverted')], [Q.rat(-j, i), 'Der Betrag stimmt, das Vorzeichen nicht.', bugPatternId('core', 'negative-exponent-sign')]] }],
        check: eq,
        hints: [`Schreib beide Zahlen als Potenz von ${b}.`, `${tx(`${b}^{${i}n}=${b}^{${j}}`)}.`],
        solution: `${tx(`${i}n=${j}`)}, also ${tx(`n=${tn(Q.rat(j, i))}`)}.`,
      });
    }),
  },
};

/** Paare, deren Produkt glatt ist – einzeln ausgerechnet wären sie mühsam. */
const PAIRS: readonly (readonly [number, number])[] = [[2, 5], [4, 5], [5, 6], [2, 15], [5, 8], [4, 25], [20, 5], [2, 50], [12, 5], [5, 18], [25, 8], [35, 2], [45, 2], [15, 4]];

export const sameExponentGen: Spec = {
  id: gid('same-exponent'),
  title: 'Potenzen mit gleicher Hochzahl',
  skills: [prSkill('same-exponent')],
  modes: ['scratchpad', 'blitz', 'gap-fill'],
  difficulties: ALL_LEVELS,
  provokes: [],
  strategy: STRATEGY.numeric,
  policy: numbers(100_000, 64),
  makeCore(rng, d) {
    let factors: ExprNode[];
    if (d <= 2) {
      const [x, y] = rng.pick(PAIRS.filter(([u, v]) => d <= 1 || u * v <= 40));
      const n = d <= 1 ? 2 : rng.int(3, x * y <= 10 ? 5 : 3);
      factors = [pow(num(x), num(n)), pow(num(y), num(n))];
    } else {
      // Ab Stufe 3 ist ein Faktor ein Bruch
      const [t, b, k] = [rng.int(1, 3), rng.int(2, 6), rng.int(1, 4)];
      if (Q.gcd(t, b) !== 1 || t * k < 2 || t * k > 10) return this.makeCore(rng, d, 'scratchpad');
      const n = rng.int(2, t * k > 5 ? 2 : 3);
      factors = [pow(numR(Q.rat(t, b)), num(n)), pow(num(b * k), num(n))];
      // Stufe 4: drei Faktoren
      if (d >= 4) factors.push(pow(num(rng.pick([2, 5, 10])), num(n)));
    }
    return {
      start: mul(...(rng.chance(0.5) ? factors : [...factors].reverse())),
      instruction: 'Berechne geschickt – ohne die Potenzen einzeln auszurechnen.',
      targetForms: VALUE,
      domain: NUMERIC,
    };
  },
  asks: {
    5: again((rng) => {
      const [x, y] = rng.pick(PAIRS);
      const n = rng.int(2, 3);
      if (rng.chance(0.4)) {
        // Quotient: 15³ : 5³ = 3³
        const [q, b, e] = [rng.int(2, 5), rng.int(3, 15), rng.int(2, 3)];
        return askCore({
          instruction: `Rechne geschickt im Kopf: ${tx(`\\frac{${q * b}^{${e}}}{${b}^{${e}}}`)}`,
          find: [{ name: '\\text{Wert}', value: q ** e, wrong: [[q, `Der Exponent bleibt stehen: Es fehlt noch hoch ${e}.`], [q * e, `Hoch ${e} heißt nicht mal ${e}.`, prBug('base-times-exponent')]] }],
          hints: ['Oben und unten steht derselbe Exponent. Teile zuerst die Basen.', `${tx(`\\left(\\frac{${q * b}}{${b}}\\right)^{${e}}=${q}^{${e}}`)}.`],
          solution: `${tx(`${q * b}:${b}=${q}`)}, und ${tx(`${q}^{${e}}=${q ** e}`)}.`,
        });
      }
      if (n === 2 || x * y > 100) return null;
      const eq = `${x}^{${n}}\\cdot a^{${n}}=${(x * y) ** n}`;
      return askCore({
        instruction: `${asked('a')} ${tx(eq)}`,
        find: [{ name: 'a', value: y, wrong: [[x * y, `Das ist schon ${x} · a. Teile noch durch ${x}.`]] }],
        check: eq,
        hints: ['Beide Potenzen haben denselben Exponenten. Fasse sie zu einer Klammer zusammen.', `${tx(`\\left(${x}\\cdot a\\right)^{${n}}=${x * y}^{${n}}`)}.`],
        solution: `${tx(`${x}\\cdot a=${x * y}`)}, also ${tx(`a=${y}`)}.`,
      });
    }),
  },
};

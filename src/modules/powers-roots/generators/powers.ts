/** Generatoren für Potenzgesetze mit Variablen. */
import { bugPatternId } from '@core/ids';
import { again, askCore, tx } from '@core/learning/generator/ask';
import { div, mul, num, pow } from '@core/math/ast';
import { asLatex } from '@core/math/types';
import { prBug, prSkill } from '../ids';
import { STRATEGY } from '../rules';
import { ALL_LEVELS, gid, nonZero, p, pickVar, positive, type Spec } from './common';

const ONE_POWER = [{ id: 'single-power' as const }];
const CLEAN = [{ id: 'single-power' as const }, { id: 'no-negative-exponents' as const }];
const PRODUCT_BUG = bugPatternId('core', 'product-multiplies-exponents');
const par = (n: number): string => (n < 0 ? `\\left(${n}\\right)` : `${n}`);
const p1 = (x: string, k: number): string => (k === 1 ? x : `${x}^{${k}}`);
const asked = (name: string): string => `Welche Zahl gehört für ${tx(name)} hin?`;

/** Koeffizient und Exponent rückwärts: 2x³ · a · xⁿ = 10x⁸. */
function missing(x: string, m: number, n: number, c: number, a: number) {
  const eq = `${c}${x}^{${m}}\\cdot a\\cdot ${x}^{n}=${c * a}${x}^{${m + n}}`;
  return {
    instruction: `Welche Zahlen gehören für ${tx('a')} und ${tx('n')} hin? ${tx(eq)}`,
    find: [
      { name: 'a', value: a, wrong: [[c * a - c, 'Die Zahlen vor den Potenzen werden malgenommen, nicht addiert.']] as const },
      { name: 'n', value: n, wrong: [...((m + n) % m === 0 ? [[(m + n) / m, 'Beim Malnehmen werden die Exponenten addiert, nicht malgenommen.', PRODUCT_BUG] as const] : []), [2 * m + n, 'Du hast die Exponenten addiert. Gesucht ist aber, was noch fehlt.'] as const] },
    ],
    check: eq,
    hints: ['Trenne: erst die Zahlen vor den Potenzen, dann die Exponenten.', `Zahlen: ${tx(`${c}\\cdot a=${c * a}`)}. Exponenten: ${tx(`${m}+n=${m + n}`)}.`] as const,
    solution: `${tx(`a=${c * a}:${c}=${a}`)} und ${tx(`n=${m + n}-${m}=${n}`)}.`,
  };
}

export const productSameBaseGen: Spec = {
  id: gid('product-same-base'),
  title: 'Potenzen gleicher Basis malnehmen',
  skills: [prSkill('product-same-base')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'target-challenge', 'gap-fill'],
  difficulties: ALL_LEVELS,
  provokes: [bugPatternId('core', 'product-multiplies-exponents')],
  strategy: STRATEGY.powers,
  makeCore(rng, d, mode) {
    const a = pickVar(rng);
    // Stufe 4: ein Exponent ist negativ, das Ergebnis bleibt positiv
    const n = d >= 4 ? -rng.int(1, 4) : rng.int(2, 3 + d);
    const m = d >= 4 ? rng.int(3, 6) - n : rng.int(2, 3 + d);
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
  asks: {
    5(rng) {
      const x = pickVar(rng, ['a']);
      if (rng.chance(0.4)) {
        // Exponent mit Parameter: n hebt sich weg
        const [p1, q1] = [rng.int(1, 6), rng.int(2, 7)];
        return askCore({
          instruction: `Der Exponent ${tx('n')} ist unbekannt und fällt trotzdem weg. Welche Zahl gehört für ${tx('k')} hin? ${tx(`${x}^{n+${p1}}\\cdot ${x}^{${q1}-n}=${x}^k`)}`,
          find: [{ name: 'k', value: p1 + q1, wrong: [[p1 * q1, 'Beim Malnehmen gleicher Basen werden die Exponenten addiert, nicht malgenommen.', bugPatternId('core', 'product-multiplies-exponents')], [p1 - q1, 'Prüfe die Vorzeichen: Beide Zahlen werden addiert.'], [q1 - p1, 'Prüfe die Vorzeichen: Beide Zahlen werden addiert.']] }],
          check: `n+${p1}+${q1}-n=k`,
          hints: ['Gleiche Basis, Malpunkt: Die Exponenten werden addiert, auch wenn Buchstaben darin stehen.', `${tx(`k=n+${p1}+${q1}-n`)}.`],
          solution: `${tx(`n+${p1}+${q1}-n=${p1 + q1}`)}, also ${tx(`k=${p1 + q1}`)}.`,
        });
      }
      const [m, n] = [rng.int(2, 6), rng.pick([-3, -2, 2, 3, 4, 5, 6])];
      const [c, a] = [rng.int(2, 5), rng.int(2, 6)];
      return askCore(missing(x, m, m + n < 2 ? 3 : n, c, a));
    },
  },
};

export const quotientSameBaseGen: Spec = {
  id: gid('quotient-same-base'),
  skills: [prSkill('quotient-same-base')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'gap-fill'],
  difficulties: ALL_LEVELS,
  provokes: [prBug('quotient-divides-exponents')],
  strategy: STRATEGY.quotient,
  makeCore(rng, d, mode) {
    const a = pickVar(rng);
    // Lückentext: unten steht der größere Exponent, dann hat der Weg zwei Schritte
    const gap = mode === 'gap-fill';
    const n = d >= 4 && !gap ? -rng.int(1, 4) : rng.int(2, 3 + d) + (gap ? 2 : 0);
    let m = gap ? rng.int(1, n - 1) : d <= 2 ? n + rng.int(1, 4) : d >= 4 ? rng.int(2, 5) : rng.int(2, 4 + d);
    if (m === n) m += 2;
    const c2 = d >= 2 ? rng.int(2, 5) : 1;
    // Ab Stufe 3 geht die Division nicht immer auf, oder es bleibt eine Zahl unten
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
  asks: {
    5(rng) {
      const x = pickVar(rng);
      const [m, r] = [rng.int(2, 7), rng.pick([-3, -2, 1, 2, 3, 4, 5])];
      const top = rng.chance(0.5);
      const n = top ? m + r : m - r;
      const eq = top ? `\\frac{${x}^{n}}{${x}^{${m}}}=${r === 1 ? x : `${x}^{${r}}`}` : `\\frac{${x}^{${m}}}{${x}^{n}}=${r === 1 ? x : `${x}^{${r}}`}`;
      return askCore({
        instruction: `${asked('n')} ${tx(eq)}`,
        find: [{ name: 'n', value: n, wrong: [[m * r, 'Beim Teilen werden Exponenten subtrahiert, nicht geteilt.', prBug('quotient-divides-exponents')], [top ? r - m : m + r, 'Ein Vorzeichen ist verrutscht: oben minus unten.']] }],
        check: eq,
        hints: ['Beim Teilen gilt: Exponent oben minus Exponent unten.', `${tx(top ? `n-${m}=${r}` : `${m}-n=${r}`)}.`],
        solution: `${tx(top ? `n=${r}+${m}=${n}` : `n=${m}-${par(r)}=${n}`)}.`,
      });
    },
  },
};

export const powerOfPowerGen: Spec = {
  id: gid('power-of-power'),
  skills: [prSkill('power-of-power')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'target-challenge', 'gap-fill'],
  difficulties: ALL_LEVELS,
  provokes: [prBug('power-of-power-adds'), bugPatternId('core', 'product-multiplies-exponents')],
  strategy: STRATEGY.powers,
  makeCore(rng, d, mode) {
    const a = pickVar(rng);
    const [m, n, k] = [rng.int(2, 3), rng.int(2, 3), rng.int(1, 4)];
    const c = num(rng.int(2, 3));
    const inner = (e: number) => (d >= 2 ? mul(c, p(a, e)) : p(a, e));
    const start =
      d <= 2
        ? mul(pow(inner(m), num(n)), p(a, k))
        : d === 3 || mode === 'bug-hunt'
          ? mul(num(rng.int(2, 3)), pow(inner(rng.int(3, 4)), num(2)), pow(p(a, m), num(n))) // zwei Klammern
          : mul(pow(inner(-m), num(n)), p(a, m * n + 1 + k)); // Stufe 4: negativer Exponent in der Klammer
    return {
      start,
      instruction: 'Schreibe mit einer einzigen Potenz von ' + a + '.',
      targetForms: ONE_POWER,
      domain: positive(a),
      targetShape: asLatex(d >= 2 ? `k\\cdot ${a}^{p}` : `${a}^{p}`),
    };
  },
  asks: {
    5: again((rng) => {
      const x = pickVar(rng);
      const [m, n] = [rng.pick([-2, 2, 3, 4, 5]), rng.int(2, 5)];
      const k = rng.int(1, 5);
      const total = m * n + k;
      if (total === 0 || total === 1) return null;
      const inside = rng.chance(0.5);
      const eq = `\\left(${x}^{${inside ? 'n' : m}}\\right)^{${inside ? n : 'n'}}\\cdot ${p1(x, k)}=${x}^{${total}}`;
      return askCore({
        instruction: `${asked('n')} ${tx(eq)}`,
        find: [{ name: 'n', value: inside ? m : n, wrong: [[total - k - (inside ? n : m), 'Bei einer Potenz einer Potenz werden die Exponenten malgenommen, nicht addiert.', prBug('power-of-power-adds')], [m * n, 'Das ist schon das ganze Produkt der Exponenten. Teile noch.']] }],
        check: eq,
        hints: [`Nimm zuerst ${tx(p1(x, k))} weg: Welcher Exponent muss aus der Klammer kommen?`, `${tx(inside ? `n\\cdot ${n}=${m * n}` : `${par(m)}\\cdot n=${m * n}`)}.`],
        solution: `Aus der Klammer muss ${tx(`${x}^{${m * n}}`)} kommen, also ${tx(inside ? `n=${m * n}:${n}=${m}` : `n=${m * n}:${par(m)}=${n}`)}.`,
      });
    }),
  },
};

export const negativeExponentGen: Spec = {
  id: gid('negative-exponent'),
  title: 'Null und Minus in der Hochzahl berechnen',
  skills: [prSkill('zero-negative-exponent')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'target-challenge', 'gap-fill'],
  difficulties: ALL_LEVELS,
  provokes: [bugPatternId('core', 'negative-exponent-sign')],
  strategy: STRATEGY.powers,
  makeCore(rng, d) {
    const a = pickVar(rng);
    const b = pickVar(rng, [a]);
    const m = rng.int(3, 7);
    const n = rng.int(1, m - 1);
    const factors = [p(a, -m), p(a, n)];
    if (d === 2 || d === 3) factors.push(p(b, rng.int(2, 3 + d)));
    if (d >= 3) factors.unshift(num(rng.int(2, 5)));
    // Stufe 4: auch die zweite Basis hat einen negativen Exponenten
    if (d >= 4) factors.push(p(b, -rng.int(2, 5)), p(b, rng.int(6, 9)));
    return {
      start: mul(...factors),
      instruction: 'Vereinfache und schreibe ohne negative Exponenten.',
      targetForms: CLEAN,
      domain: positive(a, b),
      targetShape: asLatex(d >= 2 ? `\\frac{${b}^{q}}{${a}^{p}}` : `\\frac{1}{${a}^{p}}`),
    };
  },
  asks: {
    5(rng) {
      const kind = rng.int(0, 2);
      if (kind === 0) {
        const [b, k] = rng.pick([[2, 1], [2, 2], [2, 3], [2, 4], [2, 5], [3, 1], [3, 2], [3, 3], [4, 2], [5, 1], [5, 2], [6, 2], [7, 2], [10, 1], [10, 2], [10, 3]] as const);
        const eq = `${b}^{n}=\\frac{1}{${b ** k}}`;
        return askCore({
          instruction: `${asked('n')} ${tx(eq)}`,
          find: [{ name: 'n', value: -k, wrong: [[k, 'Der Betrag stimmt. Aber ein Bruch kleiner als 1 entsteht nur mit negativem Exponenten.', bugPatternId('core', 'negative-exponent-sign')]] }],
          check: eq,
          hints: [`Welche Potenz von ${b} ist ${b ** k}?`, `${tx(`${b ** k}=${p1(String(b), k)}`)}. Und eins durch eine Potenz bedeutet: Vorzeichen im Exponenten umdrehen.`],
          solution: `${tx(`\\frac{1}{${b ** k}}=\\frac{1}{${p1(String(b), k)}}=${b}^{${-k}}`)}, also ${tx(`n=${-k}`)}.`,
        });
      }
      const x = pickVar(rng);
      const [m, r] = [rng.int(2, 7), rng.int(1, 5)];
      const eq = kind === 1 ? `${x}^{${m}}\\cdot ${x}^{n}=\\frac{1}{${p1(x, r)}}` : `\\frac{1}{${x}^{n}}=${x}^{${m}}`;
      const n = kind === 1 ? -r - m : -m;
      return askCore({
        instruction: `${asked('n')} ${tx(eq)}`,
        find: [{ name: 'n', value: n, wrong: [[-n, 'Der Betrag stimmt, das Vorzeichen nicht.', bugPatternId('core', 'negative-exponent-sign')], [r - m, 'Rechts steht der Bruch, dort ist der Exponent negativ.']] }],
        check: eq,
        hints: ['Schreib den Bruch zuerst als Potenz mit negativem Exponenten.', kind === 1 ? `Rechts steht ${tx(`${x}^{${-r}}`)}, also ${tx(`${m}+n=${-r}`)}.` : `Links steht ${tx(`${x}^{-n}`)}, also ${tx(`-n=${m}`)}.`],
        solution: kind === 1 ? `${tx(`n=${-r}-${m}=${n}`)}.` : `${tx(`-n=${m}`)}, also ${tx(`n=${n}`)}.`,
      });
    },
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
    // Stufe 2: in der Klammer nur positive Exponenten, Stufe 4: hoch 3 oder hoch −2 und eine Zahl dabei
    const n = d >= 4 ? rng.pick([3, -2]) : 2;
    const e = (lo: number, hi: number) => (d <= 2 ? rng.int(1, 3) : nonZero(rng, lo, hi));
    const inner = mul(p(a, e(-2, 3)), p(b, e(-2, 2)));
    return {
      start: mul(...(d >= 4 ? [num(rng.int(2, 5))] : []), pow(inner, num(n)), p(a, nonZero(rng, -4, 3)), p(b, nonZero(rng, -3, 4))),
      instruction: 'Vereinfache vollständig: jede Basis nur einmal, keine negativen Exponenten.',
      targetForms: CLEAN,
      domain: positive(a, b),
    };
  },
  asks: {
    5(rng) {
      const [m, k, n] = [rng.int(1, 4), nonZero(rng, -4, 4), rng.int(2, 3)];
      const [r, t] = [nonZero(rng, -5, 5), rng.int(1, 4)];
      const eq = `\\left(x^{m}\\cdot y^{${k}}\\right)^{${n}}\\cdot x^{${r}}\\cdot y^{k}=x^{${m * n + r}}\\cdot y^{${t}}`;
      const v = t - k * n;
      return askCore({
        instruction: `Welche Zahlen gehören für ${tx('m')} und ${tx('k')} hin? ${tx(eq)}`,
        find: [
          { name: 'm', value: m, wrong: [[m * n + r - r - n, 'Aus der Klammer kommt m mal der äußere Exponent.', prBug('power-of-power-adds')]] },
          { name: 'k', value: v, wrong: [[t - k, 'Auch der Exponent von y wird mit dem äußeren malgenommen.', prBug('power-of-power-adds')]] },
        ],
        check: eq,
        hints: ['Betrachte jede Basis für sich und schreib nur die Exponenten auf.', `Für x: ${tx(`${n}m${r < 0 ? r : `+${r}`}=${m * n + r}`)}. Für y: ${tx(`${n}\\cdot ${par(k)}+k=${t}`)}.`],
        solution: `x: ${tx(`${n}m=${m * n}`)}, also ${tx(`m=${m}`)}. y: ${tx(`k=${t}-${par(k * n)}=${v}`)}.`,
      });
    },
  },
};

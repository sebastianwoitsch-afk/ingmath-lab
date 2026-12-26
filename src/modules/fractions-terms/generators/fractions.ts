/** Generatoren für Bruchrechnung mit Zahlen. */
import { bugPatternId } from '@core/ids';
import { askCore, quot, tn, tx } from '@core/learning/generator/ask';
import { add, div, mul, num } from '@core/math/ast';
import * as Q from '@core/math/rational';
import { asLatex, type ExprNode } from '@core/math/types';
import { frBug, frGen, frSkill } from '../ids';
import { FR_STRATEGY } from '../rules';
import { ALL, fraction, gcd, lcm, minus, NUMERIC, type Spec } from './common';

const REDUCED = [{ id: 'fully-reduced' as const }, { id: 'single-fraction' as const }];
const WHICH = 'Welche Zahl gehört für \\(a\\) hin?';

export const reduceGen: Spec = {
  id: frGen('reduce'),
  title: 'Kürzen und Erweitern',
  skills: [frSkill('fraction-reduce')],
  modes: ['scratchpad', 'blitz'],
  difficulties: ALL,
  provokes: [frBug('reduce-one-side')],
  strategy: FR_STRATEGY.fractions,
  makeCore(rng, d) {
    let p = 1;
    let q = 1;
    while (gcd(p, q) !== 1 || p === q) [p, q] = d >= 4 ? [rng.int(2, 9), rng.int(3, 9)] : [rng.int(1, 9), rng.int(2, 5 + 2 * d)];
    const k = d >= 4 ? rng.int(11, 11 + d) : rng.int(3 * d - 1, 3 * d);
    return { start: fraction(p * k, q * k), instruction: 'Kürze vollständig.', targetForms: REDUCED, domain: NUMERIC };
  },
  asks: {
    5(rng) {
      let [p, q] = [2, 4];
      while (gcd(p, q) !== 1) [p, q] = [rng.int(2, 9), rng.int(3, 12)];
      const k = rng.int(3, 9);
      const top = rng.chance(0.5);
      const known = top ? q * k : p * k;
      const base = top ? q : p;
      const value = top ? p * k : q * k;
      const eq = top ? `\\frac{${p}}{${q}}=\\frac{a}{${known}}` : `\\frac{${p}}{${q}}=\\frac{${known}}{a}`;
      return askCore({
        instruction: `${tx(eq)} – ${WHICH}`,
        find: [{ name: 'a', value, wrong: [[(top ? p : q) + known - base, 'Beim Erweitern wird oben und unten malgenommen, nicht dieselbe Zahl dazugezählt.', frBug('reduce-one-side')]] }],
        check: eq,
        hints: [`Mit welcher Zahl wurde aus ${base} die ${known}?`, `${base} · ${k} = ${known}. Nimm auch ${top ? 'den Zähler' : 'den Nenner'} mal ${k}.`],
        solution: `Aus ${base} wird ${known}, wenn du mit ${k} erweiterst. Also ist ${tx(`a=${top ? p : q}\\cdot ${k}=${value}`)}.`,
      });
    },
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
    const max = d <= 1 ? 5 : 9;
    for (;;) {
      const [a, b, c, e] = [rng.int(1, max), rng.int(2, max), rng.int(1, max), rng.int(2, max)];
      if (gcd(a * c, b * e) === 1 || a === b || c === e) continue;
      let start: ExprNode = mul(fraction(a, b), fraction(c, e));
      if (d === 3) start = rng.chance(0.5) ? mul(fraction(a, b), num(rng.int(2, 9))) : mul(minus(fraction(a, b)), fraction(c, e));
      if (d >= 4) {
        const [f, g] = [rng.int(1, 6), rng.int(2, 6)];
        if (f === g || a * c * f > 200 || b * e * g > 200) continue;
        start = mul(fraction(a, b), fraction(c, e), fraction(f, g));
      }
      return { start, instruction: 'Multipliziere und kürze.', targetForms: REDUCED, domain: NUMERIC };
    }
  },
  asks: {
    5(rng) {
      for (;;) {
        const f = Q.rat(rng.int(1, 7), rng.int(2, 7));
        const a = Q.rat(rng.int(1, 8), rng.int(2, 8));
        const r = Q.mul(f, a);
        if (f.den === 1 || a.den === 1 || r.num > 30 || r.den > 30) continue;
        const eq = `${tn(f)}\\cdot a=${tn(r)}`;
        return askCore({
          instruction: `${tx(eq)} – ${WHICH}`,
          find: [{ name: 'a', value: a, wrong: [[Q.mul(f, r), 'Du hast noch einmal multipliziert. Gesucht ist der andere Faktor, also teilen.']] }],
          check: eq,
          hints: ['Die Umkehrung vom Malnehmen ist das Teilen.', `Teile ${tx(tn(r))} durch ${tx(tn(f))}, also mal den Kehrwert ${tx(tn(quot(Q.ONE, f)))}.`],
          solution: `${tx(`a=${tn(r)}:${tn(f)}=${tn(r)}\\cdot ${tn(quot(Q.ONE, f))}=${tn(a)}`)}.`,
        });
      }
    },
  },
};

export const addGen: Spec = {
  id: frGen('add'),
  skills: [frSkill('fraction-add')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'target-challenge', 'gap-fill'],
  difficulties: ALL,
  provokes: [bugPatternId('core', 'fraction-add-across')],
  strategy: FR_STRATEGY.fractions,
  makeCore(rng, level, mode) {
    // Bei verwandten Nennern gibt es keinen typischen Fehler zu suchen
    const d = mode === 'bug-hunt' ? Math.max(2, level) : level;
    for (;;) {
      // Stufe 1: Ein Nenner ist ein Vielfaches des anderen
      const b = rng.int(2, d <= 1 ? 5 : 5 + d);
      const e = d <= 1 ? b * rng.int(2, 3) : rng.int(2, 5 + d);
      if (b === e || lcm(b, e) > (d <= 2 ? 24 : 60)) continue;
      const [a, c] = [rng.int(1, d <= 1 ? b - 1 : b + 2), rng.int(1, d <= 1 ? e - 1 : e + 2)];
      if (gcd(a, b) !== 1 || gcd(c, e) !== 1) continue;
      const second = fraction(c, e);
      const terms: ExprNode[] = [fraction(a, b), (d >= 3 && mode !== 'bug-hunt') || (d >= 2 && rng.chance(0.4)) ? minus(second) : second];
      if (d >= 4) {
        const [f, g] = [rng.int(1, 5), rng.pick([2, 3, 4, 6])];
        if (gcd(f, g) !== 1 || g === b || g === e || lcm(lcm(b, e), g) > 36) continue;
        terms.push(fraction(f, g));
      }
      return { start: add(...terms), instruction: 'Fasse zu einem vollständig gekürzten Bruch zusammen.', targetForms: REDUCED, domain: NUMERIC, targetShape: asLatex('\\frac{p}{q}') };
    }
  },
  asks: {
    5(rng) {
      for (;;) {
        const f = Q.rat(rng.int(1, 7), rng.int(2, 8));
        const a = Q.rat(rng.int(1, 7), rng.int(2, 8));
        const plus = rng.chance(0.5);
        const r = plus ? Q.add(f, a) : Q.sub(f, a);
        if (f.den === 1 || a.den === 1 || f.den === a.den || r.num === 0 || r.den > 40) continue;
        const eq = `${tn(f)}${plus ? '+' : '-'}a=${tn(r)}`;
        const way = plus ? `${tn(r)}-${tn(f)}` : `${tn(f)}-${r.num < 0 ? `\\left(${tn(r)}\\right)` : tn(r)}`;
        return askCore({
          instruction: `${tx(eq)} – ${WHICH}`,
          find: [{ name: 'a', value: a, wrong: [[Q.neg(a), 'Der Betrag stimmt, das Vorzeichen nicht. Setz deinen Wert zur Probe ein.']] }],
          check: eq,
          hints: ['Stell die Gleichung nach a um, bevor du rechnest.', `Es ist ${tx(`a=${way}`)}. Bring beide auf einen gemeinsamen Nenner.`],
          solution: `${tx(`a=${way}=${tn(a)}`)}. Der gemeinsame Nenner ist ${lcm(f.den, r.den)}.`,
        });
      }
    },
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
    const max = d === 2 ? 6 : 9;
    for (;;) {
      const [a, b, c, e] = [rng.int(1, max), rng.int(2, max), rng.int(1, max), rng.int(2, max)];
      if (a === b || c === e) continue;
      const simple = d <= 1 && mode !== 'bug-hunt';
      if (simple && c === 1) continue;
      let start: ExprNode = simple ? div(fraction(a, b), num(c)) : div(fraction(a, b), fraction(c, e));
      if (!simple && gcd(a * e, b * c) === 1) continue; // es soll etwas zu kürzen geben
      if (d === 3) start = rng.chance(0.5) && c > 1 ? div(num(c * rng.int(1, 3)), fraction(c, e)) : div(minus(fraction(a, b)), fraction(c, e));
      if (d >= 4) {
        // Danach geht es noch weiter: mal einen dritten Bruch
        const [f, g] = [rng.int(1, 6), rng.int(2, 6)];
        if (f === g || a * e * f > 200 || b * c * g > 200) continue;
        start = mul(start, fraction(f, g));
      }
      return {
        start,
        instruction: 'Löse den Doppelbruch auf und kürze.',
        targetForms: [...REDUCED, { id: 'no-nested-fractions' as const }],
        domain: NUMERIC,
      };
    }
  },
  asks: {
    5(rng) {
      for (;;) {
        const f = Q.rat(rng.int(1, 9), rng.int(2, 9));
        const a = Q.rat(rng.int(1, 8), rng.int(2, 8));
        const r = quot(f, a);
        if (f.den === 1 || a.den === 1 || r.num > 30 || r.den > 30 || Q.eq(r, Q.ONE)) continue;
        const eq = `${tn(f)}:a=${tn(r)}`;
        return askCore({
          instruction: `${tx(eq)} – ${WHICH}`,
          find: [{ name: 'a', value: a, wrong: [[quot(r, f), 'Genau andersherum: Gesucht ist, wodurch geteilt wurde.', frBug('nested-fraction-flip')], [Q.mul(f, r), 'Hier fehlt der Kehrwert.', frBug('divide-without-reciprocal')]] }],
          check: eq,
          hints: ['Aus 12 : a = 4 wird a = 12 : 4. Genauso geht es mit Brüchen.', `Rechne ${tx(`${tn(f)}:${tn(r)}`)}, also mal den Kehrwert.`],
          solution: `${tx(`a=${tn(f)}:${tn(r)}=${tn(f)}\\cdot ${tn(quot(Q.ONE, r))}=${tn(a)}`)}.`,
        });
      }
    },
  },
};

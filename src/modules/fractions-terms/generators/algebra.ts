/** Generatoren für Terme: Ausmultiplizieren, Binome, Faktorisieren, Bruchterme. */
import { bugPatternId } from '@core/ids';
import { again, askCore, lead, signed, tx } from '@core/learning/generator/ask';
import { add, div, mul, num, pow } from '@core/math/ast';
import { asLatex } from '@core/math/types';
import { frBug, frGen, frLaw, frSkill } from '../ids';
import { FR_STRATEGY } from '../rules';
import { ALL, gcd, lin, minus, nonZero, poly, realX, realXWithout, root, X, type Spec } from './common';

const EXPANDED = [{ id: 'expanded' as const }, { id: 'fr/collected' as const }];
const FACTORED = [{ id: 'fr/fully-factored' as const }];
const FOR_ALL = 'Die Gleichung soll für alle \\(x\\) stimmen.';
/** Klammer (ax + b) als LaTeX. */
const par = (a: number, b: number): string => `\\left(${lead(a, 'x')}${signed(b)}\\right)`;

export const distributeGen: Spec = {
  id: frGen('distribute'),
  title: 'Ausmultiplizieren und zusammenfassen',
  skills: [frSkill('distribute')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'target-challenge', 'gap-fill'],
  difficulties: ALL,
  provokes: [frBug('distribute-partial'), bugPatternId('core', 'minus-distribution')],
  strategy: FR_STRATEGY.expand,
  makeCore(rng, d, mode) {
    const first = mul(num(rng.int(2, 5)), lin(rng.int(1, 4), nonZero(rng, -6, 6)));
    const inner = mul(num(rng.int(2, 4)), lin(rng.int(1, 3), nonZero(rng, -5, 5)));
    let start = add(first, d <= 1 && mode !== 'bug-hunt' ? num(nonZero(rng, -9, 9)) : d === 2 && mode !== 'bug-hunt' ? inner : minus(inner));
    // Stufe 4: auch vor der Klammer steht x
    if (d >= 4) start = add(mul(num(rng.int(2, 4)), X, lin(rng.int(1, 3), nonZero(rng, -5, 5))), minus(mul(num(rng.int(2, 5)), lin(rng.int(1, 3), nonZero(rng, -5, 5)))));
    return {
      start,
      instruction: 'Multipliziere aus und fasse zusammen.',
      targetForms: EXPANDED,
      domain: realX,
      targetShape: asLatex(d >= 4 ? 'p\\,x^2+q\\,x+r' : 'p\\,x+q'),
    };
  },
  asks: {
    5: again((rng) => {
      const [k, m] = [rng.int(3, 6), rng.int(2, 4)];
      const [a, b] = [nonZero(rng, -6, 6), nonZero(rng, -5, 5)];
      const c = k * a - m * b;
      const eq = `${k}\\left(x+a\\right)-${m}${par(1, b)}=${lead(k - m, 'x')}${signed(c)}`;
      if (k === m) return null;
      return askCore({
        instruction: `Welche Zahl gehört für ${tx('a')} hin? ${FOR_ALL} ${tx(eq)}`,
        find: [{ name: 'a', value: a, wrong: [[(c - m * b) / k, 'Achtung, das Minus vor der zweiten Klammer dreht auch das zweite Vorzeichen.', bugPatternId('core', 'minus-distribution')], [c + m * b, 'Vor der ersten Klammer steht noch ein Faktor.', frBug('distribute-partial')]] }],
        check: eq,
        hints: ['Vergleiche links und rechts nur die Zahlen ohne x.', `Ohne x steht links ${tx(`${k}a${signed(-m * b)}`)} und rechts ${c}.`],
        solution: `Die Zahlen ohne x: ${tx(`${k}a${signed(-m * b)}=${c}`)}, also ${tx(`${k}a=${k * a}`)} und ${tx(`a=${a}`)}.`,
      });
    }),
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
    else if (d === 2) start = add(sq(rng.int(2, 4), nonZero(rng, -5, 5)), num(nonZero(rng, -9, 9)));
    else if (d === 3) start = add(sq(rng.int(1, 3), nonZero(rng, -5, 5)), minus(sq(1, nonZero(rng, -4, 4))));
    else {
      // Stufe 4: drittes Binom gemischt mit einem Quadrat
      const [a, b] = [rng.int(1, 3), rng.int(1, 6)];
      const third = mul(lin(a, b), lin(a, -b));
      start = rng.chance(0.5) ? add(third, minus(sq(1, nonZero(rng, -5, 5)))) : add(sq(rng.int(1, 2), nonZero(rng, -5, 5)), minus(third));
    }
    return { start, instruction: 'Multipliziere mit den binomischen Formeln aus und fasse zusammen.', plain: 'Multipliziere aus und fasse zusammen.', targetForms: EXPANDED, domain: realX, targetShape: asLatex('a\\,x^2+b\\,x+c') };
  },
  asks: {
    5: again((rng) => {
      const k = rng.int(1, 3);
      const b = rng.int(2, k === 1 ? 9 : 6);
      const minusSign = rng.chance(0.5);
      const mid = 2 * k * b;
      const eq = `\\left(${lead(k, 'x')}${minusSign ? '-' : '+'}a\\right)^2=${lead(k * k, 'x^2')}${minusSign ? '-' : '+'}${mid}x+c`;
      return askCore({
        instruction: `Welche Zahlen gehören für ${tx('a')} und ${tx('c')} hin? ${FOR_ALL} ${tx(eq)}`,
        find: [
          { name: 'a', value: b, wrong: [[mid, `${mid} ist schon das doppelte Produkt, nicht die Zahl in der Klammer.`], [mid / k, 'Fast: Im doppelten Produkt steckt noch der Faktor 2.', bugPatternId('core', 'binomial-missing-cross-term')]] },
          { name: 'c', value: b * b, wrong: [[2 * b, 'c ist a zum Quadrat, nicht a mal 2.'], [-b * b, 'Ein Quadrat ist nie negativ, auch beim zweiten Binom steht am Ende ein Plus.']] },
        ],
        check: eq,
        hints: ['In der Mitte steht das doppelte Produkt der beiden Teile.', `${tx(`2\\cdot ${lead(k, 'x')}\\cdot a=${mid}x`)}, und c ist a zum Quadrat.`],
        solution: `Das doppelte Produkt ist ${tx(`${2 * k}a=${mid}`)}, also ${tx(`a=${b}`)}. Dann ist ${tx(`c=a^2=${b * b}`)}.`,
      });
    }),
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
      const g = d === 3 ? rng.int(6, 12) : rng.int(2, 6);
      const k = d >= 4 ? rng.int(1, 2) : d === 3 ? 2 : d - 1;
      const c1 = rng.int(1, 5);
      const c0 = nonZero(rng, -7, 7);
      const c2 = d >= 4 ? nonZero(rng, -3, 3) : 0;
      const inner = [c0, c1, c2];
      if (inner.filter((c) => c !== 0).reduce((acc, c) => gcd(acc, c), 0) !== 1) continue;
      const cs = Array.from({ length: k + 3 }, (_, i) => (i >= k ? g * (inner[i - k] ?? 0) : 0));
      return {
        start: poly(cs),
        instruction: 'Klammere den größtmöglichen gemeinsamen Faktor aus.', plain: 'Faktorisiere so weit wie möglich.',
        targetForms: FACTORED,
        domain: realX,
        targetShape: asLatex(k ? 'k\\,x^{m}\\left(\\ldots\\right)' : 'k\\left(\\ldots\\right)'),
      };
    }
  },
  asks: {
    5: again((rng) => {
      const [g, p, q] = [rng.int(2, 6), rng.int(1, 5), nonZero(rng, -7, 7)];
      const inside = rng.chance(0.5);
      const eq = inside
        ? `${g * p}x^2${signed(g * q, 'x')}=${g}x\\left(${lead(p, 'x')}+a\\right)`
        : `${g * p}x^2+a\\cdot x=${g}x${par(p, q)}`;
      const value = inside ? q : g * q;
      return askCore({
        instruction: `Welche Zahl gehört für ${tx('a')} hin? ${FOR_ALL} ${tx(eq)}`,
        find: [{ name: 'a', value, wrong: [inside ? [g * q, 'Der Faktor vor der Klammer ist noch drin. Teile ihn heraus.'] : [q, 'Der Faktor vor der Klammer wirkt auf jeden Summanden.', frBug('distribute-partial')]] }],
        check: eq,
        hints: ['Vergleiche nur die Glieder mit einfachem x.', inside ? `${tx(`${g}x\\cdot a`)} muss ${tx(`${g * q}x`)} ergeben.` : `Rechts entsteht ${tx(`${g}x\\cdot ${q < 0 ? `\\left(${q}\\right)` : q}`)}.`],
        solution: inside ? `${tx(`${g}\\cdot a=${g * q}`)}, also ${tx(`a=${q}`)}.` : `${tx(`a=${g}\\cdot ${q < 0 ? `\\left(${q}\\right)` : q}=${g * q}`)}.`,
      });
    }),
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
    const a = d === 2 ? rng.int(2, 4) : d >= 3 ? rng.int(1, 3) : 1;
    const b = rng.int(1, d <= 2 ? 9 : 6);
    if (gcd(a, b) !== 1) return this.makeCore(rng, d, mode);
    const g = d >= 3 || mode === 'gap-fill' ? rng.int(2, 4) : 1;
    const kind = rng.int(0, 2);
    // a²x² − b², a²x² + 2abx + b², a²x² − 2abx + b²
    const cs = kind === 0 ? [-b * b, 0, a * a] : kind === 1 ? [b * b, 2 * a * b, a * a] : [b * b, -2 * a * b, a * a];
    // Stufe 4: zuerst noch x ausklammern
    const shift = d >= 4 ? [0] : [];
    return {
      start: poly([...shift, ...cs.map((c) => c * g)]),
      instruction: 'Faktorisiere vollständig.',
      targetForms: FACTORED,
      domain: realX,
      targetShape: asLatex(`${d >= 4 ? 'k\\,x' : ''}${kind === 0 ? '(a-b)(a+b)' : '(a\\pm b)^2'}`),
    };
  },
  asks: {
    5: again((rng) => {
      const a = rng.int(1, 4);
      const b = rng.int(2, a === 1 ? 12 : 7);
      if (gcd(a, b) !== 1) return null;
      const last = rng.chance(0.5);
      const mid = 2 * a * b;
      const term = last ? `${lead(a * a, 'x^2')}+${mid}x+k` : `${lead(a * a, 'x^2')}+k\\cdot x+${b * b}`;
      const value = last ? b * b : mid;
      return askCore({
        instruction: `Für welche${last ? '' : ' positive'} Zahl ${tx('k')} ist ${tx(term)} ein vollständiges Quadrat?`,
        find: [{ name: 'k', value, wrong: last ? [[mid / 2, `Das ist a · b. Für k brauchst du nur b, und zwar zum Quadrat.`], [mid * mid / 4, 'Teile vorher noch durch die Zahl vor x.']] : [[a * b, 'In der Mitte steht das doppelte Produkt. Der Faktor 2 fehlt.', bugPatternId('core', 'binomial-missing-cross-term')]] }],
        check: `${term}=\\left(${lead(a, 'x')}+${b}\\right)^2`,
        hints: ['Das Ergebnis soll die Form (a + b)² haben. Welche zwei Teile kennst du schon?', last ? `Das doppelte Produkt ist ${tx(`2\\cdot ${lead(a, 'x')}\\cdot b=${mid}x`)}. Daraus folgt b.` : `Die Teile sind ${tx(lead(a, 'x'))} und ${b}. In der Mitte steht ihr doppeltes Produkt.`],
        solution: last ? `Aus ${tx(`2\\cdot ${a}\\cdot b=${mid}`)} folgt ${tx(`b=${b}`)}, also ${tx(`k=b^2=${value}`)}.` : `${tx(`k=2\\cdot ${a}\\cdot ${b}=${value}`)}.`,
      });
    }),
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
      // Stufe 1: beide Vorzeichen gleich
      const [r, s] = d <= 1 ? (rng.chance(0.6) ? [-rng.int(1, 9), -rng.int(1, 9)] : [rng.int(1, 9), rng.int(1, 9)]) : [nonZero(rng, -8, 8), nonZero(rng, -8, 8)];
      if (r + s === 0 || r === s || (d === 2 && r * s > 0)) continue; // sonst Binom
      const g = d >= 3 || mode === 'gap-fill' ? rng.int(2, 4) : 1;
      return {
        // Stufe 4: zuerst noch x ausklammern
        start: poly([...(d >= 4 ? [0] : []), g * r * s, -g * (r + s), g]),
        instruction: 'Faktorisiere vollständig.',
        targetForms: FACTORED,
        domain: realX,
        targetShape: asLatex(`${d >= 4 ? 'k\\,x' : d === 3 ? 'k' : ''}(x-x_1)(x-x_2)`),
      };
    }
  },
  asks: {
    5: again((rng) => {
      const [r, s] = [nonZero(rng, -7, 7), nonZero(rng, -7, 7)];
      if (r + s === 0 || r === s) return null;
      const p = -(r + s);
      const par2 = (n: number) => (n < 0 ? `\\left(${n}\\right)` : `${n}`);
      return askCore({
        instruction: `Eine Lösung von ${tx(`x^2+b\\cdot x${signed(r * s)}=0`)} ist ${tx(`x_1=${r}`)}. Wie heißen die zweite Lösung ${tx('x_2')} und die Zahl ${tx('b')}?`,
        find: [
          { name: 'x_2', value: s, wrong: [[-s, 'Das Vorzeichen: Das Produkt der Lösungen muss genau die Zahl am Ende ergeben.', frBug('vieta-sign')]] },
          { name: 'b', value: p, wrong: [[-p, 'b ist die Summe der Lösungen mit umgekehrtem Vorzeichen.', frBug('vieta-sign')]] },
        ],
        hints: ['Vieta: Das Produkt der Lösungen ist die Zahl am Ende.', `${tx(`${par2(r)}\\cdot x_2=${r * s}`)}, und b ist minus die Summe der Lösungen.`],
        solution: `${tx(`x_2=${r * s}:${par2(r)}=${s}`)} und ${tx(`b=-\\left(${r}${signed(s)}\\right)=${p}`)}.`,
      });
    }),
  },
};

export const rationalReduceGen: Spec = {
  id: frGen('rational-reduce'),
  title: 'Bruchterme kürzen',
  skills: [frSkill('rational-reduce')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'gap-fill'],
  difficulties: ALL,
  provokes: [bugPatternId('core', 'cancel-across-sum'), frBug('vieta-sign')],
  strategy: FR_STRATEGY.rationalReduce,
  makeCore(rng, d) {
    for (;;) {
      const [r1, r2, r3] = [nonZero(rng, -6, 6), nonZero(rng, -6, 6), nonZero(rng, -6, 6)];
      if (new Set([r1, r2, r3]).size < 3 || r1 + r2 === 0 || r2 + r3 === 0) continue;
      const g = rng.int(2, 5);
      const [top, bottom, poles] =
        d <= 1
          ? [lin(g, -g * r2), poly([0, -r2, 1]), [0, r2]] // k(x − r) / x(x − r)
          : d === 2
            ? rng.chance(0.5)
              ? [poly([-r2 * r2, 0, 1]), lin(g, -g * r2), [r2]] // drittes Binom oben
              : [lin(g, -g * r2), poly([-r2 * r2, 0, 1]), [r2, -r2]]
            : d === 3
              ? [poly([r1 * r2, -(r1 + r2), 1]), poly([r2 * r3, -(r2 + r3), 1]), [r2, r3]]
              : [poly([g * r1 * r2, -g * (r1 + r2), g]), poly([-r2 * r2, 0, 1]), [r2, -r2]]; // ausklammern und zwei Muster
      if (d >= 4 && Math.abs(g * r1 * r2) > 60) continue;
      return {
        start: div(top, bottom),
        instruction: 'Kürze den Bruchterm so weit wie möglich.',
        targetForms: [{ id: 'fully-reduced' as const }],
        domain: realXWithout(...poles),
      };
    }
  },
  asks: {
    5: again((rng) => {
      const [r, s] = [nonZero(rng, -6, 6), nonZero(rng, -6, 6)];
      if (r === s) return null;
      const last = rng.chance(0.5);
      const [mid, end] = [-(r + s), r * s];
      if (!last && mid === 0) return null;
      const top = last ? `x^2${signed(mid, 'x')}+a` : `x^2+a\\cdot x${signed(end)}`;
      const value = last ? end : mid;
      const q = (n: number) => (n < 0 ? `\\left(${n}\\right)` : `${n}`);
      return askCore({
        instruction: `Für welche Zahl ${tx('a')} lässt sich ${tx(`\\frac{${top}}{x${signed(-r)}}`)} kürzen, sodass kein Bruch übrig bleibt?`,
        find: [{ name: 'a', value, wrong: [[-value, 'Der Betrag stimmt, das Vorzeichen nicht. Setz die Nullstelle des Nenners zur Probe ein.', frBug('vieta-sign')]] }],
        check: `${top}=${par(1, -r)}\\cdot ${par(1, -s)}`,
        hints: ['Kürzen geht nur, wenn der Zähler dieselbe Nullstelle hat wie der Nenner.', `Der Nenner ist 0 für x = ${r}. Setz ${r} im Zähler ein, es muss 0 herauskommen.`],
        solution: last ? `Einsetzen von ${r}: ${tx(`${r * r}${signed(mid * r)}+a=0`)}, also ${tx(`a=${value}`)}. Gekürzt bleibt ${tx(`x${signed(-s)}`)}.` : `Einsetzen von ${r}: ${tx(`${r * r}+a\\cdot ${q(r)}${signed(end)}=0`)}, also ${tx(`a=${value}`)}. Gekürzt bleibt ${tx(`x${signed(-s)}`)}.`,
      });
    }),
  },
};

export const rationalAddGen: Spec = {
  id: frGen('rational-add'),
  title: 'Bruchterme zusammenfassen',
  skills: [frSkill('rational-add')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'gap-fill'],
  difficulties: ALL,
  provokes: [bugPatternId('core', 'fraction-add-across')],
  strategy: FR_STRATEGY.rationalAdd,
  makeCore(rng, d) {
    for (;;) {
      const [r, s] = d <= 1 ? [0, nonZero(rng, -6, 6)] : [nonZero(rng, -5, 5), nonZero(rng, -5, 5)];
      if (r === s) continue;
      const [a, b] = [rng.int(1, 6), rng.int(1, 6)];
      const second = div(num(b), root(s));
      // Stufe 4: x steht auch im Zähler
      const first = d >= 4 ? div(rng.chance(0.5) ? X : lin(1, nonZero(rng, -3, 3)), root(r)) : div(num(a), root(r));
      return {
        start: add(first, d === 3 || (d >= 4 && rng.chance(0.5)) ? minus(second) : second),
        instruction: 'Fasse zu einem einzigen Bruch zusammen.',
        targetForms: [{ id: 'single-fraction' as const }],
        domain: realXWithout(r, s),
      };
    }
  },
  asks: {
    5: again((rng) => {
      const [r, s] = [rng.int(-4, 4), rng.int(-4, 4)];
      const [a, b] = [rng.int(1, 6), nonZero(rng, -6, 6)];
      if (r === s || a + b === 0 || a * s + b * r === 0) return null;
      const f = (n: number) => (n === 0 ? 'x' : `x${signed(-n)}`);
      const den = `${r === 0 ? 'x' : `\\left(${f(r)}\\right)`}${s === 0 ? 'x' : `\\left(${f(s)}\\right)`}`;
      const eq = `\\frac{a}{${f(r)}}${b < 0 ? '-' : '+'}\\frac{${Math.abs(b)}}{${f(s)}}=\\frac{${lead(a + b, 'x')}${signed(-a * s - b * r)}}{${den}}`;
      return askCore({
        instruction: `Welche Zahl gehört für ${tx('a')} hin? ${FOR_ALL} ${tx(eq)}`,
        find: [{ name: 'a', value: a, wrong: [[a + b, 'Das ist die Vorzahl von x im Ergebnis. Der zweite Bruch steckt noch mit drin.']] }],
        check: eq,
        hints: ['Bring links alles auf den gemeinsamen Nenner und vergleiche die Zähler.', `Die Vorzahl von x ist links ${tx(`a${signed(b)}`)} und rechts ${a + b}.`],
        solution: `Vergleich der Zahlen vor x: ${tx(`a${signed(b)}=${a + b}`)}, also ${tx(`a=${a}`)}.`,
      });
    }),
  },
};

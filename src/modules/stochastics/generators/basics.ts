/** Strang A: Ereignisse, Laplace, Additionssatz – Zahlen so gewählt, dass alles im Kopf aufgeht. */
import { again, askCore, dec as dn, tx } from '@core/learning/generator/ask';
import { laplaceSpace, standardProbabilities, valueBindings, weightedSpace } from '@core/cas/prob/space';
import { add, div, neg, num, sym } from '@core/math/ast';
import { binomial } from '@core/math/combinatorics';
import * as Q from '@core/math/rational';
import type { Rng } from '@core/learning/types';
import { stBug, stGen, stSkill } from '../ids';
import { ALL, balls, base, Bindings, dec, frac, m, setTex, valueCore, type Spec } from './common';

interface Experiment {
  readonly intro: string;
  readonly n: number;
  /** Ergebnisse 1 … n */
  readonly label: (i: number) => string;
}

interface Property {
  readonly text: string;
  readonly test: (x: number) => boolean;
}

const DIE: Experiment = { intro: 'Ein fairer Würfel wird einmal geworfen.', n: 6, label: String };
const WHEEL = (n: number): Experiment => ({ intro: `Ein Glücksrad hat ${n} gleich große Felder mit den Zahlen 1 bis ${n}.`, n, label: String });

const props = (n: number): Property[] => [
  { text: 'gerade Zahl', test: (x) => x % 2 === 0 },
  { text: 'ungerade Zahl', test: (x) => x % 2 === 1 },
  { text: 'Primzahl', test: (x) => [2, 3, 5, 7, 11].includes(x) },
  { text: 'Vielfaches von 3', test: (x) => x % 3 === 0 },
  { text: `Zahl größer als ${Math.floor(n / 2)}`, test: (x) => x > Math.floor(n / 2) },
  { text: 'Zahl höchstens 2', test: (x) => x <= 2 },
  { text: `Zahl mindestens ${n - 2}`, test: (x) => x >= n - 2 },
  { text: 'Zahl mindestens 3', test: (x) => x >= 3 },
  { text: 'Zahl kleiner als 5', test: (x) => x < 5 },
  { text: `Zahl kleiner als ${n}`, test: (x) => x < n },
];

const outcomes = (e: Experiment, p: Property): number[] => Array.from({ length: e.n }, (_, i) => i + 1).filter(p.test);

/** Zwei verschiedene Ereignisse (als Mengen verschieden) mit nicht-leerem Schnitt. */
function twoEvents(rng: Rng, e: Experiment): { a: Property; b: Property; A: number[]; B: number[] } {
  for (;;) {
    const [a, b] = rng.shuffle(props(e.n)).slice(0, 2) as [Property, Property];
    const A = outcomes(e, a);
    const B = outcomes(e, b);
    const both = A.filter((x) => B.includes(x));
    const sameSet = A.length === B.length && both.length === A.length;
    if (A.length > 0 && B.length > 0 && A.length < e.n && B.length < e.n && both.length > 0 && !sameSet) return { a, b, A, B };
  }
}

/** S1: Gegenereignis, Schnitt und Vereinigung durch Abzählen. */
export const eventsGen: Spec = {
  id: stGen('events'),
  skills: [stSkill('events')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'gap-fill'],
  difficulties: ALL,
  provokes: [stBug('complement-missing')],
  ...base,
  makeCore(rng, d, mode) {
    const e = d <= 2 ? DIE : WHEEL(rng.pick([8, 10, 12]));
    const kind = mode === 'bug-hunt' || d <= 1 ? 'complement' : d === 2 ? rng.pick(['and', 'or'] as const) : rng.pick(['complement', 'and', 'or'] as const);
    // Hat A genau die Hälfte der Ergebnisse, wäre das vergessene „1 −“ nicht zu sehen
    let ev = twoEvents(rng, e);
    while (kind === 'complement' && 2 * ev.A.length === e.n) ev = twoEvents(rng, e);
    const { a, b, A, B } = ev;
    const space = laplaceSpace(e.n, { A: A.map((x) => x - 1), B: B.map((x) => x - 1) });
    const bind = new Bindings().givenAll(valueBindings(space, standardProbabilities(['A', 'B'])));
    // Ab Stufe 4 musst du die Mengen selbst aufschreiben
    const showSets = d <= 3;
    const defs = `A: „${a.text}“${showSets ? ` ${m(`A=${setTex(A)}`)}` : ''}, B: „${b.text}“${showSets ? ` ${m(`B=${setTex(B)}`)}` : ''}.`;
    if (kind === 'complement') {
      bind.model('P(A)', div(num(A.length), num(e.n)), 'laplace');
      bind.model('P(\\overline{A})', add(num(1), neg(sym('P(A)'))), 'complement');
      return valueCore({
        target: 'P(\\overline{A})',
        instruction: `${e.intro} ${defs} Berechne die Wahrscheinlichkeit des Gegenereignisses von A.`,
        bindings: bind,
        quantity: 'probability',
        exact: true,
      });
    }
    const set = kind === 'and' ? A.filter((x) => B.includes(x)) : [...new Set([...A, ...B])];
    const name = kind === 'and' ? 'P(A\\cap B)' : 'P(A\\cup B)';
    bind.model(name, div(num(set.length), num(e.n)), 'laplace');
    return valueCore({
      target: name,
      instruction: `${e.intro} ${defs} Berechne ${m(name)}${kind === 'and' ? ' (A und B zugleich)' : ' (A oder B)'}.`,
      bindings: bind,
      quantity: 'probability',
      exact: true,
    });
  },
  asks: {
    5: again((rng) => {
      const n = rng.pick([8, 10, 12, 15, 20]);
      if (rng.chance(0.5)) {
        const a = rng.int(2, n - 2);
        const not = Q.rat(n - a, n);
        return askCore({
          instruction: `Ein Glücksrad hat ${n} gleich große Felder. Das Gegenereignis von A hat die Wahrscheinlichkeit ${tx(`P(\\overline{A})=${dec(not)}`)}. Wie viele Felder gehören zu A?`,
          find: [{ name: '|A|', value: a, wrong: [[n - a, 'So viele Felder gehören zum Gegenereignis.', stBug('complement-missing')]] }],
          hints: ['A und das Gegenereignis ergeben zusammen immer 1.', `Zum Gegenereignis gehören ${tx(`${dec(not)}\\cdot ${n}=${n - a}`)} Felder.`],
          solution: `Zum Gegenereignis gehören ${n - a} Felder, zu A also ${tx(`${n}-${n - a}=${a}`)}.`,
        });
      }
      // Anzahlen: |A|, |B|, |A ∩ B| → wie viele gehören zu genau einem?
      const both = rng.int(1, 4);
      const [a, b] = [both + rng.int(1, 5), both + rng.int(1, 5)];
      if (a + b - both > n - 1) return null;
      const one = a + b - 2 * both;
      return askCore({
        instruction: `Ein Glücksrad hat ${n} gleich große Felder. Zu A gehören ${a} Felder, zu B ${b} Felder, und ${both} ${both === 1 ? 'Feld gehört' : 'Felder gehören'} zu beiden. Wie viele Felder gehören zu genau einem der beiden Ereignisse, und wie viele zu keinem?`,
        find: [
          { name: '\\text{genau eines}', value: one, wrong: [[a + b - both, 'Das sind alle Felder in A oder B. Die gemeinsamen gehören hier nicht dazu.'], [a + b, 'Die gemeinsamen Felder sind doppelt gezählt.']] },
          { name: '\\text{keines}', value: n - (a + b - both), wrong: [[n - a - b, 'Die gemeinsamen Felder hast du zweimal abgezogen.']] },
        ],
        hints: ['Zeichne zwei überlappende Kreise und trag zuerst die gemeinsamen Felder ein.', `Nur in A liegen ${a - both}, nur in B liegen ${b - both}.`],
        solution: `Genau eines: ${tx(`${a - both}+${b - both}=${one}`)}. In A oder B liegen ${a + b - both}, also bleiben ${n - (a + b - both)} übrig.`,
      });
    }),
  },
};

const tnum = (r: ReturnType<typeof Q.rat>): string => frac(r.num, r.den);
const twoDiceSum = (s: number): number => 6 - Math.abs(7 - s);

/** Ereignisse beim Doppelwurf, die man selbst abzählen muss. */
const PAIR_EVENTS: readonly { readonly text: string; readonly test: (i: number, j: number) => boolean }[] = [
  { text: 'Beide Würfel zeigen dieselbe Zahl', test: (i, j) => i === j },
  { text: 'Die Würfel zeigen verschiedene Zahlen', test: (i, j) => i !== j },
  { text: 'Mindestens eine Sechs ist dabei', test: (i, j) => i === 6 || j === 6 },
  { text: 'Keine Sechs ist dabei', test: (i, j) => i !== 6 && j !== 6 },
  { text: 'Genau eine Eins ist dabei', test: (i, j) => (i === 1) !== (j === 1) },
  { text: 'Das Produkt der Augenzahlen ist gerade', test: (i, j) => (i * j) % 2 === 0 },
  { text: 'Das Produkt der Augenzahlen ist ungerade', test: (i, j) => (i * j) % 2 === 1 },
  { text: 'Das Produkt der Augenzahlen ist 12', test: (i, j) => i * j === 12 },
  { text: 'Das Produkt der Augenzahlen ist 6', test: (i, j) => i * j === 6 },
  { text: 'Die Augensumme ist durch 3 teilbar', test: (i, j) => (i + j) % 3 === 0 },
  { text: 'Die Augensumme ist durch 4 teilbar', test: (i, j) => (i + j) % 4 === 0 },
  { text: 'Die Augensumme ist eine Primzahl', test: (i, j) => [2, 3, 5, 7, 11].includes(i + j) },
  { text: 'Die Zahlen unterscheiden sich um genau 1', test: (i, j) => Math.abs(i - j) === 1 },
  { text: 'Die Zahlen unterscheiden sich um genau 2', test: (i, j) => Math.abs(i - j) === 2 },
  { text: 'Der erste Würfel zeigt mehr als der zweite', test: (i, j) => i > j },
  { text: 'Der zweite Würfel zeigt genau das Doppelte des ersten', test: (i, j) => j === 2 * i },
  { text: 'Beide Zahlen sind höchstens 4', test: (i, j) => i <= 4 && j <= 4 },
  { text: 'Die größere der beiden Zahlen ist 5', test: (i, j) => Math.max(i, j) === 5 },
];

/** S2: Laplace bei Würfel, Münzen, Urne. */
export const laplaceGen: Spec = {
  id: stGen('laplace'),
  skills: [stSkill('laplace')],
  modes: ['scratchpad', 'blitz', 'gap-fill'],
  difficulties: ALL,
  provokes: [],
  ...base,
  makeCore(rng, d) {
    const bind = new Bindings();
    let g: number;
    let n: number;
    let text: string;
    const kind = d <= 1 ? rng.pick(['urn', 'urn', 'die'] as const) : d === 2 ? rng.pick(['dice', 'coins'] as const) : d === 3 ? rng.pick(['range', 'coins-many'] as const) : 'pairs';
    if (kind === 'urn') {
      const r = rng.int(2, 6);
      const b = rng.int(2, 6);
      const gr = rng.int(1, 4);
      n = r + b + gr;
      g = rng.pick([r, b, gr]);
      const color = g === r ? 'rot' : g === b ? 'blau' : 'grün';
      text = `In einer Urne liegen ${balls(r, 'rote')}, ${balls(b, 'blaue')} und ${balls(gr, 'grüne')}. Eine Kugel wird zufällig gezogen. E: „Die Kugel ist ${color}.“`;
    } else if (kind === 'die') {
      const k = rng.int(2, 6);
      g = 6 - k + 1;
      n = 6;
      text = `Ein fairer Würfel wird einmal geworfen. E: „Augenzahl mindestens ${k}“.`;
    } else if (kind === 'range') {
      // Augensumme mindestens / höchstens s
      const up = rng.chance(0.5);
      const s = up ? rng.int(6, 11) : rng.int(3, 8);
      g = Array.from({ length: 11 }, (_, i) => i + 2).filter((x) => (up ? x >= s : x <= s)).reduce((acc, x) => acc + twoDiceSum(x), 0);
      n = 36;
      text = `Zwei faire Würfel werden geworfen. E: „Die Augensumme ist ${up ? 'mindestens' : 'höchstens'} ${s}.“ (Es gibt 36 gleich wahrscheinliche Paare.)`;
    } else if (kind === 'coins-many') {
      const coins = rng.pick([3, 4, 5]);
      const k = rng.int(1, coins - 1);
      const up = rng.chance(0.5);
      g = Array.from({ length: coins + 1 }, (_, i) => i).filter((x) => (up ? x >= k : x <= k)).reduce((acc, x) => acc + binomial(coins, x)!, 0);
      n = 2 ** coins;
      text = `Eine Münze wird ${coins}-mal geworfen. E: „${up ? 'Mindestens' : 'Höchstens'} ${k}-mal Kopf“.`;
    } else if (kind === 'pairs') {
      const p = rng.pick(PAIR_EVENTS);
      g = 0;
      for (let i = 1; i <= 6; i++) for (let j = 1; j <= 6; j++) if (p.test(i, j)) g++;
      n = 36;
      text = `Zwei faire Würfel werden geworfen. E: „${p.text}.“`;
    } else if (kind === 'dice') {
      const s = rng.int(3, 11);
      g = twoDiceSum(s);
      n = 36;
      text = `Zwei faire Würfel werden geworfen. E: „Die Augensumme ist ${s}.“ (Es gibt 36 gleich wahrscheinliche Paare.)`;
    } else {
      const coins = rng.pick([2, 3, 4]);
      const k = rng.int(0, coins);
      g = binomial(coins, k)!;
      n = 2 ** coins;
      text = `Eine Münze wird ${coins}-mal geworfen. E: „${k === 0 ? 'Kein einziges Mal Kopf' : k === coins ? `${coins}-mal Kopf (jedes Mal)` : `Genau ${k}-mal Kopf`}“.`;
    }
    bind.model('P(E)', div(num(g), num(n)), 'laplace');
    return valueCore({ target: 'P(E)', instruction: `${text} Berechne P(E).`, bindings: bind, quantity: 'probability', exact: true });
  },
  asks: {
    5: again((rng) => {
      const [r, b, x] = [rng.int(1, 8), rng.int(2, 10), rng.int(1, 10)];
      const p = Q.rat(r + x, r + b + x);
      if (![2, 3, 4, 5].includes(p.den) || p.den === 1) return null;
      return askCore({
        instruction: `In einer Urne liegen ${balls(r, 'rote')} und ${balls(b, 'blaue')}. Du legst weitere rote Kugeln dazu. Wie viele sind es, wenn danach ${tx(`P(\\text{rot})=${tnum(p)}`)} gilt?`,
        find: [{ name: 'x', value: x, wrong: [[r + x, 'So viele rote Kugeln liegen danach insgesamt in der Urne.']] }],
        check: `\\frac{${r}+x}{${r + b}+x}=${tnum(p)}`,
        hints: ['Beim Dazulegen wächst auch die Gesamtzahl.', `Die ${b} blauen Kugeln bleiben gleich. Sie machen danach den Anteil ${tx(tnum(Q.sub(Q.ONE, p)))} aus.`],
        solution: `${b} Kugeln sind ${tx(tnum(Q.sub(Q.ONE, p)))} von allen, insgesamt sind es also ${r + b + x}. Dazugekommen sind ${tx(`${r + b + x}-${r + b}=${x}`)}.`,
      });
    }),
  },
};

/** S3: Additionssatz mit gegebenen Wahrscheinlichkeiten (Zehntel bzw. Zwanzigstel). */
export const additionGen: Spec = {
  id: stGen('addition'),
  skills: [stSkill('addition')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'gap-fill'],
  difficulties: [1, 3, 4, 5],
  provokes: [stBug('addition-no-intersection')],
  ...base,
  makeCore(rng, d, mode) {
    const den = d <= 2 ? 10 : 20;
    // Vierfelder-Gewichte: A∩B, A∩B̄, Ā∩B, Ā∩B̄ – alle > 0
    for (;;) {
      const ab = rng.int(1, den / 2 - 1);
      const aOnly = rng.int(1, den / 2);
      const bOnly = rng.int(1, den / 2);
      const none = den - ab - aOnly - bOnly;
      if (none < 1) continue;
      const space = weightedSpace([Q.rat(ab, den), Q.rat(aOnly, den), Q.rat(bOnly, den), Q.rat(none, den)], { A: [0, 1], B: [0, 2] });
      const vals = valueBindings(space, standardProbabilities(['A', 'B']));
      const pA = vals['P(A)']!.value;
      const pB = vals['P(B)']!.value;
      const pAB = vals['P(A\\cap B)']!.value;
      const pU = vals['P(A\\cup B)']!.value;
      const bind = new Bindings().given('P(A)', pA).given('P(B)', pB);
      const backwards = mode !== 'bug-hunt' && d >= 4;
      const ctx = rng.pick([
        'Bei einer Qualitätskontrolle wird ein Bauteil geprüft. A: „Maßfehler“, B: „Oberflächenfehler“.',
        'In einer Umfrage wird eine Person zufällig ausgewählt. A: „fährt Rad“, B: „fährt Bahn“.',
        'Ein Werkstück wird zufällig aus der Tagesproduktion gewählt. A: „aus Schicht 1“, B: „nachgearbeitet“.',
      ]);
      if (backwards) {
        bind.given('P(A\\cup B)', pU);
        bind.model('P(A\\cap B)', add(sym('P(A)'), sym('P(B)'), neg(sym('P(A\\cup B)'))), 'addition');
        bind.givenAll(vals);
        return valueCore({
          target: 'P(A\\cap B)',
          instruction: `${ctx} Gegeben: ${m(`P(A)=${dec(pA)}`)}, ${m(`P(B)=${dec(pB)}`)}, ${m(`P(A\\cup B)=${dec(pU)}`)}. Berechne ${m('P(A\\cap B)')}.`,
          bindings: bind,
          quantity: 'probability',
          exact: true,
          decimals: true,
        });
      }
      bind.given('P(A\\cap B)', pAB);
      bind.model('P(A\\cup B)', add(sym('P(A)'), sym('P(B)'), neg(sym('P(A\\cap B)'))), 'addition');
      bind.givenAll(vals);
      return valueCore({
        target: 'P(A\\cup B)',
        instruction: `${ctx} Gegeben: ${m(`P(A)=${dec(pA)}`)}, ${m(`P(B)=${dec(pB)}`)}, ${m(`P(A\\cap B)=${dec(pAB)}`)}. Berechne ${m('P(A\\cup B)')}.`,
        bindings: bind,
        quantity: 'probability',
        exact: true,
        decimals: true,
      });
    }
  },
  asks: {
    5: again((rng) => {
      const [ab, a, b] = [rng.int(1, 6), rng.int(1, 8), rng.int(1, 8)];
      const den = 20;
      const none = den - ab - a - b;
      if (none < 1) return null;
      const v = (k: number) => k / den;
      const findB = rng.chance(0.5);
      const union = ab + a + b;
      const givens = findB ? `${tx(`P(A)=${dn(v(a + ab))}`)}, ${tx(`P(A\\cap B)=${dn(v(ab))}`)} und ${tx(`P(A\\cup B)=${dn(v(union))}`)}` : `${tx(`P(A)=${dn(v(a + ab))}`)}, ${tx(`P(B)=${dn(v(b + ab))}`)} und ${tx(`P(A\\cap B)=${dn(v(ab))}`)}`;
      return askCore({
        instruction: findB ? `Gegeben sind ${givens}. Wie groß ist ${tx('P(B)')}?` : `Gegeben sind ${givens}. Wie wahrscheinlich tritt weder A noch B ein?`,
        find: findB
          ? [{ name: 'P(B)', value: v(b + ab), wrong: [[v(b), 'Das ist nur der Teil von B außerhalb von A. Der Schnitt gehört auch zu B.', stBug('addition-no-intersection')]] }]
          : [{ name: 'P', value: v(none), wrong: [[v(union), 'Das ist die Wahrscheinlichkeit für A oder B. Gefragt ist das Gegenteil.', stBug('complement-missing')], [v(none - ab), 'Der Schnitt ist doppelt abgezogen.', stBug('addition-no-intersection')]] }],
        decimal: true,
        hints: findB ? ['Schreib den Additionssatz auf und stell ihn nach P(B) um.', `${tx(`P(B)=${dn(v(union))}-${dn(v(a + ab))}+${dn(v(ab))}`)}.`] : ['Rechne zuerst die Wahrscheinlichkeit für A oder B aus.', `${tx(`P(A\\cup B)=${dn(v(a + ab))}+${dn(v(b + ab))}-${dn(v(ab))}=${dn(v(union))}`)}.`],
        solution: findB ? `${tx(`P(B)=${dn(v(union))}-${dn(v(a + ab))}+${dn(v(ab))}=${dn(v(b + ab))}`)}.` : `${tx(`1-${dn(v(union))}=${dn(v(none))}`)}.`,
      });
    }),
  },
};

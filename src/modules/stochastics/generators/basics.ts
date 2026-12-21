/** Strang A: Ereignisse, Laplace, Additionssatz – Zahlen so gewählt, dass alles im Kopf aufgeht. */
import { laplaceSpace, standardProbabilities, valueBindings, weightedSpace } from '@core/cas/prob/space';
import { add, div, neg, num, sym } from '@core/math/ast';
import { binomial } from '@core/math/combinatorics';
import * as Q from '@core/math/rational';
import type { Rng } from '@core/learning/types';
import { stBug, stGen, stSkill } from '../ids';
import { ALL, balls, base, Bindings, dec, m, setTex, valueCore, type Spec } from './common';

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
    const { a, b, A, B } = twoEvents(rng, e);
    const space = laplaceSpace(e.n, { A: A.map((x) => x - 1), B: B.map((x) => x - 1) });
    const bind = new Bindings().givenAll(valueBindings(space, standardProbabilities(['A', 'B'])));
    const showSets = d <= 3;
    const defs = `A: „${a.text}“${showSets ? ` ${m(`A=${setTex(A)}`)}` : ''}, B: „${b.text}“${showSets ? ` ${m(`B=${setTex(B)}`)}` : ''}.`;
    const kind = mode === 'bug-hunt' ? 'complement' : rng.pick(['complement', 'complement', 'and', 'or'] as const);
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
};

const twoDiceSum = (s: number): number => 6 - Math.abs(7 - s);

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
    const kind = d <= 1 ? rng.pick(['urn', 'die'] as const) : rng.pick(['urn', 'dice', 'coins', 'dice'] as const);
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
};

/** S3: Additionssatz mit gegebenen Wahrscheinlichkeiten (Zehntel bzw. Zwanzigstel). */
export const additionGen: Spec = {
  id: stGen('addition'),
  skills: [stSkill('addition')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'gap-fill'],
  difficulties: ALL,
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
      const backwards = mode !== 'bug-hunt' && d >= 3 && rng.chance(0.4);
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
};

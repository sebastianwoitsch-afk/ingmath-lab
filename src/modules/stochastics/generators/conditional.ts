/** Strang D: Vierfeldertafel, bedingte Wahrscheinlichkeit, Bayes, Unabhängigkeit – ganzzahlige Häufigkeiten. */
import { and, ev, not, or } from '@core/cas/prob/event-expr';
import { standardProbabilities, valueBindings, weightedSpace } from '@core/cas/prob/space';
import { again, askCore, dec as dn, tx } from '@core/learning/generator/ask';
import type { Rng, TableCell, TaskCore } from '@core/learning/types';
import { add, div, mul, neg, sym } from '@core/math/ast';
import * as Q from '@core/math/rational';
import { asLatex, type Rational } from '@core/math/types';
import { stBug, stGen, stSkill } from '../ids';
import { base, Bindings, dec, frac, m, P, Psym, valueCore, type Spec } from './common';

interface Ctx {
  readonly A: string;
  readonly B: string;
  /** Plural, Dativ Plural */
  readonly unit: string;
  readonly unitDat: string;
  /** Genitiv Plural („35 der 100 …“) und ein einzelnes Stück */
  readonly unitGen: string;
  readonly one: string;
  /** Eigenschaft im Singular („stammt aus Werk 1“) und im Plural („stammen …“). */
  readonly a: string;
  readonly aPl: string;
  readonly b: string;
  readonly bPl: string;
}

const CONTEXTS: readonly Ctx[] = [
  { A: 'W', B: 'F', unit: 'Bauteile', unitDat: 'Bauteilen', unitGen: 'Bauteile', one: 'eines', a: 'stammt aus Werk 1', aPl: 'stammen aus Werk 1', b: 'ist fehlerhaft', bPl: 'sind fehlerhaft' },
  { A: 'M', B: 'N', unit: 'Wellen', unitDat: 'Wellen', unitGen: 'Wellen', one: 'eine', a: 'wurde auf Maschine 1 gefertigt', aPl: 'wurden auf Maschine 1 gefertigt', b: 'muss nachgearbeitet werden', bPl: 'müssen nachgearbeitet werden' },
  { A: 'S', B: 'R', unit: 'Studierende', unitDat: 'Studierenden', unitGen: 'Studierenden', one: 'eine Person', a: 'studiert Maschinenbau', aPl: 'studieren Maschinenbau', b: 'fährt mit dem Rad', bPl: 'fahren mit dem Rad' },
];

/** Vierfeldertafel in Anzahlen: a = A∩B, b = A∩B̄, c = Ā∩B, d = Ā∩B̄. */
interface Four {
  readonly a: number;
  readonly b: number;
  readonly c: number;
  readonly d: number;
  readonly n: number;
}

function randomFour(rng: Rng, n: number): Four {
  const step = n >= 1000 ? 10 : n >= 200 ? 5 : 5;
  for (;;) {
    const a = step * rng.int(1, n / step / 4);
    const b = step * rng.int(1, n / step / 3);
    const c = step * rng.int(1, n / step / 4);
    const d = n - a - b - c;
    // Gleich große Gruppen (b = c): Dann fiele eine vertauschte Bedingung nicht auf
    if (d >= step && b !== c) return { a, b, c, d, n };
  }
}

const spaceOf = (f: Four, ctx: Ctx) =>
  weightedSpace([Q.rat(f.a, f.n), Q.rat(f.b, f.n), Q.rat(f.c, f.n), Q.rat(f.d, f.n)], { [ctx.A]: [0, 1], [ctx.B]: [0, 2] });

const describe = (f: Four, ctx: Ctx): string =>
  `${f.a + f.b} der ${f.n} ${ctx.unitGen} ${ctx.aPl} (${ctx.A}). Von diesen ${ctx.bPl.split(' ')[0]} ${f.a} ${ctx.bPl.split(' ').slice(1).join(' ')}, von den übrigen ${f.c + f.d} ${ctx.unitDat} ${f.c} (${ctx.B}: „${ctx.b}“).`;

/** S12: Vierfeldertafel ausfüllen (Tabelleneingabe). */
export const fourfoldTableGen: Spec = {
  id: stGen('fourfold-table'),
  title: 'Vierfeldertafel ausfüllen',
  skills: [stSkill('fourfold')],
  modes: ['scratchpad'],
  difficulties: [1, 2, 4],
  provokes: [],
  ...base,
  makeCore(rng, d): TaskCore {
    const ctx = rng.pick(CONTEXTS);
    // Stufe 4: Anteile statt Anzahlen
    const relative = d >= 4;
    const f = randomFour(rng, d <= 1 ? 100 : 200);
    const vals = [
      [f.a, f.b, f.a + f.b],
      [f.c, f.d, f.c + f.d],
      [f.a + f.c, f.b + f.d, f.n],
    ];
    const patterns: [number, number][][] = [
      [[0, 0], [0, 1], [1, 0], [2, 2]],
      [[0, 0], [0, 2], [2, 0], [2, 2]],
      [[0, 0], [1, 1], [0, 2], [2, 0]],
      [[0, 2], [2, 0], [2, 2], [1, 1]],
    ];
    const given = rng.pick(d <= 1 ? patterns.slice(0, 1) : patterns.slice(1));
    const show = (v: number): Rational => (relative ? Q.rat(v, f.n) : Q.rat(v));
    const cells: TableCell[][] = vals.map((row, i) =>
      row.map((v, j) => {
        const r = show(v);
        return given.some(([gi, gj]) => gi === i && gj === j) ? { given: asLatex(dec(r)) } : { answer: r, answerLatex: asLatex(dec(r)) };
      }),
    );
    return {
      start: sym('T'),
      instruction: `${f.n} ${ctx.unit} werden untersucht. ${ctx.A}: „${ctx.a}“, ${ctx.B}: „${ctx.b}“. Vervollständige die Vierfeldertafel${relative ? ' mit relativen Häufigkeiten (Anteilen)' : ' mit absoluten Häufigkeiten'}.`,
      targetForms: [],
      domain: { variables: [] },
      table: {
        corner: asLatex(''),
        colHeads: [ctx.B, `\\overline{${ctx.B}}`, '\\Sigma'].map(asLatex),
        rowHeads: [ctx.A, `\\overline{${ctx.A}}`, '\\Sigma'].map(asLatex),
        cells,
        sums: 'last-row-and-col',
      },
    };
  },
};

/** S12 als Rechnung: totale Wahrscheinlichkeit bzw. ein Feld der Tafel. */
export const fourfoldValueGen: Spec = {
  id: stGen('fourfold-value'),
  title: 'Wert aus der Vierfeldertafel',
  skills: [stSkill('fourfold')],
  modes: ['scratchpad', 'blitz', 'gap-fill'],
  difficulties: [1, 2, 5],
  provokes: [stBug('paths-multiply')],
  ...base,
  makeCore(rng, d) {
    const ctx = rng.pick(CONTEXTS);
    const f = randomFour(rng, d <= 2 ? 100 : 200);
    const [A, B] = [ev(ctx.A), ev(ctx.B)];
    const bind = new Bindings().givenAll(valueBindings(spaceOf(f, ctx), standardProbabilities([ctx.A, ctx.B])));
    const total = d >= 2;
    if (total) {
      bind.model(P(B), add(Psym(and(A, B)), Psym(and(not(A), B))), 'total');
      return valueCore({ target: P(B), instruction: `${describe(f, ctx)} Berechne ${m(P(B))}.`, bindings: bind, quantity: 'probability', exact: true });
    }
    const [cell, count] = rng.pick([
      [and(A, not(B)), f.b],
      [and(not(A), B), f.c],
      [and(not(A), not(B)), f.d],
    ] as const);
    bind.model(P(cell), div(numI(count), numI(f.n)), 'laplace');
    return valueCore({ target: P(cell), instruction: `${describe(f, ctx)} Berechne ${m(P(cell))}.`, bindings: bind, quantity: 'probability', exact: true });
  },
  asks: {
    5: again((rng) => {
      const [ab, a, b] = [rng.int(1, 8), rng.int(1, 8), rng.int(1, 8)];
      const rest = 20 - ab - a - b;
      if (rest < 1) return null;
      const v = (k: number) => dn(k / 20);
      const neither = rng.chance(0.5);
      const [pA, pB] = [ab + a, ab + b];
      const none = 'P(\\overline{A}\\cap \\overline{B})';
      const both = 'P(A\\cap B)';
      const name = neither ? none : both;
      const given = `${tx(`P(A)=${v(pA)}`)}, ${tx(`P(B)=${v(pB)}`)} und ${tx(neither ? `${both}=${v(ab)}` : `${none}=${v(rest)}`)}`;
      return askCore({
        instruction: `Zeichne dir eine Vierfeldertafel. Gegeben sind ${given}. Wie groß ist ${tx(name)}?`,
        find: [{ name, value: (neither ? rest : ab) / 20, wrong: neither ? [[(20 - pA - pB) / 20, 'Das gemeinsame Feld wurde zweimal abgezogen.']] : [[(pA + pB - 20) / 20, 'Das Feld „weder noch“ fehlt in deiner Rechnung.']] }],
        decimal: true,
        hints: ['Trag die bekannten Werte in die Tafel ein. Jede Zeile und jede Spalte muss aufgehen.', neither ? `Nur A: ${tx(v(a))}, nur B: ${tx(v(b))}, beide: ${tx(v(ab))}.` : `A oder B hat die Wahrscheinlichkeit ${tx(`1-${v(rest)}=${v(20 - rest)}`)}.`],
        solution: neither ? `${tx(`1-${v(a)}-${v(b)}-${v(ab)}=${v(rest)}`)}.` : `${tx(`${v(pA)}+${v(pB)}-${v(20 - rest)}=${v(ab)}`)}.`,
      });
    }),
  },
};

const numI = (k: number) => ({ kind: 'num', value: Q.rat(k) }) as const;

/** S13: bedingte Wahrscheinlichkeit aus Häufigkeiten. */
export const conditionalGen: Spec = {
  id: stGen('conditional'),
  skills: [stSkill('conditional')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'gap-fill'],
  difficulties: [1, 3, 5],
  provokes: [stBug('conditional-as-joint'), stBug('condition-swapped')],
  ...base,
  makeCore(rng, d) {
    const ctx = rng.pick(CONTEXTS);
    const f = randomFour(rng, d <= 2 ? 100 : 200);
    const [A, B] = [ev(ctx.A), ev(ctx.B)];
    const bind = new Bindings().givenAll(valueBindings(spaceOf(f, ctx), standardProbabilities([ctx.A, ctx.B])));
    // Ab Stufe 3 steht die Bedingung andersherum als im Text
    const inverse = d >= 3;
    const [cond, target] = inverse ? [B, A] : [A, B];
    bind.model(P(target, cond), div(Psym(and(A, B)), Psym(cond)), 'conditional');
    const ask = inverse
      ? `Unter den ${ctx.unitDat}, für die ${ctx.B} gilt, wird ${ctx.one} zufällig gewählt: Wie wahrscheinlich gilt auch ${ctx.A}?`
      : `Unter den ${ctx.unitDat}, für die ${ctx.A} gilt, wird ${ctx.one} zufällig gewählt: Wie wahrscheinlich gilt auch ${ctx.B}?`;
    return valueCore({ target: P(target, cond), instruction: `${describe(f, ctx)} ${ask} Berechne ${m(P(target, cond))}.`, bindings: bind, quantity: 'probability', exact: true });
  },
  asks: {
    5: again((rng) => {
      const [a, c, d0] = [rng.int(1, 9), rng.int(1, 9), rng.int(0, 2)];
      const joint = (a * c) / 100;
      const [pa, pc] = [dn(a / 10), dn(c / 10)];
      if (d0 === 0) {
        return askCore({
          instruction: `Es gilt ${tx(`P(A)=${pa}`)} und ${tx(`P(B\\mid A)=${pc}`)}. Wie groß ist ${tx('P(A\\cap B)')}? Zur Erinnerung: ${tx('P(B\\mid A)')} ist die Wahrscheinlichkeit von B, wenn A schon feststeht.`,
          find: [{ name: 'P(A\\cap B)', value: joint, wrong: [[c / a, 'Hier wird malgenommen, nicht geteilt.'], [c / 10, 'Das gilt nur innerhalb von A. A selbst tritt nicht immer ein.', stBug('conditional-as-joint')]] }],
          decimal: true,
          hints: ['Geh im Baum zuerst zu A und dann weiter zu B.', `${tx(`${pa}\\cdot ${pc}`)}.`],
          solution: `${tx(`${pa}\\cdot ${pc}=${dn(joint)}`)}.`,
        });
      }
      const findCond = d0 === 1;
      return askCore({
        instruction: findCond ? `Es gilt ${tx(`P(A)=${pa}`)} und ${tx(`P(A\\cap B)=${dn(joint)}`)}. Wie groß ist ${tx('P(B\\mid A)')}?` : `Es gilt ${tx(`P(B\\mid A)=${pc}`)} und ${tx(`P(A\\cap B)=${dn(joint)}`)}. Wie groß ist ${tx('P(A)')}?`,
        find: [{ name: findCond ? 'P(B\\mid A)' : 'P(A)', value: findCond ? c / 10 : a / 10, wrong: [[joint, 'Das ist die Wahrscheinlichkeit, dass beides eintritt. Teile noch.', stBug('conditional-as-joint')]] }],
        decimal: true,
        hints: ['Entlang des Pfades gilt: P(A) mal bedingte Wahrscheinlichkeit ergibt P(A und B).', `${tx(findCond ? `${pa}\\cdot P(B\\mid A)=${dn(joint)}` : `P(A)\\cdot ${pc}=${dn(joint)}`)}.`],
        solution: `${tx(findCond ? `P(B\\mid A)=${dn(joint)}:${pa}=${pc}` : `P(A)=${dn(joint)}:${pc}=${pa}`)}.`,
      });
    }),
  },
};

interface Screening {
  readonly n: number;
  readonly sick: number;
  readonly sens: Rational;
  readonly fpr: Rational;
}

function screening(rng: Rng): Screening {
  for (;;) {
    const n = 1000;
    const sick = rng.pick([10, 20, 40, 50, 80, 100, 200]);
    const sens = rng.pick([Q.rat(9, 10), Q.rat(19, 20), Q.rat(4, 5), Q.rat(7, 10)]);
    const fpr = rng.pick([Q.rat(1, 20), Q.rat(1, 10), Q.rat(1, 50), Q.rat(1, 100)]);
    const tp = Q.mul(Q.rat(sick), sens);
    const fp = Q.mul(Q.rat(n - sick), fpr);
    if (tp.den === 1 && fp.den === 1) return { n, sick, sens, fpr };
  }
}

const pct = (r: Rational): string => `${dec(Q.mul(r, Q.rat(100)))}\\,\\%`;

/** S14: Satz von Bayes mit natürlichen Häufigkeiten (alles auf 1000 ganzzahlig). */
export const bayesGen: Spec = {
  id: stGen('bayes'),
  skills: [stSkill('bayes')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'gap-fill'],
  difficulties: [1, 3, 5],
  provokes: [stBug('condition-swapped'), stBug('conditional-as-joint')],
  ...base,
  makeCore(rng, d) {
    const s = screening(rng);
    const tp = Q.mul(Q.rat(s.sick), s.sens).num;
    const fn = s.sick - tp;
    const fp = Q.mul(Q.rat(s.n - s.sick), s.fpr).num;
    const tn = s.n - s.sick - fp;
    const space = weightedSpace([Q.rat(tp, s.n), Q.rat(fn, s.n), Q.rat(fp, s.n), Q.rat(tn, s.n)], { K: [0, 1], T: [0, 2] });
    const [K, T] = [ev('K'), ev('T')];
    const bind = new Bindings().givenAll(valueBindings(space, standardProbabilities(['K', 'T'])));
    const text = `Ein Prüfstand untersucht Wälzlager. ${pct(Q.rat(s.sick, s.n))} der Lager sind defekt (K). Er meldet ${pct(s.sens)} der defekten Lager (T: „Meldung“), aber auch ${pct(s.fpr)} der intakten.`;
    const both = (x: typeof K) => mul(Psym(x), Psym(T, x));
    if (d <= 1) {
      bind.model(P(T), add(both(K), both(not(K))), 'total');
      return valueCore({ target: P(T), instruction: `${text} Wie wahrscheinlich meldet der Prüfstand ein zufällig gewähltes Lager? Berechne ${m(P(T))}.`, bindings: bind, quantity: 'probability', exact: true });
    }
    bind.model(P(K, T), div(both(K), add(both(K), both(not(K)))), 'bayes');
    return valueCore({
      target: P(K, T),
      instruction: `${text} Der Prüfstand meldet ein Lager. Wie wahrscheinlich ist es wirklich defekt? Berechne ${m(P(K, T))}. Tipp: Denke in 1000 Lagern.`,
      bindings: bind,
      quantity: 'probability',
      exact: true,
    });
  },
  asks: {
    5: again((rng) => {
      const [tp, ppv] = [rng.int(2, 24), rng.pick([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5], [1, 5]] as const)];
      if (tp % ppv[0] !== 0) return null;
      const all = (tp / ppv[0]) * ppv[1];
      if (rng.chance(0.5)) {
        return askCore({
          instruction: `Ein Prüfstand hat ${all} Lager gemeldet. Ein gemeldetes Lager ist mit Wahrscheinlichkeit ${tx(frac(ppv[0], ppv[1]))} wirklich defekt. Wie viele der Meldungen sind Fehlalarme?`,
          find: [{ name: 'n', value: all - tp, wrong: [[tp, 'So viele Meldungen sind echt.', stBug('complement-missing')]] }],
          hints: ['Die Bedingung heißt: Das Lager wurde gemeldet. Rechne also nur mit den gemeldeten.', `Echt sind ${tx(`${frac(ppv[0], ppv[1])}\\cdot ${all}=${tp}`)}.`],
          solution: `Echt sind ${tp} Meldungen, also sind ${tx(`${all}-${tp}=${all - tp}`)} Fehlalarme.`,
        });
      }
      return askCore({
        instruction: `Ein Prüfstand meldet ${tp} defekte Lager richtig. Ein gemeldetes Lager ist mit Wahrscheinlichkeit ${tx(frac(ppv[0], ppv[1]))} wirklich defekt. Wie viele Lager wurden insgesamt gemeldet, und wie viele davon zu Unrecht?`,
        find: [
          { name: '\\text{gemeldet}', value: all, wrong: [[tp, 'Das sind nur die echten Treffer.']] },
          { name: '\\text{zu Unrecht}', value: all - tp, wrong: [[tp, 'Das sind die echten Treffer.']] },
        ],
        hints: [`${tp} Lager sind der Anteil ${tx(frac(ppv[0], ppv[1]))} aller Meldungen.`, `Rechne von diesem Anteil auf das Ganze hoch: ${tx(`${tp}:${frac(ppv[0], ppv[1])}`)}.`],
        solution: `Gemeldet wurden ${all}. Zu Unrecht sind es ${tx(`${all}-${tp}=${all - tp}`)}.`,
      });
    }),
  },
};

/** S15: unabhängige Ereignisse. */
export const independenceGen: Spec = {
  id: stGen('independence'),
  skills: [stSkill('independence')],
  modes: ['scratchpad', 'blitz', 'gap-fill'],
  difficulties: [1, 2, 3, 5],
  provokes: [stBug('independent-vs-disjoint'), stBug('addition-no-intersection')],
  ...base,
  makeCore(rng, d) {
    const pa = Q.rat(rng.int(1, 9), 10);
    const pb = Q.rat(rng.int(1, 9), 10);
    const qa = Q.sub(Q.ONE, pa);
    const qb = Q.sub(Q.ONE, pb);
    const space = weightedSpace([Q.mul(pa, pb), Q.mul(pa, qb), Q.mul(qa, pb), Q.mul(qa, qb)], { A: [0, 1], B: [0, 2] });
    const [A, B] = [ev('A'), ev('B')];
    const bind = new Bindings().givenAll(valueBindings(space, standardProbabilities(['A', 'B'])));
    const kind = d <= 1 ? 'and' : d === 2 ? 'none' : 'or';
    const text = `Zwei Sensoren arbeiten unabhängig voneinander. A: „Sensor 1 schlägt an“ mit ${m(`P(A)=${dec(pa)}`)}, B: „Sensor 2 schlägt an“ mit ${m(`P(B)=${dec(pb)}`)}.`;
    if (kind === 'and') {
      bind.model(P(and(A, B)), mul(Psym(A), Psym(B)), 'independence');
      return valueCore({ target: P(and(A, B)), instruction: `${text} Berechne die Wahrscheinlichkeit, dass beide anschlagen.`, bindings: bind, quantity: 'probability', exact: true, decimals: true });
    }
    if (kind === 'none') {
      bind.model(P(and(not(A), not(B))), mul(Psym(not(A)), Psym(not(B))), 'independence');
      return valueCore({ target: P(and(not(A), not(B))), instruction: `${text} Berechne die Wahrscheinlichkeit, dass keiner anschlägt.`, bindings: bind, quantity: 'probability', exact: true, decimals: true });
    }
    bind.model(P(and(A, B)), mul(Psym(A), Psym(B)), 'independence');
    bind.model(P(or(A, B)), add(Psym(A), Psym(B), neg(sym(P(and(A, B))))), 'addition');
    return valueCore({ target: P(or(A, B)), instruction: `${text} Berechne die Wahrscheinlichkeit, dass mindestens einer anschlägt.`, bindings: bind, quantity: 'probability', exact: true, decimals: true });
  },
  asks: {
    5: again((rng) => {
      const [a, b] = [rng.int(1, 9), rng.int(1, 9)];
      const [pa, pb] = [dn(a / 10), dn(b / 10)];
      const both = (a * b) / 100;
      const kind = rng.int(0, 2);
      if (kind === 0) {
        return askCore({
          instruction: `A und B sind unabhängig. Es gilt ${tx(`P(A)=${pa}`)} und ${tx(`P(A\\cap B)=${dn(both)}`)}. Wie groß ist ${tx('P(B)')}?`,
          find: [{ name: 'P(B)', value: b / 10, wrong: [[Math.abs(both - a / 10), 'Bei unabhängigen Ereignissen wird malgenommen, hier also geteilt.', stBug('independent-vs-disjoint')]] }],
          decimal: true,
          hints: ['Unabhängig heißt: P(A) mal P(B) ergibt P(A und B).', `${tx(`${pa}\\cdot P(B)=${dn(both)}`)}.`],
          solution: `${tx(`P(B)=${dn(both)}:${pa}=${pb}`)}.`,
        });
      }
      // Tafel ergänzen: Welchen Wert muss der Schnitt haben?
      const pUnion = Math.round((a / 10 + b / 10 - both) * 100) / 100;
      return askCore({
        instruction: kind === 1 ? `Es gilt ${tx(`P(A)=${pa}`)}, ${tx(`P(B)=${pb}`)}. Wie groß müsste ${tx('P(A\\cup B)')} sein, damit A und B unabhängig sind?` : `Es gilt ${tx(`P(A)=${pa}`)}, ${tx(`P(B)=${pb}`)}. Wie groß müsste ${tx('P(A\\cap \\overline{B})')} sein, damit A und B unabhängig sind?`,
        find: [{ name: 'P', value: kind === 1 ? pUnion : (a * (10 - b)) / 100, wrong: kind === 1 ? [[(a + b) / 10, 'Der Schnitt muss noch abgezogen werden. Unabhängig heißt nicht, dass er leer ist.', stBug('independent-vs-disjoint')], [both, 'Das ist der Schnitt, gefragt ist die Vereinigung.']] : [[both, 'Das ist P(A und B). Gefragt ist A ohne B.']] }],
        decimal: true,
        hints: [`Bei Unabhängigkeit ist ${tx(`P(A\\cap B)=${pa}\\cdot ${pb}=${dn(both)}`)}.`, kind === 1 ? 'Setz das in den Additionssatz ein.' : `A teilt sich in „mit B“ und „ohne B“ auf: ${tx(`${pa}-${dn(both)}`)}.`],
        solution: kind === 1 ? `${tx(`${pa}+${pb}-${dn(both)}=${dn(pUnion)}`)}.` : `${tx(`${pa}-${dn(both)}=${dn((a * (10 - b)) / 100)}`)}.`,
      });
    }),
  },
};

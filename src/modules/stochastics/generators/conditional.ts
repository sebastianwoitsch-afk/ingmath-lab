/** Strang D: Vierfeldertafel, bedingte Wahrscheinlichkeit, Bayes, Unabhängigkeit – ganzzahlige Häufigkeiten. */
import { and, ev, not, or } from '@core/cas/prob/event-expr';
import { standardProbabilities, valueBindings, weightedSpace } from '@core/cas/prob/space';
import type { Rng, TableCell, TaskCore } from '@core/learning/types';
import { add, div, mul, neg, sym } from '@core/math/ast';
import * as Q from '@core/math/rational';
import { asLatex, type Rational } from '@core/math/types';
import { stBug, stGen, stSkill } from '../ids';
import { ALL, base, Bindings, dec, m, P, Psym, valueCore, type Spec } from './common';

interface Ctx {
  readonly A: string;
  readonly B: string;
  /** Plural, Dativ Plural */
  readonly unit: string;
  readonly unitDat: string;
  /** Eigenschaft im Singular („stammt aus Werk 1“) und im Plural („stammen …“). */
  readonly a: string;
  readonly aPl: string;
  readonly b: string;
  readonly bPl: string;
}

const CONTEXTS: readonly Ctx[] = [
  { A: 'W', B: 'F', unit: 'Bauteile', unitDat: 'Bauteilen', a: 'stammt aus Werk 1', aPl: 'stammen aus Werk 1', b: 'ist fehlerhaft', bPl: 'sind fehlerhaft' },
  { A: 'M', B: 'N', unit: 'Wellen', unitDat: 'Wellen', a: 'wurde auf Maschine 1 gefertigt', aPl: 'wurden auf Maschine 1 gefertigt', b: 'muss nachgearbeitet werden', bPl: 'müssen nachgearbeitet werden' },
  { A: 'S', B: 'R', unit: 'Studierende', unitDat: 'Studierenden', a: 'studiert Maschinenbau', aPl: 'studieren Maschinenbau', b: 'fährt mit dem Rad', bPl: 'fahren mit dem Rad' },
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
    if (d >= step) return { a, b, c, d, n };
  }
}

const spaceOf = (f: Four, ctx: Ctx) =>
  weightedSpace([Q.rat(f.a, f.n), Q.rat(f.b, f.n), Q.rat(f.c, f.n), Q.rat(f.d, f.n)], { [ctx.A]: [0, 1], [ctx.B]: [0, 2] });

const describe = (f: Four, ctx: Ctx): string =>
  `${f.a + f.b} der ${f.n} ${ctx.unit} ${ctx.aPl} (${ctx.A}). Von diesen ${ctx.bPl.split(' ')[0]} ${f.a} ${ctx.bPl.split(' ').slice(1).join(' ')}, von den übrigen ${f.c + f.d} ${ctx.unitDat} ${f.c} (${ctx.B}: „${ctx.b}“).`;

/** S12: Vierfeldertafel ausfüllen (Tabelleneingabe). */
export const fourfoldTableGen: Spec = {
  id: stGen('fourfold-table'),
  title: 'Vierfeldertafel ausfüllen',
  skills: [stSkill('fourfold')],
  modes: ['scratchpad'],
  difficulties: ALL,
  provokes: [],
  ...base,
  makeCore(rng, d): TaskCore {
    const ctx = rng.pick(CONTEXTS);
    const relative = d === 5;
    const f = randomFour(rng, d <= 2 ? 100 : 200);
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
    const given = rng.pick(d <= 1 ? patterns.slice(0, 1) : patterns);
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
  difficulties: ALL,
  provokes: [stBug('paths-multiply')],
  ...base,
  makeCore(rng, d) {
    const ctx = rng.pick(CONTEXTS);
    const f = randomFour(rng, d <= 2 ? 100 : 200);
    const [A, B] = [ev(ctx.A), ev(ctx.B)];
    const bind = new Bindings().givenAll(valueBindings(spaceOf(f, ctx), standardProbabilities([ctx.A, ctx.B])));
    const total = d >= 2 && rng.chance(0.6);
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
};

const numI = (k: number) => ({ kind: 'num', value: Q.rat(k) }) as const;

/** S13: bedingte Wahrscheinlichkeit aus Häufigkeiten. */
export const conditionalGen: Spec = {
  id: stGen('conditional'),
  skills: [stSkill('conditional')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'gap-fill'],
  difficulties: ALL,
  provokes: [stBug('conditional-as-joint'), stBug('condition-swapped')],
  ...base,
  makeCore(rng, d) {
    const ctx = rng.pick(CONTEXTS);
    const f = randomFour(rng, d <= 2 ? 100 : 200);
    const [A, B] = [ev(ctx.A), ev(ctx.B)];
    const bind = new Bindings().givenAll(valueBindings(spaceOf(f, ctx), standardProbabilities([ctx.A, ctx.B])));
    const inverse = d >= 3 && rng.chance(0.5);
    const [cond, target] = inverse ? [B, A] : [A, B];
    bind.model(P(target, cond), div(Psym(and(A, B)), Psym(cond)), 'conditional');
    const ask = inverse
      ? `Unter den ${ctx.unitDat}, für die ${ctx.B} gilt, wird eines zufällig gewählt: Wie wahrscheinlich gilt auch ${ctx.A}?`
      : `Unter den ${ctx.unitDat}, für die ${ctx.A} gilt, wird eines zufällig gewählt: Wie wahrscheinlich gilt auch ${ctx.B}?`;
    return valueCore({ target: P(target, cond), instruction: `${describe(f, ctx)} ${ask} Berechne ${m(P(target, cond))}.`, bindings: bind, quantity: 'probability', exact: true });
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
    const sick = rng.pick([10, 20, 40, 50, 100]);
    const sens = rng.pick([Q.rat(9, 10), Q.rat(19, 20), Q.rat(4, 5)]);
    const fpr = rng.pick([Q.rat(1, 20), Q.rat(1, 10), Q.rat(1, 50)]);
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
  difficulties: ALL,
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
};

/** S15: unabhängige Ereignisse. */
export const independenceGen: Spec = {
  id: stGen('independence'),
  skills: [stSkill('independence')],
  modes: ['scratchpad', 'blitz', 'gap-fill'],
  difficulties: ALL,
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
    const kind = d <= 2 ? 'and' : rng.pick(['and', 'or', 'none'] as const);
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
};

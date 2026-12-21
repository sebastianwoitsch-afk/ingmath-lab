/** Strang E: Zufallsgrößen, Erwartungswert, Bernoulli, kumuliert (exakt und mit Tafel), σ-Regeln, hypergeometrisch, Poisson. */
import { rvName, type RvExpr } from '@core/cas/prob/event-expr';
import { binomialDistribution, rvCatalog, rvProbability, type Distribution } from '@core/cas/prob/space';
import { TABLE_N, TABLE_P, tableValue } from '@core/cas/prob/tables';
import type { Rng, TableCell, TaskCore } from '@core/learning/types';
import { add, div, mul, neg, num, numR, op, pow, sqrt, sym } from '@core/math/ast';
import { binomial } from '@core/math/combinatorics';
import * as Q from '@core/math/rational';
import { asLatex, type ExprNode, type Rational } from '@core/math/types';
import { LIMITS } from '../rules';
import { stBug, stGen, stSkill } from '../ids';
import { ALL, base, Bindings, dec, m, valueCore, type Spec } from './common';

const R = (n: number, d = 1): ExprNode => numR(Q.rat(n, d));
const Pr = (r: RvExpr): string => rvName(r);
const eq = (k: number): RvExpr => ({ v: 'X', eq: Q.rat(k) });
const le = (k: number): RvExpr => ({ v: 'X', hi: { value: Q.rat(k), strict: false } });
const lt = (k: number): RvExpr => ({ v: 'X', hi: { value: Q.rat(k), strict: true } });
const ge = (k: number): RvExpr => ({ v: 'X', lo: { value: Q.rat(k), strict: false } });
const gt = (k: number): RvExpr => ({ v: 'X', lo: { value: Q.rat(k), strict: true } });
const between = (a: number, b: number): RvExpr => ({ v: 'X', lo: { value: Q.rat(a), strict: false }, hi: { value: Q.rat(b), strict: false } });

/** Verteilung mit 4 Werten, Wahrscheinlichkeiten in Zehnteln bzw. Zwanzigsteln. */
function randomDistribution(rng: Rng, d: number): Distribution {
  const den = d <= 2 ? 10 : 20;
  for (;;) {
    const parts = [rng.int(1, den / 2), rng.int(1, den / 2), rng.int(1, den / 2)];
    const last = den - parts.reduce((a, b) => a + b, 0);
    if (last < 1) continue;
    const x = d <= 3 ? [0, 1, 2, 3] : [-2, 0, 1, 4];
    return { x, p: [...parts, last].map((k) => Q.rat(k, den)) };
  }
}

const distText = (dist: Distribution): string => dist.x.map((x, i) => m(`P(X=${x})=${dec(dist.p[i]!)}`)).join(', ');

/** S16: Verteilungstabelle ergänzen und F(x) eintragen (Tabelleneingabe). */
export const distributionTableGen: Spec = {
  id: stGen('distribution-table'),
  title: 'Verteilungstabelle ausfüllen',
  skills: [stSkill('distribution')],
  modes: ['scratchpad'],
  difficulties: ALL,
  provokes: [],
  ...base,
  makeCore(rng, d): TaskCore {
    const dist = randomDistribution(rng, d);
    const missing = rng.int(0, dist.x.length - 1);
    const pRow: TableCell[] = dist.p.map((p, i) => (i === missing ? { answer: p, answerLatex: asLatex(dec(p)) } : { given: asLatex(dec(p)) }));
    let acc = Q.ZERO;
    const fRow: TableCell[] = dist.p.map((p) => {
      acc = Q.add(acc, p);
      return { answer: acc, answerLatex: asLatex(dec(acc)) };
    });
    const withF = d >= 2;
    return {
      start: sym('T'),
      instruction: `X ist die Anzahl der Störungen einer Anlage pro Tag. Ergänze die fehlende Wahrscheinlichkeit${withF ? ' und die Verteilungsfunktion F(x) = P(X ≤ x)' : ''}. Alle Wahrscheinlichkeiten zusammen ergeben 1.`,
      targetForms: [],
      domain: { variables: [] },
      table: {
        corner: asLatex('x'),
        colHeads: dist.x.map((x) => asLatex(String(x))),
        rowHeads: (withF ? ['P(X=x)', 'F(x)'] : ['P(X=x)']).map(asLatex),
        cells: withF ? [pRow, fRow] : [pRow],
        sumToOneRows: [0],
      },
    };
  },
};

/** S16 als Rechnung: Bereiche aus einer Verteilung. */
export const distributionValueGen: Spec = {
  id: stGen('distribution-value'),
  title: 'Erwartungswert und Varianz',
  skills: [stSkill('distribution')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'gap-fill'],
  difficulties: ALL,
  provokes: [stBug('complement-off-by-one')],
  ...base,
  makeCore(rng, d, mode) {
    const dist = randomDistribution(rng, Math.min(d, 3));
    const bind = new Bindings().givenAll(rvCatalog(dist));
    const kind = mode === 'bug-hunt' ? 'complement' : rng.pick(['le', 'between', 'complement'] as const);
    let target: RvExpr;
    let words: string;
    if (kind === 'le') {
      target = le(1);
      words = 'höchstens 1';
      bind.model(Pr(target), add(sym(Pr(eq(0))), sym(Pr(eq(1)))), 'distribution-sum');
    } else if (kind === 'between') {
      target = between(1, 2);
      words = 'mindestens 1 und höchstens 2';
      bind.model(Pr(target), add(sym(Pr(eq(1))), sym(Pr(eq(2)))), 'distribution-sum');
    } else {
      target = ge(1);
      words = 'mindestens 1';
      bind.model(Pr(eq(0)), numR(rvProbability(dist, eq(0))), 'distribution-sum');
      bind.model(Pr(target), add(num(1), neg(sym(Pr(eq(0))))), 'complement');
    }
    return valueCore({
      target: Pr(target),
      instruction: `Für die Anzahl X der Störungen pro Tag gilt: ${distText(dist)}. Wie wahrscheinlich sind es ${words} Störungen? Berechne ${m(Pr(target))}.`,
      bindings: bind,
      quantity: 'probability',
      exact: true,
    });
  },
};

/** S17: Erwartungswert, Varianz, σ, fairer Einsatz. */
export const expectationGen: Spec = {
  id: stGen('expectation'),
  skills: [stSkill('expectation')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'gap-fill'],
  difficulties: ALL,
  provokes: [stBug('expectation-unweighted'), stBug('sigma-vs-variance')],
  ...base,
  makeCore(rng, d, mode) {
    const bind = new Bindings();
    if (d <= 3 || mode === 'bug-hunt') {
      const dist = randomDistribution(rng, d);
      bind.givenAll(rvCatalog(dist));
      const model = add(...dist.x.map((x, i) => mul(R(x), numR(dist.p[i]!))));
      bind.model('E(X)', model, 'expectation');
      const game = d >= 3;
      return valueCore({
        target: 'E(X)',
        instruction: game
          ? `Bei einem Glücksspiel zahlt der Automat X Euro aus: ${distText(dist)}. Welcher Einsatz macht das Spiel fair? Berechne ${m('E(X)')}.`
          : `Für die Anzahl X der Störungen pro Tag gilt: ${distText(dist)}. Berechne den Erwartungswert ${m('E(X)')}.`,
        bindings: bind,
        quantity: 'number',
        exact: true,
      });
    }
    // symmetrische Verteilung um ganzzahliges μ → Varianz und σ im Kopf
    const mu = rng.int(2, 6);
    const a = rng.pick([1, 2, 3]);
    const pSide = rng.pick([Q.rat(1, 4), Q.rat(1, 2), Q.rat(1, 5)]);
    const pMid = Q.sub(Q.ONE, Q.mul(Q.rat(2), pSide));
    const xs = Q.isZero(pMid) ? [mu - a, mu + a] : [mu - a, mu, mu + a];
    const ps = Q.isZero(pMid) ? [pSide, pSide] : [pSide, pMid, pSide];
    const dist: Distribution = { x: xs, p: ps };
    bind.givenAll(rvCatalog(dist)).given('E(X)', Q.rat(mu));
    const variance = add(...xs.map((x, i) => mul(pow(R(x - mu), num(2)), numR(ps[i]!))));
    bind.model('V(X)', variance, 'variance');
    const v = bind.value('V(X)');
    const rootable = Q.nthRoot(v, 2).kind === 'exact';
    const text = `Ein Messwert X schwankt: ${distText(dist)}, der Erwartungswert ist ${m(`E(X)=${mu}`)}.`;
    if (d === 5 && rootable) {
      bind.model('sigma', sqrt(sym('V(X)')), 'variance');
      return valueCore({ target: 'sigma', instruction: `${text} Berechne die Standardabweichung ${m('\\sigma')}.`, bindings: bind, quantity: 'number', exact: true });
    }
    return valueCore({ target: 'V(X)', instruction: `${text} Berechne die Varianz ${m('V(X)')}.`, bindings: bind, quantity: 'number', exact: true });
  },
};

/** Trefferwahrscheinlichkeiten, bei denen p^k (1-p)^{n-k} im Kopf aufgeht. */
const P_CHOICES: readonly Rational[] = [Q.rat(1, 2), Q.rat(1, 4), Q.rat(3, 4), Q.rat(1, 5), Q.rat(2, 5), Q.rat(1, 10), Q.rat(1, 3)];

/** Bernoulli-Term mit Kopfrechen-Garantie (Nenner ≤ 1000, Zwischenwerte ≤ 5040). */
function bernoulliTerm(n: number, p: Rational, k: number): ExprNode | undefined {
  const q = Q.sub(Q.ONE, p);
  const pk = Q.powInt(p, k)!;
  const qk = Q.powInt(q, n - k)!;
  const b = binomial(n, k)!;
  if (pk.den * qk.den > LIMITS.power || b * pk.num * qk.num > LIMITS.factorial) return undefined;
  const frac = (r: Rational) => div(num(r.num), num(r.den));
  return mul(op('Binomial', num(n), num(k)), pow(frac(p), num(k)), pow(frac(q), num(n - k)));
}

const pText = (p: Rational) => m(dec(p));

/** S18: Bernoulli-Formel. */
export const bernoulliGen: Spec = {
  id: stGen('bernoulli'),
  skills: [stSkill('bernoulli')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'gap-fill'],
  difficulties: ALL,
  provokes: [stBug('binom-coefficient-missing')],
  ...base,
  makeCore(rng, d) {
    for (;;) {
      const n = rng.int(2, d <= 2 ? 4 : 6);
      const p = rng.pick(P_CHOICES);
      const k = rng.int(1, n - 1);
      const term = bernoulliTerm(n, p, k);
      if (!term) continue;
      const bind = new Bindings().givenAll(rvCatalog(binomialDistribution(n, p)));
      bind.model(Pr(eq(k)), term, 'bernoulli');
      return valueCore({
        target: Pr(eq(k)),
        instruction: `Ein Bauteil ist mit Wahrscheinlichkeit ${pText(p)} fehlerhaft, unabhängig von den anderen. Es werden ${n} Bauteile geprüft; X ist die Anzahl fehlerhafter Teile. Berechne ${m(Pr(eq(k)))}.`,
        bindings: bind,
        quantity: 'probability',
        exact: true,
      });
    }
  },
};

/** S19: „höchstens, mindestens, mehr als, weniger als“ – exakt bei kleinem n. */
export const cumulativeGen: Spec = {
  id: stGen('cumulative'),
  title: 'Kumulierte Wahrscheinlichkeit',
  skills: [stSkill('cumulative')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'gap-fill'],
  difficulties: ALL,
  provokes: [stBug('complement-off-by-one'), stBug('complement-missing')],
  ...base,
  makeCore(rng, d) {
    for (;;) {
      const n = rng.int(3, d <= 2 ? 3 : 5);
      const p = rng.pick(P_CHOICES);
      const terms = Array.from({ length: n + 1 }, (_, k) => bernoulliTerm(n, p, k));
      if (terms.some((t) => !t)) continue;
      const bind = new Bindings().givenAll(rvCatalog(binomialDistribution(n, p)));
      terms.forEach((t, k) => bind.model(Pr(eq(k)), t!, 'bernoulli'));
      const kind = rng.pick(['at-most', 'at-least', 'more', 'fewer'] as const);
      let target: RvExpr;
      let words: string;
      if (kind === 'at-most') {
        target = le(1);
        words = 'höchstens ein';
        bind.model(Pr(target), add(sym(Pr(eq(0))), sym(Pr(eq(1)))), 'distribution-sum');
      } else if (kind === 'fewer') {
        target = lt(2);
        words = 'weniger als zwei';
        bind.model(Pr(target), add(sym(Pr(eq(0))), sym(Pr(eq(1)))), 'distribution-sum');
      } else if (kind === 'at-least') {
        target = ge(2);
        words = 'mindestens zwei';
        bind.model(Pr(le(1)), add(sym(Pr(eq(0))), sym(Pr(eq(1)))), 'distribution-sum');
        bind.model(Pr(target), add(num(1), neg(sym(Pr(le(1))))), 'complement');
      } else {
        target = gt(1);
        words = 'mehr als ein';
        bind.model(Pr(le(1)), add(sym(Pr(eq(0))), sym(Pr(eq(1)))), 'distribution-sum');
        bind.model(Pr(target), add(num(1), neg(sym(Pr(le(1))))), 'complement');
      }
      return valueCore({
        target: Pr(target),
        instruction: `Eine Anlage fällt an jedem Tag mit Wahrscheinlichkeit ${pText(p)} aus, unabhängig von anderen Tagen. X ist die Zahl der Ausfalltage in ${n} Tagen. Wie wahrscheinlich gibt es ${words} Ausfalltag${words.startsWith('höchstens ein') || words.startsWith('mehr als ein') ? '' : 'e'}? Berechne ${m(Pr(target))}.`,
        bindings: bind,
        quantity: 'probability',
        exact: true,
      });
    }
  },
};

const pDec = (p: number): string => String(p).replace('.', '{,}');

/** S19 mit Binomialtafel: n groß, Werte aus der Tafel (4 Stellen). */
export const cumulativeTableGen: Spec = {
  id: stGen('cumulative-table'),
  title: 'Kumulierte Tabelle ablesen',
  skills: [stSkill('cumulative')],
  modes: ['scratchpad', 'blitz', 'gap-fill'],
  difficulties: [3, 4, 5],
  provokes: [stBug('complement-off-by-one')],
  ...base,
  makeCore(rng, d) {
    const n = rng.pick(TABLE_N.filter((x) => x >= 10 && x <= (d >= 5 ? 100 : 50)));
    const p = rng.pick(TABLE_P.filter((x) => x <= 0.3));
    const mu = n * p;
    const F = (k: number) => tableValue(n, p, k);
    const bind = new Bindings();
    // jede Schreibweise mit Tafelwerten binden: P(X\le k), P(X<k), P(X\ge k), P(X>k)
    for (let k = -1; k <= n + 1; k++) {
      bind.given(Pr(le(k)), F(k)).given(Pr(lt(k)), F(k - 1)).given(Pr(ge(k)), Q.sub(Q.ONE, F(k - 1))).given(Pr(gt(k)), Q.sub(Q.ONE, F(k)));
    }
    const k = Math.max(1, Math.round(mu) + rng.int(-1, 2));
    const kind = d === 3 ? rng.pick(['at-most', 'at-least'] as const) : rng.pick(['at-least', 'more', 'between'] as const);
    let target: RvExpr;
    let words: string;
    if (kind === 'at-most') {
      target = le(k);
      words = `höchstens ${k}`;
      bind.model(Pr(target), numR(F(k)), 'table');
    } else if (kind === 'at-least') {
      target = ge(k);
      words = `mindestens ${k}`;
      bind.model(Pr(target), add(num(1), neg(sym(Pr(le(k - 1))))), 'complement');
    } else if (kind === 'more') {
      target = gt(k);
      words = `mehr als ${k}`;
      bind.model(Pr(target), add(num(1), neg(sym(Pr(le(k))))), 'complement');
    } else {
      const lo = Math.max(1, k - 2);
      target = between(lo, k + 1);
      words = `mindestens ${lo} und höchstens ${k + 1}`;
      bind.model(Pr(target), add(sym(Pr(le(k + 1))), neg(sym(Pr(le(lo - 1))))), 'table');
    }
    return valueCore({
      target: Pr(target),
      instruction: `Bei einer Stichprobenprüfung werden ${n} Teile geprüft; jedes ist mit Wahrscheinlichkeit ${m(pDec(p))} fehlerhaft. X ist die Anzahl fehlerhafter Teile. Bestimme mit der Binomialtafel (n = ${n}, p = ${String(p).replace('.', ',')}) die Wahrscheinlichkeit für ${words} fehlerhafte Teile: ${m(Pr(target))}.`,
      bindings: bind,
      quantity: 'probability',
      exact: true,
      params: { table: 'binomial', n, p },
      decimals: true,
    });
  },
};

/** Parameter mit ganzzahligem σ. */
const SIGMA_TRIPLES: readonly { n: number; p: Rational }[] = [
  { n: 100, p: Q.rat(1, 2) },
  { n: 100, p: Q.rat(1, 5) },
  { n: 400, p: Q.rat(1, 5) },
  { n: 900, p: Q.rat(1, 10) },
  { n: 625, p: Q.rat(1, 5) },
  { n: 1600, p: Q.rat(1, 2) },
  { n: 2500, p: Q.rat(1, 2) },
];

const SIGMA_RULE: Record<1 | 2 | 3, Rational> = { 1: Q.rat(683, 1000), 2: Q.rat(954, 1000), 3: Q.rat(997, 1000) };

/** S20: μ, σ, σ-Bereiche. */
export const sigmaGen: Spec = {
  id: stGen('sigma-rules'),
  skills: [stSkill('sigma-rules')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'gap-fill'],
  difficulties: ALL,
  provokes: [stBug('sigma-vs-variance')],
  ...base,
  makeCore(rng, d, mode) {
    const { n, p } = rng.pick(SIGMA_TRIPLES);
    const q = Q.sub(Q.ONE, p);
    const frac = (r: Rational) => div(num(r.num), num(r.den));
    const mu = Q.mul(Q.rat(n), p).num;
    const sigma = Math.round(Math.sqrt(n * Q.toNumber(p) * Q.toNumber(q)));
    const text = `Eine Maschine produziert mit Ausschussquote ${m(dec(p))}. In einer Schicht entstehen ${n} Teile; X ist die Anzahl der Ausschussteile.`;
    const bind = new Bindings();
    const kind = mode === 'bug-hunt' ? rng.pick(['sigma', 'bound'] as const) : d <= 1 ? 'mu' : d <= 2 ? 'sigma' : rng.pick(['bound', 'prob', 'sigma'] as const);
    if (kind === 'mu') {
      bind.model('mu', mul(num(n), frac(p)), 'binomial-mean');
      return valueCore({ target: 'mu', instruction: `${text} Berechne den Erwartungswert ${m('\\mu')}.`, bindings: bind, quantity: 'number', exact: true });
    }
    const sigmaModel = sqrt(mul(num(n), frac(p), frac(q)));
    if (kind === 'sigma') {
      bind.model('sigma', sigmaModel, 'binomial-sigma');
      return valueCore({ target: 'sigma', instruction: `${text} Berechne die Standardabweichung ${m('\\sigma')}.`, bindings: bind, quantity: 'number', exact: true });
    }
    const k = rng.pick([1, 2, 3] as const);
    bind.given('mu', Q.rat(mu)).given('sigma', Q.rat(sigma));
    if (kind === 'bound') {
      bind.model('g', add(mul(num(n), frac(p)), mul(num(k), sigmaModel)), 'sigma-rule');
      return valueCore({ target: 'g', instruction: `${text} Gib die obere Grenze g des ${k}σ-Bereichs ${m(`\\mu\\pm ${k}\\sigma`)} an.`, bindings: bind, quantity: 'number', exact: true });
    }
    const range = between(mu - k * sigma, mu + k * sigma);
    bind.model(Pr(range), numR(SIGMA_RULE[k]), 'sigma-rule');
    return valueCore({
      target: Pr(range),
      instruction: `${text} Es gilt ${m(`\\mu=${mu}`)} und ${m(`\\sigma=${sigma}`)}. Wie wahrscheinlich liegt X im ${k}σ-Bereich? Gib ${m(Pr(range))} mit der σ-Regel an.`,
      bindings: bind,
      quantity: 'probability',
      exact: true,
      approx: 0.003,
      decimals: true,
    });
  },
};

/** Hypergeometrische Verteilung exakt. */
function hyperDistribution(N: number, M: number, n: number): Distribution {
  const x = Array.from({ length: n + 1 }, (_, k) => k).filter((k) => k <= M && n - k <= N - M);
  return { x, p: x.map((k) => Q.rat(binomial(M, k)! * binomial(N - M, n - k)!, binomial(N, n)!)) };
}

/** S21: Stichprobe ohne Zurücklegen. */
export const hyperGen: Spec = {
  id: stGen('hypergeometric'),
  skills: [stSkill('hypergeometric')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'gap-fill'],
  difficulties: ALL,
  provokes: [stBug('order-confusion'), stBug('complement-missing')],
  ...base,
  makeCore(rng, d, mode) {
    for (;;) {
      const N = rng.int(6, 10);
      const M = rng.int(2, Math.min(4, N - 2));
      const n = rng.int(2, Math.min(4, N - M));
      if ((binomial(N, n) ?? Infinity) > LIMITS.binomial) continue;
      const bind = new Bindings().givenAll(rvCatalog(hyperDistribution(N, M, n)));
      const hyper = (k: number) => div(mul(op('Binomial', num(M), num(k)), op('Binomial', num(N - M), num(n - k))), op('Binomial', num(N), num(n)));
      const text = `Eine Lieferung enthält ${N} Sensoren, davon ${M} defekte. Es werden ${n} Sensoren ohne Zurücklegen entnommen; X ist die Anzahl defekter Sensoren in der Stichprobe.`;
      if (d >= 3 && mode !== 'bug-hunt' && rng.chance(0.5)) {
        bind.model(Pr(eq(0)), hyper(0), 'hypergeometric');
        bind.model(Pr(ge(1)), add(num(1), neg(sym(Pr(eq(0))))), 'complement');
        return valueCore({ target: Pr(ge(1)), instruction: `${text} Wie wahrscheinlich ist mindestens ein defekter dabei? Berechne ${m(Pr(ge(1)))}.`, bindings: bind, quantity: 'probability', exact: true });
      }
      const k = rng.int(1, Math.min(M, n));
      bind.model(Pr(eq(k)), hyper(k), 'hypergeometric');
      return valueCore({ target: Pr(eq(k)), instruction: `${text} Berechne ${m(Pr(eq(k)))}.`, bindings: bind, quantity: 'probability', exact: true });
    }
  },
};

/** S22 (Ing.): Poisson – Ergebnis als Term mit e. */
export const poissonGen: Spec = {
  id: stGen('poisson'),
  skills: [stSkill('poisson')],
  modes: ['scratchpad', 'blitz', 'gap-fill'],
  difficulties: ALL,
  provokes: [stBug('complement-missing')],
  ...base,
  makeCore(rng, d) {
    const lambda = rng.int(1, 3);
    const e = { kind: 'const', name: 'ExponentialE' } as const;
    const term = (k: number) => div(mul(pow(num(lambda), num(k)), pow(e, num(-lambda))), op('Factorial', num(k)));
    const bind = new Bindings();
    const text = `An einer Fertigungslinie treten im Mittel ${m(`\\lambda=${lambda}`)} Störungen pro Schicht auf (Poisson-verteilt). X ist die Anzahl der Störungen in einer Schicht.`;
    if (d >= 3 && rng.chance(0.5)) {
      bind.termModel(Pr(eq(0)), term(0), 'poisson');
      bind.termModel(Pr(ge(1)), add(num(1), neg(sym(Pr(eq(0))))), 'complement');
      return valueCore({ target: Pr(ge(1)), instruction: `${text} Wie wahrscheinlich gibt es mindestens eine Störung? Ein Term mit e genügt: ${m(Pr(ge(1)))}.`, bindings: bind, quantity: 'probability', exact: false });
    }
    const k = rng.int(0, 3);
    bind.termModel(Pr(eq(k)), term(k), 'poisson');
    return valueCore({ target: Pr(eq(k)), instruction: `${text} Berechne ${m(Pr(eq(k)))}. Ein Term mit e genügt.`, bindings: bind, quantity: 'probability', exact: false });
  },
};

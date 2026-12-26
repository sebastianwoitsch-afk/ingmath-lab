/** Strang E: Zufallsgrößen, Erwartungswert, Bernoulli, kumuliert (exakt und mit Tafel), σ-Regeln, hypergeometrisch, Poisson. */
import { rvName, type RvExpr } from '@core/cas/prob/event-expr';
import { binomialDistribution, rvCatalog, rvProbability, type Distribution } from '@core/cas/prob/space';
import { TABLE_N, TABLE_P, tableValue } from '@core/cas/prob/tables';
import { again, askCore, dec as dn, tn, tx } from '@core/learning/generator/ask';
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
    const x = d === 4 ? [-2, 0, 1, 4] : [0, 1, 2, 3];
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
  difficulties: [1, 2, 4, 5],
  provokes: [],
  ...base,
  makeCore(rng, d): TaskCore {
    const dist = randomDistribution(rng, d);
    const missing = rng.int(0, dist.x.length - 1);
    // Stufe 5 rückwärts: F ist gegeben, die einzelnen Wahrscheinlichkeiten sind die Sprünge
    const backwards = d >= 5;
    const pRow: TableCell[] = dist.p.map((p, i) => (backwards || i === missing ? { answer: p, answerLatex: asLatex(dec(p)) } : { given: asLatex(dec(p)) }));
    let acc = Q.ZERO;
    const fRow: TableCell[] = dist.p.map((p) => {
      acc = Q.add(acc, p);
      return backwards ? { given: asLatex(dec(acc)) } : { answer: acc, answerLatex: asLatex(dec(acc)) };
    });
    const withF = d >= 2;
    const what = backwards
      ? 'Gegeben ist die Verteilungsfunktion F(x) = P(X ≤ x). Bestimme daraus die einzelnen Wahrscheinlichkeiten.'
      : `Ergänze die fehlende Wahrscheinlichkeit${withF ? ' und die Verteilungsfunktion F(x) = P(X ≤ x)' : ''}. Alle Wahrscheinlichkeiten zusammen ergeben 1.`;
    return {
      start: sym('T'),
      instruction: `${d === 4 ? 'X ist der Gewinn bei einem Spiel in Euro, negativ heißt Verlust.' : 'X ist die Anzahl der Störungen einer Anlage pro Tag.'} ${what}`,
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
  difficulties: [1, 3, 5],
  provokes: [stBug('complement-off-by-one')],
  ...base,
  makeCore(rng, d, mode) {
    const dist = randomDistribution(rng, Math.min(d, 3));
    const bind = new Bindings().givenAll(rvCatalog(dist));
    const kind = mode === 'bug-hunt' || d >= 3 ? 'complement' : rng.pick(['le', 'between'] as const);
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
      instruction: `Für die Anzahl X der Störungen pro Tag gilt: ${distText(dist)}. Wie wahrscheinlich sind es ${words} ${/(?:^| )1$/.test(words) ? 'Störung' : 'Störungen'}? Berechne ${m(Pr(target))}.`,
      bindings: bind,
      quantity: 'probability',
      exact: true,
    });
  },
  asks: {
    5: again((rng) => {
      const [a, b, c] = [rng.int(1, 4), rng.int(1, 4), rng.int(0, 9)];
      const rest = 10 - c;
      if (rest % (a + b) !== 0) return null;
      const v = rest / (a + b);
      const f = (k: number) => (k === 1 ? 'a' : `${k}a`);
      return askCore({
        instruction: `X nimmt die Werte 0, 1 und 2 an. Es gilt ${tx(`P(X=0)=${dn(c / 10)}`)}, ${tx(`P(X=1)=${f(a)}`)} und ${tx(`P(X=2)=${f(b)}`)}. Wie groß ist ${tx('a')}, und wie groß ist ${tx('P(X\\ge 1)')}?`,
        find: [
          { name: 'a', value: v / 10, wrong: [[1 / (a + b), 'P(X = 0) gehört auch zur Summe 1.', stBug('complement-missing')], [rest / 10, `Das ist ${tx(`${f(a)}+${f(b)}`)}. Teile noch durch ${a + b}.`]] },
          { name: 'P(X\\ge 1)', value: rest / 10, wrong: [[(b * v) / 10, 'Mindestens 1 heißt: X = 1 zählt mit.', stBug('complement-off-by-one')]] },
        ],
        decimal: true,
        hints: ['Alle Wahrscheinlichkeiten zusammen ergeben 1.', `${tx(`${dn(c / 10)}+${f(a + b)}=1`)}.`],
        solution: `${tx(`${f(a + b)}=${dn(rest / 10)}`)}, also ${tx(`a=${dn(v / 10)}`)}. Mindestens 1 ist das Gegenteil von 0: ${tx(`1-${dn(c / 10)}=${dn(rest / 10)}`)}.`,
      });
    }),
  },
};

/** S17: Erwartungswert, Varianz, σ, fairer Einsatz. */
export const expectationGen: Spec = {
  id: stGen('expectation'),
  title: 'Erwartungswert, Varianz und σ berechnen',
  skills: [stSkill('expectation')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'gap-fill'],
  difficulties: [1, 3, 4, 5],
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
    const a = rng.pick([1, 2, 3, 4]);
    const pSide = rng.pick([Q.rat(1, 4), Q.rat(1, 2), Q.rat(1, 5), Q.rat(1, 8), Q.rat(1, 10)]);
    const pMid = Q.sub(Q.ONE, Q.mul(Q.rat(2), pSide));
    const xs = Q.isZero(pMid) ? [mu - a, mu + a] : [mu - a, mu, mu + a];
    const ps = Q.isZero(pMid) ? [pSide, pSide] : [pSide, pMid, pSide];
    const dist: Distribution = { x: xs, p: ps };
    bind.givenAll(rvCatalog(dist)).given('E(X)', Q.rat(mu));
    const variance = add(...xs.map((x, i) => mul(pow(R(x - mu), num(2)), numR(ps[i]!))));
    bind.model('V(X)', variance, 'variance');
    const v = bind.value('V(X)');
    const rootable = Q.nthRoot(v, 2).kind === 'exact';
    if (d >= 5 && !rootable) return expectationGen.makeCore(rng, d, mode);
    const text = `Ein Messwert X schwankt: ${distText(dist)}, der Erwartungswert ist ${m(`E(X)=${mu}`)}.`;
    if (d >= 5) {
      bind.model('sigma', sqrt(sym('V(X)')), 'variance');
      return valueCore({ target: 'sigma', instruction: `${text} Berechne die Standardabweichung ${m('\\sigma')}.`, bindings: bind, quantity: 'number', exact: true });
    }
    return valueCore({ target: 'V(X)', instruction: `${text} Berechne die Varianz ${m('V(X)')}.`, bindings: bind, quantity: 'number', exact: true });
  },
  asks: {
    5: again((rng) => {
      const [z, n] = rng.pick([[1, 10], [1, 5], [1, 4], [2, 5], [3, 10], [1, 20], [1, 2], [1, 3], [1, 6]] as const);
      const win = rng.int(2, 24);
      const e = Q.rat(win * z, n);
      if (e.den !== 1 && e.den !== 2) return null;
      const p = `\\frac{${z}}{${n}}`;
      if (rng.chance(0.5)) {
        return askCore({
          instruction: `Ein Los gewinnt mit Wahrscheinlichkeit ${tx(p)} einen Preis, sonst nichts. Es kostet ${tx(dn(e.num / e.den))} Euro, und das Spiel ist fair. Wie viel Euro ist der Preis wert?`,
          find: [{ name: 'x', value: win, wrong: [[Q.rat(e.num * z, e.den * n), 'Du hast mit der Wahrscheinlichkeit malgenommen. Hier muss geteilt werden.'], [e, 'Das ist der Einsatz. Der Preis muss die Nieten mit ausgleichen.', stBug('expectation-unweighted')]] }],
          check: `${p}\\cdot x=${tn(e)}`,
          hints: ['Fair heißt: Der Erwartungswert der Auszahlung ist so groß wie der Einsatz.', `${tx(`${p}\\cdot x=${tn(e)}`)}.`],
          solution: `${tx(`x=${tn(e)}:${p}=${win}`)}.`,
        });
      }
      // E(X) bekannt, ein Wert fehlt
      const [x1, x2] = [rng.int(1, 6), win];
      const mean = Q.add(Q.mul(Q.rat(n - z, n), Q.rat(x1)), Q.mul(Q.rat(z, n), Q.rat(x2)));
      if (x1 === x2) return null;
      return askCore({
        instruction: `X nimmt mit Wahrscheinlichkeit ${tx(tn(Q.rat(n - z, n)))} den Wert ${x1} an und mit Wahrscheinlichkeit ${tx(p)} einen anderen Wert ${tx('b')}. Der Erwartungswert ist ${tx(`E(X)=${tn(mean)}`)}. Wie groß ist ${tx('b')}?`,
        find: [{ name: 'b', value: x2, wrong: [[Q.sub(Q.mul(Q.rat(2), mean), Q.rat(x1)), 'So wäre es, wenn beide Werte gleich wahrscheinlich sind.', stBug('expectation-unweighted')]] }],
        check: `${tn(Q.rat(n - z, n))}\\cdot ${x1}+${p}\\cdot b=${tn(mean)}`,
        hints: ['Schreib den Erwartungswert als Summe: Wert mal Wahrscheinlichkeit.', `${tx(`${tn(Q.rat((n - z) * x1, n))}+${p}\\cdot b=${tn(mean)}`)}.`],
        solution: `${tx(`${p}\\cdot b=${tn(Q.rat(z * x2, n))}`)}, also ${tx(`b=${x2}`)}.`,
      });
    }),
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
  title: 'Bernoulli-Formel anwenden',
  skills: [stSkill('bernoulli')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'gap-fill'],
  difficulties: [1, 3, 5],
  provokes: [stBug('binom-coefficient-missing')],
  ...base,
  makeCore(rng, d) {
    for (;;) {
      const n = d <= 1 ? rng.int(2, 3) : rng.int(4, 7);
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
  asks: {
    5: again((rng) => {
      const [z, n] = rng.pick([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 10], [3, 10], [9, 10]] as const);
      const k = rng.pick([2, 3]);
      if (n ** k > 1000) return null;
      const kind = rng.int(0, 2);
      const q = n - z;
      if (kind === 2) {
        // Koeffizient deuten
        const [N, j] = [rng.int(4, 8), rng.int(1, 3)];
        const count = binomial(N, j)!;
        return askCore({
          instruction: `Ein Test hat ${N} Fragen, X zählt die richtigen Antworten. Auf wie vielen Wegen im Baumdiagramm ${j === 1 ? 'ist genau 1 Antwort' : `sind genau ${j} Antworten`} richtig, und wie viele Antworten sind auf jedem dieser Wege falsch?`,
          find: [
            { name: '\\text{Wege}', value: count, wrong: [[N * j, 'Die Reihenfolge der richtigen Antworten zählt: Nimm den Binomialkoeffizienten.', stBug('binom-coefficient-missing')], [1, 'Es kann an jeder Stelle klappen, nicht nur am Anfang.', stBug('binom-coefficient-missing')]] },
            { name: '\\text{falsch}', value: N - j, wrong: [[j, 'So viele sind richtig.']] },
          ],
          hints: [`Wähle aus den ${N} Fragen die ${j} richtigen aus.`, `${tx(`\\binom{${N}}{${j}}`)}.`],
          solution: `${tx(`\\binom{${N}}{${j}}=${count}`)} Wege, auf jedem sind ${N - j} Antworten falsch.`,
        });
      }
      const all = kind === 0;
      const r = Q.rat((all ? z : q) ** k, n ** k);
      return askCore({
        instruction: `X ist binomialverteilt mit ${tx(`n=${k}`)}. Es gilt ${tx(`P(X=${all ? k : 0})=${tn(r)}`)}. Wie groß ist p?`,
        find: [{ name: 'p', value: Q.rat(z, n), wrong: [[Q.rat(q, n), all ? 'Das ist die Wahrscheinlichkeit für einen Fehlschlag.' : 'Das ist 1 − p. X = 0 heißt: Es klappt kein einziges Mal.', stBug('complement-missing')]] }],
        check: all ? `p^{${k}}=${tn(r)}` : `\\left(1-p\\right)^{${k}}=${tn(r)}`,
        hints: [all ? `X = ${k} heißt: Es klappt jedes Mal.` : 'X = 0 heißt: Es klappt kein einziges Mal.', `${tx(all ? `p^{${k}}=${tn(r)}` : `\\left(1-p\\right)^{${k}}=${tn(r)}`)}. Zieh die ${k === 2 ? 'Quadratwurzel' : 'dritte Wurzel'}.`],
        solution: all ? `${tx(`p=${tn(Q.rat(z, n))}`)}.` : `${tx(`1-p=${tn(Q.rat(q, n))}`)}, also ${tx(`p=${tn(Q.rat(z, n))}`)}.`,
      });
    }),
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
  makeCore(rng, d, mode) {
    for (;;) {
      const n = d <= 2 ? rng.int(2, 3) : rng.int(4, 5);
      const p = rng.pick(P_CHOICES);
      const terms = Array.from({ length: n + 1 }, (_, k) => bernoulliTerm(n, p, k));
      if (terms.some((t) => !t)) continue;
      const bind = new Bindings().givenAll(rvCatalog(binomialDistribution(n, p)));
      terms.forEach((t, k) => bind.model(Pr(eq(k)), t!, 'bernoulli'));
      // Ungerade Stufen direkt, gerade über das Gegenereignis
      const kind = mode === 'bug-hunt' ? rng.pick(['at-most', 'at-least', 'more', 'fewer'] as const) : d % 2 === 1 && d < 5 ? rng.pick(['at-most', 'fewer'] as const) : rng.pick(['at-least', 'more'] as const);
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
  asks: {
    5: again((rng) => {
      // Aus kumulierten Werten einzelne Bereiche ablesen
      const steps = [rng.int(1, 4), rng.int(2, 5), rng.int(2, 5), rng.int(1, 4)];
      const F: number[] = [];
      steps.reduce((acc, s) => { F.push(acc + s); return acc + s; }, 0);
      if (F[3]! >= 20) return null;
      const v = (k: number) => dn(F[k]! / 20);
      const kind = rng.int(0, 3);
      const j = rng.int(1, 3);
      const [ask, words, value, wrong, hint, way] =
        kind === 0
          ? [`P(X=${j})`, `genau ${j}`, F[j]! - F[j - 1]!, [F[j]!, `Das ist P(X ≤ ${j}). Zieh ab, was kleiner ist.`], `Genau ${j} heißt: höchstens ${j}, aber nicht höchstens ${j - 1}.`, `${v(j)}-${v(j - 1)}`]
          : kind === 1
            ? [`P(X\\ge ${j})`, `mindestens ${j}`, 20 - F[j - 1]!, [20 - F[j]!, `Das Gegenteil von „mindestens ${j}“ ist „höchstens ${j - 1}“.`], `Das Gegenteil ist: höchstens ${j - 1}.`, `1-${v(j - 1)}`]
            : kind === 2
              ? [`P(X>${j})`, `mehr als ${j}`, 20 - F[j]!, [20 - F[j - 1]!, `Das Gegenteil von „mehr als ${j}“ ist „höchstens ${j}“.`], `Das Gegenteil ist: höchstens ${j}.`, `1-${v(j)}`]
              : [`P(1\\le X\\le ${j === 1 ? 2 : j})`, `mindestens 1 und höchstens ${j === 1 ? 2 : j}`, F[j === 1 ? 2 : j]! - F[0]!, [F[j === 1 ? 2 : j]! - F[1]!, 'X = 1 gehört dazu. Abgezogen wird nur P(X ≤ 0).'], 'Zieh von „höchstens“ alles ab, was zu klein ist.', `${v(j === 1 ? 2 : j)}-${v(0)}`];
      return askCore({
        instruction: `Eine Tafel liefert ${[0, 1, 2, 3].map((k) => tx(`P(X\\le ${k})=${v(k)}`)).join(', ')}. Wie wahrscheinlich ist X ${words}?`,
        find: [{ name: ask as string, value: (value as number) / 20, wrong: [[(wrong as [number, string])[0] / 20, (wrong as [number, string])[1], stBug('complement-off-by-one')]] }],
        decimal: true,
        hints: ['Die Tafel nennt immer „höchstens k“. Führ die Frage darauf zurück.', hint as string],
        solution: `${tx(`${way}=${dn((value as number) / 20)}`)}.`,
      });
    }),
  },
};

const pDec = (p: number): string => String(p).replace('.', '{,}');

/** S19 mit Binomialtafel: n groß, Werte aus der Tafel (4 Stellen). */
export const cumulativeTableGen: Spec = {
  id: stGen('cumulative-table'),
  title: 'Kumulierte Tabelle ablesen',
  skills: [stSkill('cumulative')],
  modes: ['scratchpad', 'blitz', 'gap-fill'],
  difficulties: [3, 4],
  provokes: [stBug('complement-off-by-one')],
  ...base,
  makeCore(rng, d) {
    const n = rng.pick(TABLE_N.filter((x) => x >= 10 && x <= (d >= 4 ? 100 : 50)));
    const p = rng.pick(TABLE_P.filter((x) => x <= 0.3));
    const mu = n * p;
    const F = (k: number) => tableValue(n, p, k);
    const bind = new Bindings();
    // jede Schreibweise mit Tafelwerten binden: P(X\le k), P(X<k), P(X\ge k), P(X>k)
    for (let k = -1; k <= n + 1; k++) {
      bind.given(Pr(le(k)), F(k)).given(Pr(lt(k)), F(k - 1)).given(Pr(ge(k)), Q.sub(Q.ONE, F(k - 1))).given(Pr(gt(k)), Q.sub(Q.ONE, F(k)));
    }
    const k = Math.max(1, Math.round(mu) + rng.int(-1, 2));
    const kind = d === 3 ? rng.pick(['at-most', 'at-least'] as const) : rng.pick(['more', 'between', 'between'] as const);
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
  { n: 36, p: Q.rat(1, 2) },
  { n: 64, p: Q.rat(1, 2) },
  { n: 144, p: Q.rat(1, 2) },
  { n: 400, p: Q.rat(1, 2) },
  { n: 225, p: Q.rat(1, 5) },
  { n: 900, p: Q.rat(1, 5) },
  { n: 100, p: Q.rat(1, 10) },
  { n: 400, p: Q.rat(1, 10) },
  { n: 1600, p: Q.rat(1, 10) },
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
    const kind = mode === 'bug-hunt' ? rng.pick(['sigma', 'bound'] as const) : d <= 1 ? 'mu' : d === 2 ? 'sigma' : d === 3 || mode === 'gap-fill' ? 'bound' : 'prob';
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
      const upper = mode === 'bug-hunt' || rng.chance(0.5) || mu < k * sigma;
      const spread = mul(num(k), sigmaModel);
      bind.model('g', add(mul(num(n), frac(p)), upper ? spread : neg(spread)), 'sigma-rule');
      return valueCore({ target: 'g', instruction: `${text} Gib die ${upper ? 'obere' : 'untere'} Grenze g des ${k}σ-Bereichs ${m(`\\mu\\pm ${k}\\sigma`)} an.`, bindings: bind, quantity: 'number', exact: true });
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
  asks: {
    5: again((rng) => {
      const { n, p } = rng.pick(SIGMA_TRIPLES);
      const mu = Q.mul(Q.rat(n), p).num;
      const variance = Q.mul(Q.rat(mu), Q.sub(Q.ONE, p)).num;
      const sigma = Math.round(Math.sqrt(variance));
      if (rng.chance(0.4)) {
        const k = rng.pick([1, 2]);
        return askCore({
          instruction: `Bei einer Binomialverteilung reicht der ${k === 1 ? '' : '2'}σ-Bereich um den Erwartungswert von ${mu - k * sigma} bis ${mu + k * sigma}. Wie groß sind ${tx('\\mu')} und ${tx('\\sigma')}?`,
          find: [
            { name: '\\mu', value: mu, wrong: [[2 * mu, 'Teile die Summe noch durch 2.']] },
            { name: '\\sigma', value: sigma, wrong: [[2 * k * sigma, 'Das ist die ganze Breite des Bereichs.'], ...(k === 2 ? [[2 * sigma, 'Bis zur Mitte sind es zwei Standardabweichungen.'] as const] : []), [variance, 'Das ist die Varianz.', stBug('sigma-vs-variance')]] },
          ],
          hints: ['μ liegt genau in der Mitte.', `Von der Mitte bis zum Rand sind es ${k * sigma}, das ${k === 1 ? 'ist σ' : 'sind 2σ'}.`],
          solution: `Mitte: ${tx(`\\mu=${mu}`)}. Abstand zum Rand: ${k * sigma}, also ${tx(`\\sigma=${sigma}`)}.`,
        });
      }
      return askCore({
        instruction: `X ist binomialverteilt mit ${tx(`\\mu=${mu}`)} und ${tx(`\\sigma=${sigma}`)}. Wie groß sind p und n?`,
        find: [
          { name: 'p', value: p, wrong: [[Q.sub(Q.ONE, p), 'Das ist 1 − p.', stBug('complement-missing')], [Q.rat(sigma, mu), 'Nimm die Varianz, also σ zum Quadrat.', stBug('sigma-vs-variance')]] },
          { name: 'n', value: n, wrong: [[Q.div(Q.rat(mu), Q.sub(Q.ONE, p))!, 'Teile μ durch p, nicht durch 1 − p.']] },
        ],
        decimal: true,
        hints: ['Teile die Varianz durch μ: Aus n · p · (1 − p) und n · p bleibt nur 1 − p.', `${tx(`1-p=\\frac{${variance}}{${mu}}`)}.`],
        solution: `${tx(`1-p=\\frac{${variance}}{${mu}}=${dn(1 - p.num / p.den)}`)}, also ${tx(`p=${dn(p.num / p.den)}`)} und ${tx(`n=${mu}:${dn(p.num / p.den)}=${n}`)}.`,
      });
    }),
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
  difficulties: [1, 2, 3, 4, 5],
  provokes: [stBug('order-confusion'), stBug('complement-missing')],
  ...base,
  makeCore(rng, d, mode) {
    for (;;) {
      const N = rng.int(6, 10);
      const M = rng.int(2, Math.min(4, N - 2));
      const n = d <= 1 ? 2 : rng.int(d === 2 ? 3 : 2, Math.min(4, Math.max(3, N - M)));
      if (n > N - M) continue;
      if ((binomial(N, n) ?? Infinity) > LIMITS.binomial) continue;
      const bind = new Bindings().givenAll(rvCatalog(hyperDistribution(N, M, n)));
      const hyper = (k: number) => div(mul(op('Binomial', num(M), num(k)), op('Binomial', num(N - M), num(n - k))), op('Binomial', num(N), num(n)));
      const text = `Eine Lieferung enthält ${N} Sensoren, davon ${M} defekte. Es werden ${n} Sensoren ohne Zurücklegen entnommen; X ist die Anzahl defekter Sensoren in der Stichprobe.`;
      if (d >= 4 && mode !== 'bug-hunt') {
        bind.model(Pr(eq(0)), hyper(0), 'hypergeometric').model(Pr(eq(1)), hyper(1), 'hypergeometric');
        bind.model(Pr(le(1)), add(sym(Pr(eq(0))), sym(Pr(eq(1)))), 'distribution-sum');
        return valueCore({ target: Pr(le(1)), instruction: `${text} Wie wahrscheinlich ist höchstens ein defekter dabei? Berechne ${m(Pr(le(1)))}.`, bindings: bind, quantity: 'probability', exact: true });
      }
      if (d === 3 && mode !== 'bug-hunt') {
        bind.model(Pr(eq(0)), hyper(0), 'hypergeometric');
        bind.model(Pr(ge(1)), add(num(1), neg(sym(Pr(eq(0))))), 'complement');
        return valueCore({ target: Pr(ge(1)), instruction: `${text} Wie wahrscheinlich ist mindestens ein defekter dabei? Berechne ${m(Pr(ge(1)))}.`, bindings: bind, quantity: 'probability', exact: true });
      }
      const k = rng.int(1, Math.min(M, n));
      bind.model(Pr(eq(k)), hyper(k), 'hypergeometric');
      return valueCore({ target: Pr(eq(k)), instruction: `${text} Berechne ${m(Pr(eq(k)))}.`, bindings: bind, quantity: 'probability', exact: true });
    }
  },
  asks: {
    5: again((rng) => {
      const [N, n] = [rng.int(6, 12), 2];
      const M = rng.int(1, N - 3);
      if (rng.chance(0.4)) {
        // Rückwärts über den Mittelwert
        const [big, take, bad] = [rng.pick([20, 30, 40, 50, 100]), rng.pick([5, 10]), rng.int(2, 15)];
        const mean = Q.rat(take * bad, big);
        return askCore({
          instruction: `Aus einer Lieferung mit ${big} Sensoren werden immer wieder ${take} ohne Zurücklegen geprüft. Im Mittel sind ${dn(mean.num / mean.den)} davon defekt. Wie viele defekte Sensoren ${tx('M')} enthält die Lieferung?`,
          find: [{ name: 'M', value: bad, wrong: [[mean, 'Das ist die Zahl in der Stichprobe. Gesucht ist die ganze Lieferung.'], [Q.mul(mean, Q.rat(take)), 'Rechne mit dem Anteil: Die Stichprobe ist ein kleines Abbild der Lieferung.']] }],
          check: `${take}\\cdot \\frac{M}{${big}}=\\frac{${mean.num}}{${mean.den}}`,
          hints: ['Der Mittelwert ist Stichprobengröße mal Anteil der defekten Teile.', `${tx(`${take}\\cdot \\frac{M}{${big}}=${dn(mean.num / mean.den)}`)}.`],
          solution: `Die Lieferung ist ${big / take}-mal so groß wie die Stichprobe. Also ${tx(`M=${big / take}\\cdot ${dn(mean.num / mean.den)}=${bad}`)}.`,
        });
      }
      const free = N - M;
      const p0 = Q.rat((free * (free - 1)) / 2, (N * (N - 1)) / 2);
      return askCore({
        instruction: `Eine Lieferung enthält ${N} Sensoren, davon ${tx('M')} defekte. Es werden ${n} ohne Zurücklegen entnommen. Mit der Wahrscheinlichkeit ${tx(`\\frac{${p0.num}}{${p0.den}}`)} ist kein defekter dabei. Wie groß ist ${tx('M')}?`,
        find: [{ name: 'M', value: M, wrong: [[free, 'So viele sind einwandfrei. Gesucht sind die defekten.'], [(free * (free - 1)) / 2, 'Das ist die Zahl der günstigen Paare.', stBug('order-confusion')]] }],
        check: `\\frac{\\left(${N}-M\\right)\\left(${N - 1}-M\\right)}{${N * (N - 1)}}=\\frac{${p0.num}}{${p0.den}}`,
        hints: [`Insgesamt gibt es ${tx(`\\binom{${N}}{2}=${(N * (N - 1)) / 2}`)} Paare.`, `Davon enthalten ${(free * (free - 1)) / 2} kein defektes Teil. Aus wie vielen einwandfreien Teilen entstehen so viele Paare?`],
        solution: `${tx(`\\binom{${free}}{2}=${(free * (free - 1)) / 2}`)}, also sind ${free} einwandfrei und ${tx(`M=${N}-${free}=${M}`)} defekt.`,
      });
    }),
  },
};

/** S22 (Ing.): Poisson – Ergebnis als Term mit e. */
export const poissonGen: Spec = {
  id: stGen('poisson'),
  skills: [stSkill('poisson')],
  modes: ['scratchpad', 'blitz', 'gap-fill'],
  difficulties: [1, 3, 4, 5],
  provokes: [stBug('complement-missing')],
  ...base,
  makeCore(rng, d) {
    const lambda = rng.int(1, 6);
    const e = { kind: 'const', name: 'ExponentialE' } as const;
    const term = (k: number) => div(mul(pow(num(lambda), num(k)), pow(e, num(-lambda))), op('Factorial', num(k)));
    const bind = new Bindings();
    const text = `An einer Fertigungslinie treten im Mittel ${m(`\\lambda=${lambda}`)} Störungen pro Schicht auf (Poisson-verteilt). X ist die Anzahl der Störungen in einer Schicht.`;
    if (d >= 4) {
      bind.termModel(Pr(eq(0)), term(0), 'poisson');
      bind.termModel(Pr(eq(1)), term(1), 'poisson');
      const sum = add(sym(Pr(eq(0))), sym(Pr(eq(1))));
      if (rng.chance(0.5)) {
        bind.termModel(Pr(le(1)), sum, 'distribution-sum');
        return valueCore({ target: Pr(le(1)), instruction: `${text} Wie wahrscheinlich gibt es höchstens eine Störung? Ein Term mit e genügt: ${m(Pr(le(1)))}.`, bindings: bind, quantity: 'probability', exact: false });
      }
      bind.termModel(Pr(le(1)), sum, 'distribution-sum');
      bind.termModel(Pr(ge(2)), add(num(1), neg(sym(Pr(le(1))))), 'complement');
      return valueCore({ target: Pr(ge(2)), instruction: `${text} Wie wahrscheinlich gibt es mindestens zwei Störungen? Ein Term mit e genügt: ${m(Pr(ge(2)))}.`, bindings: bind, quantity: 'probability', exact: false });
    }
    if (d === 3) {
      bind.termModel(Pr(eq(0)), term(0), 'poisson');
      bind.termModel(Pr(ge(1)), add(num(1), neg(sym(Pr(eq(0))))), 'complement');
      return valueCore({ target: Pr(ge(1)), instruction: `${text} Wie wahrscheinlich gibt es mindestens eine Störung? Ein Term mit e genügt: ${m(Pr(ge(1)))}.`, bindings: bind, quantity: 'probability', exact: false });
    }
    const k = rng.int(0, 3);
    bind.termModel(Pr(eq(k)), term(k), 'poisson');
    return valueCore({ target: Pr(eq(k)), instruction: `${text} Berechne ${m(Pr(eq(k)))}. Ein Term mit e genügt.`, bindings: bind, quantity: 'probability', exact: false });
  },
  asks: {
    5: again((rng) => {
      // P(X = k+1) : P(X = k) = λ : (k + 1)
      const [k, r] = [rng.int(0, 5), rng.pick([Q.ONE, Q.rat(2), Q.rat(3), Q.rat(1, 2), Q.rat(3, 2), Q.rat(2, 3), Q.rat(4), Q.rat(1, 3)])];
      const lambda = Q.mul(r, Q.rat(k + 1));
      if (lambda.num / lambda.den > 12) return null;
      const times = Q.eq(r, Q.ONE) ? 'genauso groß wie' : Q.eq(r, Q.rat(2)) ? 'doppelt so groß wie' : Q.eq(r, Q.rat(1, 2)) ? 'halb so groß wie' : r.den === 1 ? `${r.num}-mal so groß wie` : `${tx(`\\frac{${r.num}}{${r.den}}`)} von`;
      return askCore({
        instruction: `X ist Poisson-verteilt mit dem unbekannten Mittelwert ${tx('\\lambda')}. Es fällt auf: ${tx(`P(X=${k + 1})`)} ist ${times} ${tx(`P(X=${k})`)}. Wie groß ist ${tx('\\lambda')}?`,
        find: [{ name: '\\lambda', value: lambda, wrong: [[r, `Im Nenner steht noch ${k + 1}! statt ${k}!. Das bringt den Faktor ${k + 1}.`], [Q.rat(k + 1), 'So groß wäre λ nur, wenn beide Werte gleich wären.'], [Q.mul(r, Q.rat(k)), `Von ${k}! zu ${k + 1}! kommt der Faktor ${k + 1} dazu, nicht ${k}.`]] }],
        hints: ['Schreib beide Wahrscheinlichkeiten als Formel und teile sie. Fast alles kürzt sich.', `Übrig bleibt ${tx(`\\frac{\\lambda}{${k + 1}}=${tn(r)}`)}.`],
        solution: `${tx(`\\lambda=${tn(r)}\\cdot ${k + 1}=${tn(lambda)}`)}.`,
      });
    }),
  },
};

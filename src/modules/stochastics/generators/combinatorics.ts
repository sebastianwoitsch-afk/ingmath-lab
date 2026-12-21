/** Strang C: Produktregel, Permutation/Variation, Kombination, Laplace mit Kombinatorik. */
import { div, mul, num, op, pow } from '@core/math/ast';
import { binomial, falling } from '@core/math/combinatorics';
import type { ExprNode } from '@core/math/types';
import { LIMITS } from '../rules';
import { stBug, stGen, stSkill } from '../ids';
import { ALL, base, Bindings, m, valueCore, type Spec } from './common';

const fact = (n: number): ExprNode => op('Factorial', num(n));
const binom = (n: number, k: number): ExprNode => op('Binomial', num(n), num(k));

/** S8: Produktregel und Zahlenschloss. */
export const productRuleGen: Spec = {
  id: stGen('product-rule'),
  skills: [stSkill('product-rule')],
  modes: ['scratchpad', 'blitz'],
  difficulties: ALL,
  provokes: [stBug('repetition-confusion')],
  ...base,
  makeCore(rng, d) {
    const bind = new Bindings();
    let text: string;
    let exact = true;
    if (d <= 2 || rng.chance(0.4)) {
      const [a, b, c] = [rng.int(2, 5), rng.int(2, 4), rng.int(2, 3)];
      bind.model('N', mul(num(a), num(b), num(c)), 'product-rule');
      text = `Eine Baugruppe wird aus ${a} Gehäusevarianten, ${b} Motoren und ${c} Steuerungen kombiniert. Wie viele verschiedene Baugruppen gibt es?`;
    } else {
      const base = rng.pick([10, 6, 2]);
      const k = rng.int(2, base === 2 ? 8 : 4);
      exact = base ** k <= LIMITS.power;
      bind.model('N', pow(num(base), num(k)), 'product-rule');
      text =
        base === 10
          ? `Ein Zahlenschloss hat ${k} Ringe mit den Ziffern 0 bis 9. Wie viele Codes gibt es?`
          : base === 6
            ? `Ein Würfel wird ${k}-mal geworfen und die Augenzahlen werden der Reihe nach notiert. Wie viele Ergebnisse gibt es?`
            : `Ein Datenwort besteht aus ${k} Bits (0 oder 1). Wie viele verschiedene Datenwörter gibt es?`;
    }
    return valueCore({ target: 'N', instruction: `${text}${exact ? '' : ' Ein Term genügt.'} Bezeichne die Anzahl mit ${m('N')}.`, bindings: bind, quantity: 'count', exact });
  },
};

/** S9: Permutation n! und Variation n!/(n−k)!. */
export const permutationGen: Spec = {
  id: stGen('permutation'),
  skills: [stSkill('permutation')],
  modes: ['scratchpad', 'blitz', 'gap-fill'],
  difficulties: ALL,
  provokes: [stBug('repetition-confusion'), stBug('order-confusion')],
  ...base,
  makeCore(rng, d, mode) {
    const bind = new Bindings();
    let text: string;
    if (mode !== 'bug-hunt' && (d <= 2 || rng.chance(0.3))) {
      const n = rng.int(3, 7);
      bind.model('N', fact(n), 'permutation');
      text = `${n} Bauteile werden nacheinander auf einem Prüfstand getestet. Wie viele Reihenfolgen gibt es?`;
    } else {
      const n = rng.int(5, 10);
      const k = rng.int(2, Math.min(4, n - 2));
      if ((falling(n, k) ?? Infinity) > LIMITS.factorial) return this.makeCore(rng, d, mode);
      bind.model('N', div(fact(n), fact(n - k)), 'variation');
      text = `Aus ${n} Teams werden die Plätze 1 bis ${k} vergeben (jedes Team höchstens einmal). Wie viele Platzierungen gibt es?`;
    }
    return valueCore({ target: 'N', instruction: `${text} Bezeichne die Anzahl mit ${m('N')}.`, bindings: bind, quantity: 'count', exact: true });
  },
};

/** S10: Kombination (n über k). */
export const combinationGen: Spec = {
  id: stGen('combination'),
  skills: [stSkill('combination')],
  modes: ['scratchpad', 'blitz', 'gap-fill'],
  difficulties: ALL,
  provokes: [stBug('order-confusion')],
  ...base,
  makeCore(rng, d, mode) {
    const bind = new Bindings();
    if (d === 5 && mode !== 'gap-fill' && rng.chance(0.5)) {
      bind.model('N', binom(49, 6), 'combination');
      return valueCore({ target: 'N', instruction: `Beim Lotto „6 aus 49“ werden 6 Zahlen ohne Reihenfolge angekreuzt. Wie viele Tipps gibt es? Ein Term genügt. Bezeichne die Anzahl mit ${m('N')}.`, bindings: bind, quantity: 'count', exact: false });
    }
    const n = rng.int(4, d <= 2 ? 6 : 10);
    const k = rng.int(2, Math.min(n - 1, 5));
    if ((binomial(n, k) ?? Infinity) > LIMITS.binomial) return this.makeCore(rng, d, mode);
    bind.model('N', binom(n, k), 'combination');
    const ctx = rng.pick([
      `Aus einer Lieferung von ${n} Bauteilen werden ${k} zur Prüfung ausgewählt.`,
      `Aus ${n} Studierenden wird ein Team aus ${k} Personen gebildet.`,
      `Von ${n} Schrauben werden ${k} gleichzeitig entnommen.`,
    ]);
    return valueCore({ target: 'N', instruction: `${ctx} Wie viele Auswahlen gibt es (ohne Reihenfolge)? Bezeichne die Anzahl mit ${m('N')}.`, bindings: bind, quantity: 'count', exact: true });
  },
};

/** S11: Ziehen ohne Reihenfolge – Laplace mit Binomialkoeffizienten. */
export const urnCombinGen: Spec = {
  id: stGen('laplace-combin'),
  skills: [stSkill('laplace-combin')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'gap-fill'],
  difficulties: ALL,
  provokes: [stBug('order-confusion')],
  ...base,
  makeCore(rng, d) {
    const good = rng.int(2, d <= 2 ? 4 : 6);
    const bad = rng.int(2, d <= 2 ? 4 : 6);
    const n = good + bad;
    const k = rng.int(2, Math.min(4, n - 1));
    const lo = Math.max(1, k - bad);
    const hi = Math.min(k - 1, good);
    if (lo > hi) return this.makeCore(rng, d, 'scratchpad');
    const j = rng.int(lo, hi);
    if ((binomial(n, k) ?? Infinity) > LIMITS.binomial) return this.makeCore(rng, d, 'scratchpad');
    const model = div(mul(binom(good, j), binom(bad, k - j)), binom(n, k));
    const bind = new Bindings().model('P(E)', model, 'urn-combination');
    return valueCore({
      target: 'P(E)',
      instruction: `Eine Kiste enthält ${good} einwandfreie und ${bad} defekte Teile. Es werden ${k} Teile gleichzeitig (ohne Zurücklegen) entnommen. E: „Genau ${j} der entnommenen Teile sind einwandfrei.“ Berechne P(E).`,
      bindings: bind,
      quantity: 'probability',
      exact: true,
    });
  },
};

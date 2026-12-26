/** Strang C: Produktregel, Permutation/Variation, Kombination, Laplace mit Kombinatorik. */
import { askCore, tx } from '@core/learning/generator/ask';
import { add, div, mul, neg, num, op, pow, sym } from '@core/math/ast';
import { binomial, falling } from '@core/math/combinatorics';
import type { ExprNode } from '@core/math/types';
import { LIMITS } from '../rules';
import { stBug, stGen, stSkill } from '../ids';
import * as Q from '@core/math/rational';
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
    if (d <= 1) {
      const [a, b] = [rng.int(2, 9), rng.int(2, 9)];
      bind.model('N', mul(num(a), num(b)), 'product-rule');
      text = rng.chance(0.5) ? `Von A nach B führen ${a} Wege, von B nach C ${b} Wege. Wie viele Wege gibt es von A über B nach C?` : `Eine Schraube gibt es in ${a} Längen und ${b} Festigkeitsklassen. Wie viele Sorten gibt es?`;
    } else if (d === 2) {
      const [a, b, c] = [rng.int(2, 6), rng.int(2, 5), rng.int(2, 4)];
      bind.model('N', mul(num(a), num(b), num(c)), 'product-rule');
      text = `Eine Baugruppe wird aus ${a} Gehäusevarianten, ${b} Motoren und ${c} Steuerungen kombiniert. Wie viele verschiedene Baugruppen gibt es?`;
    } else if (d === 3) {
      const base = rng.pick([10, 6, 2, 3, 4]);
      const k = rng.int(2, base === 2 ? 8 : base === 10 ? 3 : 4);
      exact = base ** k <= LIMITS.power;
      bind.model('N', pow(num(base), num(k)), 'product-rule');
      text =
        base === 10
          ? `Ein Zahlenschloss hat ${k} Ringe mit den Ziffern 0 bis 9. Wie viele Codes gibt es?`
          : base === 6
            ? `Ein Würfel wird ${k}-mal geworfen und die Augenzahlen werden der Reihe nach notiert. Wie viele Ergebnisse gibt es?`
            : base === 2
              ? `Ein Datenwort besteht aus ${k} Bits (0 oder 1). Wie viele verschiedene Datenwörter gibt es?`
              : `Eine Signalsäule hat ${k} Lampen, jede leuchtet in einer von ${base} Farben. Wie viele Signale gibt es?`;
    } else {
      // Stufe 4: zwei Sorten von Stellen
      const [b1, k1, b2, k2] = [rng.pick([2, 3, 4, 5]), rng.int(1, 2), rng.pick([2, 5, 10]), 2];
      bind.model('N', mul(...(k1 === 1 ? [num(b1)] : [pow(num(b1), num(k1))]), pow(num(b2), num(k2))), 'product-rule');
      const signs = b2 === 10 ? 'Ziffern von 0 bis 9' : b2 === 2 ? 'Zeichen, jeweils + oder −' : 'Ziffern von 1 bis 5';
      text = `Eine Teilenummer beginnt mit ${k1 === 1 ? 'einem Buchstaben' : 'zwei Buchstaben'} aus ${['', '', 'A und B', 'A bis C', 'A bis D', 'A bis E'][b1]}, dann folgen ${k2 === 2 ? 'zwei' : k2} ${signs}. Wiederholungen sind erlaubt. Wie viele Teilenummern gibt es?`;
    }
    return valueCore({ target: 'N', instruction: `${text}${exact ? '' : ' Ein Term genügt.'} Bezeichne die Anzahl mit ${m('N')}.`, bindings: bind, quantity: 'count', exact });
  },
  asks: {
    5(rng) {
      if (rng.chance(0.5)) {
        const [b, k] = rng.pick([[2, 4], [2, 5], [2, 6], [2, 7], [3, 3], [3, 4], [4, 3], [5, 3], [6, 3], [10, 3], [10, 4], [2, 8]] as const);
        const findK = rng.chance(0.5);
        return askCore({
          instruction: findK ? `Ein Code benutzt ${b} verschiedene Zeichen, Wiederholungen sind erlaubt. Es gibt genau ${b ** k} Codes. Wie viele Stellen hat der Code?` : `Ein Code hat ${k} Stellen, Wiederholungen sind erlaubt. Es gibt genau ${b ** k} Codes. Wie viele verschiedene Zeichen stehen zur Wahl?`,
          find: [{ name: 'n', value: findK ? k : b, wrong: [[findK ? b ** k / b : b ** k / k, 'Nicht teilen: Jede Stelle vervielfacht die Anzahl.', stBug('repetition-confusion')]] }],
          check: findK ? `${b}^n=${b ** k}` : `n^${k}=${b ** k}`,
          hints: ['Zeichen hoch Stellen ergibt die Anzahl der Codes.', `${tx(findK ? `${b}^n=${b ** k}` : `n^${k}=${b ** k}`)}.`],
          solution: `${tx(`${b}^{${k}}=${b ** k}`)}, also ${findK ? `${k} Stellen` : `${b} Zeichen`}.`,
        });
      }
      const [a, b, c] = [rng.int(3, 8), rng.int(2, 6), rng.int(2, 5)];
      return askCore({
        instruction: `Ein Hersteller bietet ${a} Farben, ${b} Größen und mehrere Materialien an. Das ergibt ${a * b * c} Varianten. Wie viele Materialien sind es?`,
        find: [{ name: 'n', value: c, wrong: [[a * b * c - a - b, 'Die Möglichkeiten werden malgenommen, nicht addiert.']] }],
        check: `${a}\\cdot ${b}\\cdot n=${a * b * c}`,
        hints: ['Farben mal Größen mal Materialien ergibt alle Varianten.', `Schon Farben und Größen ergeben ${a * b} Kombinationen.`],
        solution: `${tx(`${a * b * c}:${a * b}=${c}`)}.`,
      });
    },
  },
};

/** S9: Permutation n! und Variation n!/(n−k)!. */
export const permutationGen: Spec = {
  id: stGen('permutation'),
  title: 'Reihenfolgen zählen',
  skills: [stSkill('permutation')],
  modes: ['scratchpad', 'blitz', 'gap-fill'],
  difficulties: [1, 3, 4, 5],
  provokes: [stBug('repetition-confusion'), stBug('order-confusion')],
  ...base,
  makeCore(rng, d, mode) {
    const bind = new Bindings();
    let text: string;
    if (mode !== 'bug-hunt' && d <= 1) {
      const n = rng.int(3, 7);
      bind.model('N', fact(n), 'permutation');
      text = rng.pick([
        `${n} Bauteile werden nacheinander auf einem Prüfstand getestet. Wie viele Reihenfolgen gibt es?`,
        `${n} Aufträge sollen nacheinander auf einer Maschine laufen. Wie viele Reihenfolgen sind möglich?`,
        `${n} verschiedene Bücher werden nebeneinander ins Regal gestellt. Wie viele Anordnungen gibt es?`,
        `${n} Läufer erreichen nacheinander das Ziel. Wie viele Reihenfolgen gibt es?`,
      ]);
    } else if (mode !== 'bug-hunt' && d >= 4) {
      // Stufe 4: gleiche Teile sind nicht unterscheidbar
      const [a, b] = [rng.int(2, 4), rng.int(1, 3)];
      const n = a + b;
      if (a === b && a === 1) return this.makeCore(rng, d, mode);
      bind.model('N', div(fact(n), b === 1 ? fact(a) : mul(fact(a), fact(b))), 'permutation');
      const [x, y] = rng.pick([['rote', 'blaue'], ['kurze', 'lange'], ['schwarze', 'weiße']] as const);
      const one = { blaue: 'blaues', lange: 'langes', weiße: 'weißes' }[y];
      text = `${a} gleiche ${x} und ${b === 1 ? `ein ${one} Rohr` : `${b} gleiche ${y} Rohre`} werden in einer Reihe montiert. Gleiche Rohre sind nicht zu unterscheiden. Wie viele Anordnungen gibt es?`;
    } else {
      const n = rng.int(4, 10);
      const k = rng.int(2, Math.min(4, n - 2));
      if ((falling(n, k) ?? Infinity) > LIMITS.factorial) return this.makeCore(rng, d, mode);
      bind.model('N', div(fact(n), fact(n - k)), 'variation');
      text = `Aus ${n} Teams werden die Plätze 1 bis ${k} vergeben (jedes Team höchstens einmal). Wie viele Platzierungen gibt es?`;
    }
    return valueCore({ target: 'N', instruction: `${text} Bezeichne die Anzahl mit ${m('N')}.`, bindings: bind, quantity: 'count', exact: true });
  },
  asks: {
    5(rng) {
      const n = rng.int(3, 12);
      if (n <= 7 && rng.chance(0.4)) {
        const value = [1, 1, 2, 6, 24, 120, 720, 5040][n]!;
        return askCore({
          instruction: `Mehrere verschiedene Teile lassen sich auf genau ${value} Arten hintereinander anordnen. Wie viele Teile sind es?`,
          find: [{ name: 'n', value: n, wrong: [[n - 1, `${n - 1} Teile ergeben erst ${[1, 1, 2, 6, 24, 120, 720][n - 1]} Reihenfolgen.`]] }],
          hints: ['Gesucht ist n mit n! = Anzahl der Reihenfolgen.', 'Teile der Reihe nach durch 2, durch 3, durch 4 … bis 1 übrig bleibt.'],
          solution: `${tx(`${n}!=${value}`)}, also ${n} Teile.`,
        });
      }
      const k = n >= 4 && n <= 7 && rng.chance(0.3) ? 3 : 2;
      const total = k === 2 ? n * (n - 1) : n * (n - 1) * (n - 2);
      return askCore({
        instruction: `Aus mehreren Teams werden ${k === 2 ? 'Platz 1 und 2' : 'Platz 1, 2 und 3'} vergeben. Dafür gibt es genau ${total} Möglichkeiten. Wie viele Teams nehmen teil?`,
        find: [{ name: 'n', value: n, wrong: [[n - 1, 'Der erste Faktor ist der größere: Er gehört zu Platz 1.']] }],
        check: k === 2 ? `n\\cdot \\left(n-1\\right)=${total}` : `n\\cdot \\left(n-1\\right)\\cdot \\left(n-2\\right)=${total}`,
        hints: ['Für Platz 1 kommen alle infrage, für Platz 2 eines weniger.', k === 2 ? `Suche zwei Nachbarzahlen mit dem Produkt ${total}.` : `Suche drei aufeinanderfolgende Zahlen mit dem Produkt ${total}.`],
        solution: `${tx(k === 2 ? `${n}\\cdot ${n - 1}=${total}` : `${n}\\cdot ${n - 1}\\cdot ${n - 2}=${total}`)}, also ${n} Teams.`,
      });
    },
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
    if (d === 4 && mode === 'scratchpad') {
      // Stufe 4: aus zwei Gruppen auswählen
      const [a, b] = [rng.int(3, 6), rng.int(3, 6)];
      const [i, j] = [rng.int(1, 3), rng.int(1, 3)];
      if (i >= a || j >= b || i + j < 3 || binomial(a, i)! * binomial(b, j)! > 400) return this.makeCore(rng, d, mode);
      bind.model('N', mul(binom(a, i), binom(b, j)), 'combination');
      return valueCore({ target: 'N', instruction: `In einem Kurs sind ${a} Studierende aus dem Maschinenbau und ${b} aus der Informatik. Ein Team besteht aus ${i} aus dem Maschinenbau und ${j} aus der Informatik. Wie viele Teams gibt es? Bezeichne die Anzahl mit ${m('N')}.`, bindings: bind, quantity: 'count', exact: true });
    }
    if (d === 5 && mode === 'scratchpad') {
      const [all, pick] = rng.pick([[49, 6], [32, 10], [52, 5], [90, 5], [50, 5]] as const);
      const what = { 49: 'Beim Lotto „6 aus 49“ werden 6 Zahlen angekreuzt. Wie viele Tipps gibt es?', 32: 'Beim Skat erhält jeder Spieler 10 von 32 Karten. Wie viele verschiedene Blätter gibt es für einen Spieler?', 52: 'Beim Poker erhält man 5 von 52 Karten. Wie viele verschiedene Blätter gibt es?', 90: 'Bei einer Lotterie werden 5 aus 90 Zahlen gezogen. Wie viele Ziehungen gibt es?', 50: 'Beim Eurojackpot werden 5 aus 50 Zahlen angekreuzt. Wie viele Möglichkeiten gibt es dafür?' }[all];
      bind.model('N', binom(all, pick), 'combination');
      return valueCore({ target: 'N', instruction: `${what} Ein Term genügt. Bezeichne die Anzahl mit ${m('N')}.`, bindings: bind, quantity: 'count', exact: false });
    }
    const n = d <= 1 ? rng.int(4, 9) : d === 2 ? rng.int(5, 7) : rng.int(8, 10);
    const k = d <= 1 ? 2 : rng.int(3, Math.min(n - 1, 5));
    if ((binomial(n, k) ?? Infinity) > LIMITS.binomial) return this.makeCore(rng, d, mode);
    bind.model('N', binom(n, k), 'combination');
    const ctx = rng.pick([
      `Aus einer Lieferung von ${n} Bauteilen werden ${k} zur Prüfung ausgewählt.`,
      `Aus ${n} Studierenden wird ein Team aus ${k} Personen gebildet.`,
      `Von ${n} Schrauben werden ${k} gleichzeitig entnommen.`,
    ]);
    return valueCore({ target: 'N', instruction: `${ctx} Wie viele Auswahlen gibt es (ohne Reihenfolge)? Bezeichne die Anzahl mit ${m('N')}.`, bindings: bind, quantity: 'count', exact: true });
  },
  asks: {
    5(rng) {
      if (rng.chance(0.35)) {
        const n = rng.int(7, 15);
        const k = rng.int(2, Math.floor((n - 1) / 2));
        return askCore({
          instruction: `Aus ${n} Personen ${k} auszuwählen geht auf genauso viele Arten, wie eine andere Anzahl auszuwählen. Welche Zahl gehört für ${tx('k')} hin? ${tx(`\\binom{${n}}{${k}}=\\binom{${n}}{k}`)} mit ${tx(`k\\ne ${k}`)}`,
          find: [{ name: 'k', value: n - k, wrong: [[k, 'Gesucht ist die andere Zahl.'], [n - k - 1, 'Knapp daneben: Beide Zahlen zusammen ergeben genau die Gesamtzahl.']] }],
          hints: [`Wer ${k} auswählt, lässt gleichzeitig andere übrig.`, `Übrig bleiben ${tx(`${n}-${k}`)}.`],
          solution: `Jede Auswahl von ${k} legt fest, welche ${n - k} übrig bleiben: ${tx(`k=${n}-${k}=${n - k}`)}.`,
        });
      }
      const n = rng.int(5, 16);
      const total = (n * (n - 1)) / 2;
      const meet = rng.chance(0.5);
      return askCore({
        instruction: meet ? `Bei einem Treffen gibt jeder jedem genau einmal die Hand. Es sind ${total} Händedrucke. Wie viele Personen sind da?` : `In einer Liga spielt jede Mannschaft genau einmal gegen jede andere. Es gibt ${total} Spiele. Wie viele Mannschaften sind es?`,
        find: [{ name: 'n', value: n, wrong: [[n - 1, 'Der größere der beiden Faktoren ist gesucht.'], [2 * total, 'Das ist erst n · (n − 1).']] }],
        check: `\\frac{n\\cdot \\left(n-1\\right)}{2}=${total}`,
        hints: ['Jedes Paar zählt nur einmal: n über 2.', `${tx(`n\\cdot \\left(n-1\\right)=${2 * total}`)}. Suche zwei Nachbarzahlen mit diesem Produkt.`],
        solution: `${tx(`${n}\\cdot ${n - 1}=${2 * total}`)}, also ${n}.`,
      });
    },
  },
};

/** S11: Ziehen ohne Reihenfolge – Laplace mit Binomialkoeffizienten. */
export const urnCombinGen: Spec = {
  id: stGen('laplace-combin'),
  title: 'Wahrscheinlichkeit mit n über k',
  skills: [stSkill('laplace-combin')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'gap-fill'],
  difficulties: [1, 3, 4, 5],
  provokes: [stBug('order-confusion')],
  ...base,
  makeCore(rng, d, mode) {
    const good = rng.int(2, d <= 2 ? 4 : 6);
    const bad = rng.int(2, d <= 2 ? 4 : 6);
    const n = good + bad;
    const k = d <= 1 ? 2 : rng.int(d === 3 ? 3 : 2, Math.min(4, n - 1));
    if ((binomial(n, k) ?? Infinity) > LIMITS.binomial) return this.makeCore(rng, d, mode);
    if (d >= 4 && mode !== 'bug-hunt') {
      // Stufe 4: über das Gegenereignis
      if (k > good) return this.makeCore(rng, d, mode);
      const bind = new Bindings().model('P(\\overline{E})', div(binom(good, k), binom(n, k)), 'urn-combination').model('P(E)', add(num(1), neg(sym('P(\\overline{E})'))), 'complement');
      return valueCore({
        target: 'P(E)',
        instruction: `Eine Kiste enthält ${good} einwandfreie und ${bad} defekte Teile. Es werden ${k} Teile gleichzeitig (ohne Zurücklegen) entnommen. E: „Mindestens ein entnommenes Teil ist defekt.“ Berechne P(E).`,
        bindings: bind,
        quantity: 'probability',
        exact: true,
      });
    }
    const lo = Math.max(1, k - bad);
    const hi = Math.min(k - 1, good);
    if (lo > hi) return this.makeCore(rng, d, mode);
    const j = rng.int(lo, hi);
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
  asks: {
    5(rng) {
      const n = rng.int(5, 10);
      const k = rng.int(2, n - 1);
      const [pairs, all] = [(k * (k - 1)) / 2, (n * (n - 1)) / 2];
      const p = Q.rat(pairs, all);
      return askCore({
        instruction: `In einer Kiste liegen ${n} Teile, davon sind ${tx('k')} einwandfrei. Es werden 2 Teile gleichzeitig entnommen. Mit der Wahrscheinlichkeit ${tx(p.den === 1 ? String(p.num) : `\\frac{${p.num}}{${p.den}}`)} sind beide einwandfrei. Wie groß ist ${tx('k')}?`,
        find: [{ name: 'k', value: k, wrong: [[pairs, 'So viele Paare aus einwandfreien Teilen gibt es. Gesucht ist die Zahl der Teile.', stBug('order-confusion')], [n - k, 'Das ist die Zahl der defekten Teile.']] }],
        check: `\\frac{k\\left(k-1\\right)}{${n * (n - 1)}}=\\frac{${p.num}}{${p.den}}`,
        hints: [`Es gibt ${tx(`\\binom{${n}}{2}=${all}`)} mögliche Paare.`, `Davon sind ${tx(`${pairs}`)} günstig. Wie viele Teile braucht man für ${pairs} ${pairs === 1 ? 'Paar' : 'Paare'}?`],
        solution: `${tx(`\\binom{k}{2}=${pairs}`)} gilt für ${tx(`k=${k}`)}, denn ${tx(`\\frac{${k}\\cdot ${k - 1}}{2}=${pairs}`)}.`,
      });
    },
  },
};

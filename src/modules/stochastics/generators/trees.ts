/** Strang B: Baumdiagramme, Ziehen mit/ohne Zurücklegen, „mindestens einmal“, Zuverlässigkeit. */
import { again, amount, askCore, dec as dn, tx } from '@core/learning/generator/ask';
import { add, div, mul, neg, num, numR, pow, sym } from '@core/math/ast';
import * as Q from '@core/math/rational';
import type { Rng } from '@core/learning/types';
import type { ExprNode, Rational } from '@core/math/types';
import { LIMITS } from '../rules';
import { stBug, stGen, stSkill } from '../ids';
import { ALL, balls, base, Bindings, dec, frac, m, valueCore, type Spec } from './common';

type Color = 'r' | 'b';

/** Pfad-Faktoren für eine Farbfolge beim Ziehen aus r roten und b blauen Kugeln. */
function pathFactors(seq: readonly Color[], r: number, b: number, replace: boolean): ExprNode[] {
  let [rr, bb] = [r, b];
  return seq.map((c) => {
    const f = div(num(c === 'r' ? rr : bb), num(rr + bb));
    if (!replace) {
      if (c === 'r') rr--;
      else bb--;
    }
    return f;
  });
}

type Question = { readonly text: string; readonly paths: readonly (readonly Color[])[] };

function questions(stages: number): Question[] {
  if (stages === 2) {
    return [
      { text: 'beide Kugeln sind rot', paths: [['r', 'r']] },
      { text: 'beide Kugeln sind blau', paths: [['b', 'b']] },
      { text: 'genau eine Kugel ist rot', paths: [['r', 'b'], ['b', 'r']] },
      { text: 'beide Kugeln haben dieselbe Farbe', paths: [['r', 'r'], ['b', 'b']] },
      { text: 'die erste Kugel ist rot und die zweite blau', paths: [['r', 'b']] },
    ];
  }
  return [
    { text: 'alle drei Kugeln sind rot', paths: [['r', 'r', 'r']] },
    { text: 'genau zwei Kugeln sind rot', paths: [['r', 'r', 'b'], ['r', 'b', 'r'], ['b', 'r', 'r']] },
    { text: 'genau eine Kugel ist rot', paths: [['r', 'b', 'b'], ['b', 'r', 'b'], ['b', 'b', 'r']] },
  ];
}

function urnTask(rng: Rng, d: number, replace: boolean, paths: 'one' | 'several' | 'any') {
  const stages = d >= 4 ? 3 : 2;
  const r = rng.int(2, d <= 2 ? 4 : 5);
  const b = rng.int(stages === 3 ? 3 : 1, d <= 2 ? 4 : 5);
  const pool = questions(stages).filter((q) => paths === 'any' || q.paths.length > 1 === (paths === 'several'));
  const q = rng.pick(pool);
  const terms = q.paths.map((p) => mul(...pathFactors(p, r, b, replace)));
  const model = terms.length === 1 ? terms[0]! : add(...terms);
  const bind = new Bindings().model('P(E)', model, terms.length === 1 ? 'path-product' : 'path-sum');
  const how = replace ? 'mit Zurücklegen' : 'ohne Zurücklegen';
  return valueCore({
    target: 'P(E)',
    instruction: `In einer Urne liegen ${balls(r, 'rote')} und ${balls(b, 'blaue')}. Es werden ${stages === 2 ? 'zwei' : 'drei'} Kugeln ${how} gezogen. E: „${q.text[0]!.toUpperCase()}${q.text.slice(1)}.“ Berechne P(E) mit den Pfadregeln.`,
    bindings: bind,
    quantity: 'probability',
    exact: true,
  });
}

/** Zweistufig mit unterschiedlichen Wahrscheinlichkeiten (Glücksrad/Bauteile) – unabhängige Stufen. */
function spinnerTask(rng: Rng) {
  const [p1, p2] = [rng.pick([Q.rat(1, 4), Q.rat(1, 3), Q.rat(2, 5), Q.rat(1, 2), Q.rat(1, 10), Q.rat(3, 10)]), rng.pick([Q.rat(1, 5), Q.rat(3, 4), Q.rat(2, 3), Q.rat(1, 2), Q.rat(3, 5), Q.rat(1, 10)])];
  const f = (r: Rational) => div(num(r.num), num(r.den));
  const g = (r: Rational) => div(num(r.den - r.num), num(r.den));
  const exactlyOne = rng.chance(0.5);
  const model = exactlyOne ? add(mul(f(p1), g(p2)), mul(g(p1), f(p2))) : mul(f(p1), f(p2));
  const bind = new Bindings().model('P(E)', model, exactlyOne ? 'path-sum' : 'path-product');
  return valueCore({
    target: 'P(E)',
    instruction: `Ein Bauteil durchläuft zwei unabhängige Prüfstationen. Station 1 meldet mit Wahrscheinlichkeit ${m(dec(p1))} „Fehler“, Station 2 mit ${m(dec(p2))}. E: „${exactlyOne ? 'Genau eine Station meldet Fehler' : 'Beide Stationen melden Fehler'}“. Berechne P(E).`,
    bindings: bind,
    quantity: 'probability',
    exact: true,
  });
}

/** S4: Pfadregeln (mit Zurücklegen bzw. unabhängige Stufen). */
export const treeGen: Spec = {
  id: stGen('tree'),
  skills: [stSkill('tree')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'gap-fill'],
  difficulties: ALL,
  provokes: [stBug('path-add'), stBug('paths-multiply')],
  ...base,
  makeCore(rng, d, mode) {
    if (mode === 'bug-hunt') return urnTask(rng, d, true, d <= 1 || rng.chance(0.5) ? 'several' : 'any');
    // Stufe 1 ein Pfad, Stufe 2 mehrere Pfade, Stufe 3 verschiedene Stufen, Stufe 4 dreistufig
    if (d === 3) return spinnerTask(rng);
    return urnTask(rng, d, true, d <= 1 ? 'one' : d === 2 ? 'several' : 'any');
  },
  asks: {
    5: again((rng) => {
      const [z, n] = rng.pick([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 6], [5, 6], [1, 10], [3, 10], [7, 10], [9, 10]] as const);
      if (rng.chance(0.5)) {
        const k = rng.pick([2, 2, 3]);
        if (n ** k > 1000) return null;
        const p = `\\frac{${z}}{${n}}`;
        return askCore({
          instruction: `Ein Glücksrad wird ${k === 2 ? 'zweimal' : 'dreimal'} gedreht. Mit Wahrscheinlichkeit ${tx(`\\frac{${z ** k}}{${n ** k}}`)} gewinnt man jedes Mal. Wie groß ist die Gewinnwahrscheinlichkeit p bei einer Drehung?`,
          find: [{ name: 'p', value: Q.rat(z, n), wrong: [[Q.rat(z ** k, n ** k * k), `Entlang des Pfades wird malgenommen, nicht addiert. Teilen durch ${k} passt also nicht.`, stBug('path-add')]] }],
          check: `p^{${k}}=\\frac{${z ** k}}{${n ** k}}`,
          hints: [`Entlang des Pfades: ${tx(`${Array.from({ length: k }, () => 'p').join('\\cdot ')}`)}.`, `Zieh aus Zähler und Nenner die ${k === 2 ? 'Quadratwurzel' : 'dritte Wurzel'}.`],
          solution: `${tx(`\\left(${p}\\right)^{${k}}=\\frac{${z ** k}}{${n ** k}}`)}, also ${tx(`p=${p}`)}.`,
        });
      }
      // r rote, b blaue, mit Zurücklegen: b aus P(rot, rot)
      const r = z * rng.int(1, 3);
      const total = (r / z) * n;
      if (total > 20) return null;
      return askCore({
        instruction: `In einer Urne liegen ${balls(r, 'rote')} und einige blaue Kugeln. Es wird zweimal mit Zurücklegen gezogen. Beide Kugeln sind mit Wahrscheinlichkeit ${tx(`\\frac{${z * z}}{${n * n}}`)} rot. Wie viele blaue Kugeln sind in der Urne?`,
        find: [{ name: 'b', value: total - r, wrong: [[total, 'So viele Kugeln sind es insgesamt. Die roten gehen noch ab.']] }],
        check: `\\left(\\frac{${r}}{${r}+b}\\right)^2=\\frac{${z * z}}{${n * n}}`,
        hints: ['Rechne zuerst die Wahrscheinlichkeit für Rot bei einem Zug aus.', `${tx(`P(\\text{rot})=\\frac{${z}}{${n}}`)}. ${r} rote Kugeln sind dieser Anteil.`],
        solution: `Rot hat den Anteil ${tx(`\\frac{${z}}{${n}}`)}, insgesamt sind es also ${total} Kugeln. Blau sind ${tx(`${total}-${r}=${total - r}`)}.`,
      });
    }),
  },
};

/** S5: ohne Zurücklegen. */
export const noReplaceGen: Spec = {
  id: stGen('no-replacement'),
  skills: [stSkill('no-replacement')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'gap-fill'],
  difficulties: [1, 2, 4, 5],
  provokes: [stBug('no-replacement-ignored'), stBug('path-add')],
  ...base,
  makeCore(rng, d) {
    return urnTask(rng, d <= 1 ? 2 : d, false, d <= 1 ? 'one' : d === 2 ? 'several' : 'any');
  },
  asks: {
    5: again((rng) => {
      const [r, n] = [rng.int(2, 6), rng.int(4, 12)];
      const p = Q.rat(r * (r - 1), n * (n - 1));
      if (r >= n - 1 || p.den > 45) return null;
      return askCore({
        instruction: `In einer Urne liegen ${balls(r, 'rote')} und einige blaue Kugeln. Zwei Kugeln werden ohne Zurücklegen gezogen. Beide sind mit Wahrscheinlichkeit ${tx(frac(p.num, p.den))} rot. Wie viele Kugeln sind insgesamt in der Urne?`,
        find: [{ name: 'n', value: n, wrong: [[n - r, 'Das ist nur die Zahl der blauen Kugeln.'], [n - 1, 'So viele Kugeln sind es beim zweiten Zug.', stBug('no-replacement-ignored')]] }],
        check: `\\frac{${r}}{n}\\cdot \\frac{${r - 1}}{n-1}=\\frac{${p.num}}{${p.den}}`,
        hints: ['Beim zweiten Zug fehlt eine rote Kugel, und insgesamt fehlt auch eine.', `${tx(`n\\cdot \\left(n-1\\right)=${n * (n - 1)}`)}. Suche zwei Nachbarzahlen mit diesem Produkt.`],
        solution: `${tx(`\\frac{${r}\\cdot ${r - 1}}{n\\cdot \\left(n-1\\right)}=${frac(p.num, p.den)}`)} ergibt ${tx(`n\\cdot \\left(n-1\\right)=${n * (n - 1)}`)}, also ${n} Kugeln.`,
      });
    }),
  },
};

/** S6: „Mindestens einmal“ über das Gegenereignis. */
export const atLeastGen: Spec = {
  id: stGen('at-least-once'),
  skills: [stSkill('at-least-once')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'gap-fill'],
  difficulties: [1, 3, 4, 5],
  provokes: [stBug('at-least-direct'), stBug('complement-missing')],
  ...base,
  makeCore(rng, d) {
    const setups = [
      { q: Q.rat(1, 2), act: (n: number) => `Eine Münze wird ${n}-mal geworfen`, hit: 'mindestens einmal Kopf', miss: 'nie Kopf' },
      { q: Q.rat(5, 6), act: (n: number) => `Ein fairer Würfel wird ${n}-mal geworfen`, hit: 'mindestens eine Sechs', miss: 'keine Sechs' },
      { q: Q.rat(9, 10), act: (n: number) => `Aus einer Produktion mit 10 % Ausschuss werden ${n} Bauteile nacheinander geprüft`, hit: 'mindestens ein Ausschussteil', miss: 'kein Ausschussteil' },
      { q: Q.rat(3, 4), act: (n: number) => `Ein Glücksrad, dessen Gewinnfeld ein Viertel des Rades einnimmt, wird ${n}-mal gedreht`, hit: 'mindestens ein Gewinn', miss: 'kein Gewinn' },
      { q: Q.rat(2, 3), act: (n: number) => `Ein Glücksrad, dessen Gewinnfeld ein Drittel des Rades einnimmt, wird ${n}-mal gedreht`, hit: 'mindestens ein Gewinn', miss: 'kein Gewinn' },
      { q: Q.rat(4, 5), act: (n: number) => `Ein Sensor meldet bei jeder Messung mit 20 % Wahrscheinlichkeit eine Störung. Er misst ${n}-mal`, hit: 'mindestens eine Störmeldung', miss: 'keine Störmeldung' },
      { q: Q.rat(7, 10), act: (n: number) => `Eine Ampel steht mit 30 % Wahrscheinlichkeit auf Grün. Du kommst an ${n} Tagen dort an`, hit: 'mindestens einmal Grün', miss: 'nie Grün' },
      { q: Q.rat(3, 5), act: (n: number) => `Ein Werfer trifft mit 40 % Wahrscheinlichkeit. Er wirft ${n}-mal`, hit: 'mindestens ein Treffer', miss: 'kein Treffer' },
    ];
    const s = rng.pick(setups);
    // Stufe 1 zwei Versuche, Stufe 3 drei bis vier, Stufe 4 so viele, dass ein Term genügt
    const n = d <= 1 ? 2 : d === 3 ? rng.int(3, 4) : rng.int(5, 12);
    const power = pow(div(num(s.q.num), num(s.q.den)), num(n));
    const bind = new Bindings().model('P(\\overline{E})', power, 'path-product').model('P(E)', add(num(1), neg(sym('P(\\overline{E})'))), 'complement');
    const qn = Q.powInt(s.q, n)!;
    const exact = qn.den <= LIMITS.power && qn.num <= LIMITS.power;
    const term = exact ? '' : ' Ein Zahlenterm genügt.';
    return { ...valueCore({
      target: 'P(E)',
      instruction: `${s.act(n)}. E: „${s.hit}“. Berechne P(E) über das Gegenereignis „${s.miss}“.${term}`,
      bindings: bind,
      quantity: 'probability',
      exact,
    }), plain: `${s.act(n)}. E: „${s.hit}“. Berechne P(E).${term}` };
  },
  asks: {
    5: again((rng) => {
      if (rng.chance(0.5)) {
        const [z, n] = rng.pick([[1, 2], [2, 3], [3, 4], [4, 5], [9, 10], [3, 5], [7, 10], [2, 5], [1, 5], [3, 10]] as const);
        const k = rng.pick([2, 2, 3]);
        if (n ** k > 1000) return null;
        const hit = Q.rat(n ** k - z ** k, n ** k);
        return askCore({
          instruction: `Bei ${k} unabhängigen Versuchen gibt es mit Wahrscheinlichkeit ${tx(frac(hit.num, hit.den))} mindestens einen Treffer. Wie groß ist die Trefferwahrscheinlichkeit p bei einem Versuch?`,
          find: [{ name: 'p', value: Q.rat(n - z, n), wrong: [[Q.rat(z, n), 'Das ist die Wahrscheinlichkeit, bei einem Versuch keinen Treffer zu haben.', stBug('complement-missing')], [Q.rat(hit.num, hit.den * k), `Einfach durch ${k} teilen geht nicht.`, stBug('at-least-direct')]] }],
          check: `1-\\left(1-p\\right)^{${k}}=\\frac{${hit.num}}{${hit.den}}`,
          hints: ['Rechne mit dem Gegenereignis: gar kein Treffer.', `${tx(`\\left(1-p\\right)^{${k}}=\\frac{${z ** k}}{${n ** k}}`)}.`],
          solution: `${tx(`1-p=\\frac{${z}}{${n}}`)}, also ${tx(`p=\\frac{${n - z}}{${n}}`)}.`,
        });
      }
      const [q, text] = rng.pick([[Q.rat(1, 2), 'Eine Münze wird mehrmals geworfen. Gefragt ist mindestens einmal Kopf.'], [Q.rat(1, 3), 'Ein Schütze trifft mit Wahrscheinlichkeit zwei Drittel. Gefragt ist mindestens ein Treffer.'], [Q.rat(1, 4), 'Ein Spieler verwandelt drei von vier Elfmetern. Gefragt ist mindestens ein Tor.'], [Q.rat(1, 10), 'Ein Prüfgerät findet einen Fehler mit 90 % Wahrscheinlichkeit. Gefragt ist, dass er bei mindestens einer Prüfung auffällt.']] as const);
      const k = rng.int(2, q.den === 2 ? 7 : q.den === 10 ? 3 : 4);
      const all = q.den ** k;
      return askCore({
        instruction: `${text} Wie viele Versuche braucht man, damit die Wahrscheinlichkeit dafür mindestens ${tx(`\\frac{${all - 1}}{${all}}`)} ist?`,
        find: [{ name: 'n', value: k, wrong: [[k - 1, `Bei ${amount(k - 1, 'Versuch', 'Versuchen')} ist die Wahrscheinlichkeit für „keinmal“ noch ${tx(`\\frac{1}{${q.den ** (k - 1)}}`)}.`], [k + 1, 'Es reicht schon ein Versuch weniger.']] }],
        hints: ['Das Gegenteil ist: kein einziges Mal.', `${tx(`\\left(\\frac{1}{${q.den}}\\right)^n`)} darf höchstens ${tx(`\\frac{1}{${all}}`)} sein.`],
        solution: `${tx(`${q.den}^{${k}}=${all}`)}, also genügen ${k} Versuche.`,
      });
    }),
  },
};

const R_CHOICES: readonly Rational[] = [Q.rat(9, 10), Q.rat(4, 5), Q.rat(1, 2), Q.rat(7, 10), Q.rat(3, 5)];

/** S7 (Ing.): Zuverlässigkeit von Reihen- und Parallelschaltungen. */
export const reliabilityGen: Spec = {
  id: stGen('reliability'),
  skills: [stSkill('reliability')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'gap-fill'],
  difficulties: ALL,
  provokes: [stBug('complement-missing'), stBug('path-add')],
  ...base,
  makeCore(rng, d, mode) {
    const R = (r: Rational): ExprNode => numR(r);
    const fail = (r: Rational): ExprNode => add(num(1), neg(R(r)));
    const [r1, r2, r3] = [rng.pick(R_CHOICES), rng.pick(R_CHOICES), rng.pick(R_CHOICES)];
    // Reihenschaltung hat zu kurze Rechenwege für die Fehlersuche
    const kind = mode === 'bug-hunt' ? rng.pick(['parallel', 'mixed'] as const) : d <= 1 ? 'series' : d === 2 ? 'parallel' : d === 3 ? 'mixed' : 'branch';
    let model: ExprNode;
    let text: string;
    if (kind === 'series') {
      model = mul(R(r1), R(r2));
      text = `Zwei Bauteile sind in Reihe geschaltet (beide müssen funktionieren). Zuverlässigkeiten: ${m(`R_1=${dec(r1)}`)}, ${m(`R_2=${dec(r2)}`)}.`;
    } else if (kind === 'parallel') {
      model = add(num(1), neg(mul(fail(r1), fail(r2))));
      text = `Zwei Pumpen arbeiten parallel (eine genügt). Zuverlässigkeiten: ${m(`R_1=${dec(r1)}`)}, ${m(`R_2=${dec(r2)}`)}.`;
    } else if (kind === 'branch') {
      // Stufe 4: ein Zweig besteht selbst aus zwei Teilen in Reihe
      model = add(num(1), neg(mul(add(num(1), neg(mul(R(r1), R(r2)))), fail(r3))));
      text = `Zwei Zweige liegen parallel, einer genügt. Im ersten Zweig sind Pumpe und Ventil in Reihe (${m(`R_1=${dec(r1)}`)}, ${m(`R_2=${dec(r2)}`)}), im zweiten Zweig arbeitet nur eine Pumpe (${m(`R_3=${dec(r3)}`)}).`;
    } else {
      model = mul(add(num(1), neg(mul(fail(r1), fail(r2)))), R(r3));
      text = `Zwei parallele Pumpen (${m(`R_1=${dec(r1)}`)}, ${m(`R_2=${dec(r2)}`)}) sind in Reihe mit einem Ventil geschaltet (${m(`R_3=${dec(r3)}`)}).`;
    }
    // Die Bauteil-Zuverlässigkeiten aus dem Text dürfen als R_1, R_2, R_3 benutzt werden
    const bind = new Bindings().given('R_1', r1).given('R_2', r2);
    if (kind === 'mixed' || kind === 'branch') bind.given('R_3', r3);
    bind.model('R_S', model, kind === 'series' ? 'series' : 'parallel');
    return valueCore({
      target: 'R_S',
      instruction: `${text} Die Bauteile fallen unabhängig voneinander aus. Berechne die Zuverlässigkeit ${m('R_S')} des Systems.`,
      bindings: bind,
      quantity: 'probability',
      exact: true,
      decimals: true,
    });
  },
  asks: {
    5: again((rng) => {
      const [a, b] = [rng.pick([5, 6, 7, 8, 9]), rng.pick([5, 6, 7, 8, 9])];
      const series = rng.chance(0.5);
      const total = series ? (a * b) / 100 : 1 - ((10 - a) * (10 - b)) / 100;
      return askCore({
        instruction: series
          ? `Zwei Bauteile sind in Reihe geschaltet. Das System hat die Zuverlässigkeit ${tx(`R_S=${dn(total)}`)}, das erste Bauteil ${tx(`R_1=${dn(a / 10)}`)}. Wie groß ist ${tx('R_2')}?`
          : `Zwei Pumpen arbeiten parallel, eine genügt. Das System hat die Zuverlässigkeit ${tx(`R_S=${dn(total)}`)}, die erste Pumpe ${tx(`R_1=${dn(a / 10)}`)}. Wie groß ist ${tx('R_2')}?`,
        find: [{ name: 'R_2', value: b / 10, wrong: series ? [[total - a / 10 < 0 ? a / 10 - total : total - a / 10, 'In Reihe werden die Zuverlässigkeiten malgenommen, also hier geteilt.', stBug('path-add')]] : [[(10 - b) / 10, 'Das ist die Ausfallwahrscheinlichkeit der zweiten Pumpe.', stBug('complement-missing')], [total - a / 10, 'Parallel darf man nicht einfach subtrahieren.', stBug('path-add')]] }],
        decimal: true,
        hints: series ? ['In Reihe müssen beide funktionieren, also wird malgenommen.', `${tx(`${dn(a / 10)}\\cdot R_2=${dn(total)}`)}.`] : ['Rechne mit den Ausfällen: Das System fällt nur aus, wenn beide ausfallen.', `${tx(`${dn((10 - a) / 10)}\\cdot \\left(1-R_2\\right)=${dn(1 - total)}`)}.`],
        solution: series ? `${tx(`R_2=${dn(total)}:${dn(a / 10)}=${dn(b / 10)}`)}.` : `${tx(`1-R_2=${dn(1 - total)}:${dn((10 - a) / 10)}=${dn((10 - b) / 10)}`)}, also ${tx(`R_2=${dn(b / 10)}`)}.`,
      });
    }),
  },
};

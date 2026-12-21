/** Strang B: Baumdiagramme, Ziehen mit/ohne Zurücklegen, „mindestens einmal“, Zuverlässigkeit. */
import { add, div, mul, neg, num, numR, pow, sym } from '@core/math/ast';
import * as Q from '@core/math/rational';
import type { Rng } from '@core/learning/types';
import type { ExprNode, Rational } from '@core/math/types';
import { LIMITS } from '../rules';
import { stBug, stGen, stSkill } from '../ids';
import { ALL, balls, base, Bindings, dec, m, valueCore, type Spec } from './common';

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

function urnTask(rng: Rng, d: number, replace: boolean, mustMultiPath: boolean) {
  const stages = d >= 4 ? 3 : 2;
  const r = rng.int(2, d <= 2 ? 4 : 5);
  const b = rng.int(stages === 3 ? 3 : 1, d <= 2 ? 4 : 5);
  const pool = questions(stages).filter((q) => (!mustMultiPath || q.paths.length > 1) && (d >= 2 || q.paths.length === 1 || !replace || mustMultiPath));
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
  const [p1, p2] = [rng.pick([Q.rat(1, 4), Q.rat(1, 3), Q.rat(2, 5), Q.rat(1, 2)]), rng.pick([Q.rat(1, 5), Q.rat(3, 4), Q.rat(2, 3), Q.rat(1, 2)])];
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
    if (d >= 3 && rng.chance(0.35) && mode !== 'bug-hunt') return spinnerTask(rng);
    return urnTask(rng, d, true, mode === 'bug-hunt' && (d <= 1 || rng.chance(0.5)));
  },
};

/** S5: ohne Zurücklegen. */
export const noReplaceGen: Spec = {
  id: stGen('no-replacement'),
  skills: [stSkill('no-replacement')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'gap-fill'],
  difficulties: ALL,
  provokes: [stBug('no-replacement-ignored'), stBug('path-add')],
  ...base,
  makeCore(rng, d) {
    return urnTask(rng, Math.max(2, d), false, false);
  },
};

/** S6: „Mindestens einmal“ über das Gegenereignis. */
export const atLeastGen: Spec = {
  id: stGen('at-least-once'),
  skills: [stSkill('at-least-once')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'gap-fill'],
  difficulties: ALL,
  provokes: [stBug('at-least-direct'), stBug('complement-missing')],
  ...base,
  makeCore(rng, d) {
    const setups = [
      { q: Q.rat(1, 2), act: (n: number) => `Eine Münze wird ${n}-mal geworfen`, hit: 'mindestens einmal Kopf', miss: 'nie Kopf' },
      { q: Q.rat(5, 6), act: (n: number) => `Ein fairer Würfel wird ${n}-mal geworfen`, hit: 'mindestens eine Sechs', miss: 'keine Sechs' },
      { q: Q.rat(9, 10), act: (n: number) => `Aus einer Produktion mit 10 % Ausschuss werden ${n} Bauteile nacheinander geprüft`, hit: 'mindestens ein Ausschussteil', miss: 'kein Ausschussteil' },
      { q: Q.rat(3, 4), act: (n: number) => `Ein Glücksrad, dessen Gewinnfeld ein Viertel des Rades einnimmt, wird ${n}-mal gedreht`, hit: 'mindestens ein Gewinn', miss: 'kein Gewinn' },
    ];
    const s = d <= 2 ? setups[0]! : rng.pick(setups);
    const n = d <= 2 ? rng.int(2, 4) : rng.int(2, d >= 4 ? 10 : 5);
    const power = pow(div(num(s.q.num), num(s.q.den)), num(n));
    const bind = new Bindings().model('P(\\overline{E})', power, 'path-product').model('P(E)', add(num(1), neg(sym('P(\\overline{E})'))), 'complement');
    const qn = Q.powInt(s.q, n)!;
    const exact = qn.den <= LIMITS.power && qn.num <= LIMITS.power;
    return valueCore({
      target: 'P(E)',
      instruction: `${s.act(n)}. E: „${s.hit}“. Berechne P(E) über das Gegenereignis „${s.miss}“.${exact ? '' : ' Ein Zahlenterm genügt.'}`,
      bindings: bind,
      quantity: 'probability',
      exact,
    });
  },
};

const R_CHOICES: readonly Rational[] = [Q.rat(9, 10), Q.rat(4, 5), Q.rat(1, 2), Q.rat(7, 10)];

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
    const kind = mode === 'bug-hunt' ? rng.pick(['parallel', 'mixed'] as const) : d <= 1 ? 'series' : d === 2 ? rng.pick(['series', 'parallel'] as const) : rng.pick(['parallel', 'mixed'] as const);
    let model: ExprNode;
    let text: string;
    if (kind === 'series') {
      model = mul(R(r1), R(r2));
      text = `Zwei Bauteile sind in Reihe geschaltet (beide müssen funktionieren). Zuverlässigkeiten: ${m(`R_1=${dec(r1)}`)}, ${m(`R_2=${dec(r2)}`)}.`;
    } else if (kind === 'parallel') {
      model = add(num(1), neg(mul(fail(r1), fail(r2))));
      text = `Zwei Pumpen arbeiten parallel (eine genügt). Zuverlässigkeiten: ${m(`R_1=${dec(r1)}`)}, ${m(`R_2=${dec(r2)}`)}.`;
    } else {
      model = mul(add(num(1), neg(mul(fail(r1), fail(r2)))), R(r3));
      text = `Zwei parallele Pumpen (${m(`R_1=${dec(r1)}`)}, ${m(`R_2=${dec(r2)}`)}) sind in Reihe mit einem Ventil geschaltet (${m(`R_3=${dec(r3)}`)}).`;
    }
    // Die Bauteil-Zuverlässigkeiten aus dem Text dürfen als R_1, R_2, R_3 benutzt werden
    const bind = new Bindings().given('R_1', r1).given('R_2', r2);
    if (kind === 'mixed') bind.given('R_3', r3);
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
};

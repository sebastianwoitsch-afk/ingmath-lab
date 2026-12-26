/** Generatoren F1 Funktionsbegriff, F2 Lineare Funktionen, F16 Maximaler Definitionsbereich. */
import { parseLatex } from '@core/cas/adapter/latex-parser';
import { setToLatex } from '@core/cas/solve/notation';
import { definitionSet } from '@core/cas/solve/solve';
import { again, askCore, dec as dn, tx } from '@core/learning/generator/ask';
import { choiceCore, shuffle } from '@core/learning/generator/choice';
import type { ChoiceOption, Rng, TaskCore } from '@core/learning/types';
import { add, div, num, op, sym } from '@core/math/ast';
import * as Q from '@core/math/rational';
import type { ExprNode } from '@core/math/types';
import { EQ_STRATEGY } from '../../equations/rules';
import { eqBug } from '../../equations/ids';
import { fnBug, fnGen, fnSkill } from '../ids';
import { applyStatic, evaluateFn, makeApply } from '../rules';
import { ALL, L, line, m, nonZero, par, plot, plus, pt, tex, X, xPlus, type Spec } from './common';

const NUMBER = [{ id: 'numeric-value' as const }];
const ISOLATED = [{ id: 'isolated-variable' as const }];

/* ───────────── F1 ───────────── */

/** f(a) berechnen: lineare, quadratische und einfache Bruchfunktionen. */
export const evaluateValueGen: Spec = {
  id: fnGen('evaluate-value'),
  title: 'f(a) berechnen',
  skills: [fnSkill('function-concept')],
  modes: ['scratchpad', 'blitz', 'gap-fill'],
  difficulties: ALL,
  provokes: [],
  strategy: [applyStatic, evaluateFn],
  strategyFor: (domain) => [makeApply(domain.functions), evaluateFn],
  makeCore(rng, d) {
    // Stufe 1 linear, 2 quadratisch mit positiver Zahl, 3 mit negativer Zahl und Vorzahl, 4 Bruchfunktion
    const a = d <= 2 ? rng.int(1, 5) : d === 3 ? -rng.int(1, 4) : nonZero(rng, -4, 4);
    let body: string;
    if (d <= 1) body = `${nonZero(rng, -5, 5)}x${plus(rng.int(-9, 9))}`;
    else if (d <= 3) body = `${d === 2 ? '' : rng.pick(['2', '-', '3'])}x^2${plus(nonZero(rng, -6, 6))}x${plus(rng.int(-9, 9))}`;
    else {
      const p = nonZero(rng, -3, 3);
      const shift = p === -a ? p + 1 : p;
      body = `\\frac{${rng.chance(0.5) ? `x^2${plus(nonZero(rng, -9, 9))}` : nonZero(rng, 1, 12)}}{x${plus(shift)}}`;
    }
    const f = { param: 'x', body: parseLatex(body) };
    return {
      start: op('Apply', sym('f'), num(a)),
      instruction: `Gegeben ist ${m(`f(x)=${body}`)}. Berechne ${m(`f(${a})`)}.`,
      targetForms: NUMBER,
      domain: { variables: [], functions: { f } },
    };
  },
  asks: {
    5: again((rng) => {
      const [a, k, c] = [nonZero(rng, -4, 4), nonZero(rng, -5, 5), nonZero(rng, -9, 9)];
      const quad = rng.chance(0.5);
      const findC = rng.chance(0.4);
      const head = quad ? 'x^2' : '';
      const v = (quad ? a * a : 0) + k * a + c;
      const lin = `${k === 1 ? '' : k === -1 ? '-' : k}x`;
      const body = findC ? `${head}${head && k > 0 ? '+' : ''}${lin}+c` : `${head}${head ? '+' : ''}k\\cdot x${plus(c)}`;
      const known = findC ? v - c : v - k * a;
      return askCore({
        instruction: `Gegeben ist ${tx(`f(x)=${body}`)}, und es gilt ${tx(`f(${a})=${v}`)}. Wie groß ist ${tx(findC ? 'c' : 'k')}?`,
        find: [findC ? { name: 'c', value: c, wrong: [[v + known, 'Beim Umstellen ist ein Vorzeichen verrutscht.', eqBug('move-without-sign')], [v, 'Der Teil mit x fehlt noch.']] } : { name: 'k', value: k, wrong: [[k * a, `Das ist ${tx(`k\\cdot ${par(a)}`)}. Teile noch durch ${a}.`]] }],
        check: findC ? `${quad ? `${par(a)}^2` : '0'}${k < 0 ? '' : '+'}${k}\\cdot ${par(a)}+c=${v}` : `${quad ? `${par(a)}^2` : '0'}+k\\cdot ${par(a)}${plus(c)}=${v}`,
        hints: [`Setz ${a} überall für x ein. Das Ergebnis kennst du schon.`, findC ? `${tx(`${known}+c=${v}`)}.` : `${tx(`k\\cdot ${par(a)}${plus(known)}=${v}`)}.`],
        solution: findC ? `${tx(`c=${v}-${par(known)}=${c}`)}.` : `${tx(`k\\cdot ${par(a)}=${k * a}`)}, also ${tx(`k=${k}`)}.`,
      });
    }),
  },
};

/** Zuordnung in Worten oder als Gleichung: Welche ist keine Funktion von x? */
function functionRuleTask(rng: Rng): TaskCore {
  const [a, b] = [rng.int(2, 6), rng.int(1, 9)];
  const good = shuffle(rng, [
    { text: m(`y=${a}x${plus(-b)}`), why: 'Zu jedem x gehört genau ein y.' },
    { text: m(`y=x^2${plus(b)}`), why: 'Zwei x dürfen dasselbe y haben. Verboten ist nur ein x mit zwei y.' },
    { text: m(`y=\\left|x${plus(-b)}\\right|`), why: 'Der Betrag hat für jedes x genau einen Wert.' },
    { text: m(`y=${b}`), why: 'Auch immer derselbe Wert ist erlaubt: Zu jedem x gehört genau ein y.' },
    { text: `Jeder Person wird ihr Geburtstag zugeordnet.`, why: 'Jede Person hat genau einen Geburtstag, auch wenn sich mehrere denselben teilen.' },
    { text: `Jeder Uhrzeit wird die Temperatur an einer Messstation zugeordnet.`, why: 'Zu jedem Zeitpunkt gibt es genau eine Temperatur.' },
  ]).slice(0, 3);
  const bad = rng.pick([
    { text: m(`x^2+y^2=${a * a}`), why: `Zu x = 0 gehören y = ${a} und y = −${a}.` },
    { text: m(`y^2=x${plus(b)}`), why: `Beim Wurzelziehen entstehen zwei Werte, zum Beispiel für x = ${4 - b}.` },
    { text: m(`\\left|y\\right|=x${plus(b)}`), why: 'Plus und minus derselben Zahl haben denselben Betrag.' },
    { text: `Jeder Zahl werden alle Zahlen zugeordnet, die um ${b} von ihr entfernt sind.`, why: `Zu 0 gehören ${b} und −${b}.` },
    { text: 'Jedem Tag wird jede Uhrzeit zugeordnet, zu der ein Bus fährt.', why: 'An einem Tag fahren viele Busse, zu einem x gehören also viele y.' },
  ]);
  return choiceCore({
    instruction: 'Eine Funktion ordnet jedem x genau ein y zu.',
    question: 'Welche Zuordnung ist keine Funktion?',
    options: shuffle(rng, [{ text: bad.text, correct: true, feedback: `Richtig. ${bad.why}` }, ...good.map((g) => ({ text: g.text, correct: false, feedback: `Doch, das ist eine Funktion. ${g.why}` }))]),
    explanation: 'Mehrere x dürfen dasselbe y haben. Hat aber ein x mehrere y, ist es keine Funktion.',
  });
}

/** Senkrechten-Test: Welcher Graph gehört zu einer Funktion? */
export const isFunctionGen: Spec = {
  id: fnGen('is-function'),
  title: 'Funktion oder nicht?',
  skills: [fnSkill('function-concept')],
  modes: ['scratchpad'],
  difficulties: [1, 3],
  provokes: [],
  strategy: [],
  makeCore(rng, d): TaskCore {
    if (d >= 3) return functionRuleTask(rng);
    const r = rng.int(2, 3);
    const k = rng.int(-1, 1);
    const fn = rng.pick([`\\frac{1}{2}x^2${plus(k)}`, `x${plus(k)}`, `\\frac{1}{4}x^3${plus(k)}`, `\\left|x\\right|${plus(k)}`]);
    const box: readonly [number, number] = [-4, 4];
    const opts: ChoiceOption[] = shuffle(rng, [
      { text: 'Graph mit einem y-Wert zu jedem x', correct: true, feedback: 'Richtig: Jede senkrechte Linie trifft den Graphen höchstens einmal – zu jedem x gibt es genau ein y.', plot: plot([fn], box, box) },
      {
        text: 'Kreis',
        correct: false,
        feedback: 'Ein Kreis ist keine Funktion: Eine senkrechte Linie trifft ihn zweimal – zu einem x gehören zwei y-Werte.',
        plot: plot([`\\sqrt{${r * r}-x^2}`, `-\\sqrt{${r * r}-x^2}`], box, box),
      },
      { text: 'liegende Parabel', correct: false, feedback: 'Eine liegende Parabel (x = y²) ordnet jedem x > 0 zwei y-Werte zu – keine Funktion von x.', plot: plot([`\\sqrt{x${plus(r - 1)}}`, `-\\sqrt{x${plus(r - 1)}}`], box, box) },
    ]).map((o, i) => ({ ...o, text: `Graph ${'ABC'[i]}` }));
    return choiceCore({
      instruction: 'Eine Funktion ordnet jedem x aus D genau ein y zu.',
      question: 'Welcher Graph gehört zu einer Funktion von x?',
      options: opts,
      explanation: 'Senkrechten-Test: Trifft jede senkrechte Linie den Graphen höchstens einmal, ist er der Graph einer Funktion.',
    });
  },
};

/** D oder W am Graphen ablesen (Parabel, Wurzelfunktion). */
export const readRangeGen: Spec = {
  id: fnGen('read-range'),
  title: 'D und W am Graphen',
  skills: [fnSkill('function-concept')],
  modes: ['scratchpad'],
  difficulties: [1, 3],
  provokes: [fnBug('vertex-sign')],
  strategy: [],
  makeCore(rng, d): TaskCore {
    const h = rng.int(-2, 2);
    const k = rng.int(-2, 2);
    if (d >= 3) {
      const body = `\\sqrt{x${plus(-h)}}${plus(k)}`;
      const set = (lo: number, open = false) => `D=${open ? ']' : '['}${lo};\\infty[`;
      return {
        ...choiceCore({
          instruction: `Der Graph zeigt ${m(`f(x)=${body}`)}.`,
          question: 'Welche Definitionsmenge hat f?',
          options: shuffle(rng, [
            { text: m(set(h)), correct: true, feedback: `Richtig: Der Radikand ${xPlus(-h)} muss ≥ 0 sein, also x ≥ ${h}. Der Graph beginnt bei x = ${h}.` },
            { text: m(set(h, true)), correct: false, feedback: `x = ${h} gehört dazu: Dort ist der Radikand 0, und √0 = 0 ist definiert.` },
            ...(k !== h ? [{ text: m(set(k)), correct: false, feedback: 'Das ist der kleinste y-Wert – er gehört zur Wertemenge, nicht zur Definitionsmenge.' }] : []),
            { text: m('D=\\mathbb{R}'), correct: false, feedback: 'Links vom Startpunkt gibt es keinen Graphen – dort ist die Wurzel nicht definiert.', bug: fnBug('domain-forgotten') },
          ]),
          explanation: 'D liest man auf der x-Achse ab (wie weit reicht der Graph nach links und rechts?), W auf der y-Achse.',
        }),
        plot: plot([body], [-4, 6], [-3, 5], { points: [{ x: h, y: k }] }),
      };
    }
    const up = rng.chance(0.6);
    const a = up ? 1 : -1;
    const body = `${a < 0 ? '-' : ''}${h === 0 ? 'x' : `\\left(x${plus(-h)}\\right)`}^2${plus(k)}`;
    const W = (b: string) => `W=${b}`;
    const right = up ? `[${k};\\infty[` : `]-\\infty;${k}]`;
    const open = up ? `]${k};\\infty[` : `]-\\infty;${k}[`;
    return {
      ...choiceCore({
        instruction: `Der Graph zeigt ${m(`f(x)=${body}`)} mit dem Scheitel ${m(pt('S', h, k))}.`,
        question: 'Welche Wertemenge hat f?',
        options: shuffle(rng, [
          { text: m(W(right)), correct: true, feedback: `Richtig: Die Parabel ist nach ${up ? 'oben' : 'unten'} geöffnet, der Scheitel ist der ${up ? 'tiefste' : 'höchste'} Punkt – y = ${k} wird erreicht.` },
          { text: m(W(open)), correct: false, feedback: `Der Scheitelwert y = ${k} wird angenommen – die Klammer muss ihn einschließen.` },
          ...(h !== k ? [{ text: m(W(up ? `[${h};\\infty[` : `]-\\infty;${h}]`)), correct: false, feedback: `${h} ist die x-Koordinate des Scheitels. Für W zählt die y-Koordinate.`, bug: fnBug('vertex-sign') }] : []),
          { text: m(W('\\mathbb{R}')), correct: false, feedback: 'ℝ ist hier die Definitionsmenge. Die Werte reichen nur in eine Richtung bis ∞.' },
        ]),
        explanation: 'W einer Parabel: vom Scheitelwert bis ∞ (nach oben geöffnet) bzw. von −∞ bis zum Scheitelwert (nach unten geöffnet).',
      }),
      plot: plot([body], [-5, 5], [-5, 6], { points: [{ x: h, y: k, label: 'S' }] }),
    };
  },
};

/* ───────────── F2 ───────────── */

/** Steigung aus zwei Punkten. */
export const slopeTwoPointsGen: Spec = {
  id: fnGen('slope-two-points'),
  title: 'Steigung aus zwei Punkten',
  skills: [fnSkill('linear')],
  modes: ['scratchpad', 'blitz', 'gap-fill'],
  difficulties: [1, 2, 3, 5],
  provokes: [fnBug('slope-inverted')],
  strategy: [evaluateFn],
  makeCore(rng, d) {
    for (;;) {
      // Stufe 1 nur positive Koordinaten, Stufe 2 mit Vorzeichen, ab Stufe 3 ist die Steigung ein Bruch
      const lo = d <= 1 ? 0 : -6;
      const x1 = rng.int(Math.max(lo, -4), 4);
      const x2 = rng.int(Math.max(lo, -4), 5);
      const y1 = rng.int(lo, 6);
      const y2 = rng.int(lo, 9);
      if (x1 === x2 || y1 === y2 || (d <= 1 && (x2 < x1 || y2 < y1)) || (d >= 2 && x1 >= 0 && y1 >= 0)) continue;
      const mq = Q.rat(y2 - y1, x2 - x1);
      if (d <= 2 !== (mq.den === 1)) continue;
      if (mq.den > 4) continue;
      // Steigung 1 oder −1: Der umgedrehte Bruch hätte denselben Wert
      if (mq.den === 1 && Math.abs(mq.num) === 1) continue;
      return {
        start: div(add(num(y2), num(-y1)), add(num(x2), num(-x1))),
        instruction: `Die Gerade geht durch ${m(pt('P', x1, y1))} und ${m(pt('Q', x2, y2))}. Berechne die Steigung ${m('m=\\frac{y_2-y_1}{x_2-x_1}')}.`,
        targetForms: NUMBER,
        domain: { variables: [] },
      };
    }
  },
  asks: {
    5: again((rng) => {
      const [x1, y1, dx, k] = [rng.int(-4, 4), rng.int(-6, 6), nonZero(rng, -4, 5), nonZero(rng, -4, 4)];
      const [x2, y2] = [x1 + dx, y1 + k * dx];
      if (Math.abs(y2) > 15) return null;
      const findY = rng.chance(0.5);
      return askCore({
        instruction: `Eine Gerade mit der Steigung ${tx(`m=${k}`)} geht durch ${tx(pt('P', x1, y1))} und ${tx(findY ? `Q\\left(${x2}\\mid q\\right)` : `Q\\left(q\\mid ${y2}\\right)`)}. Wie groß ist ${tx('q')}?`,
        find: [{ name: 'q', value: findY ? y2 : x2, wrong: findY ? [[k * dx, 'So viel geht es hoch oder runter. Dazu kommt noch der y-Wert von P.'], [y1 - k * dx, 'Falsche Richtung: Achte auf das Vorzeichen der Steigung.']] : [[x1 + k * (y2 - y1), 'Hier muss durch die Steigung geteilt werden.', fnBug('slope-inverted')], [dx, 'Das ist der Schritt nach rechts. Dazu kommt noch der x-Wert von P.']] }],
        check: findY ? `\\frac{q-${par(y1)}}{${x2}-${par(x1)}}=${k}` : `${k}\\cdot \\left(q-${par(x1)}\\right)=${y2 - y1}`,
        hints: findY ? [`Von P nach Q geht es ${Math.abs(dx)} nach ${dx > 0 ? 'rechts' : 'links'}.`, `Dabei ändert sich y um ${tx(`${k}\\cdot ${par(dx)}=${k * dx}`)}.`] : [`Von P nach Q ändert sich y um ${y2 - y1}.`, `Bei der Steigung ${k} gehört dazu der Schritt ${tx(`${y2 - y1}:${par(k)}=${dx}`)}.`],
        solution: findY ? `${tx(`q=${y1}${plus(k * dx) || '+0'}=${y2}`)}.` : `${tx(`q=${x1}${plus(dx)}=${x2}`)}.`,
      });
    }),
  },
};

/** Schnittpunkt zweier Geraden: gleichsetzen und lösen. */
export const lineIntersectionGen: Spec = {
  id: fnGen('line-intersection'),
  title: 'Schnittpunkt zweier Geraden',
  skills: [fnSkill('linear')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'gap-fill'],
  difficulties: [1, 2, 3, 5],
  provokes: [eqBug('move-without-sign')],
  strategy: EQ_STRATEGY.linear,
  makeCore(rng, level, mode) {
    const d = mode === 'bug-hunt' || mode === 'gap-fill' ? Math.max(2, level) : level;
    for (;;) {
      const xs = rng.int(-4, 4);
      // Stufe 1: die zweite Gerade ist waagrecht, Stufe 3: eine Steigung ist ein Bruch
      const m1 = nonZero(rng, -4, 4);
      const m2 = d <= 1 ? 0 : nonZero(rng, -4, 4);
      if (m1 === m2) continue;
      const ys = rng.int(-6, 6);
      const t1 = ys - m1 * xs;
      const t2 = ys - m2 * xs;
      if (Math.abs(t1) > 15 || Math.abs(t2) > 15) continue;
      if (d >= 3) {
        const [p, q] = rng.pick([[1, 2], [3, 2], [-1, 2], [1, 3], [2, 3], [-3, 2]] as const);
        if ((p * xs) % q !== 0 || xs === 0) continue;
        const t = ys - (p * xs) / q;
        const f = `${p < 0 ? '-' : ''}\\frac{${Math.abs(p)}}{${q}}x${plus(t)}`;
        return {
          start: op('Equal', parseLatex(f), parseLatex(line(m2, t2))),
          instruction: `Bestimme die x-Koordinate des Schnittpunkts von ${m(`f(x)=${f}`)} und ${m(`g(x)=${line(m2, t2)}`)}: Setze ${m('f(x)=g(x)')} und löse.`,
          targetForms: ISOLATED,
          domain: X,
        };
      }
      const g = m2 === 0 ? String(t2) : line(m2, t2);
      return {
        start: op('Equal', parseLatex(line(m1, t1)), parseLatex(g)),
        instruction: `Bestimme die x-Koordinate des Schnittpunkts von ${m(`f(x)=${line(m1, t1)}`)} und ${m(`g(x)=${g}`)}: Setze ${m('f(x)=g(x)')} und löse.`,
        targetForms: ISOLATED,
        domain: X,
      };
    }
  },
  asks: {
    5: again((rng) => {
      const [xs, k, l, t] = [nonZero(rng, -4, 4), nonZero(rng, -4, 4), nonZero(rng, -4, 4), rng.int(-6, 6)];
      if (k === l) return null;
      const ys = k * xs + t;
      if (Math.abs(ys) > 15) return null;
      const s = ys - l * xs;
      const findSlope = rng.chance(0.5) && s !== 0;
      const g = findSlope ? `m\\cdot x${plus(s)}` : `${line(l, 0)}+t`;
      return askCore({
        instruction: `Die Geraden ${tx(`f(x)=${line(k, t)}`)} und ${tx(`g(x)=${g}`)} schneiden sich bei ${tx(`x=${xs}`)}. Wie hoch liegt der Schnittpunkt, und wie groß ist ${tx(findSlope ? 'm' : 't')}?`,
        find: [
          { name: 'y', value: ys, wrong: [[k * xs - t, 'Achte auf das Vorzeichen des y-Achsenabschnitts.']] },
          findSlope ? { name: 'm', value: l, wrong: [[l * xs, `Teile noch durch ${xs}.`]] } : { name: 't', value: s, wrong: [[ys + l * xs, 'Beim Umstellen ist ein Vorzeichen verrutscht.', eqBug('move-without-sign')]] },
        ],
        hints: ['Der Schnittpunkt liegt auf beiden Geraden. Bei f kennst du alles.', `${tx(`f(${xs})=${k}\\cdot ${par(xs)}${plus(t)}=${ys}`)}. Dieser Wert gilt auch für g.`],
        solution: `${tx(`y=${ys}`)}. Bei g: ${findSlope ? `${tx(`m\\cdot ${par(xs)}=${ys - s}`)}, also ${tx(`m=${l}`)}` : `${tx(`t=${ys}-${par(l * xs)}=${s}`)}`}.`,
      });
    }),
  },
};

/** m und t am Graphen ablesen. */
export const readLineGen: Spec = {
  id: fnGen('read-line'),
  title: 'm und t ablesen',
  skills: [fnSkill('linear')],
  modes: ['scratchpad'],
  difficulties: [1, 3],
  provokes: [fnBug('slope-inverted')],
  strategy: [],
  makeCore(rng, d): TaskCore {
    const run = d <= 2 ? 1 : rng.pick([2, 3, 4]);
    const rise = d <= 2 ? nonZero(rng, -3, 3) : rng.pick([1, -1, 3, -3, 2, -2].filter((r) => r % run !== 0 && (run !== 4 || Math.abs(r) !== 2)));
    const mq = Q.rat(rise, run);
    const t = rng.int(-3, 3);
    const body = `${tex(mq)}x${plus(t)}`.replace(/^1x/, 'x').replace(/^-1x/, '-x');
    return {
      start: sym('m'),
      instruction: 'Lies am Graphen die Steigung m (Steigungsdreieck: hoch durch rüber) und den y-Achsenabschnitt t ab.',
      targetForms: [],
      domain: { variables: [] },
      plot: plot([body], [-5, 5], [-5, 5], { points: [{ x: 0, y: t }, { x: run, y: t + rise }] }),
      table: {
        corner: L('f(x)=mx+t'),
        colHeads: [L('m'), L('t')],
        rowHeads: [L('\\text{Wert}')],
        cells: [
          [
            { answer: mq, answerLatex: L(tex(mq)), mistakes: [{ value: Q.div(Q.ONE, mq)!, text: 'Das ist Δx/Δy. Die Steigung ist „hoch durch rüber“: Δy/Δx.', bug: fnBug('slope-inverted') }, { value: Q.neg(mq), text: 'Das Vorzeichen stimmt nicht: Steigt der Graph nach rechts, ist m positiv.' }] },
            { answer: Q.rat(t), answerLatex: L(String(t)) },
          ],
        ],
        hints: ['t ist der y-Wert, an dem der Graph die y-Achse schneidet.', 'Für m: Gehe von einem Gitterpunkt 1 (oder mehr) nach rechts und zähle, wie weit es hoch oder runter geht.'],
      },
    };
  },
};

/** Steigung in Prozent, Steigungswinkel aus m (tan α = m). */
export const slopeAngleGen: Spec = {
  id: fnGen('slope-angle'),
  title: 'Steigung in Prozent und Winkel',
  skills: [fnSkill('linear')],
  modes: ['scratchpad'],
  difficulties: [1, 3, 5],
  provokes: [],
  strategy: [],
  makeCore(rng, d): TaskCore {
    if (d <= 1 || d >= 5) {
      // Steigung in Prozent: Höhe durch waagrechte Strecke mal 100
      const [run, p] = [rng.pick([50, 100, 150, 200, 250, 300, 400, 500]), rng.pick([2, 4, 5, 6, 8, 10, 12, 15, 18, 20])];
      const rise = (run * p) / 100;
      const down = rng.chance(0.3);
      const back = d >= 5 && rng.chance(0.5);
      return askCore({
        instruction:
          d <= 1
            ? `Eine Straße ${down ? 'fällt' : 'steigt'} auf ${run} m waagrechter Strecke um ${tx(dn(rise))} m. Wie groß ist die Steigung in Prozent? Bergab ist sie negativ.`
            : back
              ? `Ein Schild zeigt ${p} % Steigung. Wie viele Meter geht es auf ${run} m waagrechter Strecke nach oben?`
              : `Eine Rampe darf höchstens ${p} % Steigung haben und muss ${tx(dn(rise))} m Höhe überwinden. Wie lang muss sie waagrecht mindestens sein (in Metern)?`,
        find: [
          d <= 1
            ? { name: 'p', value: down ? -p : p, wrong: [[(down ? -1 : 1) * p / 100, 'Das ist die Steigung als Zahl. Für Prozent noch mal 100.'], [down ? p : -p, 'Das Vorzeichen: Bergauf ist positiv, bergab negativ.'], [Q.rat(run * 10, Math.round(rise * 10)), 'Umgekehrt geteilt: Höhe durch waagrechte Strecke.', fnBug('slope-inverted')]] }
            : back
              ? { name: 'h', value: rise, wrong: [[rise * 100, 'Prozent heißt Hundertstel: noch durch 100 teilen.']] }
              : { name: 'l', value: run, wrong: [[rise * p, 'Hier wird durch die Steigung geteilt, nicht malgenommen.', fnBug('slope-inverted')], [run / 100, 'Prozent heißt Hundertstel: noch mal 100.']] },
        ],
        decimal: true,
        hints: ['Steigung heißt: Höhe geteilt durch waagrechte Strecke.', d <= 1 ? `${tx(`\\frac{${dn(rise)}}{${run}}=${dn(p / 100)}`)}. Mal 100 ergibt Prozent.` : back ? `${p} % von ${run} m.` : `${tx(`${dn(rise)}:${dn(p / 100)}`)}.`],
        solution: d <= 1 ? `${tx(`${down ? '-' : ''}\\frac{${dn(rise)}}{${run}}=${dn(((down ? -1 : 1) * p) / 100)}`)}, das sind ${tx(`${down ? '-' : ''}${p}`)} %.` : back ? `${tx(`${dn(p / 100)}\\cdot ${run}=${dn(rise)}`)} Meter.` : `${tx(`${dn(rise)}:${dn(p / 100)}=${run}`)} Meter.`,
      });
    }
    const c = rng.pick([
      { mTex: '0', alpha: 0 },
      { mTex: '-\\frac{\\sqrt{3}}{3}', alpha: 150 },
      { mTex: '1', alpha: 45 },
      { mTex: '\\sqrt{3}', alpha: 60 },
      { mTex: '\\frac{\\sqrt{3}}{3}', alpha: 30 },
      { mTex: '-1', alpha: 135 },
      { mTex: '-\\sqrt{3}', alpha: 120 },
    ]);
    return {
      start: sym('m'),
      instruction: `Eine Gerade hat die Steigung ${m(`m=${c.mTex}`)}. Bestimme den Steigungswinkel α (in Grad, 0° ≤ α < 180°) mit ${m('\\tan\\alpha=m')}.`,
      targetForms: [],
      domain: { variables: [] },
      table: {
        corner: L(''),
        colHeads: [L('\\alpha\\text{ in }^{\\circ}')],
        rowHeads: [L('\\text{Winkel}')],
        cells: [[{ answer: Q.rat(c.alpha), answerLatex: L(String(c.alpha)), mistakes: c.alpha > 90 ? [{ value: Q.rat(c.alpha - 180), text: 'Steigungswinkel werden von 0° bis 180° angegeben: negativer Winkel + 180°.' }] : [] }]],
        hints: ['Einheitskreis: tan 30° = √3/3, tan 45° = 1, tan 60° = √3.', 'Negative Steigung: α = 180° − (Winkel zu |m|).'],
      },
    };
  },
};

/* ───────────── F16 ───────────── */

/** Bedingung für D lösen: Radikand ≥ 0 bzw. ln-Argument > 0. */
export const domainConditionGen: Spec = {
  id: fnGen('domain-condition'),
  title: 'Bedingung für D lösen',
  skills: [fnSkill('max-domain')],
  modes: ['scratchpad', 'blitz', 'gap-fill'],
  difficulties: [1, 2, 4, 5],
  provokes: [],
  strategy: EQ_STRATEGY.inequality,
  strategyFor: (domain) => (domain.params?.quadratic ? EQ_STRATEGY.quadIneq : EQ_STRATEGY.inequality),
  makeCore(rng, d) {
    if (d >= 4) {
      const [r, s] = [rng.int(-5, 3), rng.int(1, 6)];
      const [lo, hi] = rng.chance(0.4) ? [-s, s] : [r, r + s];
      const [b, c] = [-(lo + hi), lo * hi];
      const inner = `x^2${b === 0 ? '' : `${b === 1 ? '+' : b === -1 ? '-' : plus(b)}x`}${plus(c)}`;
      return {
        start: parseLatex(`${inner}\\ge 0`),
        instruction: `Für den maximalen Definitionsbereich von ${m(`f(x)=\\sqrt{${inner}}`)} muss der Radikand ≥ 0 sein. Löse die Bedingung.`,
        targetForms: ISOLATED,
        domain: { ...X, params: { quadratic: 1 } },
      };
    }
    // Stufe 1 positive Vorzahl, Stufe 2 negative: das Zeichen dreht sich
    const a = d <= 1 ? rng.int(1, 5) : -rng.int(1, 5);
    const root = rng.int(-6, 6);
    const inner = `${a === 1 ? '' : a === -1 ? '-' : a}x${plus(-a * root)}`;
    const isLn = rng.chance(0.5);
    return {
      start: parseLatex(`${inner}${isLn ? '>' : '\\ge '}0`),
      instruction: isLn
        ? `${m(`f(x)=\\ln\\left(${inner}\\right)`)} ist nur definiert, wo das Argument > 0 ist. Löse die Bedingung.`
        : `${m(`f(x)=\\sqrt{${inner}}`)} ist nur definiert, wo der Radikand ≥ 0 ist. Löse die Bedingung.`,
      targetForms: ISOLATED,
      domain: X,
    };
  },
  asks: {
    5: again((rng) => {
      const [k, r] = [nonZero(rng, -5, 5), nonZero(rng, -6, 6)];
      const b = -k * r;
      const ln = rng.chance(0.4);
      const right = k > 0;
      const set = right ? `${ln ? ']' : '['}${r};\\infty[` : `]-\\infty;${r}${ln ? '[' : ']'}`;
      const findK = rng.chance(0.5);
      const inner = findK ? `a\\cdot x${plus(b)}` : `${line(k, 0)}+a`;
      return askCore({
        instruction: `${tx(`f(x)=${ln ? `\\ln\\left(${inner}\\right)` : `\\sqrt{${inner}}`}`)} hat den maximalen Definitionsbereich ${tx(`D=${set}`)}. Wie groß ist ${tx('a')}?`,
        find: [{ name: 'a', value: findK ? k : b, wrong: [[findK ? -k : -b, 'Das Vorzeichen: Am Rand muss innen genau 0 herauskommen.', eqBug('move-without-sign')]] }],
        check: findK ? `a\\cdot ${par(r)}${plus(b)}=0` : `${k}\\cdot ${par(r)}+a=0`,
        hints: ['Am Rand von D ist der Term innen genau 0.', `Setz ${r} ein: ${tx(findK ? `a\\cdot ${par(r)}${plus(b)}=0` : `${k * r}+a=0`)}.`],
        solution: findK ? `${tx(`a\\cdot ${par(r)}=${-b}`)}, also ${tx(`a=${k}`)}.` : `${tx(`a=${b}`)}.`,
      });
    }),
  },
};

/** Maximalen D bestimmen (Auswahl, Ablenker: Bedingung vergessen, Klammer falsch). */
export const maxDomainChoiceGen: Spec = {
  id: fnGen('max-domain-choice'),
  title: 'Maximalen D bestimmen',
  skills: [fnSkill('max-domain')],
  modes: ['scratchpad'],
  difficulties: [2, 4],
  provokes: [fnBug('domain-forgotten'), eqBug('interval-bracket')],
  strategy: [],
  makeCore(rng, d): TaskCore {
    const a = rng.int(-3, 2);
    const b = a + rng.int(1, 4);
    // Wurzel (x ≥ a) mit Nenner (x ≠ b) oder ln (x > a) mit Nenner
    const useLn = d >= 3;
    const num1 = useLn ? `\\ln\\left(x${plus(-a)}\\right)` : `\\sqrt{x${plus(-a)}}`;
    const body = `\\frac{${num1}}{x${plus(-b)}}`;
    const f = parseLatex(body);
    const set = (e: ExprNode) => setToLatex(definitionSet(op('Equal', e, e), 'x'), 'bracket');
    const right = set(f);
    const onlyRoot = set(parseLatex(num1));
    const onlyDen = set(parseLatex(`\\frac{1}{x${plus(-b)}}`));
    const wrongBracket = useLn ? `[${a};${b}[\\cup]${b};\\infty[` : `]${a};${b}[\\cup]${b};\\infty[`;
    return choiceCore({
      instruction: `Bestimme den maximalen Definitionsbereich von ${m(`f(x)=${body}`)}.`,
      question: 'Welche Menge ist D?',
      options: shuffle(rng, [
        { text: m(`D=${right}`), correct: true, feedback: `Richtig: ${useLn ? `${xPlus(-a)} > 0` : `${xPlus(-a)} ≥ 0`} und x ≠ ${b} – beides zusammen.` },
        { text: m(`D=${onlyRoot}`), correct: false, feedback: `Die Nennerbedingung fehlt: Bei x = ${b} wird durch 0 geteilt.`, bug: fnBug('domain-forgotten') },
        { text: m(`D=${onlyDen}`), correct: false, feedback: `Die Bedingung des ${useLn ? 'ln (Argument > 0)' : 'Radikanden (≥ 0)'} fehlt.`, bug: fnBug('domain-forgotten') },
        { text: m(`D=${wrongBracket}`), correct: false, feedback: useLn ? `Beim ln muss das Argument echt größer 0 sein – x = ${a} gehört nicht dazu.` : `√0 = 0 ist definiert – x = ${a} gehört dazu.`, bug: eqBug('interval-bracket') },
      ]),
      explanation: 'Maximaler D: alle Bedingungen sammeln (Nenner ≠ 0, Radikand ≥ 0, ln-Argument > 0), jede lösen, dann die Schnittmenge bilden.',
    });
  },
};

/** Bedingungen sammeln: Welche Bedingungen gehören zu f? */
export const collectConditionsGen: Spec = {
  id: fnGen('collect-conditions'),
  title: 'Bedingungen sammeln',
  skills: [fnSkill('max-domain')],
  modes: ['scratchpad'],
  difficulties: [2, 4],
  provokes: [fnBug('domain-forgotten')],
  strategy: [],
  makeCore(rng, d): TaskCore {
    const a = rng.int(1, 5);
    const b = rng.int(-4, 4);
    if (d >= 4) {
      // Stufe 4: Wurzel oder ln stehen im Nenner
      const ln = rng.chance(0.5);
      const inner = `x${plus(-b)}`;
      const zero = b + a; // Nullstelle des Zählers, liegt im Definitionsbereich
      const top = `x${plus(-zero)}`;
      const body = ln ? `\\frac{${top}}{\\ln\\left(${inner}\\right)}` : `\\frac{${top}}{\\sqrt{${inner}}}`;
      return choiceCore({
        instruction: `Welche Bedingungen bestimmen den Definitionsbereich von ${m(`f(x)=${body}`)}?`,
        options: shuffle(rng, [
          { text: m(ln ? `x>${b}\\ \\text{und}\\ x\\neq ${b + 1}` : `x>${b}`), correct: true, feedback: ln ? `Richtig: Der ln braucht ein positives Argument, und der Nenner wird 0, wenn das Argument 1 ist.` : 'Richtig: Der Radikand darf nicht negativ sein und wegen des Nenners auch nicht 0.' },
          { text: m(ln ? `x>${b}` : `x\\ge ${b}`), correct: false, feedback: ln ? `Bei x = ${b + 1} steht im Nenner ln 1 = 0.` : `Bei x = ${b} steht im Nenner √0 = 0.`, bug: fnBug('domain-forgotten') },
          { text: m(ln ? `x\\ge ${b}\\ \\text{und}\\ x\\neq ${b + 1}` : `x\\neq ${b}`), correct: false, feedback: ln ? 'ln 0 ist nicht definiert, der Rand gehört also nicht dazu.' : 'Auch negative Radikanden sind verboten, nicht nur die 0.', bug: fnBug('domain-forgotten') },
          { text: m(ln ? `x\\neq ${b}` : `x>${b}\\ \\text{und}\\ x\\neq ${zero}`), correct: false, feedback: ln ? 'Ein ln braucht ein Argument größer als 0, nicht nur ungleich 0.' : `x = ${zero} macht nur den Zähler 0, das ist erlaubt.`, ...(ln ? { bug: fnBug('domain-forgotten') } : {}) },
        ]),
        explanation: 'Steht eine Wurzel im Nenner, muss der Radikand echt größer als 0 sein. Steht ein ln im Nenner, darf sein Argument auch nicht 1 sein, denn ln 1 = 0.',
      });
    }
    const body = `\\frac{\\sqrt{${a}-x}}{x${plus(-b)}}`;
    return choiceCore({
      instruction: `Welche Bedingungen bestimmen den Definitionsbereich von ${m(`f(x)=${body}`)}?`,
      options: shuffle(rng, [
        { text: m(`${a}-x\\ge 0\\ \\text{und}\\ x\\neq ${b}`), correct: true, feedback: 'Richtig: Radikand ≥ 0 und Nenner ≠ 0 – beide müssen gelten.' },
        { text: m(`${a}-x>0\\ \\text{und}\\ x\\neq ${b}`), correct: false, feedback: 'Der Radikand darf 0 sein: √0 = 0.' },
        { text: m(`${a}-x\\ge 0`), correct: false, feedback: `Der Nenner fehlt: x = ${b} macht ihn 0.`, bug: fnBug('domain-forgotten') },
        { text: m(`x\\neq ${b}`), correct: false, feedback: 'Die Wurzel braucht einen Radikanden ≥ 0.', bug: fnBug('domain-forgotten') },
      ]),
      explanation: 'Checkliste: Nenner ≠ 0 · Radikand ≥ 0 (gerade Wurzeln) · ln- und log-Argument > 0.',
    });
  },
};

export const BASIC_GENERATORS: readonly Spec[] = [evaluateValueGen, isFunctionGen, readRangeGen, slopeTwoPointsGen, lineIntersectionGen, readLineGen, slopeAngleGen, domainConditionGen, maxDomainChoiceGen, collectConditionsGen];

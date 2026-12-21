/** Generatoren F1 Funktionsbegriff, F2 Lineare Funktionen, F16 Maximaler Definitionsbereich. */
import { parseLatex } from '@core/cas/adapter/latex-parser';
import { setToLatex } from '@core/cas/solve/notation';
import { definitionSet } from '@core/cas/solve/solve';
import { choiceCore, shuffle } from '@core/learning/generator/choice';
import type { ChoiceOption, TaskCore } from '@core/learning/types';
import { add, div, num, op, sym } from '@core/math/ast';
import * as Q from '@core/math/rational';
import type { ExprNode } from '@core/math/types';
import { EQ_STRATEGY } from '../../equations/rules';
import { eqBug } from '../../equations/ids';
import { fnBug, fnGen, fnSkill } from '../ids';
import { applyStatic, evaluateFn, makeApply } from '../rules';
import { ALL, L, m, nonZero, plot, plus, pt, tex, X, type Spec } from './common';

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
    const a = nonZero(rng, -4, 4);
    const kind = d <= 1 ? 'linear' : d <= 3 ? rng.pick(['linear', 'quadratic']) : rng.pick(['quadratic', 'fraction']);
    let body: string;
    if (kind === 'linear') body = `${nonZero(rng, -5, 5)}x${plus(rng.int(-9, 9))}`;
    else if (kind === 'quadratic') body = `${rng.pick(['', '2', '-'])}x^2${plus(nonZero(rng, -6, 6))}x${plus(rng.int(-9, 9))}`;
    else {
      const p = nonZero(rng, -3, 3);
      const shift = p === -a ? p + 1 : p;
      body = `\\frac{${nonZero(rng, 1, 12)}}{x${plus(shift)}}`;
    }
    const f = { param: 'x', body: parseLatex(body) };
    return {
      start: op('Apply', sym('f'), num(a)),
      instruction: `Gegeben ist ${m(`f(x)=${body}`)}. Berechne ${m(`f(${a})`)}.`,
      targetForms: NUMBER,
      domain: { variables: [], functions: { f } },
    };
  },
};

/** Senkrechten-Test: Welcher Graph gehört zu einer Funktion? */
export const isFunctionGen: Spec = {
  id: fnGen('is-function'),
  title: 'Funktion oder nicht?',
  skills: [fnSkill('function-concept')],
  modes: ['scratchpad'],
  difficulties: ALL,
  provokes: [],
  strategy: [],
  makeCore(rng): TaskCore {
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
  difficulties: ALL,
  provokes: [fnBug('vertex-sign')],
  strategy: [],
  makeCore(rng, d): TaskCore {
    const h = rng.int(-2, 2);
    const k = rng.int(-2, 2);
    if (d >= 3 && rng.chance(0.5)) {
      const body = `\\sqrt{x${plus(-h)}}${plus(k)}`;
      const set = (lo: number, open = false) => `D=${open ? ']' : '['}${lo};\\infty[`;
      return {
        ...choiceCore({
          instruction: `Der Graph zeigt ${m(`f(x)=${body}`)}.`,
          question: 'Welche Definitionsmenge hat f?',
          options: shuffle(rng, [
            { text: m(set(h)), correct: true, feedback: `Richtig: Der Radikand x ${plus(-h)} muss ≥ 0 sein, also x ≥ ${h}. Der Graph beginnt bei x = ${h}.` },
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
  difficulties: ALL,
  provokes: [fnBug('slope-inverted')],
  strategy: [evaluateFn],
  makeCore(rng, d) {
    for (;;) {
      const x1 = rng.int(-4, 4);
      const x2 = rng.int(-4, 5);
      const y1 = rng.int(-6, 6);
      const y2 = rng.int(-6, 8);
      if (x1 === x2 || y1 === y2) continue;
      const mq = Q.rat(y2 - y1, x2 - x1);
      if (d <= 2 && mq.den !== 1) continue;
      if (mq.den > 4 || (Math.abs(y2 - y1) === Math.abs(x2 - x1) && d >= 3)) continue;
      return {
        start: div(add(num(y2), num(-y1)), add(num(x2), num(-x1))),
        instruction: `Die Gerade geht durch ${m(pt('P', x1, y1))} und ${m(pt('Q', x2, y2))}. Berechne die Steigung ${m('m=\\frac{y_2-y_1}{x_2-x_1}')}.`,
        targetForms: NUMBER,
        domain: { variables: [] },
      };
    }
  },
};

/** Schnittpunkt zweier Geraden: gleichsetzen und lösen. */
export const lineIntersectionGen: Spec = {
  id: fnGen('line-intersection'),
  title: 'Schnittpunkt zweier Geraden',
  skills: [fnSkill('linear')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'gap-fill'],
  difficulties: ALL,
  provokes: [eqBug('move-without-sign')],
  strategy: EQ_STRATEGY.linear,
  makeCore(rng) {
    for (;;) {
      const xs = rng.int(-4, 4);
      const m1 = nonZero(rng, -4, 4);
      const m2 = nonZero(rng, -4, 4);
      if (m1 === m2) continue;
      const ys = rng.int(-6, 6);
      const t1 = ys - m1 * xs;
      const t2 = ys - m2 * xs;
      if (Math.abs(t1) > 15 || Math.abs(t2) > 15) continue;
      const line = (mm: number, t: number) => `${mm === 1 ? '' : mm === -1 ? '-' : mm}x${plus(t)}`;
      return {
        start: op('Equal', parseLatex(line(m1, t1)), parseLatex(line(m2, t2))),
        instruction: `Bestimme die x-Koordinate des Schnittpunkts von ${m(`f(x)=${line(m1, t1)}`)} und ${m(`g(x)=${line(m2, t2)}`)}: Setze ${m('f(x)=g(x)')} und löse.`,
        targetForms: ISOLATED,
        domain: X,
      };
    }
  },
};

/** m und t am Graphen ablesen. */
export const readLineGen: Spec = {
  id: fnGen('read-line'),
  title: 'm und t ablesen',
  skills: [fnSkill('linear')],
  modes: ['scratchpad'],
  difficulties: ALL,
  provokes: [fnBug('slope-inverted')],
  strategy: [],
  makeCore(rng, d): TaskCore {
    const run = d <= 2 ? 1 : rng.pick([1, 2, 3]);
    const rise = nonZero(rng, -3, 3);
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

/** Steigungswinkel aus m (tan α = m). */
export const slopeAngleGen: Spec = {
  id: fnGen('slope-angle'),
  title: 'Steigungswinkel',
  skills: [fnSkill('linear')],
  modes: ['scratchpad'],
  difficulties: ALL,
  provokes: [],
  strategy: [],
  makeCore(rng): TaskCore {
    const c = rng.pick([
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
  difficulties: ALL,
  provokes: [],
  strategy: EQ_STRATEGY.inequality,
  strategyFor: (domain) => (domain.params?.quadratic ? EQ_STRATEGY.quadIneq : EQ_STRATEGY.inequality),
  makeCore(rng, d) {
    if (d >= 4 && rng.chance(0.5)) {
      const r = rng.int(1, 4);
      const inner = `x^2-${r * r}`;
      return {
        start: parseLatex(`${inner}\\ge 0`),
        instruction: `Für den maximalen Definitionsbereich von ${m(`f(x)=\\sqrt{${inner}}`)} muss der Radikand ≥ 0 sein. Löse die Bedingung.`,
        targetForms: ISOLATED,
        domain: { ...X, params: { quadratic: 1 } },
      };
    }
    const a = nonZero(rng, -3, 3);
    const root = rng.int(-4, 4);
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
};

/** Maximalen D bestimmen (Auswahl, Ablenker: Bedingung vergessen, Klammer falsch). */
export const maxDomainChoiceGen: Spec = {
  id: fnGen('max-domain-choice'),
  title: 'Maximalen D bestimmen',
  skills: [fnSkill('max-domain')],
  modes: ['scratchpad'],
  difficulties: ALL,
  provokes: [fnBug('domain-forgotten')],
  strategy: [],
  makeCore(rng, d): TaskCore {
    const a = rng.int(-3, 2);
    const b = a + rng.int(1, 4);
    // Wurzel (x ≥ a) mit Nenner (x ≠ b) oder ln (x > a) mit Nenner
    const useLn = d >= 3 && rng.chance(0.5);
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
        { text: m(`D=${right}`), correct: true, feedback: `Richtig: ${useLn ? `x ${plus(-a)} > 0` : `x ${plus(-a)} ≥ 0`} und x ≠ ${b} – beides zusammen.` },
        { text: m(`D=${onlyRoot}`), correct: false, feedback: `Die Nennerbedingung fehlt: Bei x = ${b} wird durch 0 geteilt.`, bug: fnBug('domain-forgotten') },
        { text: m(`D=${onlyDen}`), correct: false, feedback: `Die Bedingung des ${useLn ? 'ln (Argument > 0)' : 'Radikanden (≥ 0)'} fehlt.`, bug: fnBug('domain-forgotten') },
        { text: m(`D=${wrongBracket}`), correct: false, feedback: useLn ? `Beim ln muss das Argument echt größer 0 sein – x = ${a} gehört nicht dazu.` : `√0 = 0 ist definiert – x = ${a} gehört dazu.` },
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
  difficulties: ALL,
  provokes: [fnBug('domain-forgotten')],
  strategy: [],
  makeCore(rng): TaskCore {
    const a = rng.int(1, 5);
    const b = rng.int(-4, 4);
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

/** Generatoren F7 e-Funktion, F8 Exponentielles Wachstum, F9 Beschränktes/logistisches Wachstum, F13 Hyperbelfunktionen. */
import { parseLatex } from '@core/cas/adapter/latex-parser';
import { again, askCore, dec as dn, tn, tx } from '@core/learning/generator/ask';
import { choiceCore, shuffle } from '@core/learning/generator/choice';
import type { ChoiceOption, TableCell, TaskCore } from '@core/learning/types';
import { sym } from '@core/math/ast';
import * as Q from '@core/math/rational';
import type { Rational } from '@core/math/types';
import { EQ_STRATEGY } from '../../equations/rules';
import { eqBug } from '../../equations/ids';
import { fnBug, fnGen, fnLaw, fnSkill } from '../ids';
import { combineConstants, evaluateFn, expOfLn, hyperbolicDef } from '../rules';
import { ALL, L, line, m, nonZero, par, plot, plus, tex, X, type Spec } from './common';

const ISOLATED = [{ id: 'isolated-variable' as const }];
const NUMBER = [{ id: 'numeric-value' as const }];

type Mistakes = NonNullable<Extract<TableCell, { answer: Rational }>['mistakes']>;
const cell = (v: number | Rational, mistakes: Mistakes = []): TableCell => {
  const r = typeof v === 'number' ? Q.rat(v) : v;
  return { answer: r, answerLatex: L(tex(r)), ...(mistakes.length ? { mistakes } : {}) };
};
const dec = (r: Rational): string => String(Q.toNumber(r)).replace('.', '{,}');

/* ───────────── F7 ───────────── */

/** e^{ax+b} = c exakt lösen (Ergebnis mit ln). */
export const expEquationFnGen: Spec = {
  id: fnGen('exp-equation'),
  title: 'e-Gleichung exakt lösen',
  skills: [fnSkill('exp')],
  modes: ['scratchpad', 'blitz', 'gap-fill'],
  difficulties: ALL,
  provokes: [eqBug('ln-one-summand')],
  strategy: EQ_STRATEGY.exponential,
  makeCore(rng, d, mode) {
    const a = d <= 2 ? 1 : rng.pick([2, 3, 4, -1, -2]);
    const b = d <= 1 && mode !== 'gap-fill' ? 0 : nonZero(rng, -5, 5);
    const k = d >= 4 || (d <= 1 && rng.chance(0.5)) ? rng.int(2, 5) : 1;
    const c = rng.pick([2, 3, 4, 5, 6, 7, 10]);
    const exp = `${a === 1 ? '' : a === -1 ? '-' : a}x${plus(b)}`;
    return {
      start: parseLatex(`${k === 1 ? '' : `${k}`}e^{${exp}}=${k * c}`),
      instruction: 'Löse die Gleichung exakt (ln-Terme sind erlaubt).',
      targetForms: ISOLATED,
      domain: X,
    };
  },
  asks: {
    5: again((rng) => {
      const [x, k, a, c] = [nonZero(rng, -4, 4), rng.pick([1, 2, 3, -1, -2]), rng.int(2, 9), nonZero(rng, -9, 9)];
      const exp = line(k, -k * x);
      const findA = rng.chance(0.5);
      if (findA) {
        return askCore({
          instruction: `Die Gleichung ${tx(`a\\cdot e^{${exp}}${plus(c)}=${a + c}`)} hat die Lösung ${tx(`x=${x}`)}. Wie groß ist ${tx('a')}?`,
          find: [{ name: 'a', value: a, wrong: [[a + 2 * c, 'Beim Umstellen ist ein Vorzeichen verrutscht.', eqBug('move-without-sign')], [0, 'e⁰ ist 1, nicht 0.']] }],
          check: `a\\cdot e^{${k}\\cdot ${par(x)}${plus(-k * x)}}${plus(c)}=${a + c}`,
          hints: ['Setz die Lösung in den Exponenten ein.', `Der Exponent wird 0, und ${tx('e^0=1')}. Es bleibt ${tx(`a${plus(c)}=${a + c}`)}.`],
          solution: `${tx(`a${plus(c)}=${a + c}`)}, also ${tx(`a=${a}`)}.`,
        });
      }
      return askCore({
        instruction: `Für welche Zahl ${tx('b')} hat ${tx(`e^{${line(k, 0)}+b}=1`)} die Lösung ${tx(`x=${x}`)}?`,
        find: [{ name: 'b', value: -k * x, wrong: [[k * x, 'Der Exponent muss 0 ergeben, das Vorzeichen dreht sich also.', eqBug('move-without-sign')], [1 - k * x, 'Der Exponent muss 0 sein, nicht 1: e⁰ = 1.']] }],
        check: `${k}\\cdot ${par(x)}+b=0`,
        hints: ['Wann ergibt e hoch etwas genau 1?', `Der Exponent muss 0 sein: ${tx(`${k * x}+b=0`)}.`],
        solution: `${tx(`${k * x}+b=0`)}, also ${tx(`b=${-k * x}`)}.`,
      });
    }),
  },
};

interface Fact {
  readonly ok: boolean;
  readonly text: string;
  readonly why: string;
  readonly domain?: boolean;
}
/** Aussagen über eˣ und ln x: je Aufgabe eine richtige und drei falsche. */
const PROPERTY_FACTS: Readonly<Record<'exp' | 'ln', readonly Fact[]>> = {
  exp: [
    { ok: true, text: `Für jedes x ist ${m('f(x)>0')}.`, why: 'Der Graph liegt ganz über der x-Achse.' },
    { ok: true, text: `Der Graph geht durch ${m('(0\\mid 1)')}.`, why: 'Jede Zahl außer 0 hoch 0 ergibt 1.' },
    { ok: true, text: `Links nähert sich der Graph der Geraden ${m('y=0')}.`, why: 'Für sehr kleine x wird eˣ beliebig klein, aber nie 0.' },
    { ok: true, text: `Die Definitionsmenge ist ${m('\\mathbb{R}')}.`, why: 'In den Exponenten darf jede Zahl.' },
    { ok: true, text: `Die Wertemenge ist ${m(']0;\\infty[')}.`, why: 'Jede positive Zahl kommt vor, sonst keine.' },
    { ok: true, text: `Es gilt ${m('f(1)=e\\approx 2{,}718')}.`, why: 'e¹ ist einfach e.' },
    { ok: true, text: `Es gilt ${m('f(x+1)=e\\cdot f(x)')}.`, why: 'Ein Schritt nach rechts vervielfacht den Wert mit e.' },
    { ok: false, text: `Der Graph geht durch ${m('(0\\mid 0)')}.`, why: 'e⁰ ist 1, nicht 0.' },
    { ok: false, text: `Für negative x ist ${m('f(x)')} negativ.`, why: 'Ein negativer Exponent macht einen Bruch, keine negative Zahl.' },
    { ok: false, text: `Der Graph schneidet die x-Achse bei ${m('x=1')}.`, why: 'Das gilt für ln x. eˣ wird nie 0.' },
    { ok: false, text: `Die Definitionsmenge ist ${m(']0;\\infty[')}.`, why: 'Das ist die Wertemenge. Einsetzen darf man jede Zahl.', domain: true },
    { ok: false, text: `Die Wertemenge ist ${m('[0;\\infty[')}.`, why: 'Die 0 selbst wird nie erreicht.' },
    { ok: false, text: `Der Graph hat die senkrechte Asymptote ${m('x=0')}.`, why: 'Das gilt für ln x. eˣ ist auch bei 0 definiert.' },
    { ok: false, text: `Der Wert verdoppelt sich, wenn sich x verdoppelt.`, why: 'e²ˣ ist das Quadrat von eˣ, nicht das Doppelte.' },
    { ok: false, text: `Der Graph fällt von links nach rechts.`, why: 'e ist größer als 1, also wächst eˣ immer.' },
  ],
  ln: [
    { ok: true, text: `Die Definitionsmenge ist ${m(']0;\\infty[')}.`, why: 'Nur positive Zahlen sind eine Potenz von e.' },
    { ok: true, text: `Die Nullstelle ist ${m('x=1')}.`, why: 'e⁰ = 1, also ist ln 1 = 0.' },
    { ok: true, text: `Für ${m('0<x<1')} ist ${m('f(x)')} negativ.`, why: 'Zahlen unter 1 entstehen nur mit negativem Exponenten.' },
    { ok: true, text: `Die y-Achse ist senkrechte Asymptote.`, why: 'Nahe bei 0 fällt ln x beliebig tief.' },
    { ok: true, text: `Die Wertemenge ist ${m('\\mathbb{R}')}.`, why: 'Jede Zahl kommt als Exponent vor.' },
    { ok: true, text: `Es gilt ${m('f(e)=1')}.`, why: 'e¹ = e.' },
    { ok: true, text: `Der Graph wächst ohne Grenze, aber immer langsamer.`, why: 'Für den nächsten ganzen Wert braucht es jedes Mal das e-Fache.' },
    { ok: false, text: `Die Definitionsmenge ist ${m('[0;\\infty[')}.`, why: 'ln 0 gibt es nicht, die 0 gehört nicht dazu.', domain: true },
    { ok: false, text: `Die Definitionsmenge ist ${m('\\mathbb{R}')}.`, why: 'Für negative Zahlen und 0 gibt es keinen ln.', domain: true },
    { ok: false, text: `Der Graph geht durch ${m('(0\\mid 1)')}.`, why: 'Das gilt für eˣ. Bei 0 ist ln x nicht definiert.' },
    { ok: false, text: `Die Wertemenge ist ${m(']0;\\infty[')}.`, why: 'Zwischen 0 und 1 sind die Werte negativ.' },
    { ok: false, text: `Für große x nähert sich der Graph einer waagerechten Geraden.`, why: 'ln x wächst zwar langsam, aber über jede Grenze.' },
    { ok: false, text: `Es gilt ${m('f(0)=0')}.`, why: 'ln 0 ist nicht definiert. Die Nullstelle ist x = 1.', domain: true },
    { ok: false, text: `Es gilt ${m('f(2x)=2\\cdot f(x)')}.`, why: 'ln(2x) ist ln 2 + ln x. Der Faktor wird zum Summanden.' },
    { ok: false, text: `Der Graph hat die waagerechte Asymptote ${m('y=0')}.`, why: 'Das gilt für eˣ. Bei ln x ist die y-Achse die Asymptote.' },
  ],
};

/** Eigenschaften von e^x und ln x (Auswahl mit Graph). */
export const expPropertiesGen: Spec = {
  id: fnGen('exp-properties'),
  title: 'Eigenschaften von eˣ und ln x',
  skills: [fnSkill('exp')],
  modes: ['scratchpad'],
  difficulties: [1, 3],
  provokes: [fnBug('domain-forgotten')],
  strategy: [],
  makeCore(rng, d): TaskCore {
    const which = d >= 3 ? 'ln' : 'exp';
    const facts = PROPERTY_FACTS[which];
    const right = rng.pick(facts.filter((f) => f.ok));
    const wrong = shuffle(rng, facts.filter((f) => !f.ok)).slice(0, 3);
    return {
      ...choiceCore({
        instruction: `Schau dir den Graphen von ${m(which === 'exp' ? 'f(x)=e^{x}' : 'f(x)=\\ln x')} an.`,
        question: 'Welche Aussage stimmt?',
        options: shuffle(rng, [
          { text: right.text, correct: true, feedback: `Richtig. ${right.why}` },
          ...wrong.map((f) => ({ text: f.text, correct: false, feedback: f.why, ...(f.domain ? { bug: fnBug('domain-forgotten') } : {}) })),
        ]),
        explanation: 'eˣ und ln x sind Umkehrfunktionen: Ihre Graphen liegen spiegelbildlich zu y = x, D und W sind vertauscht.',
      }),
      plot: plot([{ latex: L('x'), tone: 'ghost', dashed: true }, which === 'exp' ? 'e^{x}' : '\\ln\\left(x\\right)'], [-4, 5], [-4, 5]),
    };
  },
};

/** Verschobene e-Funktion: Asymptote, Schnittpunkt mit der y-Achse, untere/obere Grenze. */
export const expTransformGen: Spec = {
  id: fnGen('exp-transform'),
  title: 'Verschobene e-Funktion',
  skills: [fnSkill('exp')],
  modes: ['scratchpad'],
  difficulties: [1, 2, 3, 5],
  provokes: [],
  strategy: [],
  makeCore(rng, d): TaskCore {
    const a = d <= 2 ? 1 : rng.pick([2, -1, -2, 3]);
    const c = d <= 1 ? 0 : d === 2 ? nonZero(rng, -3, 3) : rng.int(-2, 2);
    const dd = nonZero(rng, -4, 4);
    const body = `${a === 1 ? '' : a === -1 ? '-' : a}e^{${c === 0 ? 'x' : `x${plus(-c)}`}}${plus(dd)}`;
    // f(0) = a·e^{−c} + d ist nur für c = 0 eine ganze Zahl: dann fragen wir f(0), sonst f(c)
    const at = c;
    return {
      start: sym('f'),
      instruction: `Gegeben ist ${m(`f(x)=${body}`)}. Gib die waagerechte Asymptote ${m('y=\\ldots')}, den Funktionswert ${m(`f(${at})`)} und die Grenze der Wertemenge an.`,
      targetForms: [],
      domain: { variables: [] },
      plot: plot([{ latex: L('e^{x}'), tone: 'ghost' }, body], [-5, 5], [-6, 6], { asymptotes: [{ kind: 'h', at: dd }] }),
      table: {
        corner: L(''),
        colHeads: [L('\\text{Asymptote }y'), L(`f(${at})`), L(a > 0 ? 'W=]\\,?\\,;\\infty[' : 'W=]-\\infty;\\,?\\,[')],
        rowHeads: [L('\\text{Wert}')],
        cells: [[cell(dd, [{ value: Q.ZERO, text: 'Die Verschiebung nach oben/unten verschiebt auch die Asymptote: y = d.' }]), cell(a + dd), cell(dd)]],
        hints: ['eˣ nähert sich 0 – nach der Verschiebung um d nähert sich f der Geraden y = d.', `f(${at}): Der Exponent wird 0, und e⁰ = 1.`],
      },
    };
  },
  asks: {
    5: again((rng) => {
      const [a, dd] = [nonZero(rng, -5, 5), nonZero(rng, -6, 6)];
      if (a + dd === 0) return null;
      return askCore({
        instruction: `Der Graph von ${tx('f(x)=a\\cdot e^{x}+d')} hat die waagerechte Asymptote ${tx(`y=${dd}`)} und schneidet die y-Achse bei ${tx(String(a + dd))}. Wie groß sind ${tx('a')} und ${tx('d')}?`,
        find: [
          { name: 'a', value: a, wrong: [[a + dd, 'Das ist f(0). Davon gehört ein Teil zu d.']] },
          { name: 'd', value: dd, wrong: [[a + dd, 'Das ist der Schnittpunkt mit der y-Achse, nicht die Asymptote.']] },
        ],
        hints: ['Für sehr kleine x verschwindet der e-Teil. Was bleibt, ist die Asymptote.', `Bei x = 0 ist ${tx(`f(0)=a+d=${a + dd}`)}.`],
        solution: `${tx(`d=${dd}`)}, und ${tx(`a=${a + dd}-${par(dd)}=${a}`)}.`,
      });
    }),
  },
};

/* ───────────── F8 ───────────── */

/** Verdopplungszeit T gegeben → k = ln 2 / T aus e^{kT} = 2. */
export const growthRateGen: Spec = {
  id: fnGen('growth-rate'),
  title: 'Wachstumskonstante k bestimmen',
  skills: [fnSkill('growth')],
  modes: ['scratchpad', 'blitz', 'gap-fill'],
  difficulties: [1, 3, 4, 5],
  provokes: [fnBug('half-life-inverted')],
  strategy: EQ_STRATEGY.exponential,
  makeCore(rng, d) {
    const T = rng.int(2, 12);
    const a = rng.pick([50, 100, 200, 500]);
    // Stufe 1 Verdopplung, Stufe 3 Halbierung, Stufe 4 andere Faktoren
    const [z, n, word] = d <= 1 ? [2, 1, 'verdoppelt sich'] : d === 3 ? [1, 2, 'halbiert sich'] : rng.pick([[3, 1, 'verdreifacht sich'], [4, 1, 'vervierfacht sich'], [3, 2, 'wächst auf das Eineinhalbfache'], [1, 5, 'sinkt auf ein Fünftel'], [1, 10, 'sinkt auf ein Zehntel'], [5, 1, 'verfünffacht sich']] as const);
    const decay = z < n;
    const q = n === 1 ? String(z) : `\\frac{${z}}{${n}}`;
    const k = decay ? '-k' : 'k';
    return {
      start: parseLatex(`${a}\\cdot e^{${decay ? '-' : ''}${T}k}=${(a * z) / n}`),
      instruction: `Ein Bestand von ${a} ${word} alle ${T} Stunden. Bestimme k in ${m(`f(t)=${a}\\cdot e^{${k}t}`)} aus ${m(`f(${T})=${a}\\cdot ${q}`)} exakt.`.replace(/(wächst|sinkt)( auf [^.]*?) alle (\d+) Stunden\./, '$1 in $3 Stunden$2.'),
      targetForms: [{ id: 'isolated-variable', params: { variable: 'k' } }],
      domain: { variables: [{ name: 'k', set: 'R', role: 'unknown' }] },
    };
  },
  asks: {
    5(rng) {
      const [T, n] = [rng.int(2, 15), rng.int(2, 4)];
      const decay = rng.chance(0.5);
      const start = decay ? 2 ** n * rng.pick([5, 10, 20, 25]) : rng.pick([5, 10, 20, 25, 50]);
      const end = decay ? start / 2 ** n : start * 2 ** n;
      return askCore({
        instruction: `Ein Bestand ${decay ? 'zerfällt' : 'wächst'} nach ${tx(`f(t)=${start}\\cdot e^{${decay ? '-' : ''}\\frac{\\ln 2}{${T}}\\cdot t}`)} (t in Tagen). Wie groß ist die ${decay ? 'Halbwertszeit' : 'Verdopplungszeit'}, und nach wie vielen Tagen sind es ${end}?`,
        find: [
          { name: 'T', value: T, wrong: [[Q.rat(1, T), 'Umgedreht: k mal T ist ln 2.', fnBug('half-life-inverted')]] },
          { name: 't', value: n * T, wrong: [[2 ** n * T, `Der Bestand hat sich ${n}-mal ${decay ? 'halbiert' : 'verdoppelt'}, nicht ${2 ** n}-mal.`], [T, 'Das ist erst ein Schritt.']] },
        ],
        hints: [`Wann steht im Exponenten genau ${tx(`${decay ? '-' : ''}\\ln 2`)}?`, `Von ${start} bis ${end} ${decay ? 'halbiert' : 'verdoppelt'} sich der Bestand ${n}-mal.`],
        solution: `Nach ${tx(`T=${T}`)} Tagen steht im Exponenten ${tx(`${decay ? '-' : ''}\\ln 2`)}. Bis ${end} braucht es ${n} solche Schritte: ${tx(`${n}\\cdot ${T}=${n * T}`)} Tage.`,
      });
    },
  },
};

/** Bestand nach t Zeiteinheiten bei Faktor q pro Periode T: a · q^{t/T}. */
export const growthValueGen: Spec = {
  id: fnGen('growth-value'),
  title: 'Bestand nach t berechnen',
  skills: [fnSkill('growth')],
  modes: ['scratchpad', 'blitz', 'gap-fill'],
  difficulties: [1, 3, 5],
  provokes: [],
  strategy: [evaluateFn],
  makeCore(rng, d) {
    const T = rng.pick([2, 3, 4, 5]);
    const n = d <= 2 ? rng.int(1, 2) : rng.int(3, 4);
    const [q, a, word] = rng.pick([
      ['2', rng.pick([25, 50, 100]), 'verdoppelt sich'],
      ['\\frac{1}{2}', rng.pick([160, 320, 480, 640, 800]), 'halbiert sich'],
      ['3', rng.pick([2, 3, 5, 10]), 'verdreifacht sich'],
    ] as const);
    return {
      start: parseLatex(`${a}\\cdot ${q.startsWith('\\') ? `\\left(${q}\\right)` : q}^{\\frac{${n * T}}{${T}}}`),
      instruction: `Ein Bestand von ${a} ${word} alle ${T} Tage: ${m(`f(t)=${a}\\cdot ${q.startsWith('\\') ? `\\left(${q}\\right)` : q}^{\\frac{t}{${T}}}`)}. Berechne ${m(`f(${n * T})`)}.`,
      targetForms: NUMBER,
      domain: { variables: [] },
    };
  },
  asks: {
    5(rng) {
      const [T, n, back] = [rng.int(2, 9), rng.int(2, 4), rng.chance(0.5)];
      const q = rng.pick([2, 2, 3]);
      const a = rng.pick([5, 10, 20, 25]);
      const end = a * q ** n;
      const word = q === 2 ? 'verdoppelt' : 'verdreifacht';
      return askCore({
        instruction: back ? `Ein Bestand ${word} sich alle ${T} Tage. Nach ${n * T} Tagen sind es ${end}. Wie viele waren es am Anfang?` : `Ein Bestand von ${a} ${word} sich alle ${T} Tage. Nach wie vielen Tagen sind es ${end}?`,
        find: [
          back
            ? { name: 'a', value: a, wrong: [[Q.rat(end, q * n), `${n} Schritte heißt ${q} hoch ${n}, nicht ${q} mal ${n}.`], [Q.rat(end, q), 'Das ist nur ein Schritt zurück.']] }
            : { name: 't', value: n * T, wrong: [[n, `So viele Schritte sind es. Jeder dauert ${T} Tage.`], [T * q ** n, `Der Bestand hat sich ${n}-mal ${word}.`]] },
        ],
        hints: back ? [`In ${n * T} Tagen gibt es ${n} Schritte.`, `Der Bestand hat sich mit ${tx(`${q}^{${n}}=${q ** n}`)} vervielfacht.`] : [`Wievielmal so viel ist ${end} wie ${a}?`, `${tx(`${end}:${a}=${q ** n}=${q}^{${n}}`)}, also ${n} Schritte.`],
        solution: back ? `${tx(`${end}:${q ** n}=${a}`)}.` : `${n} Schritte zu je ${T} Tagen: ${tx(`${n}\\cdot ${T}=${n * T}`)}.`,
      });
    },
  },
};

/** Halbwertszeit aus k (Auswahl mit den typischen Verwechslungen). */
export const halfLifeGen: Spec = {
  id: fnGen('half-life'),
  title: 'Verdopplungs- und Halbwertszeit',
  skills: [fnSkill('growth')],
  modes: ['scratchpad'],
  difficulties: [2, 4],
  provokes: [fnBug('half-life-inverted'), fnBug('factor-k-confused')],
  tip: fnLaw('doubling-rule-70'),
  strategy: [],
  makeCore(rng, d): TaskCore {
    const decay = rng.chance(0.5);
    const k = rng.pick([Q.rat(1, 10), Q.rat(1, 5), Q.rat(1, 2), Q.rat(1, 20), Q.rat(1, 50), Q.rat(1, 100), Q.rat(1, 25), Q.rat(1, 4)]);
    const kt = dec(k);
    const word = decay ? 'Halbwertszeit' : 'Verdopplungszeit';
    const T = Q.div(Q.ONE, k)!; // ln2/k = (1/k)·ln 2
    const tL = `${Q.eq(T, Q.ONE) ? '' : tex(T)}\\ln 2`;
    const seventy = String(Number((0.7 / Q.toNumber(k)).toFixed(1))).replace('.', '{,}');
    const opts: ChoiceOption[] = [
      { text: m(`T=\\frac{\\ln 2}{${kt}}=${tL}\\approx ${seventy}`), correct: true, feedback: `Richtig: Aus e^{${decay ? '−' : ''}kT} = ${decay ? '½' : '2'} folgt kT = ln 2. Faustregel: 70 geteilt durch k in Prozent.` },
      { text: m(`T=\\frac{${kt}}{\\ln 2}`), correct: false, feedback: 'Umgedreht: k·T = ln 2, also T = ln 2 / k. Je schneller das Wachstum, desto kürzer T.', bug: fnBug('half-life-inverted') },
      { text: m(`T=\\frac{2}{${kt}}=${tex(Q.mul(Q.rat(2), T))}`), correct: false, feedback: 'Nicht die 2 selbst, sondern ihr Logarithmus: e^{kT} = 2 ⇔ kT = ln 2.', bug: fnBug('factor-k-confused') },
      { text: m(`T=\\frac{1}{2}\\cdot ${kt}`), correct: false, feedback: 'Die Hälfte von k ist keine Zeit. Ansatz: e^{kT} = 2 nach T auflösen.' },
    ];
    return choiceCore({
      instruction: `${decay ? 'Ein radioaktiver Stoff zerfällt' : 'Eine Kultur wächst'} nach ${m(`f(t)=f_0\\cdot e^{${decay ? '-' : ''}${kt}\\,t}`)} (t in Jahren). Wie groß ist die ${word}?`,
      options: shuffle(rng, d <= 1 ? opts.slice(0, 3) : opts),
      explanation: `${word}: e^{kT} = 2 bzw. e^{−kT} = ½ ⇒ T = ln 2 / k ≈ 0,7 / k.`,
    });
  },
  asks: {
    4(rng) {
      const [p, T] = rng.pick([[1, 70], [2, 35], [5, 14], [7, 10], [10, 7], [3.5, 20], [1.4, 50], [2.8, 25], [14, 5], [0.7, 100]] as const);
      const back = rng.chance(0.5);
      const what = rng.pick(['Ein Sparguthaben wächst', 'Der Stromverbrauch wächst', 'Die Zahl der Nutzer wächst', 'Die Bevölkerung wächst']);
      return askCore({
        instruction: back ? `Faustregel mit der 70: ${what} so, dass es sich ungefähr alle ${T} Jahre verdoppelt. Wie viel Prozent Wachstum pro Jahr sind das etwa?`.replace('dass es sich', what.startsWith('Ein') ? 'dass es sich' : what.startsWith('Der') ? 'dass er sich' : 'dass sie sich') : `Faustregel mit der 70: ${what} um ${tx(dn(p))} % pro Jahr. Nach etwa wie vielen Jahren hat sich der Wert verdoppelt?`,
        find: [back ? { name: 'p', value: p, wrong: [[Math.round(1000 / T) / 10, 'Die 70 kommt von ln 2 ≈ 0,7, nicht von 100.']] } : { name: 'T', value: T, wrong: [[Math.round(1000 / p) / 10, 'So lange dauert es ohne Zinseszins. Mit ihm geht es schneller, deshalb 70 statt 100.'], [Math.round(500 / p) / 10, 'Die Faustregel rechnet mit 70, nicht mit 50.']] }],
        decimal: true,
        hints: ['Verdopplungszeit mal Prozentsatz ergibt ungefähr 70.', `${tx(back ? `70:${T}` : `70:${dn(p)}`)}.`],
        solution: `${tx(back ? `70:${T}=${dn(p)}` : `70:${dn(p)}=${T}`)}. Dahinter steckt ${tx('\\ln 2\\approx 0{,}7')}.`,
      });
    },
  },
};

/** Wachstumsfaktor q → k = ln q (Auswahl: Verwechslung q und k). */
export const factorToKGen: Spec = {
  id: fnGen('factor-to-k'),
  title: 'Prozent, Faktor und k',
  skills: [fnSkill('growth')],
  modes: ['scratchpad'],
  difficulties: [2, 4],
  provokes: [fnBug('factor-k-confused')],
  strategy: [],
  makeCore(rng): TaskCore {
    const [p, q] = rng.pick([
      [10, '1{,}1'],
      [20, '1{,}2'],
      [-10, '0{,}9'],
      [5, '1{,}05'],
      [-20, '0{,}8'],
      [3, '1{,}03'],
      [-5, '0{,}95'],
      [8, '1{,}08'],
      [-15, '0{,}85'],
      [25, '1{,}25'],
    ] as const);
    const a = rng.pick([100, 200, 500, 1000]);
    return choiceCore({
      instruction: `Ein Bestand von ${a} ${p > 0 ? 'wächst' : 'nimmt'} jährlich um ${Math.abs(p)} %${p > 0 ? '' : ' ab'}.`,
      question: 'Welcher Term beschreibt den Bestand nach t Jahren?',
      options: shuffle(rng, [
        { text: m(`f(t)=${a}\\cdot e^{\\ln(${q})\\cdot t}`), correct: true, feedback: `Richtig: Faktor q = ${q.replace('{,}', ',')} pro Jahr, also k = ln q. Gleichwertig: ${a} · ${q.replace('{,}', ',')}ᵗ.` },
        { text: m(`f(t)=${a}\\cdot e^{${q}t}`), correct: false, feedback: 'Im Exponenten der e-Funktion steht k = ln q, nicht der Faktor q.', bug: fnBug('factor-k-confused') },
        { text: m(`f(t)=${a}\\cdot ${Math.abs(p)}^{t}`), correct: false, feedback: `Der Faktor ist 1 ${p > 0 ? '+' : '−'} ${String(Math.abs(p) / 100).replace('.', ',')} = ${q.replace('{,}', ',')}, nicht die Prozentzahl.` },
        { text: m(`f(t)=${a}${p > 0 ? '+' : '-'}${(a * Math.abs(p)) / 100}\\cdot t`), correct: false, feedback: 'Das wäre lineares Wachstum – bei Prozent pro Jahr wächst der Bestand jedes Jahr um denselben Faktor.' },
      ]),
      explanation: 'Wachstum um p % pro Zeiteinheit: q = 1 + p/100, f(t) = a·qᵗ = a·e^{(ln q)·t}.',
    });
  },
  asks: {
    4(rng) {
      const p = rng.pick([2, 3, 5, 7, 10, 12, 15, 20, 25, 30, 50, -2, -3, -5, -8, -10, -15, -20, -25, -30, -40]);
      const q = Math.round(100 + p) / 100;
      if (rng.chance(0.6)) {
        const a = rng.pick([50, 100, 200, 800]);
        return askCore({
          instruction: `Ein Bestand folgt ${tx(`f(t)=${a}\\cdot ${dn(q)}^{t}`)} (t in Jahren). Um wie viel Prozent ändert er sich jedes Jahr? Eine Abnahme ist negativ.`,
          find: [{ name: 'p', value: p, wrong: [[q * 100, 'Das ist der Anteil, der nach einem Jahr da ist. Gefragt ist die Änderung.'], [-p, 'Das Vorzeichen: Ein Faktor über 1 heißt Wachstum, unter 1 Abnahme.']] }],
          decimal: true,
          hints: [`Nach einem Jahr sind ${tx(dn(q * 100))} % da.`, `Vergleiche mit 100 %: ${tx(`${dn(q * 100)}-100`)}.`],
          solution: `${tx(`${dn(q * 100)}-100=${p}`)} Prozent pro Jahr.`,
        });
      }
      const r = rng.pick([10, 20, 50, -10, -20, -50]);
      const s = rng.pick([10, 20, 50, -10, -20, -50]);
      const total = Math.round(((100 + r) * (100 + s)) / 100 - 100);
      const word = (x: number) => `${x > 0 ? 'steigt' : 'sinkt'} um ${Math.abs(x)} %`;
      return askCore({
        instruction: `Ein Preis ${word(r)} und ${word(s)} im Jahr danach. Um wie viel Prozent hat er sich insgesamt geändert? Eine Abnahme ist negativ.`,
        find: [{ name: 'p', value: total, wrong: [[r + s, 'Prozente darf man nicht addieren: Der zweite Prozentsatz bezieht sich auf den neuen Preis.', fnBug('factor-k-confused')]] }],
        hints: ['Rechne mit Faktoren statt mit Prozenten.', `${tx(`${dn((100 + r) / 100)}\\cdot ${dn((100 + s) / 100)}=${dn(((100 + r) * (100 + s)) / 1e4)}`)}.`],
        solution: `Der Faktor ist ${tx(dn(((100 + r) * (100 + s)) / 1e4))}, das sind ${tx(String(total))} Prozent.`,
      });
    },
  },
};

/* ───────────── F9 ───────────── */

/** f(t) = S − (S − f₀)·e^{−kt}: S, f(0) und k ablesen. */
export const boundedParamsGen: Spec = {
  id: fnGen('bounded-params'),
  title: 'Beschränktes Wachstum: Parameter',
  skills: [fnSkill('bounded-growth')],
  modes: ['scratchpad'],
  difficulties: [1, 3, 5],
  provokes: [],
  strategy: [],
  makeCore(rng, d): TaskCore {
    // Stufe 3: Abkühlung, der Anfangswert liegt über der Schranke, und ohne Graph
    const cool = d >= 3;
    const S = cool ? rng.pick([5, 15, 18, 20, 22, 25]) : rng.pick([20, 50, 80, 100]);
    const f0 = cool ? S + rng.pick([20, 30, 40, 50, 60, 70]) : rng.pick([0, 5, 10, 20].filter((v) => v < S));
    const k = rng.pick([Q.rat(1, 10), Q.rat(1, 5), Q.rat(1, 2), Q.rat(1, 20)]);
    const gap = Math.abs(S - f0);
    const curve = (v: string) => `${S}${cool ? '+' : '-'}${gap}\\cdot e^{-${dec(k)}${v}}`;
    const body = curve('t');
    return {
      start: sym('S'),
      instruction: `${cool ? 'Ein heißes Werkstück kühlt ab' : 'Ein kaltes Getränk erwärmt sich im Raum'} nach ${m(`f(t)=${body}`)} (t in Minuten, f in °C). Lies die Schranke S, den Anfangswert f(0) und k ab.`,
      targetForms: [],
      domain: { variables: [] },
      ...(cool ? {} : { plot: plot([curve('x')], [-1, 30], [-5, S + 10], { asymptotes: [{ kind: 'h', at: S }] }) }),
      table: {
        corner: L(''),
        colHeads: [L('S'), L('f(0)'), L('k')],
        rowHeads: [L('\\text{Wert}')],
        cells: [[cell(S, [{ value: Q.rat(gap), text: `${gap} ist der Abstand zur Schranke am Anfang, nicht die Schranke selbst.` }]), cell(f0, [{ value: Q.rat(gap), text: `Bei t = 0 ist e⁰ = 1. Es bleibt ${S} ${cool ? '+' : '−'} ${gap}.` }]), cell(k, [{ value: Q.neg(k), text: 'Das Minus steht schon in der Formel, k selbst ist positiv.' }])]],
        hints: ['Für t → ∞ verschwindet der e-Term. Was übrig bleibt, ist die Schranke S.', 'f(0): e⁰ = 1 einsetzen.'],
      },
    };
  },
  asks: {
    5: again((rng) => {
      // Ohne Formel: Der Abstand zur Schranke schrumpft in gleichen Zeiten um denselben Faktor
      const [S, gap] = [rng.pick([4, 18, 20, 22, 25]), rng.pick([32, 36, 45, 48, 54, 64, 72, 80])];
      const q = rng.pick([Q.rat(1, 2), Q.rat(3, 4), Q.rat(1, 4), Q.rat(2, 3), Q.rat(1, 3)]);
      const t = rng.pick([3, 4, 5, 6, 8, 10]);
      const [one, two] = [Q.mul(Q.rat(gap), q), Q.mul(Q.rat(gap), Q.mul(q, q))];
      if (one.den !== 1 || two.den !== 1) return null;
      const [start, after, later] = [S + gap, S + one.num, S + two.num];
      return askCore({
        instruction: `Ein heißes Werkstück mit ${start} °C liegt in einem ${S} °C kalten Raum. Nach ${t} Minuten hat es noch ${after} °C. Auf welchen Bruchteil ${tx('q')} ist der Abstand zur Raumtemperatur geschrumpft, und wie warm (${tx('T')}) ist das Werkstück nach ${2 * t} Minuten?`,
        find: [
          { name: 'q', value: q, wrong: [[Q.rat(after, start), 'Es schrumpft nicht die Temperatur selbst, sondern ihr Abstand zur Raumtemperatur.'], [Q.sub(Q.ONE, q), 'Das ist der Teil, der verschwunden ist.']] },
          { name: 'T', value: later, wrong: [[2 * after - start, `In den nächsten ${t} Minuten sinkt die Temperatur weniger, denn der Abstand ist schon kleiner.`], [two.num, 'Das ist der Abstand zum Raum. Die Raumtemperatur kommt noch dazu.']] },
        ],
        hints: ['Zieh überall die Raumtemperatur ab und schau nur auf den Abstand.', `Am Anfang ${gap}, nach ${t} Minuten ${one.num}. In den nächsten ${t} Minuten wirkt derselbe Faktor noch einmal.`],
        solution: `${tx(`q=\\frac{${one.num}}{${gap}}=\\frac{${q.num}}{${q.den}}`)}. Abstand nach ${2 * t} Minuten: ${tx(`${one.num}\\cdot \\frac{${q.num}}{${q.den}}=${two.num}`)}, also ${tx(`T=${S}+${two.num}=${later}`)}.`,
      });
    }),
  },
};

/** Modell wählen: exponentiell, beschränkt oder logistisch (Graphen als Optionen). */
export const chooseModelGen: Spec = {
  id: fnGen('choose-model'),
  title: 'Wachstumsmodell wählen',
  skills: [fnSkill('bounded-growth')],
  modes: ['scratchpad'],
  difficulties: [1, 3],
  provokes: [],
  strategy: [],
  makeCore(rng, d): TaskCore {
    const S = 8;
    const models = {
      exp: { latex: '0{,}5\\cdot e^{0{,}5x}', name: 'exponentiell' },
      bounded: { latex: '8-7\\cdot e^{-0{,}5x}', name: 'beschränkt' },
      logistic: { latex: '\\frac{8}{1+15\\cdot e^{-x}}', name: 'logistisch' },
      linear: { latex: '1+0{,}8x', name: 'linear' },
    } as const;
    const story = rng.pick([
      { key: 'logistic', text: 'Eine Nachricht verbreitet sich in einer Schule: anfangs langsam, dann immer schneller, bis fast alle sie kennen.' },
      { key: 'bounded', text: 'Ein kalter Saft erwärmt sich auf Zimmertemperatur: anfangs schnell, dann immer langsamer.' },
      { key: 'exp', text: 'Bakterien verdoppeln sich in gleichen Zeitabständen, ohne dass Platz oder Nahrung knapp werden.' },
      { key: 'exp', text: 'Ein Guthaben wird jedes Jahr mit demselben Zinssatz verzinst, die Zinsen bleiben auf dem Konto.' },
      { key: 'exp', text: 'Von einer Meldung erzählt jede Person jeden Tag zwei weiteren, die sie noch nicht kennen. Es gibt noch sehr viele Unwissende.' },
      { key: 'linear', text: 'Ein Tank wird mit einem Schlauch gefüllt, aus dem jede Minute gleich viel Wasser fließt.' },
      { key: 'linear', text: 'Ein Zug fährt mit gleichbleibender Geschwindigkeit. Betrachtet wird der zurückgelegte Weg.' },
      { key: 'linear', text: 'Ein Taxi kostet eine Grundgebühr und für jeden Kilometer denselben Betrag.' },
      { key: 'bounded', text: 'Ein Kondensator wird über einen Widerstand geladen: Je näher er der Endspannung kommt, desto langsamer lädt er.' },
      { key: 'bounded', text: 'Ein Lehrling wird mit jeder Woche schneller, aber die Verbesserung wird immer kleiner, weil es eine Höchstleistung gibt.' },
      { key: 'logistic', text: 'In einem Teich vermehren sich Fische erst fast ungehindert, dann bremst der knappe Platz, bis die Zahl kaum noch steigt.' },
      { key: 'logistic', text: 'Ein neues Gerät kaufen zuerst wenige, dann sehr viele, und am Ende hat es fast jeder, der eines will.' },
    ] as const);
    const box: readonly [number, number] = [0, 10];
    const fb: Record<string, string> = {
      exp: 'Exponentiell wächst ohne Grenze immer schneller – passt nur, wenn nichts knapp wird.',
      bounded: 'Beschränktes Wachstum startet am schnellsten und wird dann langsamer – die Zunahme ist proportional zum Abstand zur Schranke.',
      logistic: 'Logistisch: S-Kurve – erst fast exponentiell, ab der halben Schranke gebremst.',
      linear: 'Linear wächst in gleichen Zeiten um gleich viel – keine Beschleunigung, keine Schranke.',
    };
    if (d >= 3) {
      // Stufe 3: dieselbe Entscheidung an den Termen
      const a = rng.int(2, 9);
      const terms: Record<keyof typeof models, string> = {
        exp: `f(t)=${a}\\cdot e^{0{,}2t}`,
        bounded: `f(t)=${10 * a}-${9 * a}\\cdot e^{-0{,}2t}`,
        logistic: `f(t)=\\frac{${10 * a}}{1+9\\cdot e^{-0{,}2t}}`,
        linear: `f(t)=${a}+0{,}2t`,
      };
      return choiceCore({
        instruction: story.text,
        question: 'Welcher Term passt zu diesem Vorgang?',
        options: shuffle(rng, (Object.keys(models) as (keyof typeof models)[]).map((key) => ({ text: m(terms[key]), correct: key === story.key, feedback: (key === story.key ? 'Richtig. ' : '') + fb[key]! }))),
        explanation: 'Am Term: t im Exponenten ohne Schranke heißt exponentiell. Eine feste Zahl minus e-Term heißt beschränkt. Eine feste Zahl geteilt durch 1 plus e-Term heißt logistisch.',
      });
    }
    const opts = shuffle(
      rng,
      (Object.keys(models) as (keyof typeof models)[]).map((key) => ({
        text: '',
        correct: key === story.key,
        feedback: (key === story.key ? 'Richtig. ' : '') + fb[key]!,
        plot: plot([models[key].latex], box, [0, S + 2], key === 'bounded' || key === 'logistic' ? { asymptotes: [{ kind: 'h' as const, at: S }] } : {}),
      })),
    ).map((o, i) => ({ ...o, text: `Graph ${'ABCD'[i]}` }));
    return choiceCore({
      instruction: story.text,
      question: 'Welcher Graph passt zu diesem Vorgang?',
      options: opts,
      explanation: 'Exponentiell: f′ ∝ f. Beschränkt: f′ ∝ S − f. Logistisch: f′ ∝ f·(S − f).',
    });
  },
};

/* ───────────── F13 ───────────── */

/** cosh(ln a), sinh(ln a) exakt: über e-Terme. */
export const hyperbolicValueGen: Spec = {
  id: fnGen('hyperbolic-value'),
  title: 'sinh und cosh exakt',
  skills: [fnSkill('hyperbolic')],
  modes: ['scratchpad', 'blitz', 'gap-fill', 'bug-hunt'],
  difficulties: [1, 3, 4, 5],
  provokes: [],
  strategy: [hyperbolicDef, expOfLn, combineConstants, evaluateFn],
  makeCore(rng, d) {
    const f = rng.pick(['\\cosh', '\\sinh'] as const);
    const a = rng.int(2, d <= 1 ? 6 : 8);
    // Stufe 3: mit Faktor und einer Zahl dazu, Stufe 4: cosh und sinh zusammen
    const k = d >= 3 ? rng.pick([2, 3, 4]) : 1;
    const one = `${k === 1 ? '' : `${k}\\cdot `}${f}\\left(\\ln ${a}\\right)`;
    const other = f === '\\cosh' ? '\\sinh' : '\\cosh';
    const latex = d <= 1 ? one : d === 3 ? `${one}${plus(nonZero(rng, -5, 5))}` : `${one}${rng.chance(0.5) ? '+' : '-'}${other}\\left(\\ln ${a}\\right)`;
    return {
      start: parseLatex(latex),
      instruction: `Berechne exakt. Schreibe ${m(f)}${d >= 4 ? ` und ${m(other)}` : ''} dazu mit e-Termen.`,
      targetForms: NUMBER,
      domain: { variables: [] },
    };
  },
  asks: {
    5: again((rng) => {
      const [a, b] = [rng.int(2, 7), rng.int(1, 4)];
      if (a <= b || Q.rat(a, b).den !== b) return null;
      const v = Q.rat(a, b);
      const inv = Q.rat(b, a);
      const [c, s] = [Q.div(Q.add(v, inv), Q.rat(2))!, Q.div(Q.sub(v, inv), Q.rat(2))!];
            const fromCosh = rng.chance(0.5);
      return askCore({
        instruction: `Es gilt ${tx(fromCosh ? `\\cosh x=${tn(c)}` : `\\sinh x=${tn(s)}`)} und ${tx('x>0')}. Wie groß ist ${tx(fromCosh ? '\\sinh x' : '\\cosh x')}, und wie groß ist ${tx('e^{x}')}?`,
        find: [
          { name: fromCosh ? '\\sinh x' : '\\cosh x', value: fromCosh ? s : c, wrong: [[Q.neg(fromCosh ? s : c), fromCosh ? 'Für x > 0 ist sinh x positiv.' : 'cosh x ist nie negativ.']] },
          { name: 'e^{x}', value: v, wrong: [[inv, 'Das ist e hoch −x. Für x > 0 ist e hoch x größer als 1.'], [Q.sub(c, s), 'Die Differenz ist e hoch −x, gesucht ist die Summe.']] },
        ],
        hints: [`Es gilt ${tx('\\cosh^2 x-\\sinh^2 x=1')}. Damit findest du den fehlenden Wert.`, `Addiere die beiden Definitionen: ${tx('\\cosh x+\\sinh x=e^{x}')}.`],
        solution: `${tx(`${fromCosh ? '\\sinh x' : '\\cosh x'}=${tn(fromCosh ? s : c)}`)}, und ${tx(`e^{x}=${tn(c)}+${tn(s)}=${tn(v)}`)}.`,
      });
    }),
  },
};

/** Identität cosh² − sinh² = 1 und ihre Folgen (Auswahl). */
export const hyperbolicIdentityGen: Spec = {
  id: fnGen('hyperbolic-identity'),
  title: 'Identitäten der Hyperbelfunktionen',
  skills: [fnSkill('hyperbolic')],
  modes: ['scratchpad'],
  difficulties: [2, 4],
  provokes: [fnBug('cosh-trig-identity')],
  strategy: [],
  makeCore(rng, d): TaskCore {
    const [p, q, r] = rng.pick([[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17], [7, 24, 25], [24, 7, 25], [20, 21, 29], [21, 20, 29], [9, 40, 41]] as const);
    const [s, c] = [Q.rat(p, q), Q.rat(r, q)];
    if (d >= 4) {
      // Stufe 4: aus cosh das sinh bestimmen, das Vorzeichen entscheidet x
      const neg = rng.chance(0.5);
      const right = neg ? `-${tex(s)}` : tex(s);
      return choiceCore({
        instruction: `Es gilt ${m(`\\cosh x=${tex(c)}`)} und ${m(neg ? 'x<0' : 'x>0')}.`,
        question: `Wie groß ist ${m('\\sinh x')}?`,
        options: shuffle(rng, [
          { text: m(`\\sinh x=${right}`), correct: true, feedback: `Richtig: sinh²x = cosh²x − 1, und sinh x hat dasselbe Vorzeichen wie x.` },
          { text: m(`\\sinh x=${neg ? tex(s) : `-${tex(s)}`}`), correct: false, feedback: `Der Betrag stimmt. Für ${neg ? 'negative' : 'positive'} x ist sinh x ${neg ? 'negativ' : 'positiv'}.` },
          { text: m(`\\sinh x=${neg ? '-' : ''}\\frac{\\sqrt{${r * r + q * q}}}{${q}}`), correct: false, feedback: 'Das wäre sinh² = cosh² + 1. Richtig ist cosh² − sinh² = 1, also sinh² = cosh² − 1.', bug: fnBug('cosh-trig-identity') },
          { text: m(`\\sinh x=${neg ? '-' : ''}${tex(Q.sub(c, Q.ONE))}`), correct: false, feedback: 'Die Identität gilt für die Quadrate, nicht für die Werte selbst.' },
        ]),
        explanation: 'cosh²x − sinh²x = 1. Nach sinh aufgelöst entstehen zwei Vorzeichen, das von x entscheidet.',
      });
    }
    const wrong = q > p ? `\\frac{\\sqrt{${q * q - p * p}}}{${q}}` : tex(Q.sub(s, Q.ONE));
    return choiceCore({
      instruction: `Es gilt ${m(`\\sinh x=${tex(s)}`)}.`,
      question: `Wie groß ist ${m('\\cosh x')}?`,
      options: shuffle(rng, [
        { text: m(`\\cosh x=${tex(c)}`), correct: true, feedback: `Richtig: cosh²x = 1 + sinh²x, und cosh x ist immer positiv.` },
        { text: m(`\\cosh x=${wrong}`), correct: false, feedback: 'Das wäre cosh² + sinh² = 1 wie am Kreis. Bei Hyperbelfunktionen steht ein Minus: cosh² − sinh² = 1.', bug: fnBug('cosh-trig-identity') },
        { text: m(`\\cosh x=-${tex(c)}`), correct: false, feedback: 'cosh x ist immer mindestens 1, also nie negativ.' },
        { text: m(`\\cosh x=${tex(Q.add(Q.ONE, s))}`), correct: false, feedback: 'Die Identität gilt für die Quadrate: cosh² = 1 + sinh².' },
      ]),
      explanation: 'cosh²x − sinh²x = 1 folgt direkt aus den e-Termen: ¼(eˣ + e⁻ˣ)² − ¼(eˣ − e⁻ˣ)² = ¼·4 = 1.',
    });
  },
};

export const GROWTH_GENERATORS: readonly Spec[] = [
  expEquationFnGen,
  expPropertiesGen,
  expTransformGen,
  growthRateGen,
  growthValueGen,
  halfLifeGen,
  factorToKGen,
  boundedParamsGen,
  chooseModelGen,
  hyperbolicValueGen,
  hyperbolicIdentityGen,
];

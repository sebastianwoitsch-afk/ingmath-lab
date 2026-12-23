/** Generatoren F12 Rationale Funktionen, F15 Injektiv/surjektiv/bijektiv, F17 Grenzwerte, F18 Stetigkeit, F19 ε-δ. */
import { parseLatex } from '@core/cas/adapter/latex-parser';
import { choiceCore, shuffle } from '@core/learning/generator/choice';
import type { TableCell, TaskCore } from '@core/learning/types';
import { sym } from '@core/math/ast';
import * as Q from '@core/math/rational';
import type { Rational } from '@core/math/types';
import { EQ_STRATEGY } from '../../equations/rules';
import { fnBug, fnGen, fnLaw, fnSkill } from '../ids';
import { cancelFactor, evaluateFn, rationalDivide } from '../rules';
import { ALL, L, m, nonZero, plot, plus, shifted, tex, type Spec } from './common';

type Mistakes = NonNullable<Extract<TableCell, { answer: Rational }>['mistakes']>;
const cell = (v: number | Rational, mistakes: Mistakes = []): TableCell => {
  const r = typeof v === 'number' ? Q.rat(v) : v;
  return { answer: r, answerLatex: L(tex(r)), ...(mistakes.length ? { mistakes } : {}) };
};
const inf = (s: 1 | -1, mistakes: Mistakes = []): TableCell => ({ answer: Q.ZERO, answerLatex: L(s > 0 ? '+\\infty' : '-\\infty'), infinite: s, ...(mistakes.length ? { mistakes } : {}) });
const yesNo = (v: boolean, text: string): TableCell => cell(v ? 1 : 0, [{ value: Q.rat(v ? 0 : 1), text }]);

/** Zwei verschiedene ganze Zahlen aus [lo; hi] ohne die verbotenen. */
function distinct(rng: { int(a: number, b: number): number }, n: number, lo: number, hi: number, avoid: number[] = []): number[] {
  const out: number[] = [];
  while (out.length < n) {
    const v = rng.int(lo, hi);
    if (!out.includes(v) && !avoid.includes(v)) out.push(v);
  }
  return out;
}

/* ───────────── F12 ───────────── */

/** (x − a)(x − b) / ((x − a)(x − c)): hebbare Lücke a, Pol c, Nullstelle b, waagerechte Asymptote. */
export const rationalGapsGen: Spec = {
  id: fnGen('rational-gaps'),
  title: 'Pol oder hebbare Lücke',
  skills: [fnSkill('rational')],
  modes: ['scratchpad'],
  difficulties: ALL,
  provokes: [fnBug('removable-as-pole')],
  tip: fnLaw('asymptote-shortcut'),
  strategy: [],
  makeCore(rng, d): TaskCore {
    const [a, b, c] = distinct(rng, 3, -4, 4) as [number, number, number];
    const k = d <= 2 ? 1 : rng.pick([2, 3, -1]);
    const num = `${k === 1 ? '' : k === -1 ? '-' : k}${shifted(a)}${shifted(b)}`;
    const den = `${shifted(a)}${shifted(c)}`;
    const body = `\\frac{${num}}{${den}}`;
    return {
      start: sym('f'),
      instruction: `Untersuche ${m(`f(x)=${body}`)}: Gib die hebbare Lücke ${m('x_L')}, den Pol ${m('x_P')}, die Nullstelle ${m('x_N')} und die waagerechte Asymptote ${m('y=y_A')} an.`,
      targetForms: [],
      domain: { variables: [] },
      plot: plot([`\\frac{${k}\\left(x${plus(-b)}\\right)}{x${plus(-c)}}`], [-6, 6], [-8, 8], { asymptotes: [{ kind: 'v', at: c }, { kind: 'h', at: k }] }),
      table: {
        corner: L(''),
        colHeads: [L('x_L'), L('x_P'), L('x_N'), L('y_A')],
        rowHeads: [L('\\text{Wert}')],
        cells: [
          [
            cell(a, [{ value: Q.rat(c), text: 'Der Faktor, der sich NICHT kürzt, gibt den Pol – die Lücke ist dort, wo sich (x − a) wegkürzt.', bug: fnBug('removable-as-pole') }]),
            cell(c, [{ value: Q.rat(a), text: `(x ${plus(-a)}) kürzt sich weg: x = ${a} ist nur eine hebbare Lücke, kein Pol.`, bug: fnBug('removable-as-pole') }]),
            cell(b, [{ value: Q.rat(a), text: `x = ${a} gehört nicht zu D – dort kann keine Nullstelle sein.` }]),
            cell(k, [{ value: Q.ZERO, text: 'Zähler- und Nennergrad sind gleich: Asymptote y = Quotient der Leitkoeffizienten.', bug: fnBug('horizontal-asymptote-degree') }]),
          ],
        ],
        hints: ['Erst D bestimmen (Nenner = 0), dann gemeinsame Faktoren kürzen.', 'Kürzbarer Faktor → hebbare Lücke; verbleibender Nennerfaktor → Pol; Zählerfaktor → Nullstelle. Gleiche Grade → y = Leitkoeffizient oben / unten.'],
      },
    };
  },
};

/** Waagerechte Asymptote aus dem Gradvergleich (Auswahl). */
export const asymptoteDegreeGen: Spec = {
  id: fnGen('asymptote-degree'),
  title: 'Asymptote am Gradvergleich',
  skills: [fnSkill('rational')],
  modes: ['scratchpad'],
  difficulties: ALL,
  provokes: [fnBug('horizontal-asymptote-degree')],
  tip: fnLaw('asymptote-shortcut'),
  strategy: [],
  makeCore(rng): TaskCore {
    const kind = rng.pick(['equal', 'less', 'greater'] as const);
    const a = rng.pick([2, 3, 4, -2]);
    const b = rng.pick([1, 2]);
    const c = nonZero(rng, -5, 5);
    const lead = Q.rat(a, b);
    const body =
      kind === 'equal' ? `\\frac{${a}x^2${plus(c)}}{${b === 1 ? '' : b}x^2-4}` : kind === 'less' ? `\\frac{${a}x${plus(c)}}{${b === 1 ? '' : b}x^2+1}` : `\\frac{${a}x^2${plus(c)}}{${b === 1 ? '' : b}x+1}`;
    const right = kind === 'equal' ? `y=${tex(lead)}` : kind === 'less' ? 'y=0' : 'keine waagerechte, sondern eine schiefe Asymptote';
    const opts = [
      { key: 'equal', text: `y=${tex(lead)}` },
      { key: 'less', text: 'y=0' },
      { key: 'greater', text: 'keine waagerechte, sondern eine schiefe Asymptote' },
      { key: 'x', text: `y=${a}` },
    ];
    const seen = new Set<string>();
    return choiceCore({
      instruction: `Welche Asymptote hat ${m(`f(x)=${body}`)} für ${m('x\\to\\pm\\infty')}?`,
      options: shuffle(
        rng,
        opts
          .filter((o) => (seen.has(o.text) ? false : (seen.add(o.text), true)))
          .map((o) => {
            const correct = o.text === right;
            const isMath = o.text.startsWith('y');
            return {
              text: isMath ? m(o.text) : o.text,
              correct,
              feedback: correct
                ? 'Richtig – am Gradvergleich abgelesen, ohne Polynomdivision.'
                : kind === 'equal'
                  ? 'Gleicher Grad: y = Leitkoeffizient des Zählers durch Leitkoeffizient des Nenners.'
                  : kind === 'less'
                    ? 'Zählergrad kleiner als Nennergrad: Der Bruch geht gegen 0, also y = 0.'
                    : 'Zählergrad um 1 größer: f wächst ohne Grenze wie eine Gerade – die schiefe Asymptote liefert die Polynomdivision.',
              ...(correct ? {} : { bug: fnBug('horizontal-asymptote-degree') }),
            };
          }),
      ),
      explanation: 'Gradvergleich: Zähler < Nenner → y = 0; gleich → y = aₙ/bₙ; Zähler = Nenner + 1 → schiefe Asymptote (Polynomdivision).',
    });
  },
};

/** Schiefe Asymptote per Polynomdivision. */
export const obliqueAsymptoteGen: Spec = {
  id: fnGen('oblique-asymptote'),
  title: 'Schiefe Asymptote',
  skills: [fnSkill('rational')],
  modes: ['scratchpad'],
  difficulties: ALL,
  provokes: [],
  strategy: [rationalDivide],
  makeCore(rng, d) {
    const c = nonZero(rng, -3, 3);
    const q0 = rng.int(-3, 3); // Quotient x + q0 (bzw. a·x + q0)
    const a = d <= 2 ? 1 : rng.pick([1, 2]);
    const r = nonZero(rng, -5, 5);
    // (a x + q0)(x − c) + r
    const p2 = a;
    const p1 = q0 - a * c;
    const p0 = -q0 * c + r;
    const numL = `${p2 === 1 ? '' : p2}x^2${p1 === 0 ? '' : `${plus(p1)}x`.replace(/([+-])1x$/, '$1x')}${plus(p0)}`;
    return {
      start: parseLatex(`\\frac{${numL}}{x${plus(-c)}}`),
      instruction: 'Führe die Polynomdivision durch. Der ganzrationale Teil ist die schiefe Asymptote.',
      targetForms: [],
      domain: { variables: [{ name: 'x', set: 'R', role: 'unknown', excluded: [Q.rat(c)] }] },
    };
  },
};

/* ───────────── F15 ───────────── */

const PROPS = [
  { f: 'x^2', from: '\\mathbb{R}', to: '\\mathbb{R}', inj: false, sur: false },
  { f: 'x^2', from: '[0;\\infty[', to: '[0;\\infty[', inj: true, sur: true },
  { f: 'x^2', from: '\\mathbb{R}', to: '[0;\\infty[', inj: false, sur: true },
  { f: 'e^{x}', from: '\\mathbb{R}', to: '\\mathbb{R}', inj: true, sur: false },
  { f: 'e^{x}', from: '\\mathbb{R}', to: ']0;\\infty[', inj: true, sur: true },
  { f: 'x^3', from: '\\mathbb{R}', to: '\\mathbb{R}', inj: true, sur: true },
  { f: '\\sin x', from: '\\mathbb{R}', to: '[-1;1]', inj: false, sur: true },
  { f: '\\left|x\\right|', from: '\\mathbb{R}', to: '\\mathbb{R}', inj: false, sur: false },
  { f: '2x+1', from: '\\mathbb{R}', to: '\\mathbb{R}', inj: true, sur: true },
  { f: '\\ln x', from: ']0;\\infty[', to: '\\mathbb{R}', inj: true, sur: true },
  { f: '\\sqrt{x}', from: '[0;\\infty[', to: '\\mathbb{R}', inj: true, sur: false },
] as const;

/** Eigenschaften prüfen (Tabelle 1/0). */
export const injectiveCheckGen: Spec = {
  id: fnGen('injective-check'),
  title: 'Injektiv, surjektiv, bijektiv?',
  skills: [fnSkill('bijective')],
  modes: ['scratchpad'],
  difficulties: ALL,
  provokes: [],
  strategy: [],
  makeCore(rng): TaskCore {
    const picks = shuffle(rng, [...PROPS]).slice(0, 3);
    return {
      start: sym('f'),
      instruction: 'Prüfe jede Funktion f: D → Z. Trage 1 für „ja“ und 0 für „nein“ ein.',
      targetForms: [],
      domain: { variables: [] },
      table: {
        corner: L(''),
        colHeads: [L('\\text{injektiv}'), L('\\text{surjektiv}'), L('\\text{bijektiv}')],
        rowHeads: picks.map((p) => L(`${p.f}\\colon ${p.from}\\to ${p.to}`)),
        cells: picks.map((p) => [
          yesNo(p.inj, p.inj ? 'Streng monoton auf D – jeder Wert kommt höchstens einmal vor.' : 'Zwei verschiedene x mit demselben Wert genügen als Gegenbeispiel, z. B. f(−1) = f(1).'),
          yesNo(p.sur, p.sur ? 'Jeder Wert der Zielmenge wird erreicht.' : 'Es gibt Werte in Z, die f nie annimmt (Wertemenge kleiner als Z).'),
          yesNo(p.inj && p.sur, 'Bijektiv heißt injektiv UND surjektiv.'),
        ]),
        hints: ['Injektiv: Waagerechte Linien schneiden den Graphen höchstens einmal. Surjektiv: Wertemenge = Zielmenge.', 'Bijektiv = beides. Nur dann gibt es f⁻¹: Z → D.'],
      },
    };
  },
};

/** Größtes Intervall um einen Punkt, auf dem f injektiv ist (Auswahl). */
export const largestInjectiveGen: Spec = {
  id: fnGen('largest-injective'),
  title: 'Einschränken auf injektiv',
  skills: [fnSkill('bijective')],
  modes: ['scratchpad'],
  difficulties: ALL,
  provokes: [],
  strategy: [],
  makeCore(rng): TaskCore {
    const h = nonZero(rng, -3, 3);
    const k = rng.pick([
      { f: `\\left(x${plus(-h)}\\right)^2`, plotF: `\\left(x${plus(-h)}\\right)^2`, x0: h + 1, right: `[${h};\\infty[`, wrong: [`[${-h};\\infty[`, '\\mathbb{R}', `]${h - 1};\\infty[`] },
      { f: `\\left|x${plus(-h)}\\right|`, plotF: `\\left|x${plus(-h)}\\right|`, x0: h - 1, right: `]-\\infty;${h}]`, wrong: [`]-\\infty;${-h}]`, '\\mathbb{R}', `]-\\infty;${h + 1}]`] },
      { f: '\\sin x', plotF: '\\sin\\left(x\\right)', x0: 0, right: '\\left[-\\frac{\\pi}{2};\\frac{\\pi}{2}\\right]', wrong: ['[0;\\pi]', '[-\\pi;\\pi]', '\\mathbb{R}'] },
    ]);
    return {
      ...choiceCore({
        instruction: `Auf welchem größten Intervall, das ${m(`x_0=${k.x0}`)} enthält, ist ${m(`f(x)=${k.f}`)} injektiv?`,
        options: shuffle(rng, [
          { text: m(k.right), correct: true, feedback: 'Richtig: Dort ist f streng monoton – größer geht es nicht, ohne einen Wert doppelt zu treffen.' },
          ...k.wrong.map((w) => ({ text: m(w), correct: false, feedback: 'Auf diesem Intervall nimmt f einen Wert zweimal an (oder es enthält x₀ nicht / ist nicht das größte).' })),
        ]),
        explanation: 'Injektiv auf einem Intervall ⇔ streng monoton dort. Die Grenze liegt beim Scheitel, Knick oder Extrempunkt.',
      }),
      plot: plot([k.plotF], [-6, 6], [-3, 6], { points: [{ x: k.x0, y: 0, label: 'x₀' }] }),
    };
  },
};

/* ───────────── F17 ───────────── */

/** Einseitige Grenzwerte an einem Pol und für x → ±∞. */
export const oneSidedLimitGen: Spec = {
  id: fnGen('one-sided-limit'),
  title: 'Einseitige Grenzwerte am Pol',
  skills: [fnSkill('limits')],
  modes: ['scratchpad'],
  difficulties: ALL,
  provokes: [fnBug('one-sided-sign')],
  strategy: [],
  makeCore(rng, d): TaskCore {
    const c = nonZero(rng, -3, 3);
    const a = rng.pick(d <= 2 ? [1, 2, 3] : [1, 2, -1, -3]);
    const square = d >= 3 && rng.chance(0.5);
    const e = rng.int(-2, 2);
    const body = `\\frac{${a}}{${square ? `${shifted(c)}^2` : `x${plus(-c)}`}}${plus(e)}`;
    const left: 1 | -1 = square ? (a > 0 ? 1 : -1) : a > 0 ? -1 : 1;
    const right: 1 | -1 = a > 0 ? 1 : -1;
    return {
      start: sym('f'),
      instruction: `Bestimme für ${m(`f(x)=${body}`)} die Grenzwerte (Antwort ${m('+\\infty')}, ${m('-\\infty')} oder eine Zahl).`,
      targetForms: [],
      domain: { variables: [] },
      plot: plot([body], [-6, 6], [-8, 8], { asymptotes: [{ kind: 'v', at: c }, { kind: 'h', at: e }] }),
      table: {
        corner: L(''),
        colHeads: [L(`x\\to ${c}^{-}`), L(`x\\to ${c}^{+}`), L('x\\to+\\infty')],
        rowHeads: [L('f(x)\\to')],
        cells: [[{ ...inf(left), wrongSign: fnBug('one-sided-sign') }, { ...inf(right), wrongSign: fnBug('one-sided-sign') }, cell(e, [{ value: Q.ZERO, text: `Der Bruch geht gegen 0 – übrig bleibt der Summand ${e}.` }])]],
        hints: [`Links von ${c} ist x − (${c}) klein und negativ, rechts klein und positiv.`, square ? 'Ein Quadrat im Nenner ist auf beiden Seiten positiv – Pol ohne Vorzeichenwechsel.' : 'Ein einfacher Faktor wechselt das Vorzeichen – Pol mit Vorzeichenwechsel.'],
      },
    };
  },
};

/** Grenzwert einer rationalen Funktion für x → ∞ (Zahl). */
export const limitInfinityGen: Spec = {
  id: fnGen('limit-infinity'),
  title: 'Grenzwert für x → ∞',
  skills: [fnSkill('limits')],
  modes: ['scratchpad'],
  difficulties: ALL,
  provokes: [fnBug('horizontal-asymptote-degree')],
  tip: fnLaw('asymptote-shortcut'),
  strategy: [],
  makeCore(rng): TaskCore {
    const a = nonZero(rng, -6, 6);
    const b = rng.pick([1, 2, 3, 4]);
    const lessDeg = rng.chance(0.3);
    const body = lessDeg ? `\\frac{${a}x${plus(rng.int(-5, 5))}}{${b}x^2${plus(nonZero(rng, -5, 5))}}` : `\\frac{${a}x^2${plus(rng.int(-5, 5))}x}{${b}x^2${plus(nonZero(rng, -9, 9))}}`;
    const val = lessDeg ? Q.ZERO : Q.rat(a, b);
    return {
      start: sym('f'),
      instruction: `Bestimme ${m(`\\lim_{x\\to\\infty}${body}`)}.`,
      targetForms: [],
      domain: { variables: [] },
      table: {
        corner: L(''),
        colHeads: [L('\\lim_{x\\to\\infty}')],
        rowHeads: [L('\\text{Wert}')],
        cells: [[cell(val, lessDeg ? [{ value: Q.rat(a, b), text: 'Der Nenner hat den höheren Grad – der Bruch geht gegen 0.', bug: fnBug('horizontal-asymptote-degree') }] : [{ value: Q.ZERO, text: 'Gleiche Grade: Quotient der Leitkoeffizienten.', bug: fnBug('horizontal-asymptote-degree') }])]],
        hints: ['Zähler und Nenner durch die höchste Potenz des Nenners teilen.', 'Alle Glieder mit 1/x, 1/x² … gehen gegen 0.'],
      },
    };
  },
};

/* ───────────── F18 ───────────── */

/** Parameter für stetigen Übergang: links x² + a, rechts m·x + t an x₀. */
export const continuityParamGen: Spec = {
  id: fnGen('continuity-param'),
  title: 'Parameter für Stetigkeit',
  skills: [fnSkill('continuity')],
  modes: ['scratchpad', 'blitz', 'gap-fill'],
  difficulties: ALL,
  provokes: [],
  strategy: EQ_STRATEGY.linear,
  makeCore(rng, d) {
    const x0 = rng.int(1, 3);
    const mm = nonZero(rng, -3, 4);
    const t = rng.int(-4, 4);
    const k = d >= 3 ? rng.pick([2, 3]) : 1;
    const left = `${k === 1 ? '' : k}x^2+a`;
    const right = `${mm === 1 ? '' : mm === -1 ? '-' : mm}x${plus(t)}`;
    return {
      start: parseLatex(`${k === 1 ? '' : `${k}\\cdot `}${x0}^2+a=${mm}\\cdot ${x0}${plus(t)}`),
      instruction: `Für welches a ist ${m(`f(x)=\\begin{cases}${left} & x<${x0}\\\\ ${right} & x\\ge ${x0}\\end{cases}`)} an der Stelle ${m(`x_0=${x0}`)} stetig? Setze beide Teile bei x₀ gleich.`,
      targetForms: [{ id: 'isolated-variable', params: { variable: 'a' } }],
      domain: { variables: [{ name: 'a', set: 'R', role: 'unknown' }] },
    };
  },
};

/** Stetige Fortsetzung: (x² − c²)/(x − c) → x + c, Wert an c. */
export const continuousExtensionGen: Spec = {
  id: fnGen('continuous-extension'),
  title: 'Stetige Fortsetzung',
  skills: [fnSkill('continuity')],
  modes: ['scratchpad', 'blitz'],
  difficulties: ALL,
  provokes: [fnBug('removable-as-pole')],
  strategy: [cancelFactor, evaluateFn],
  makeCore(rng, d) {
    const c = nonZero(rng, -4, 4);
    const b = d <= 2 ? -c : nonZero(rng, -4, 4);
    if (b === c) return continuousExtensionGen.makeCore(rng, d, 'scratchpad');
    // (x − c)(x − b) / (x − c)
    const p1 = -(b + c);
    const p0 = b * c;
    const numL = `x^2${p1 === 0 ? '' : `${plus(p1)}x`.replace(/([+-])1x$/, '$1x')}${plus(p0)}`;
    return {
      start: parseLatex(`\\frac{${numL}}{x${plus(-c)}}`),
      instruction: `Die Funktion ist bei ${m(`x=${c}`)} nicht definiert. Kürze den Bruch – der gekürzte Term liefert die stetige Fortsetzung (Wert bei ${c}: einsetzen).`,
      targetForms: [],
      domain: { variables: [{ name: 'x', set: 'R', role: 'unknown', excluded: [Q.rat(c)] }] },
    };
  },
};

/** Ist f an x₀ stetig? (Auswahl über links-/rechtsseitige Werte) */
export const isContinuousGen: Spec = {
  id: fnGen('is-continuous'),
  title: 'Stetig oder nicht?',
  skills: [fnSkill('continuity')],
  modes: ['scratchpad'],
  difficulties: ALL,
  provokes: [],
  strategy: [],
  makeCore(rng): TaskCore {
    const x0 = rng.int(0, 2);
    const a = rng.int(-2, 3);
    const jump = rng.chance(0.5) ? 0 : nonZero(rng, -2, 2);
    const lv = x0 * x0 + a; // links x² + a
    const t = lv + jump - 2 * x0; // rechts 2x + t
    const left = `x^2${plus(a)}`;
    const right = `2x${plus(t)}`;
    const ok = jump === 0;
    return {
      ...choiceCore({
        instruction: `${m(`f(x)=\\begin{cases}${left} & x<${x0}\\\\ ${right} & x\\ge ${x0}\\end{cases}`)}`,
        question: `Ist f an der Stelle ${m(`x_0=${x0}`)} stetig?`,
        options: shuffle(rng, [
          { text: `Ja, links- und rechtsseitiger Grenzwert sind beide ${lv}`, correct: ok, feedback: ok ? `Richtig: ${left.replace('x^2', `${x0}²`)} = ${lv} und f(${x0}) = ${lv + jump}.` : `Links ergibt sich ${lv}, rechts aber ${lv + jump}.` },
          ...(ok ? [{ text: `Nein, links ${lv}, rechts ${lv + 1}`, correct: false, feedback: `Rechts ergibt sich 2·${x0} ${plus(t)} = ${lv} – kein Sprung.` }] : [{ text: `Nein, links ${lv}, rechts ${lv + jump} – ein Sprung der Höhe ${Math.abs(jump)}`, correct: true, feedback: 'Richtig: Die beiden Teile treffen sich nicht – Sprungstelle.' }]),
          { text: 'Ja, weil beide Teilfunktionen stetig sind', correct: false, feedback: 'Stetige Teile reichen nicht: An der Nahtstelle müssen sie denselben Wert haben.' },
        ]),
        explanation: 'Stetig an x₀ ⇔ linksseitiger Grenzwert = rechtsseitiger Grenzwert = f(x₀).',
      }),
      plot: plot([{ latex: L(left), to: x0 }, { latex: L(right), from: x0 }], [x0 - 4, x0 + 4], [lv - 6, lv + 6], { points: [{ x: x0, y: lv + jump }] }),
    };
  },
};

/* ───────────── F19 ───────────── */

/** δ zu ε bei einer linearen Funktion: |m|·δ = ε. */
export const epsilonDeltaLinearGen: Spec = {
  id: fnGen('epsilon-delta-linear'),
  title: 'δ zu ε (linear)',
  skills: [fnSkill('epsilon-delta')],
  modes: ['scratchpad', 'blitz'],
  difficulties: ALL,
  provokes: [fnBug('delta-epsilon-swapped')],
  strategy: EQ_STRATEGY.formula('delta'),
  makeCore(rng) {
    const mm = rng.pick([2, 3, 4, 5]);
    const t = rng.int(-5, 5);
    const x0 = rng.int(-3, 3);
    const delta = rng.pick([Q.rat(1, 10), Q.rat(1, 2), Q.rat(1, 4), Q.rat(1, 5)]);
    const eps = Q.mul(Q.rat(mm), delta);
    return {
      start: parseLatex(`${mm}\\delta=${tex(eps)}`),
      instruction: `Zeige die Stetigkeit von ${m(`f(x)=${mm}x${plus(t)}`)} bei ${m(`x_0=${x0}`)} für ${m(`\\varepsilon=${tex(eps)}`)}: Aus ${m(`|f(x)-f(x_0)|=${mm}\\,|x-x_0|<${mm}\\delta`)} folgt die Bedingung ${m(`${mm}\\delta=\\varepsilon`)}. Bestimme δ.`,
      targetForms: [{ id: 'isolated-variable', params: { variable: 'delta' } }],
      domain: { variables: [{ name: 'delta', set: 'R+', role: 'unknown' }] },
    };
  },
};

/** δ = min(1, ε/c) bei x² (Auswahl). */
export const epsilonDeltaQuadraticGen: Spec = {
  id: fnGen('epsilon-delta-quadratic'),
  title: 'δ zu ε (Parabel)',
  skills: [fnSkill('epsilon-delta')],
  modes: ['scratchpad'],
  difficulties: ALL,
  provokes: [fnBug('delta-epsilon-swapped')],
  strategy: [],
  makeCore(rng): TaskCore {
    const x0 = rng.pick([1, 2, 3]);
    const c = 2 * x0 + 1;
    return choiceCore({
      instruction: `Für ${m('f(x)=x^2')} an ${m(`x_0=${x0}`)} gilt ${m(`|x^2-${x0 * x0}|=|x-${x0}|\\cdot|x+${x0}|`)}. Mit ${m('\\delta\\le 1')} ist ${m(`|x+${x0}|\\le ${c}`)}.`,
      question: 'Welches δ funktioniert für jedes ε > 0?',
      options: shuffle(rng, [
        { text: m(`\\delta=\\min\\left(1;\\frac{\\varepsilon}{${c}}\\right)`), correct: true, feedback: `Richtig: Dann ist |x² − ${x0 * x0}| < δ·${c} ≤ ε, und δ ≤ 1 sichert die Abschätzung |x + ${x0}| ≤ ${c}.` },
        { text: m(`\\delta=\\frac{\\varepsilon}{${c}}`), correct: false, feedback: 'Fast: Die Abschätzung |x + x₀| ≤ 2x₀ + 1 gilt nur für δ ≤ 1 – deshalb das Minimum mit 1.' },
        { text: m(`\\delta=${c}\\varepsilon`), correct: false, feedback: 'Umgedreht: δ muss kleiner werden, wenn die Funktion steiler ist – δ = ε/c.', bug: fnBug('delta-epsilon-swapped') },
        { text: m('\\delta=\\varepsilon'), correct: false, feedback: `Zu groß: |x² − ${x0 * x0}| kann bis zu ${c}·δ groß werden.` },
      ]),
      explanation: 'Trick: δ ≤ 1 vorab festlegen, damit der zweite Faktor beschränkt ist; dann δ = min(1, ε/c).',
    });
  },
};

export const ANALYSIS_GENERATORS: readonly Spec[] = [
  rationalGapsGen,
  asymptoteDegreeGen,
  obliqueAsymptoteGen,
  injectiveCheckGen,
  largestInjectiveGen,
  oneSidedLimitGen,
  limitInfinityGen,
  continuityParamGen,
  continuousExtensionGen,
  isContinuousGen,
  epsilonDeltaLinearGen,
  epsilonDeltaQuadraticGen,
];

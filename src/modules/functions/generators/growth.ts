/** Generatoren F7 e-Funktion, F8 Exponentielles Wachstum, F9 Beschränktes/logistisches Wachstum, F13 Hyperbelfunktionen. */
import { parseLatex } from '@core/cas/adapter/latex-parser';
import { choiceCore, shuffle } from '@core/learning/generator/choice';
import type { ChoiceOption, TableCell, TaskCore } from '@core/learning/types';
import { sym } from '@core/math/ast';
import * as Q from '@core/math/rational';
import type { Rational } from '@core/math/types';
import { EQ_STRATEGY } from '../../equations/rules';
import { eqBug } from '../../equations/ids';
import { fnBug, fnGen, fnLaw, fnSkill } from '../ids';
import { combineConstants, evaluateFn, expOfLn, hyperbolicDef } from '../rules';
import { ALL, L, m, nonZero, plot, plus, tex, X, type Spec } from './common';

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
    const a = d <= 2 ? 1 : rng.pick([2, 3, -1]);
    const b = d <= 1 && mode !== 'gap-fill' ? 0 : nonZero(rng, -3, 3);
    const k = d >= 4 ? rng.int(2, 3) : 1;
    const c = rng.pick([2, 3, 5, 7]);
    const exp = `${a === 1 ? '' : a === -1 ? '-' : a}x${plus(b)}`;
    return {
      start: parseLatex(`${k === 1 ? '' : `${k}`}e^{${exp}}=${k * c}`),
      instruction: 'Löse die Gleichung exakt (ln-Terme sind erlaubt).',
      targetForms: ISOLATED,
      domain: X,
    };
  },
};

/** Eigenschaften von e^x und ln x (Auswahl mit Graph). */
export const expPropertiesGen: Spec = {
  id: fnGen('exp-properties'),
  title: 'Eigenschaften von eˣ und ln x',
  skills: [fnSkill('exp')],
  modes: ['scratchpad'],
  difficulties: ALL,
  provokes: [fnBug('domain-forgotten')],
  strategy: [],
  makeCore(rng): TaskCore {
    const which = rng.pick(['exp', 'ln'] as const);
    const opts: ChoiceOption[] =
      which === 'exp'
        ? [
            { text: `${m('D=\\mathbb{R}')}, ${m('W=]0;\\infty[')}, waagerechte Asymptote ${m('y=0')}, Schnittpunkt ${m('(0\\mid 1)')}`, correct: true, feedback: 'Richtig: eˣ ist überall definiert, immer positiv und nähert sich links der x-Achse.' },
            { text: `${m('D=]0;\\infty[')}, ${m('W=\\mathbb{R}')}, senkrechte Asymptote ${m('x=0')}, Schnittpunkt ${m('(1\\mid 0)')}`, correct: false, feedback: 'Das sind die Eigenschaften von ln x – der Umkehrfunktion. Bei eˣ tauschen D und W die Rollen.' },
            { text: `${m('D=\\mathbb{R}')}, ${m('W=\\mathbb{R}')}, keine Asymptote, Schnittpunkt ${m('(0\\mid 1)')}`, correct: false, feedback: 'eˣ wird nie 0 oder negativ – W ist ]0; ∞[, und die x-Achse ist Asymptote.' },
            { text: `${m('D=\\mathbb{R}')}, ${m('W=[0;\\infty[')}, waagerechte Asymptote ${m('y=0')}, Schnittpunkt ${m('(0\\mid 0)')}`, correct: false, feedback: 'e⁰ = 1, nicht 0 – und 0 selbst wird nie erreicht.', bug: fnBug('domain-forgotten') },
          ]
        : [
            { text: `${m('D=]0;\\infty[')}, ${m('W=\\mathbb{R}')}, senkrechte Asymptote ${m('x=0')}, Nullstelle ${m('x=1')}`, correct: true, feedback: 'Richtig: ln ist nur für positive x definiert, nimmt aber jeden Wert an.' },
            { text: `${m('D=[0;\\infty[')}, ${m('W=\\mathbb{R}')}, senkrechte Asymptote ${m('x=0')}, Nullstelle ${m('x=1')}`, correct: false, feedback: 'ln 0 ist nicht definiert – die 0 gehört nicht zu D.', bug: fnBug('domain-forgotten') },
            { text: `${m('D=\\mathbb{R}')}, ${m('W=]0;\\infty[')}, waagerechte Asymptote ${m('y=0')}, Schnittpunkt ${m('(0\\mid 1)')}`, correct: false, feedback: 'Das sind die Eigenschaften von eˣ. ln x ist die Umkehrfunktion: D und W tauschen.' },
            { text: `${m('D=]0;\\infty[')}, ${m('W=]0;\\infty[')}, senkrechte Asymptote ${m('x=0')}, Nullstelle ${m('x=1')}`, correct: false, feedback: 'Für 0 < x < 1 ist ln x negativ – W ist ganz ℝ.' },
          ];
    return {
      ...choiceCore({
        instruction: `Welche Eigenschaften hat ${m(which === 'exp' ? 'f(x)=e^{x}' : 'f(x)=\\ln x')}?`,
        options: shuffle(rng, opts),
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
  difficulties: ALL,
  provokes: [fnBug('shift-direction')],
  strategy: [],
  makeCore(rng, d): TaskCore {
    const a = d <= 2 ? 1 : rng.pick([2, -1, -2]);
    const c = d <= 1 ? 0 : rng.int(-2, 2);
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
};

/* ───────────── F8 ───────────── */

/** Verdopplungszeit T gegeben → k = ln 2 / T aus e^{kT} = 2. */
export const growthRateGen: Spec = {
  id: fnGen('growth-rate'),
  title: 'Wachstumskonstante k bestimmen',
  skills: [fnSkill('growth')],
  modes: ['scratchpad', 'blitz', 'gap-fill'],
  difficulties: ALL,
  provokes: [fnBug('half-life-inverted')],
  strategy: EQ_STRATEGY.exponential,
  makeCore(rng, d) {
    const T = rng.pick([2, 3, 4, 5, 10]);
    const a = rng.pick([50, 100, 200, 500]);
    const decay = d >= 3 && rng.chance(0.5);
    const [q, word] = decay ? ['\\frac{1}{2}', 'halbiert'] : ['2', 'verdoppelt'];
    const k = decay ? '-k' : 'k';
    return {
      start: parseLatex(`${a}\\cdot e^{${decay ? '-' : ''}${T}k}=${decay ? a / 2 : 2 * a}`),
      instruction: `Ein Bestand von ${a} ${word} sich alle ${T} Stunden. Bestimme k in ${m(`f(t)=${a}\\cdot e^{${k}t}`)} aus ${m(`f(${T})=${a}\\cdot ${q}`)} exakt.`,
      targetForms: [{ id: 'isolated-variable', params: { variable: 'k' } }],
      domain: { variables: [{ name: 'k', set: 'R', role: 'unknown' }] },
    };
  },
};

/** Bestand nach t Zeiteinheiten bei Faktor q pro Periode T: a · q^{t/T}. */
export const growthValueGen: Spec = {
  id: fnGen('growth-value'),
  title: 'Bestand nach t berechnen',
  skills: [fnSkill('growth')],
  modes: ['scratchpad', 'blitz', 'gap-fill'],
  difficulties: ALL,
  provokes: [],
  strategy: [evaluateFn],
  makeCore(rng, d) {
    const T = rng.pick([2, 3, 4, 5]);
    const n = d <= 2 ? rng.int(1, 3) : rng.int(2, 4);
    const [q, a, word] = rng.pick([
      ['2', rng.pick([25, 50, 100]), 'verdoppelt sich'],
      ['\\frac{1}{2}', rng.pick([320, 640, 800]), 'halbiert sich'],
      ['3', rng.pick([10, 20]), 'verdreifacht sich'],
    ] as const);
    return {
      start: parseLatex(`${a}\\cdot ${q.startsWith('\\') ? `\\left(${q}\\right)` : q}^{\\frac{${n * T}}{${T}}}`),
      instruction: `Ein Bestand von ${a} ${word} alle ${T} Tage: ${m(`f(t)=${a}\\cdot ${q.startsWith('\\') ? `\\left(${q}\\right)` : q}^{\\frac{t}{${T}}}`)}. Berechne ${m(`f(${n * T})`)}.`,
      targetForms: NUMBER,
      domain: { variables: [] },
    };
  },
};

/** Halbwertszeit aus k (Auswahl mit den typischen Verwechslungen). */
export const halfLifeGen: Spec = {
  id: fnGen('half-life'),
  title: 'Verdopplungs- und Halbwertszeit',
  skills: [fnSkill('growth')],
  modes: ['scratchpad'],
  difficulties: ALL,
  provokes: [fnBug('half-life-inverted'), fnBug('factor-k-confused')],
  tip: fnLaw('doubling-rule-70'),
  strategy: [],
  makeCore(rng, d): TaskCore {
    const decay = rng.chance(0.5);
    const k = rng.pick([Q.rat(1, 10), Q.rat(1, 5), Q.rat(1, 2), Q.rat(1, 20)]);
    const kt = dec(k);
    const word = decay ? 'Halbwertszeit' : 'Verdopplungszeit';
    const T = Q.div(Q.ONE, k)!; // ln2/k = (1/k)·ln 2
    const tL = `${Q.eq(T, Q.ONE) ? '' : tex(T)}\\ln 2`;
    const seventy = Math.round(0.7 / Q.toNumber(k));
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
};

/** Wachstumsfaktor q → k = ln q (Auswahl: Verwechslung q und k). */
export const factorToKGen: Spec = {
  id: fnGen('factor-to-k'),
  title: 'Prozent, Faktor und k',
  skills: [fnSkill('growth')],
  modes: ['scratchpad'],
  difficulties: ALL,
  provokes: [fnBug('factor-k-confused')],
  strategy: [],
  makeCore(rng): TaskCore {
    const [p, q] = rng.pick([
      [10, '1{,}1'],
      [20, '1{,}2'],
      [-10, '0{,}9'],
      [5, '1{,}05'],
      [-20, '0{,}8'],
    ] as const);
    const a = rng.pick([100, 200, 500]);
    return choiceCore({
      instruction: `Ein Bestand von ${a} ${p > 0 ? 'wächst' : 'nimmt'} jährlich um ${Math.abs(p)} % ${p > 0 ? '' : 'ab'}.`,
      question: 'Welcher Term beschreibt den Bestand nach t Jahren?',
      options: shuffle(rng, [
        { text: m(`f(t)=${a}\\cdot e^{\\ln(${q})\\cdot t}`), correct: true, feedback: `Richtig: Faktor q = ${q.replace('{,}', ',')} pro Jahr, also k = ln q. Gleichwertig: ${a} · ${q.replace('{,}', ',')}ᵗ.` },
        { text: m(`f(t)=${a}\\cdot e^{${q}t}`), correct: false, feedback: 'Im Exponenten der e-Funktion steht k = ln q, nicht der Faktor q.', bug: fnBug('factor-k-confused') },
        { text: m(`f(t)=${a}\\cdot ${Math.abs(p)}^{t}`), correct: false, feedback: `Der Faktor ist 1 ${p > 0 ? '+' : '−'} ${Math.abs(p) / 100} = ${q.replace('{,}', ',')}, nicht die Prozentzahl.` },
        { text: m(`f(t)=${a}${p > 0 ? '+' : '-'}${(a * Math.abs(p)) / 100}\\cdot t`), correct: false, feedback: 'Das wäre lineares Wachstum – bei Prozent pro Jahr wächst der Bestand jedes Jahr um denselben Faktor.' },
      ]),
      explanation: 'Wachstum um p % pro Zeiteinheit: q = 1 + p/100, f(t) = a·qᵗ = a·e^{(ln q)·t}.',
    });
  },
};

/* ───────────── F9 ───────────── */

/** f(t) = S − (S − f₀)·e^{−kt}: S, f(0) und k ablesen. */
export const boundedParamsGen: Spec = {
  id: fnGen('bounded-params'),
  title: 'Beschränktes Wachstum: Parameter',
  skills: [fnSkill('bounded-growth')],
  modes: ['scratchpad'],
  difficulties: ALL,
  provokes: [fnBug('factor-k-confused')],
  strategy: [],
  makeCore(rng, d): TaskCore {
    const S = rng.pick([20, 50, 80, 100]);
    const f0 = rng.pick([0, 5, 10, 20].filter((v) => v < S));
    const k = rng.pick([Q.rat(1, 10), Q.rat(1, 5), Q.rat(1, 2)]);
    const curve = (v: string) => `${S}-${S - f0}\\cdot e^{-${dec(k)}${v}}`;
    const body = curve('t');
    return {
      start: sym('S'),
      instruction: `Eine Tasse Tee erwärmt sich im Raum nach ${m(`f(t)=${body}`)} (t in Minuten, f in °C). Lies die Schranke S, den Anfangswert f(0) und k ab.`,
      targetForms: [],
      domain: { variables: [] },
      ...(d <= 3 ? { plot: plot([curve('x')], [-1, 30], [-5, S + 10], { asymptotes: [{ kind: 'h', at: S }] }) } : {}),
      table: {
        corner: L(''),
        colHeads: [L('S'), L('f(0)'), L('k')],
        rowHeads: [L('\\text{Wert}')],
        cells: [[cell(S, [{ value: Q.rat(S - f0), text: `S − f₀ = ${S - f0} ist der Abstand zur Schranke am Anfang, nicht die Schranke selbst.` }]), cell(f0, [{ value: Q.rat(S - f0), text: 'f(0) = S − (S − f₀)·1 = f₀.' }]), cell(k)]],
        hints: ['Form: f(t) = S − (S − f₀)·e^{−kt}. Für t → ∞ verschwindet der e-Term: f → S.', 'f(0): e⁰ = 1 einsetzen.'],
      },
    };
  },
};

/** Modell wählen: exponentiell, beschränkt oder logistisch (Graphen als Optionen). */
export const chooseModelGen: Spec = {
  id: fnGen('choose-model'),
  title: 'Wachstumsmodell wählen',
  skills: [fnSkill('bounded-growth')],
  modes: ['scratchpad'],
  difficulties: ALL,
  provokes: [],
  strategy: [],
  makeCore(rng): TaskCore {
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
    ] as const);
    const box: readonly [number, number] = [0, 10];
    const fb: Record<string, string> = {
      exp: 'Exponentiell wächst ohne Grenze immer schneller – passt nur, wenn nichts knapp wird.',
      bounded: 'Beschränktes Wachstum startet am schnellsten und wird dann langsamer – die Zunahme ist proportional zum Abstand zur Schranke.',
      logistic: 'Logistisch: S-Kurve – erst fast exponentiell, ab der halben Schranke gebremst.',
      linear: 'Linear wächst in gleichen Zeiten um gleich viel – keine Beschleunigung, keine Schranke.',
    };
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
  difficulties: ALL,
  provokes: [],
  strategy: [hyperbolicDef, expOfLn, combineConstants, evaluateFn],
  makeCore(rng, d) {
    const a = d <= 2 ? rng.pick([2, 3]) : rng.pick([2, 3, 4, 5]);
    const f = rng.pick(['\\cosh', '\\sinh'] as const);
    const k = d >= 4 ? rng.pick([2, 4]) : 1;
    return {
      start: parseLatex(`${k === 1 ? '' : `${k}\\cdot `}${f}\\left(\\ln ${a}\\right)`),
      instruction: `Berechne exakt. Schreibe ${m(f)} dazu mit e-Termen.`,
      targetForms: NUMBER,
      domain: { variables: [] },
    };
  },
};

/** Identität cosh² − sinh² = 1 und ihre Folgen (Auswahl). */
export const hyperbolicIdentityGen: Spec = {
  id: fnGen('hyperbolic-identity'),
  title: 'Identitäten der Hyperbelfunktionen',
  skills: [fnSkill('hyperbolic')],
  modes: ['scratchpad'],
  difficulties: ALL,
  provokes: [fnBug('cosh-trig-identity')],
  strategy: [],
  makeCore(rng): TaskCore {
    const s = rng.pick([Q.rat(3, 4), Q.rat(5, 12), Q.rat(8, 15)]);
    const c = Q.rat(Math.round(Math.sqrt(s.num * s.num + s.den * s.den)), s.den);
    const wrong = `\\frac{\\sqrt{${s.den * s.den - s.num * s.num}}}{${s.den}}`;
    return choiceCore({
      instruction: `Es gilt ${m(`\\sinh x=${tex(s)}`)}.`,
      question: `Wie groß ist ${m('\\cosh x')}?`,
      options: shuffle(rng, [
        { text: m(`\\cosh x=${tex(c)}`), correct: true, feedback: `Richtig: cosh²x = 1 + sinh²x = 1 + ${tex(Q.mul(s, s))} = ${tex(Q.mul(c, c))}, und cosh x > 0.` },
        { text: m(`\\cosh x=${wrong}`), correct: false, feedback: 'Das wäre cosh² + sinh² = 1 – die Kreis-Identität. Bei Hyperbelfunktionen steht ein Minus: cosh² − sinh² = 1.', bug: fnBug('cosh-trig-identity') },
        { text: m(`\\cosh x=-${tex(c)}`), correct: false, feedback: 'cosh x ist immer mindestens 1 – nie negativ.' },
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

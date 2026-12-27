/** Generatoren F10 Bogenmaß und Einheitskreis, F11 Allgemeine Sinusfunktion, F14 Additionstheoreme. */
import { parseLatex } from '@core/cas/adapter/latex-parser';
import { again, askCore, tn, tx } from '@core/learning/generator/ask';
import { choiceCore, shuffle } from '@core/learning/generator/choice';
import type { ChoiceOption, Rng, TableCell, TaskCore } from '@core/learning/types';
import { sym } from '@core/math/ast';
import { evalFloat } from '@core/math/evaluate';
import * as Q from '@core/math/rational';
import type { Rational } from '@core/math/types';
import { fnBug, fnGen, fnLaw, fnSkill } from '../ids';
import { additionTheorem, combineConstants, evaluateFn, foldExactProducts, foldExactSums, trigValue } from '../rules';
import { ALL, L, m, plot, plus, tex, type Spec } from './common';

const NUMBER = [{ id: 'numeric-value' as const }];

type Mistakes = NonNullable<Extract<TableCell, { answer: Rational }>['mistakes']>;
const cell = (v: number | Rational, mistakes: Mistakes = []): TableCell => {
  const r = typeof v === 'number' ? Q.rat(v) : v;
  return { answer: r, answerLatex: L(tex(r)), ...(mistakes.length ? { mistakes } : {}) };
};
const given = (latex: string): TableCell => ({ given: L(latex) });

/** r·π als LaTeX: π/6, 5π/6, −π/3, 2π … */
export function piTex(r: Rational): string {
  if (Q.isZero(r)) return '0';
  const sign = r.num < 0 ? '-' : '';
  const n = Math.abs(r.num);
  const top = n === 1 ? '\\pi' : `${n}\\pi`;
  return r.den === 1 ? `${sign}${top}` : `${sign}\\frac{${top}}{${r.den}}`;
}

/* ───────────── F10 ───────────── */

const DEG = [30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330, 360];
/** Ungewohnte Winkel: hier hilft nur die Umrechnung, nicht das Auswendiglernen. */
const ODD_DEG = [15, 18, 20, 36, 40, 72, 75, 80, 100, 105, 108, 144, 160, 200, 220, 252, 280, 340, 405, 450, 540, 720];

/** Grad ↔ Bogenmaß (Bogenmaß als Vielfaches von π). */
export const degRadGen: Spec = {
  id: fnGen('deg-rad'),
  title: 'Grad und Bogenmaß',
  skills: [fnSkill('trig-basics')],
  modes: ['scratchpad'],
  difficulties: [1, 3, 5],
  provokes: [fnBug('deg-rad-mixed')],
  strategy: [],
  makeCore(rng, d): TaskCore {
    const pool = d <= 2 ? DEG.slice(0, 8) : d === 3 ? DEG.slice(4) : ODD_DEG;
    const picks: number[] = [];
    while (picks.length < 4) {
      const g = rng.pick(pool);
      if (!picks.includes(g)) picks.push(g);
    }
    const rowDeg: TableCell[] = [];
    const rowRad: TableCell[] = [];
    picks.forEach((g, i) => {
      const r = Q.rat(g, 180);
      if (i % 2 === 0) {
        rowDeg.push(given(`${g}^{\\circ}`));
        rowRad.push(cell(r, [{ value: Q.rat(g), text: `Das ist noch die Gradzahl. Gefragt ist das Bogenmaß: ${g} : 180.`, bug: fnBug('deg-rad-mixed') }, { value: Q.rat(180, g), text: 'Umgekehrt gerechnet: Bogenmaß = Grad · π/180, also Grad durch 180.' }]));
      } else {
        rowDeg.push(cell(g));
        rowRad.push(given(piTex(r)));
      }
    });
    return {
      start: sym('x'),
      instruction: 'Rechne um. In der zweiten Zeile steht das Bogenmaß als Vielfaches von π – trage nur die Zahl vor π ein (z. B. 1/6 für π/6).',
      targetForms: [],
      domain: { variables: [] },
      table: {
        corner: L(''),
        colHeads: picks.map((_, i) => L(`\\alpha_${i + 1}`)),
        rowHeads: [L('\\text{Grad}'), L('x:\\pi')],
        cells: [rowDeg, rowRad],
        hints: ['180° entsprechen π: x = α · π/180.', 'Beispiel: 30° = 30/180 · π = π/6 → Eintrag 1/6. Umgekehrt: 3π/4 = 3/4 · 180° = 135°.'],
      },
    };
  },
  asks: {
    5: again((rng) => {
      const [r, z, n] = [rng.pick([2, 3, 4, 5, 6, 8, 9, 10, 12]), rng.int(1, 3), rng.pick([2, 3, 4, 6])];
      if (Q.gcd(z, n) !== 1) return null;
      const deg = (180 * z) / n;
      const b = Q.rat(r * z, n);
      const back = rng.chance(0.4);
      return askCore({
        instruction: back
          ? `Auf einem Kreis mit Radius ${tx(`r=${r}`)} cm ist ein Bogen ${tx(`${tn(b)}\\cdot \\pi`)} cm lang. Wie groß ist der zugehörige Winkel in Grad?`
          : `Ein Rad mit Radius ${tx(`r=${r}`)} cm dreht sich um ${deg}°. Wie lang ist der Weg eines Punkts am Rand? Gib nur die Zahl vor ${tx('\\pi')} an (in cm).`,
        find: [
          back
            ? { name: '\\alpha', value: deg, wrong: [[Q.div(Q.mul(b, Q.rat(180)), Q.ONE)!, 'Teile zuerst durch den Radius, erst dann in Grad umrechnen.']] }
            : { name: 'b:\\pi', value: b, wrong: [[deg * r, 'Die Formel b = r · x braucht das Bogenmaß, nicht Grad.', fnBug('deg-rad-mixed')], [Q.rat(z, n), 'Das ist der Winkel im Bogenmaß. Er muss noch mal den Radius genommen werden.']] },
        ],
        hints: ['Bogenlänge ist Radius mal Winkel im Bogenmaß.', back ? `Der Winkel ist ${tx(`\\frac{${z}}{${n}}\\cdot \\pi`)}. Für π stehen 180°.` : `${deg}° sind ${tx(`\\frac{${z}}{${n}}\\cdot \\pi`)}.`],
        solution: back ? `${tx(`\\frac{${z}}{${n}}\\cdot 180=${deg}`)} Grad.` : `${tx(`${r}\\cdot \\frac{${z}}{${n}}=${tn(b)}`)}, also ${tx(`b=${tn(b)}\\cdot \\pi`)} cm.`,
      });
    }),
  },
};

/** Sinus/Kosinus/Tangens für Vielfache von π/6, π/4 mit rationalem Ergebnis. */
const RATIONAL_VALUES: readonly { readonly f: '\\sin' | '\\cos' | '\\tan'; readonly r: Rational }[] = [
  ...[1, 5, 7, 11, 3, 9, 6, 0, 12].map((k) => ({ f: '\\sin' as const, r: Q.rat(k, 6) })),
  ...[2, 4, 8, 10, 0, 3, 6, 9].map((k) => ({ f: '\\cos' as const, r: Q.rat(k, 6) })),
  ...[1, 3, 5, 7].map((k) => ({ f: '\\tan' as const, r: Q.rat(k, 4) })),
];

/** a·sin(..) + b·cos(..): Werte einsetzen, zusammenfassen. */
export const unitCircleValueGen: Spec = {
  id: fnGen('unit-circle-value'),
  title: 'Werte am Einheitskreis',
  skills: [fnSkill('trig-basics')],
  modes: ['scratchpad', 'blitz', 'gap-fill'],
  difficulties: ALL,
  provokes: [],
  strategy: [trigValue, foldExactProducts, combineConstants, evaluateFn],
  makeCore(rng, d) {
    const pick = () => {
      const v = rng.pick(RATIONAL_VALUES.filter((x) => (d <= 2 ? Q.toNumber(x.r) <= 0.5 + 1e-9 : x.r.num !== 0)));
      const r = d >= 5 ? Q.add(v.r, Q.rat(2)) : d === 4 ? Q.neg(v.r) : v.r;
      return `${v.f}\\left(${piTex(r)}\\right)`;
    };
    const a = rng.pick([1, 2, 3]);
    const b = rng.pick([1, -1, 2, -2]);
    const one = d <= 1;
    const latex = one ? `${a === 1 ? '' : `${a}\\cdot `}${pick()}${plus(rng.int(1, 3))}` : `${a === 1 ? '' : `${a}\\cdot `}${pick()}${b < 0 ? '-' : '+'}${Math.abs(b) === 1 ? '' : `${Math.abs(b)}\\cdot `}${pick()}`;
    return {
      start: parseLatex(latex),
      instruction: 'Berechne exakt mit den Werten am Einheitskreis (ohne Taschenrechner).',
      targetForms: NUMBER,
      domain: { variables: [], params: { table: 'unit-circle' } },
    };
  },
  asks: {
    5: again((rng) => {
      // Aus einem Wert den anderen: Pythagoras am Einheitskreis
      const [p, q, r] = rng.pick([[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17], [7, 24, 25], [24, 7, 25]] as const);
      const quad = rng.int(1, 4);
      const [sx, sy] = [quad === 1 || quad === 4 ? 1 : -1, quad <= 2 ? 1 : -1];
      const fromSin = rng.chance(0.5);
      const range = ['0<x<\\frac{\\pi}{2}', '\\frac{\\pi}{2}<x<\\pi', '\\pi<x<\\frac{3\\pi}{2}', '\\frac{3\\pi}{2}<x<2\\pi'][quad - 1]!;
      const [known, wanted] = fromSin ? [Q.rat(sy * p, r), Q.rat(sx * q, r)] : [Q.rat(sx * p, r), Q.rat(sy * q, r)];
      const [a, b] = fromSin ? ['\\sin x', '\\cos x'] : ['\\cos x', '\\sin x'];
      return askCore({
        instruction: `Es gilt ${tx(`${a}=${tn(known)}`)} und ${tx(range)}. Wie groß ist ${tx(b)}?`,
        find: [{ name: b, value: wanted, wrong: [[Q.neg(wanted), `Der Betrag stimmt. Überleg am Einheitskreis, welches Vorzeichen in diesem Viertel gilt.`], [Q.sub(Q.ONE, known), 'Die Summe der Quadrate ist 1, nicht die Summe der Werte.']] }],
        hints: ['Am Einheitskreis gilt: sin²x + cos²x = 1.', `${tx(`1-\\left(${tn(known)}\\right)^2=\\frac{${q * q}}{${r * r}}`)}. Danach das Vorzeichen bestimmen.`],
        solution: `Der Betrag ist ${tx(`\\frac{${q}}{${r}}`)}. In diesem Viertel ist der Wert ${wanted.num > 0 ? 'positiv' : 'negativ'}, also ${tx(`${b}=${tn(wanted)}`)}.`,
      });
    }),
  },
};

/** a·sin(x) + d = e: erst umstellen, dann beide Winkel suchen. */
function shiftedTrigEquation(rng: Rng, cases: readonly { readonly f: 'sin' | 'cos'; readonly c: string; readonly x: readonly [number, number]; readonly den: number }[]): TaskCore {
  const k = rng.pick(cases);
  const a = rng.pick([2, 4, 6, -2, -4]);
  const d = rng.pick([1, 2, 3, 5, -1, -3]);
  const value = k.c.startsWith('-') ? -0.5 : 0.5;
  const [x1, x2] = k.x.map((n) => Q.rat(n, k.den)) as [Rational, Rational];
  return {
    start: sym('x'),
    instruction: `Löse ${m(`${a}\\cdot \\${k.f} x${plus(d)}=${a * value + d}`)} für ${m('x\\in[0;2\\pi[')}. Trage den Wert von ${m(`\\${k.f} x`)} und die beiden Lösungen als Vielfaches von π ein (nur die Zahl vor π, ${m('x_1<x_2')}).`,
    targetForms: [],
    domain: { variables: [] },
    table: {
      corner: L(''),
      colHeads: [L(`\\${k.f} x`), L('x_1:\\pi'), L('x_2:\\pi')],
      rowHeads: [L('\\text{Wert}')],
      cells: [
        [
          cell(Q.rat(k.c.startsWith('-') ? -1 : 1, 2), [{ value: Q.rat(a * value), text: `Teile noch durch ${a}.` }, { value: Q.rat(k.c.startsWith('-') ? 1 : -1, 2), text: 'Das Vorzeichen stimmt nicht.' }]),
          cell(x1, [{ value: Q.mul(x1, Q.rat(180)), text: 'Das ist der Winkel in Grad. Hier zählt das Bogenmaß.', bug: fnBug('deg-rad-mixed') }]),
          cell(x2, [{ value: x1, text: 'Das ist noch einmal die erste Lösung. In einer Umdrehung gibt es eine zweite.', bug: fnBug('second-angle-missing') }]),
        ],
      ],
      hints: [`Stell zuerst nach ${k.f} x um: Zahl weg, dann durch ${a} teilen.`, `Dann ist ${m(`\\${k.f} x=${k.c}`)}. Such beide Winkel am Einheitskreis.`],
      panel: { kind: 'unit-circle' },
    },
  };
}

/** sin x = c bzw. cos x = c in [0; 2π[ – mit Einheitskreis-Tafel. */
export const trigEquationGen: Spec = {
  id: fnGen('trig-equation'),
  title: 'sin x = c auf [0; 2π[',
  skills: [fnSkill('trig-basics')],
  modes: ['scratchpad'],
  difficulties: [1, 3, 4],
  provokes: [fnBug('deg-rad-mixed')],
  tip: fnLaw('root-ladder'),
  strategy: [],
  makeCore(rng, d): TaskCore {
    const cases = [
      { f: 'sin', c: '\\frac{1}{2}', x: [1, 5], den: 6 },
      { f: 'sin', c: '-\\frac{1}{2}', x: [7, 11], den: 6 },
      { f: 'cos', c: '\\frac{1}{2}', x: [1, 5], den: 3 },
      { f: 'cos', c: '-\\frac{1}{2}', x: [2, 4], den: 3 },
      { f: 'sin', c: '\\frac{\\sqrt{2}}{2}', x: [1, 3], den: 4 },
      { f: 'cos', c: '\\frac{\\sqrt{3}}{2}', x: [1, 11], den: 6 },
      { f: 'sin', c: '\\frac{\\sqrt{3}}{2}', x: [1, 2], den: 3 },
      { f: 'cos', c: '-\\frac{\\sqrt{2}}{2}', x: [3, 5], den: 4 },
      { f: 'sin', c: '-\\frac{\\sqrt{3}}{2}', x: [4, 5], den: 3 },
      { f: 'sin', c: '-\\frac{\\sqrt{2}}{2}', x: [5, 7], den: 4 },
      { f: 'cos', c: '-\\frac{\\sqrt{3}}{2}', x: [5, 7], den: 6 },
      { f: 'cos', c: '\\frac{\\sqrt{2}}{2}', x: [1, 7], den: 4 },
    ] as const;
    if (d >= 4) return shiftedTrigEquation(rng, cases.slice(0, 4));
    const k = rng.pick(d <= 2 ? cases.slice(0, 4) : cases.slice(4));
    const [x1, x2] = k.x.map((n) => Q.rat(n, k.den)) as [Rational, Rational];
    const twin = k.f === 'sin' ? 'π − x₁' : '2π − x₁';
    const wrongTwin = k.f === 'sin' ? Q.sub(Q.rat(2), x1) : Q.sub(Q.ONE, x1);
    return {
      start: sym('x'),
      instruction: `Löse ${m(`\\${k.f} x=${k.c}`)} für ${m('x\\in[0;2\\pi[')}. Trage die beiden Lösungen als Vielfaches von π ein (nur die Zahl vor π, ${m('x_1<x_2')}).`,
      targetForms: [],
      domain: { variables: [] },
      plot: plot([`\\${k.f}\\left(x\\right)`, { latex: L(k.c), tone: 'ghost', dashed: true }], [0, 2 * Math.PI], [-1.5, 1.5], { piAxis: true }),
      table: {
        corner: L(''),
        colHeads: [L('x_1:\\pi'), L('x_2:\\pi')],
        rowHeads: [L('\\text{Lösung}')],
        cells: [[cell(x1, [{ value: Q.mul(x1, Q.rat(180)), text: 'Das ist der Winkel in Grad. Hier zählt das Bogenmaß: durch 180 teilen, dann steht die Zahl vor π da.', bug: fnBug('deg-rad-mixed') }]), cell(x2, [{ value: x1, text: `Das ist noch einmal die erste Lösung. In einer Umdrehung gibt es eine zweite: ${twin}.`, bug: fnBug('second-angle-missing') }, { value: wrongTwin, text: `Die zweite Lösung beim ${k.f === 'sin' ? 'Sinus liegt symmetrisch zur y-Achse: π − x₁' : 'Kosinus liegt symmetrisch zur x-Achse: 2π − x₁'}.` }])]],
        hints: [`Ersten Wert in der Einheitskreis-Tafel suchen (Betrag ${m(k.c.replace('-', ''))}), dann das Vorzeichen über den Quadranten klären.`, `Zweite Lösung: ${twin}${k.c.startsWith('-') ? ' – bei negativem Wert liegen beide Lösungen in den Quadranten, in denen ' + k.f + ' negativ ist' : ''}.`],
        panel: { kind: 'unit-circle' },
      },
    };
  },
};

/** Grad oder Bogenmaß? (Auswahl) */
export const degOrRadGen: Spec = {
  id: fnGen('deg-or-rad'),
  title: 'Grad oder Bogenmaß?',
  skills: [fnSkill('trig-basics')],
  modes: ['scratchpad'],
  difficulties: [2],
  provokes: [fnBug('deg-rad-mixed')],
  tip: fnLaw('root-ladder'),
  strategy: [],
  makeCore(rng): TaskCore {
    const [g, f, val, swap] = rng.pick([
      [30, 'sin', '\\frac{1}{2}', '\\frac{\\sqrt{3}}{2}'],
      [60, 'cos', '\\frac{1}{2}', '\\frac{\\sqrt{3}}{2}'],
      [45, 'tan', '1', '0'],
      [90, 'sin', '1', '0'],
      [30, 'cos', '\\frac{\\sqrt{3}}{2}', '\\frac{1}{2}'],
      [60, 'sin', '\\frac{\\sqrt{3}}{2}', '\\frac{1}{2}'],
      [180, 'cos', '-1', '0'],
      [180, 'sin', '0', '-1'],
      [90, 'cos', '0', '1'],
      [120, 'cos', '-\\frac{1}{2}', '\\frac{1}{2}'],
      [150, 'sin', '\\frac{1}{2}', '-\\frac{1}{2}'],
      [270, 'sin', '-1', '0'],
      [135, 'tan', '-1', '1'],
      [360, 'cos', '1', '0'],
    ] as const);
    const r = piTex(Q.rat(g, 180));
    // Mal ist die Gleichung im Bogenmaß richtig, mal die mit Gradzeichen
    const inRad = rng.chance(0.5);
    if (!inRad) {
      return choiceCore({
        instruction: 'Ohne Gradzeichen ist ein Winkel im Bogenmaß gemeint.',
        question: 'Welche Gleichung stimmt?',
        options: shuffle(rng, [
          { text: m(`\\${f}\\left(${g}^{\\circ}\\right)=${val}`), correct: true, feedback: 'Richtig: Mit Gradzeichen sind Grad gemeint.' },
          { text: m(`\\${f}\\left(${g}\\right)=${val}`), correct: false, feedback: `Ohne Gradzeichen ist ${g} im Bogenmaß gemeint. Das sind viele Umdrehungen.`, bug: fnBug('deg-rad-mixed') },
          { text: m(`\\${f}\\left(${r}\\right)=${swap}`), correct: false, feedback: `Der Winkel passt zu ${g}°, aber der Wert ist verwechselt.` },
        ]),
        explanation: 'α° = α·π/180. 30° = π/6, 45° = π/4, 60° = π/3, 90° = π/2, 180° = π.',
      });
    }
    return choiceCore({
      instruction: 'Ohne Gradzeichen ist ein Winkel im Bogenmaß gemeint.',
      question: 'Welche Gleichung stimmt?',
      options: shuffle(rng, [
        { text: m(`\\${f}\\left(${r}\\right)=${val}`), correct: true, feedback: `Richtig: ${m(r)} im Bogenmaß entspricht ${g}°.` },
        { text: m(`\\${f}\\left(${g}\\right)=${val}`), correct: false, feedback: `Ohne Gradzeichen ist ${g} im Bogenmaß gemeint – das sind etwa ${Math.round((g * 180) / Math.PI)}°.`, bug: fnBug('deg-rad-mixed') },
        { text: m(`\\${f}\\left(${g}^{\\circ}\\right)=${swap}`), correct: false, feedback: 'Mit Gradzeichen wäre der Winkel richtig, aber der Wert ist verwechselt.' },
      ]),
      explanation: 'Taschenrechner und Formeln rechnen im Bogenmaß: α° = α·π/180. 30° = π/6, 45° = π/4, 60° = π/3, 90° = π/2.',
    });
  },
};

/* ───────────── F11 ───────────── */

/** a·sin(bx) + d am Graphen ablesen. */
export const sineParamsGen: Spec = {
  id: fnGen('sine-params'),
  title: 'Sinuskurve ablesen',
  skills: [fnSkill('sinusoid')],
  modes: ['scratchpad'],
  difficulties: [1, 3, 5],
  provokes: [fnBug('period-times-b')],
  tip: fnLaw('read-period'),
  strategy: [],
  makeCore(rng, d): TaskCore {
    const a = rng.pick(d <= 2 ? [1, 2, 3] : [-1, -2, -3]);
    const b = rng.pick(d <= 1 ? [Q.ONE, Q.rat(2)] : [Q.rat(1, 2), Q.rat(3), Q.rat(3, 2), Q.rat(2)]);
    const dd = rng.int(-2, 2);
    const bt = Q.eq(b, Q.ONE) ? '' : `${tex(b)}`;
    const body = `${a === 1 ? '' : a === -1 ? '-' : a}\\sin\\left(${bt}x\\right)${plus(dd)}`;
    const period = Q.div(Q.rat(2), b)!; // in Vielfachen von π
    return {
      start: sym('a'),
      instruction: `Der Graph gehört zu ${m('f(x)=a\\cdot\\sin(bx)+d')}. Lies a, die Periode p (als Vielfaches von π) und d ab und gib b an.`,
      targetForms: [],
      domain: { variables: [] },
      plot: plot([body, { latex: L(String(dd)), tone: 'ghost', dashed: true }], [0, 4 * Math.PI], [dd - 4, dd + 4], { piAxis: true }),
      table: {
        corner: L(''),
        colHeads: [L('a'), L('p:\\pi'), L('b'), L('d')],
        rowHeads: [L('\\text{Wert}')],
        cells: [
          [
            cell(a, a < 0 ? [{ value: Q.rat(-a), text: 'Fällt die Kurve hinter x = 0 zuerst ab, ist a negativ.' }] : []),
            cell(period),
            cell(b, [{ value: Q.div(Q.ONE, b)!, text: 'b = 2π/p: Kurze Periode heißt großes b.', bug: fnBug('period-times-b') }]),
            cell(dd),
          ],
        ],
        hints: ['a: halber Abstand zwischen Hoch- und Tiefpunkt; d: Höhe der Mittellinie (gestrichelt).', 'Periode p: Abstand zwischen zwei Hochpunkten. Dann b = 2π/p.'],
      },
    };
  },
  asks: {
    5(rng) {
      const kind = rng.int(0, 1);
      const [a, d] = [rng.int(1, 6), rng.int(-6, 6)];
      if (kind === 0) {
        return askCore({
          instruction: `Die Funktion ${tx('f(x)=a\\cdot \\sin(bx)+d')} mit ${tx('a>0')} hat die Wertemenge ${tx(`[${d - a};${d + a}]`)}. Wie groß sind ${tx('a')} und ${tx('d')}?`,
          find: [
            { name: 'a', value: a, wrong: [[2 * a, 'Das ist die ganze Höhe von unten bis oben. a ist die Hälfte.']] },
            { name: 'd', value: d, wrong: [[d + a, 'Das ist der höchste Wert. d liegt in der Mitte.']] },
          ],
          hints: ['Der Sinus läuft zwischen −1 und 1.', `Die Mitte zwischen ${d - a} und ${d + a} ist d.`],
          solution: `Mitte: ${tx(`d=${d}`)}. Von der Mitte bis zum Rand: ${tx(`a=${a}`)}.`,
        });
      }
      const [n, len] = [rng.int(1, 6), rng.int(1, 4)];
      // n Schwingungen auf der Länge len·π
      const p = Q.rat(len, n);
      const b = Q.div(Q.rat(2), p)!;
      return askCore({
        instruction: `Eine Schwingung ${tx('f(x)=\\sin(bx)')} macht auf einer Länge von ${tx(piTex(Q.rat(len)))} genau ${n} ${n === 1 ? 'volle Schwingung' : 'volle Schwingungen'}. Wie groß ist die Periode als Vielfaches von π, und wie groß ist ${tx('b')}?`,
        find: [
          { name: 'p:\\pi', value: p, wrong: [[Q.rat(len * n), 'Die Länge wird auf die Schwingungen aufgeteilt, nicht vervielfacht.']] },
          { name: 'b', value: b, wrong: [[p, 'Das ist die Periode. b ist 2π durch die Periode.', fnBug('period-times-b')], [Q.mul(Q.rat(2), p), 'Kurze Periode heißt großes b: teilen statt malnehmen.', fnBug('period-times-b')]] },
        ],
        hints: ['Die Periode ist die Länge einer einzigen Schwingung.', `${tx(`p=${tn(p)}\\cdot \\pi`)}. Dann ${tx('b=\\frac{2\\pi}{p}')}.`],
        solution: `${tx(`p=${tn(p)}\\cdot \\pi`)} und ${tx(`b=2:${tn(p)}=${tn(b)}`)}.`,
      });
    },
  },
};

/** Pendel oder Riesenrad: aus Höchst- und Tiefstwert auch den Wert dazwischen bestimmen. */
function oscillationFromGraph(rng: Rng): TaskCore {
  const [a, low, half] = [rng.int(5, 30), rng.int(1, 8), rng.int(2, 9)];
  const high = low + 2 * a;
  const mid = low + a;
  return askCore({
    instruction: `Eine Gondel im Riesenrad ist unten ${low} m und oben ${high} m über dem Boden. Von unten nach oben braucht sie ${half} Minuten. Wie groß sind Amplitude ${tx('a')}, Mittelhöhe ${tx('d')} und Periode ${tx('p')} (in Minuten)?`,
    find: [
      { name: 'a', value: a, wrong: [[2 * a, 'Das ist der ganze Höhenunterschied. Die Amplitude ist die Hälfte.'], [high, 'Das ist die größte Höhe.']] },
      { name: 'd', value: mid, wrong: [[a, 'Die Mitte liegt über dem Boden, der tiefste Punkt gehört dazu.']] },
      { name: 'p', value: 2 * half, wrong: [[half, 'Von unten nach oben ist erst eine halbe Umdrehung.']] },
    ],
    hints: ['Amplitude: halber Abstand zwischen oben und unten. Mittelhöhe: genau dazwischen.', `Unterschied: ${tx(`${high}-${low}=${2 * a}`)}. Eine ganze Umdrehung dauert doppelt so lange wie der Weg nach oben.`],
    solution: `${tx(`a=${2 * a}:2=${a}`)}, ${tx(`d=${low}+${a}=${mid}`)}, ${tx(`p=2\\cdot ${half}=${2 * half}`)}.`,
  });
}

/** Aus Hoch- und Tiefpunkt (Gezeiten): a, d und Periode. */
export const sineFromExtremaGen: Spec = {
  id: fnGen('sine-from-extrema'),
  title: 'Sinusmodell aus Hoch- und Tiefpunkt',
  skills: [fnSkill('sinusoid')],
  modes: ['scratchpad'],
  difficulties: [2, 4],
  provokes: [],
  strategy: [],
  makeCore(rng, level): TaskCore {
    const p = rng.pick([12, 24]);
    const xH = rng.int(1, 5);
    const xT = xH + p / 2;
    const d0 = rng.int(2, 6);
    if (level >= 4) return oscillationFromGraph(rng);
    const a0 = rng.int(1, 3);
    const yH = d0 + a0;
    const yT = d0 - a0;
    const unit = p === 12 ? 'Stunden' : 'Stunden, Tagesgang';
    return {
      start: sym('a'),
      instruction: `Ein Pegel schwankt sinusförmig: Hochwasser ${m(`${yH}\\,\\text{m}`)} um ${xH} Uhr, das nächste Niedrigwasser ${m(`${yT}\\,\\text{m}`)} um ${xT} Uhr (t in ${unit}). Bestimme a, d und die Periode p von ${m('h(t)=a\\cdot\\sin(b(t-c))+d')}.`,
      targetForms: [],
      domain: { variables: [] },
      table: {
        corner: L(''),
        colHeads: [L('a'), L('d'), L('p')],
        rowHeads: [L('\\text{Wert}')],
        cells: [
          [
            cell(a0, [{ value: Q.rat(yH - yT), text: 'a ist die HALBE Differenz zwischen Hoch- und Tiefwert.' }]),
            cell(d0, [{ value: Q.rat(yH - yT), text: 'd ist der Mittelwert von Hoch- und Tiefwert.' }]),
            cell(p, [{ value: Q.rat(p / 2), text: 'Von Hoch zu Tief ist erst eine halbe Periode.' }]),
          ],
        ],
        hints: ['a = (Hoch − Tief)/2, d = (Hoch + Tief)/2.', 'Hoch → Tief ist eine halbe Periode, also p = 2 · Zeitabstand. Danach b = 2π/p.'],
      },
    };
  },
};

/** Periode und Verschiebung von sin(bx − e) (Auswahl mit den beiden typischen Fehlern). */
export const sineDescribeGen: Spec = {
  id: fnGen('sine-describe'),
  title: 'Periode und Verschiebung',
  skills: [fnSkill('sinusoid')],
  modes: ['scratchpad'],
  difficulties: [2, 4],
  provokes: [fnBug('period-times-b'), fnBug('phase-c-not-cb')],
  tip: fnLaw('read-period'),
  strategy: [],
  makeCore(rng, d): TaskCore {
    const b = rng.pick([2, 3, 4, 5, 6]);
    // Stufe 2: ganze Vielfache von π, Stufe 4: Brüche
    const e = d <= 2 ? rng.pick([Q.ONE, Q.rat(3), Q.rat(1, 2)]) : rng.pick([Q.rat(1, 3), Q.rat(3, 2), Q.rat(2, 3), Q.rat(1, 4), Q.rat(3, 4)]); // Verschiebung im Term: bx − e·π
    // Unterscheiden sich e/b und e um ganze Perioden, wäre die falsche Antwort auch richtig
    if (Number.isInteger(((b - 1) * Q.toNumber(e)) / 2)) return sineDescribeGen.makeCore(rng, d, 'scratchpad');
    const c = Q.div(e, Q.rat(b))!; // tatsächliche Verschiebung c = e/b (·π)
    const period = Q.rat(2, b);
    const body = `\\sin\\left(${b}x-${piTex(e)}\\right)`;
    const opt = (p: Rational, s: Rational) => `Periode ${m(piTex(p))}, um ${m(piTex(s))} nach rechts verschoben`;
    return {
      ...choiceCore({
        instruction: `Gegeben ist ${m(`f(x)=${body}`)}.`,
        question: 'Welche Beschreibung stimmt?',
        options: shuffle(rng, [
          { text: opt(period, c), correct: true, feedback: `Richtig: ausklammern ergibt ${m(`\\sin\\left(${b}\\left(x-${piTex(c)}\\right)\\right)`)}, Periode ${m(piTex(period))}.` },
          { text: opt(period, e), correct: false, feedback: `Erst ${b} ausklammern: ${m(`${b}x-${piTex(e)}=${b}\\left(x-${piTex(c)}\\right)`)}. Verschoben wird um die Zahl in der Klammer.`, bug: fnBug('phase-c-not-cb') },
          { text: opt(Q.rat(2 * b), c), correct: false, feedback: 'Der Faktor b macht die Schwingung schneller: p = 2π/b, nicht 2π·b.', bug: fnBug('period-times-b') },
          { text: opt(Q.rat(2 * b), e), correct: false, feedback: 'Beide Fehler: p = 2π/b, und die Verschiebung erst nach dem Ausklammern ablesen.' },
        ]),
        explanation: 'a·sin(b(x − c)) + d: Periode 2π/b, Verschiebung c nach rechts – c erst nach dem Ausklammern von b ablesen.',
      }),
      plot: plot([{ latex: L('\\sin\\left(x\\right)'), tone: 'ghost' }, body], [0, 2 * Math.PI], [-1.5, 1.5], { piAxis: true }),
    };
  },
};

/* ───────────── F14 ───────────── */

const ADDITION_ALL: readonly string[] = [
  '\\sin\\left(\\frac{\\pi}{3}+\\frac{\\pi}{6}\\right)',
  '\\cos\\left(\\frac{\\pi}{3}+\\frac{\\pi}{6}\\right)',
  '\\sin\\left(\\frac{\\pi}{3}-\\frac{\\pi}{6}\\right)',
  '\\sin\\left(\\frac{\\pi}{4}+\\frac{\\pi}{4}\\right)',
  '\\cos\\left(\\frac{\\pi}{4}+\\frac{\\pi}{4}\\right)',
  '\\sin\\left(\\frac{2\\pi}{3}-\\frac{\\pi}{6}\\right)',
  '\\cos\\left(\\frac{2\\pi}{3}-\\frac{\\pi}{6}\\right)',
  '\\cos\\left(\\frac{\\pi}{3}+\\frac{\\pi}{3}\\right)',
  '\\cos\\left(\\frac{\\pi}{6}+\\frac{\\pi}{6}\\right)',
  '\\cos\\left(\\frac{\\pi}{4}-\\frac{\\pi}{4}\\right)',
  '\\sin\\left(\\frac{\\pi}{2}+\\frac{\\pi}{6}\\right)',
  '\\sin\\left(\\pi-\\frac{\\pi}{6}\\right)',
  '\\cos\\left(\\pi-\\frac{\\pi}{3}\\right)',
  '\\cos\\left(\\pi+\\frac{\\pi}{3}\\right)',
  '\\sin\\left(\\pi+\\frac{\\pi}{6}\\right)',
];
/** Aufgaben, bei denen sin(a) + sin(b) zufällig stimmt, taugen nicht zum Üben. */
const needsTheorem = (latex: string): boolean => {
  const m = /^\\(sin|cos)\\left\((.+)([+-])(.+?)\\right\)$/.exec(latex)!;
  const f = m[1] === 'sin' ? Math.sin : Math.cos;
  const [a, b] = [evalFloat(parseLatex(m[2]!), {})!, evalFloat(parseLatex(m[4]!), {})!];
  const s = m[3] === '+' ? 1 : -1;
  return Math.abs(f(a + s * b) - (f(a) + s * f(b))) > 1e-9;
};
const ADDITION_CASES = ADDITION_ALL.filter(needsTheorem);
/** Stufe 1: ein Winkel ist π/2 oder π, die Hälfte der Glieder fällt weg. */
const ADDITION_EASY = ['\\frac{\\pi}{2}', '\\pi', '\\frac{3\\pi}{2}', '2\\pi'].flatMap((a) => ['\\frac{\\pi}{6}', '\\frac{\\pi}{3}'].flatMap((b) => ['+', '-'].flatMap((s) => ['\\sin', '\\cos'].map((f) => `${f}\\left(${a}${s}${b}\\right)`)))).filter(needsTheorem);

/** Additionstheorem anwenden, Werte einsetzen, ausrechnen. */
export const additionValueGen: Spec = {
  id: fnGen('addition-value'),
  title: 'Additionstheorem anwenden',
  skills: [fnSkill('addition')],
  modes: ['scratchpad', 'bug-hunt', 'gap-fill'],
  difficulties: [1, 3, 5],
  provokes: [fnBug('sin-additive')],
  strategy: [additionTheorem, trigValue, foldExactProducts, combineConstants, evaluateFn, foldExactSums],
  makeCore(rng, d) {
    return {
      start: parseLatex(rng.pick(d <= 1 ? ADDITION_EASY : ADDITION_CASES)),
      instruction: 'Berechne mit dem Additionstheorem und den Werten am Einheitskreis – ohne die Winkel zuerst zusammenzufassen.',
      targetForms: NUMBER,
      domain: { variables: [], params: { table: 'unit-circle' } },
    };
  },
  asks: {
    5: again((rng) => {
      // Zwei rechtwinklige Dreiecke mit ganzen Seiten
      const T = [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17]] as const;
      const [A, B] = [rng.pick(T), rng.pick(T)];
      if (A[2] === B[2]) return null;
      const [fn, plusSign] = [rng.pick(['sin', 'cos'] as const), rng.chance(0.5)];
      const s = plusSign ? 1 : -1;
      const den = A[2] * B[2];
      const [p, q] = fn === 'sin' ? [A[0] * B[1], s * A[1] * B[0]] : [A[1] * B[1], -s * A[0] * B[0]];
      const [cosA, value] = [Q.rat(A[1], A[2]), Q.rat(p + q, den)];
            const naive = fn === 'sin' ? Q.add(Q.rat(A[0], A[2]), Q.rat(s * B[0], B[2])) : Q.add(cosA, Q.rat(s * B[1], B[2]));
      return askCore({
        instruction: `Die spitzen Winkel α und β haben ${tx(`\\sin\\alpha=\\frac{${A[0]}}{${A[2]}}`)} und ${tx(`\\sin\\beta=\\frac{${B[0]}}{${B[2]}}`)}. Wie groß sind ${tx('\\cos\\alpha')}, ${tx('\\cos\\beta')} und ${tx(`\\${fn}(\\alpha${plusSign ? '+' : '-'}\\beta)`)}?`,
        find: [
          { name: '\\cos\\alpha', value: cosA, wrong: [[Q.sub(Q.ONE, Q.rat(A[0], A[2])), 'Es gilt sin² + cos² = 1, mit Quadraten.']] },
          { name: '\\cos\\beta', value: Q.rat(B[1], B[2]), wrong: [[Q.sub(Q.ONE, Q.rat(B[0], B[2])), 'Es gilt sin² + cos² = 1, mit Quadraten.']] },
          { name: `\\${fn}(\\alpha${plusSign ? '+' : '-'}\\beta)`, value, wrong: [[naive, 'Man darf nicht einfach die beiden Werte verrechnen. Es braucht das Additionstheorem.', fnBug('sin-additive')], [Q.rat(p - q, den), 'Das Vorzeichen in der Mitte ist falsch. Beim Kosinus dreht es sich um, beim Sinus nicht.']] },
        ],
        hints: ['Zeichne zu jedem Winkel ein rechtwinkliges Dreieck. Die fehlende Seite liefert der Satz des Pythagoras.', `${tx(fn === 'sin' ? `\\sin\\alpha\\cos\\beta${plusSign ? '+' : '-'}\\cos\\alpha\\sin\\beta` : `\\cos\\alpha\\cos\\beta${plusSign ? '-' : '+'}\\sin\\alpha\\sin\\beta`)}.`],
        solution: `${tx(`\\cos\\alpha=${tn(cosA)}`)}, ${tx(`\\cos\\beta=${tn(Q.rat(B[1], B[2]))}`)}. Dann ${tx(`\\frac{${p}}{${den}}${q < 0 ? '-' : '+'}\\frac{${Math.abs(q)}}{${den}}=${tn(value)}`)}.`,
      });
    }),
  },
};

/** sin 75°, cos 15° … exakt (Auswahl). */
export const additionChoiceGen: Spec = {
  id: fnGen('addition-choice'),
  title: 'sin 75° exakt',
  skills: [fnSkill('addition')],
  modes: ['scratchpad'],
  difficulties: [2, 4],
  provokes: [fnBug('sin-additive')],
  strategy: [],
  makeCore(rng, d): TaskCore {
    const sum = '\\frac{\\sqrt{6}+\\sqrt{2}}{4}';
    const diff = '\\frac{\\sqrt{6}-\\sqrt{2}}{4}';
    const cases = [
      { q: '\\sin 75^{\\circ}', split: '\\sin(45^{\\circ}+30^{\\circ})', right: sum, additive: '\\frac{\\sqrt{2}+1}{2}', sign: diff },
      { q: '\\cos 75^{\\circ}', split: '\\cos(45^{\\circ}+30^{\\circ})', right: diff, additive: '\\frac{\\sqrt{2}+\\sqrt{3}}{2}', sign: sum },
      { q: '\\sin 15^{\\circ}', split: '\\sin(45^{\\circ}-30^{\\circ})', right: diff, additive: '\\frac{\\sqrt{2}-1}{2}', sign: sum },
      { q: '\\cos 15^{\\circ}', split: '\\cos(45^{\\circ}-30^{\\circ})', right: sum, additive: '\\frac{\\sqrt{2}-\\sqrt{3}}{2}', sign: diff },
      { q: '\\sin 105^{\\circ}', split: '\\sin(60^{\\circ}+45^{\\circ})', right: sum, additive: '\\frac{\\sqrt{3}+\\sqrt{2}}{2}', sign: diff },
      { q: '\\cos 105^{\\circ}', split: '\\cos(60^{\\circ}+45^{\\circ})', right: `-${diff}`, additive: '\\frac{1+\\sqrt{2}}{2}', sign: sum },
    ];
    if (d >= 4) {
      // Stufe 4: den passenden Ansatz erkennen, Winkel und Vorzeichen stehen zur Wahl
      const [a, b] = rng.pick([[45, 30], [60, 45], [90, 30], [120, 45], [135, 30], [60, 30], [180, 45], [150, 45]] as const);
      const [plusSign, f] = [rng.chance(0.5), rng.pick(['sin', 'cos'] as const)];
      const angle = plusSign ? a + b : a - b;
      const t = (g: string, x: number) => `\\${g} ${x}^{\\circ}`;
      const s = plusSign ? '+' : '-';
      const flip = plusSign ? '-' : '+';
      const right = f === 'sin' ? `${t('sin', a)}\\cdot ${t('cos', b)}${s}${t('cos', a)}\\cdot ${t('sin', b)}` : `${t('cos', a)}\\cdot ${t('cos', b)}${flip}${t('sin', a)}\\cdot ${t('sin', b)}`;
      const sign = f === 'sin' ? `${t('sin', a)}\\cdot ${t('cos', b)}${flip}${t('cos', a)}\\cdot ${t('sin', b)}` : `${t('cos', a)}\\cdot ${t('cos', b)}${s}${t('sin', a)}\\cdot ${t('sin', b)}`;
      const other = f === 'sin' ? `${t('cos', a)}\\cdot ${t('cos', b)}${flip}${t('sin', a)}\\cdot ${t('sin', b)}` : `${t('sin', a)}\\cdot ${t('cos', b)}${s}${t('cos', a)}\\cdot ${t('sin', b)}`;
      return choiceCore({
        instruction: `Berechne ${m(t(f, angle))} als ${m(`\\${f}(${a}^{\\circ}${s}${b}^{\\circ})`)}.`,
        question: 'Welcher Ansatz stimmt?',
        options: shuffle(rng, [
          { text: m(right), correct: true, feedback: f === 'sin' ? 'Richtig: Beim Sinus werden sin und cos gemischt, und das Zeichen bleibt.' : 'Richtig: Beim Kosinus stehen gleiche Funktionen zusammen, und das Zeichen dreht sich um.' },
          { text: m(sign), correct: false, feedback: f === 'sin' ? 'Beim Sinus bleibt das Zeichen in der Mitte erhalten.' : 'Beim Kosinus dreht sich das Zeichen in der Mitte um.' },
          { text: m(other), correct: false, feedback: `Das ist der Ansatz für den ${f === 'sin' ? 'Kosinus' : 'Sinus'}.` },
          { text: m(`${t(f, a)}${s}${t(f, b)}`), correct: false, feedback: 'sin und cos lassen sich nicht einfach auf die beiden Winkel verteilen.', bug: fnBug('sin-additive') },
        ]),
        explanation: 'sin(α ± β) = sin α cos β ± cos α sin β, cos(α ± β) = cos α cos β ∓ sin α sin β.',
      });
    }
    const k = rng.pick(cases);
    return choiceCore({
      instruction: `Berechne ${m(k.q)} exakt über ${m(k.split)}.`,
      question: 'Welcher Wert stimmt?',
      options: shuffle(rng, [
        { text: m(k.right), correct: true, feedback: 'Richtig: Setz die Werte der bekannten Winkel ins Additionstheorem ein, zum Beispiel √2/2 · √3/2 = √6/4.' },
        { text: m(k.additive), correct: false, feedback: 'Hier wurde der Winkel einfach verteilt. sin und cos sind nicht additiv – das Additionstheorem mischt sin und cos.', bug: fnBug('sin-additive') },
        { text: m(k.sign), correct: false, feedback: 'Vorzeichen vertauscht: sin(α ± β) behält das Zeichen, cos(α ± β) dreht es um.' },
      ]),
      explanation: 'sin(α ± β) = sin α cos β ± cos α sin β, cos(α ± β) = cos α cos β ∓ sin α sin β.',
    });
  },
};

/** Doppelter Winkel und sin² + cos² = 1 (Auswahl). */
export const doubleAngleGen: Spec = {
  id: fnGen('double-angle'),
  title: 'Doppelter Winkel',
  skills: [fnSkill('addition')],
  modes: ['scratchpad'],
  difficulties: [2, 4],
  provokes: [fnBug('sin-additive'), fnBug('angle-factor-out'), fnBug('angle-cancelled')],
  strategy: [],
  makeCore(rng, d): TaskCore {
    const all: readonly { q: string; right: string; wrong: readonly string[]; bug?: string }[] = [
      { q: '\\sin(2x)', right: '2\\sin x\\cos x', wrong: ['2\\sin x', '\\sin^{2}x+\\cos^{2}x'], bug: 'angle-factor-out' },
      { q: '\\frac{\\sin(2x)}{2}', right: '\\sin x\\cos x', wrong: ['\\sin x', '\\sin^{2}x'], bug: 'angle-cancelled' },
      { q: '\\cos(2x)', right: '\\cos^{2}x-\\sin^{2}x', wrong: ['2\\cos x', '2\\sin x\\cos x'], bug: 'angle-factor-out' },
      { q: '1-2\\sin^{2}x', right: '\\cos(2x)', wrong: ['\\sin(2x)', '\\cos^{2}x'] },
      { q: '\\frac{\\sin(2x)}{2\\cos x}', right: '\\sin x', wrong: ['\\tan(2x)', '\\frac{\\tan x}{2}'] },
      { q: '2\\cos^{2}x-1', right: '\\cos(2x)', wrong: ['2\\cos(2x)', '\\sin^{2}x'] },
      { q: '\\left(\\sin x+\\cos x\\right)^{2}', right: '1+\\sin(2x)', wrong: ['1', '\\sin(2x)+\\cos(2x)'] },
      { q: '\\frac{\\sin(2x)}{\\sin x}', right: '2\\cos x', wrong: ['2', '\\sin x'], bug: 'angle-cancelled' },
      { q: '\\frac{1-\\cos(2x)}{2}', right: '\\sin^{2}x', wrong: ['\\sin x', '\\cos^{2}x'] },
    ];
    if (d >= 4) {
      // Stufe 4: Werte ausrechnen, ohne den Winkel zu kennen
      const [p, q, r] = rng.pick([[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17]] as const);
      const wantSin = rng.chance(0.5);
      const right = wantSin ? Q.rat(2 * p * q, r * r) : Q.rat(q * q - p * p, r * r);
      const naive = wantSin ? Q.rat(2 * p, r) : Q.rat(2 * q, r);
      const wrong = wantSin ? Q.rat(q * q - p * p, r * r) : Q.rat(2 * p * q, r * r);
      const f = wantSin ? '\\sin(2x)' : '\\cos(2x)';
      return choiceCore({
        instruction: `Für einen spitzen Winkel x gilt ${m(`\\sin x=${tex(Q.rat(p, r))}`)} und ${m(`\\cos x=${tex(Q.rat(q, r))}`)}.`,
        question: `Wie groß ist ${m(f)}?`,
        options: shuffle(rng, [
          { text: m(tex(right)), correct: true, feedback: wantSin ? 'Richtig: 2 · sin x · cos x.' : 'Richtig: cos²x − sin²x.' },
          { text: m(tex(naive)), correct: false, feedback: 'Der Winkel wurde verdoppelt, nicht der Wert.', bug: fnBug('angle-factor-out') },
          { text: m(tex(wrong)), correct: false, feedback: `Das ist ${wantSin ? 'cos(2x)' : 'sin(2x)'}.` },
          { text: m(tex(Q.neg(right))), correct: false, feedback: wantSin ? 'Beide Werte sind positiv, das Produkt also auch.' : 'Reihenfolge vertauscht: cos²x − sin²x.' },
        ]),
        explanation: 'sin(2x) = 2 sin x cos x, cos(2x) = cos²x − sin²x.',
      });
    }
    const k = rng.pick(all);
    const opts: ChoiceOption[] = [
      { text: m(k.right), correct: true, feedback: 'Richtig: doppelter Winkel = Additionstheorem mit α = β = x.' },
      { text: m(k.wrong[0]!), correct: false, feedback: 'Setz zur Probe x = 45° ein. Beim doppelten Winkel hilft das Additionstheorem mit α = β = x.', bug: fnBug(k.bug ?? 'sin-additive') },
      { text: m(k.wrong[1]!), correct: false, feedback: 'Setz zur Probe x = 90° oder x = 45° ein: Links und rechts kommt Verschiedenes heraus.' },
    ];
    return choiceCore({
      instruction: `Vereinfache ${m(k.q)}.`,
      question: 'Welcher Term ist gleichwertig?',
      options: shuffle(rng, opts),
      explanation: 'sin(2x) = 2 sin x cos x, cos(2x) = cos²x − sin²x = 1 − 2 sin²x = 2 cos²x − 1.',
    });
  },
};

export const TRIG_GENERATORS: readonly Spec[] = [
  degRadGen,
  unitCircleValueGen,
  trigEquationGen,
  degOrRadGen,
  sineParamsGen,
  sineFromExtremaGen,
  sineDescribeGen,
  additionValueGen,
  additionChoiceGen,
  doubleAngleGen,
];

/** Generatoren F10 Bogenmaß und Einheitskreis, F11 Allgemeine Sinusfunktion, F14 Additionstheoreme. */
import { parseLatex } from '@core/cas/adapter/latex-parser';
import { choiceCore, shuffle } from '@core/learning/generator/choice';
import type { ChoiceOption, TableCell, TaskCore } from '@core/learning/types';
import { sym } from '@core/math/ast';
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

/** Grad ↔ Bogenmaß (Bogenmaß als Vielfaches von π). */
export const degRadGen: Spec = {
  id: fnGen('deg-rad'),
  title: 'Grad und Bogenmaß',
  skills: [fnSkill('trig-basics')],
  modes: ['scratchpad'],
  difficulties: ALL,
  provokes: [fnBug('deg-rad-mixed')],
  strategy: [],
  makeCore(rng, d): TaskCore {
    const pool = d <= 2 ? DEG.slice(0, 8) : DEG;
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
      const v = rng.pick(d <= 1 ? RATIONAL_VALUES.filter((x) => Q.toNumber(x.r) <= 0.5 + 1e-9) : RATIONAL_VALUES);
      const r = d >= 5 && rng.chance(0.4) ? Q.add(v.r, Q.rat(2)) : d >= 4 && rng.chance(0.3) ? Q.neg(v.r) : v.r;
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
};

/** sin x = c bzw. cos x = c in [0; 2π[ – mit Einheitskreis-Tafel. */
export const trigEquationGen: Spec = {
  id: fnGen('trig-equation'),
  title: 'sin x = c auf [0; 2π[',
  skills: [fnSkill('trig-basics')],
  modes: ['scratchpad'],
  difficulties: ALL,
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
    ] as const;
    const k = rng.pick(d <= 2 ? cases.slice(0, 4) : cases);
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
        hints: [`Ersten Wert in der Einheitskreis-Tafel suchen (Betrag ${k.c.replace('-', '')}), dann das Vorzeichen über den Quadranten klären.`, `Zweite Lösung: ${twin}${k.c.startsWith('-') ? ' – bei negativem Wert liegen beide Lösungen in den Quadranten, in denen ' + k.f + ' negativ ist' : ''}.`],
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
  difficulties: ALL,
  provokes: [fnBug('deg-rad-mixed')],
  tip: fnLaw('root-ladder'),
  strategy: [],
  makeCore(rng): TaskCore {
    const [g, f, val] = rng.pick([
      [30, 'sin', '\\frac{1}{2}'],
      [60, 'cos', '\\frac{1}{2}'],
      [45, 'tan', '1'],
      [90, 'sin', '1'],
    ] as const);
    const r = piTex(Q.rat(g, 180));
    return choiceCore({
      instruction: 'Ohne Gradzeichen ist ein Winkel im Bogenmaß gemeint.',
      question: 'Welche Gleichung stimmt?',
      options: shuffle(rng, [
        { text: m(`\\${f}\\left(${r}\\right)=${val}`), correct: true, feedback: `Richtig: ${r.replace('\\frac{\\pi}{', 'π/').replace('}', '')} im Bogenmaß entspricht ${g}°.` },
        { text: m(`\\${f}\\left(${g}\\right)=${val}`), correct: false, feedback: `Ohne Gradzeichen ist ${g} im Bogenmaß gemeint – das sind etwa ${Math.round((g * 180) / Math.PI)}°.`, bug: fnBug('deg-rad-mixed') },
        { text: m(`\\${f}\\left(${g}^{\\circ}\\right)=${f === 'tan' ? '0' : f === 'sin' ? (g === 90 ? '0' : '\\frac{\\sqrt{3}}{2}') : '\\frac{\\sqrt{3}}{2}'}`), correct: false, feedback: 'Wert verwechselt: Wurzel-Leiter √0/2, √1/2, √2/2, √3/2, √4/2 für 0°, 30°, 45°, 60°, 90° (Sinus; Kosinus rückwärts).' },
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
  difficulties: ALL,
  provokes: [fnBug('period-times-b')],
  tip: fnLaw('read-period'),
  strategy: [],
  makeCore(rng, d): TaskCore {
    const a = rng.pick(d <= 2 ? [1, 2, 3] : [1, 2, 3, -2]);
    const b = rng.pick(d <= 1 ? [Q.ONE, Q.rat(2)] : [Q.rat(1, 2), Q.ONE, Q.rat(2)]);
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
};

/** Aus Hoch- und Tiefpunkt (Gezeiten): a, d und Periode. */
export const sineFromExtremaGen: Spec = {
  id: fnGen('sine-from-extrema'),
  title: 'Sinusmodell aus Hoch- und Tiefpunkt',
  skills: [fnSkill('sinusoid')],
  modes: ['scratchpad'],
  difficulties: ALL,
  provokes: [],
  strategy: [],
  makeCore(rng): TaskCore {
    const p = rng.pick([12, 24]);
    const xH = rng.int(1, 5);
    const xT = xH + p / 2;
    const d0 = rng.int(2, 6);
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
  difficulties: ALL,
  provokes: [fnBug('period-times-b'), fnBug('phase-c-not-cb')],
  tip: fnLaw('read-period'),
  strategy: [],
  makeCore(rng): TaskCore {
    const b = rng.pick([2, 3, 4]);
    const e = rng.pick([Q.ONE, Q.rat(1, 2)]); // Verschiebung im Term: bx − e·π
    const c = Q.div(e, Q.rat(b))!; // tatsächliche Verschiebung c = e/b (·π)
    const period = Q.rat(2, b);
    const body = `\\sin\\left(${b}x-${piTex(e)}\\right)`;
    const opt = (p: Rational, s: Rational) => `Periode ${m(piTex(p))}, um ${m(piTex(s))} nach rechts verschoben`;
    return {
      ...choiceCore({
        instruction: `Gegeben ist ${m(`f(x)=${body}`)}.`,
        question: 'Welche Beschreibung stimmt?',
        options: shuffle(rng, [
          { text: opt(period, c), correct: true, feedback: `Richtig: ausklammern ergibt sin(${b}(x − ${piTex(c).replace(/\\frac\{\\pi\}\{(\d+)\}/, 'π/$1')})); Periode 2π/${b}.` },
          { text: opt(period, e), correct: false, feedback: `Erst ${b} ausklammern: ${b}x − ${piTex(e)} = ${b}(x − ${piTex(c)}). Verschoben wird um c = e/b.`, bug: fnBug('phase-c-not-cb') },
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

const ADDITION_CASES: readonly string[] = [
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
];

/** Additionstheorem anwenden, Werte einsetzen, ausrechnen. */
export const additionValueGen: Spec = {
  id: fnGen('addition-value'),
  title: 'Additionstheorem anwenden',
  skills: [fnSkill('addition')],
  modes: ['scratchpad', 'bug-hunt', 'gap-fill'],
  difficulties: ALL,
  provokes: [fnBug('sin-additive')],
  strategy: [additionTheorem, trigValue, foldExactProducts, combineConstants, evaluateFn, foldExactSums],
  makeCore(rng) {
    return {
      start: parseLatex(rng.pick(ADDITION_CASES)),
      instruction: 'Berechne mit dem Additionstheorem und den Werten am Einheitskreis – ohne die Winkel zuerst zusammenzufassen.',
      targetForms: NUMBER,
      domain: { variables: [], params: { table: 'unit-circle' } },
    };
  },
};

/** sin 75°, cos 15° … exakt (Auswahl). */
export const additionChoiceGen: Spec = {
  id: fnGen('addition-choice'),
  title: 'sin 75° exakt',
  skills: [fnSkill('addition')],
  modes: ['scratchpad'],
  difficulties: ALL,
  provokes: [fnBug('sin-additive')],
  strategy: [],
  makeCore(rng): TaskCore {
    const k = rng.pick([
      { q: '\\sin 75^{\\circ}', split: '\\sin(45^{\\circ}+30^{\\circ})', right: '\\frac{\\sqrt{6}+\\sqrt{2}}{4}', additive: '\\frac{\\sqrt{2}+1}{2}', sign: '\\frac{\\sqrt{6}-\\sqrt{2}}{4}' },
      { q: '\\cos 75^{\\circ}', split: '\\cos(45^{\\circ}+30^{\\circ})', right: '\\frac{\\sqrt{6}-\\sqrt{2}}{4}', additive: '\\frac{\\sqrt{2}+\\sqrt{3}}{2}', sign: '\\frac{\\sqrt{6}+\\sqrt{2}}{4}' },
      { q: '\\sin 15^{\\circ}', split: '\\sin(45^{\\circ}-30^{\\circ})', right: '\\frac{\\sqrt{6}-\\sqrt{2}}{4}', additive: '\\frac{\\sqrt{2}-1}{2}', sign: '\\frac{\\sqrt{6}+\\sqrt{2}}{4}' },
      { q: '\\cos 15^{\\circ}', split: '\\cos(45^{\\circ}-30^{\\circ})', right: '\\frac{\\sqrt{6}+\\sqrt{2}}{4}', additive: '\\frac{\\sqrt{2}-\\sqrt{3}}{2}', sign: '\\frac{\\sqrt{6}-\\sqrt{2}}{4}' },
    ]);
    return choiceCore({
      instruction: `Berechne ${m(k.q)} exakt über ${m(k.split)}.`,
      question: 'Welcher Wert stimmt?',
      options: shuffle(rng, [
        { text: m(k.right), correct: true, feedback: 'Richtig: sin/cos(α ± β) mit den Werten von 45° und 30°; √2/2 · √3/2 = √6/4.' },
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
  difficulties: ALL,
  provokes: [fnBug('sin-additive')],
  strategy: [],
  makeCore(rng): TaskCore {
    const k = rng.pick([
      { q: '\\sin(2x)', right: '2\\sin x\\cos x', wrong: ['2\\sin x', '\\sin^{2}x+\\cos^{2}x'] },
      { q: '\\cos(2x)', right: '\\cos^{2}x-\\sin^{2}x', wrong: ['2\\cos x', '2\\sin x\\cos x'] },
      { q: '1-2\\sin^{2}x', right: '\\cos(2x)', wrong: ['\\sin(2x)', '\\cos^{2}x'] },
      { q: '\\frac{\\sin(2x)}{2\\cos x}', right: '\\sin x', wrong: ['\\tan(2x)', '\\frac{\\tan x}{2}'] },
    ]);
    const opts: ChoiceOption[] = [
      { text: m(k.right), correct: true, feedback: 'Richtig: doppelter Winkel = Additionstheorem mit α = β = x.' },
      { text: m(k.wrong[0]!), correct: false, feedback: 'Der Winkel lässt sich nicht als Faktor herausziehen: sin(2x) ≠ 2 sin x. Additionstheorem mit α = β = x verwenden.', bug: fnBug('sin-additive') },
      { text: m(k.wrong[1]!), correct: false, feedback: 'sin²x + cos²x = 1 – das ist der Pythagoras am Einheitskreis, kein doppelter Winkel.' },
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

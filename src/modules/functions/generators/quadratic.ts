/** Generatoren F3 Quadratische Funktionen, F4 Transformationen, F5 Polynome, F6 Umkehrfunktion. */
import { parseLatex } from '@core/cas/adapter/latex-parser';
import { choiceCore, shuffle } from '@core/learning/generator/choice';
import type { ChoiceOption, TableCell, TaskCore } from '@core/learning/types';
import { op, sym } from '@core/math/ast';
import { toLatex } from '@core/math/latex';
import * as Q from '@core/math/rational';
import type { Rational } from '@core/math/types';
import { EQ_STRATEGY } from '../../equations/rules';
import { eqBug } from '../../equations/ids';
import { fnBug, fnGen, fnLaw, fnSkill } from '../ids';
import { combineConstants, evaluateFn, vertexForm } from '../rules';
import { ALL, coef, L, m, nonZero, plot, plus, pt, shifted, tex, type Spec } from './common';

type Mistakes = NonNullable<Extract<TableCell, { answer: Rational }>['mistakes']>;
const cell = (v: number | Rational, mistakes: Mistakes = []): TableCell => {
  const r = typeof v === 'number' ? Q.rat(v) : v;
  return { answer: r, answerLatex: L(tex(r)), ...(mistakes.length ? { mistakes } : {}) };
};

/* ───────────── F3 ───────────── */

/** Allgemeine Form → Scheitelpunktform (zwei Schritte: ergänzen, zusammenfassen). */
export const vertexFormGen: Spec = {
  id: fnGen('vertex-form'),
  title: 'Scheitelpunktform herstellen',
  skills: [fnSkill('quadratic')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'gap-fill'],
  difficulties: ALL,
  provokes: [fnBug('square-no-balance'), fnBug('vertex-sign')],
  strategy: [vertexForm, combineConstants, evaluateFn],
  makeCore(rng, d) {
    const a = d <= 2 ? 1 : rng.pick([1, 1, 2, -1]);
    const h = nonZero(rng, -4, 4);
    const k = rng.int(-6, 6);
    const b = -2 * a * h;
    const c = a * h * h + k;
    if (Math.abs(c) > 30) return vertexFormGen.makeCore(rng, d, 'scratchpad');
    const body = `${coef(Q.rat(a), 'x^2')}${plus(b)}x${plus(c)}`;
    return {
      start: parseLatex(body),
      instruction: 'Bringe den Term durch quadratische Ergänzung in die Scheitelpunktform.',
      targetForms: [{ id: 'fn/vertex-form' }],
      domain: { variables: [{ name: 'x', set: 'R', role: 'unknown' }] },
    };
  },
};

/** Scheitel und Nullstellen aus der Scheitelpunktform. */
export const vertexZerosGen: Spec = {
  id: fnGen('vertex-zeros'),
  title: 'Scheitel und Nullstellen',
  skills: [fnSkill('quadratic')],
  modes: ['scratchpad'],
  difficulties: ALL,
  provokes: [fnBug('vertex-sign')],
  tip: fnLaw('vertex-direct'),
  strategy: [],
  makeCore(rng, d): TaskCore {
    const r = rng.int(-5, 3);
    const s = r + 2 * rng.int(1, 3);
    const a = d <= 2 ? 1 : rng.pick([1, -1, 2]);
    const h = (r + s) / 2;
    const e = -a * ((s - r) / 2) ** 2;
    const body = `${coef(Q.rat(a), `${shifted(h)}^2`)}${plus(e)}`;
    return {
      start: sym('S'),
      instruction: `Lies aus ${m(`f(x)=${body}`)} den Scheitel ab und berechne die Nullstellen (${m('x_1<x_2')}).`,
      targetForms: [],
      domain: { variables: [] },
      table: {
        corner: L(''),
        colHeads: [L('x_S'), L('y_S'), L('x_1'), L('x_2')],
        rowHeads: [L('\\text{Wert}')],
        cells: [[cell(h, [{ value: Q.rat(-h), text: `Die Klammer ${shifted(h)} wird 0 für x = ${h} – das Vorzeichen dreht sich.`, bug: fnBug('vertex-sign') }]), cell(e), cell(r), cell(s)]],
        hints: ['Scheitelpunktform a(x − d)² + e: Scheitel S(d | e).', `Nullstellen: f(x) = 0 ⇔ ${shifted(h)}² = ${tex(Q.rat(-e, a))} → Wurzel ziehen, ± nicht vergessen.`],
      },
      ...(d <= 2 ? { plot: plot([body], [-7, 7], [-10, 8]) } : {}),
    };
  },
};

/** Parabel aus Scheitel und Punkt: a bestimmen. */
export const parabolaFromVertexGen: Spec = {
  id: fnGen('parabola-from-vertex'),
  title: 'Parabel aus Scheitel und Punkt',
  skills: [fnSkill('quadratic')],
  modes: ['scratchpad', 'blitz', 'gap-fill'],
  difficulties: ALL,
  provokes: [eqBug('move-without-sign')],
  strategy: EQ_STRATEGY.linear,
  makeCore(rng) {
    const h = rng.int(-3, 3);
    const k = rng.int(-4, 4);
    const a = rng.pick([1, 2, 3, -1, -2, Q.rat(1, 2)] as const);
    const dx = rng.pick([1, 2, -1, -2]);
    const xp = h + dx;
    const aq = typeof a === 'number' ? Q.rat(a) : a;
    const yp = Q.add(Q.mul(aq, Q.rat(dx * dx)), Q.rat(k));
    if (yp.den !== 1) return parabolaFromVertexGen.makeCore(rng, 3, 'scratchpad');
    return {
      start: parseLatex(`${tex(yp)}=a\\cdot\\left(${xp}${plus(-h)}\\right)^2${plus(k)}`),
      instruction: `Eine Parabel hat den Scheitel ${m(pt('S', h, k))} und geht durch ${m(pt('P', xp, yp))}. Setze P in ${m(`f(x)=a${shifted(h)}^2${plus(k)}`)} ein und bestimme a.`,
      targetForms: [{ id: 'isolated-variable', params: { variable: 'a' } }],
      domain: { variables: [{ name: 'a', set: 'R', role: 'unknown' }] },
    };
  },
};

/* ───────────── F4 ───────────── */

interface Base {
  readonly name: string;
  readonly at: (inner: string) => string;
}
const BASES: readonly Base[] = [
  { name: 'x^2', at: (i) => `${i}^2` },
  { name: '\\sqrt{x}', at: (i) => `\\sqrt{${i.replace(/^\\left\(|\\right\)$/g, '')}}` },
  { name: '\\left|x\\right|', at: (i) => `\\left|${i.replace(/^\\left\(|\\right\)$/g, '')}\\right|` },
  { name: 'e^{x}', at: (i) => `e^{${i.replace(/^\\left\(|\\right\)$/g, '')}}` },
];

/** g(x) = a·f(x − c) + d als Term und Plot. */
function transformed(b: Base, a: number, c: number, dd: number): string {
  const inner = shifted(c);
  return `${coef(Q.rat(a), b.at(inner))}${plus(dd)}`;
}

/** Transformation beschreiben (Auswahl). */
export const describeTransformGen: Spec = {
  id: fnGen('describe-transform'),
  title: 'Transformation beschreiben',
  skills: [fnSkill('transformations')],
  modes: ['scratchpad'],
  difficulties: ALL,
  provokes: [fnBug('shift-direction')],
  strategy: [],
  makeCore(rng, d): TaskCore {
    const b = d <= 2 ? BASES[0]! : rng.pick(BASES);
    const c = nonZero(rng, -4, 4);
    const dd = nonZero(rng, -4, 4);
    const mirror = d >= 3 && rng.chance(0.5);
    const g = transformed(b, mirror ? -1 : 1, c, dd);
    const lr = (n: number) => `${Math.abs(n)} nach ${n > 0 ? 'rechts' : 'links'}`;
    const ud = (n: number) => `${Math.abs(n)} nach ${n > 0 ? 'oben' : 'unten'}`;
    const mir = mirror ? 'an der x-Achse gespiegelt, ' : '';
    const opts: ChoiceOption[] = [
      { text: `${mir}um ${lr(c)} und um ${ud(dd)} verschoben`, correct: true, feedback: `Richtig: x − (${c}) in der Klammer heißt ${lr(c)}, ${plus(dd)} außen heißt ${ud(dd)}.` },
      { text: `${mir}um ${lr(-c)} und um ${ud(dd)} verschoben`, correct: false, feedback: `In f(x − c) verschiebt c nach rechts, wenn c > 0: Der Graph erreicht jeden Wert erst c Einheiten später.`, bug: fnBug('shift-direction') },
      { text: `${mir}um ${lr(c)} und um ${ud(-dd)} verschoben`, correct: false, feedback: 'Die Zahl außen wird addiert: + d hebt den Graphen um d an.' },
      { text: `${mirror ? '' : 'an der x-Achse gespiegelt, '}um ${lr(c)} und um ${ud(dd)} verschoben`, correct: false, feedback: mirror ? 'Das Minus vor dem Term spiegelt an der x-Achse.' : 'Ohne Minus vor dem Term gibt es keine Spiegelung.' },
    ];
    return {
      ...choiceCore({
        instruction: `Wie entsteht der Graph von ${m(`g(x)=${g}`)} aus dem Graphen von ${m(`f(x)=${b.name}`)}?`,
        options: shuffle(rng, opts),
        explanation: 'g(x) = a·f(x − c) + d: c verschiebt nach rechts (c > 0), d nach oben (d > 0). Ein negatives a spiegelt an der x-Achse, |a| > 1 streckt in y-Richtung.',
      }),
      ...(d <= 2 ? { plot: plot([{ latex: L(b.name), tone: 'ghost' }, g], [-7, 7], [-6, 8]) } : {}),
    };
  },
};

/** Parameter a, c, d am Graphen ablesen (Ausgangsgraph blass). */
export const transformParamsGen: Spec = {
  id: fnGen('transform-params'),
  title: 'Parameter am Graphen',
  skills: [fnSkill('transformations')],
  modes: ['scratchpad'],
  difficulties: ALL,
  provokes: [fnBug('shift-direction')],
  strategy: [],
  makeCore(rng, d): TaskCore {
    const b = d <= 2 ? BASES[0]! : rng.pick(BASES.slice(0, 3));
    const a = d <= 2 ? 1 : rng.pick([1, -1, 2]);
    const c = rng.int(-3, 3);
    const dd = rng.int(-3, 3);
    const g = transformed(b, a, c, dd);
    return {
      start: sym('c'),
      instruction: `Der blasse Graph zeigt ${m(`f(x)=${b.name}`)}, der kräftige ${m('g(x)=a\\cdot f(x-c)+d')}. Lies a, c und d ab.`,
      targetForms: [],
      domain: { variables: [] },
      plot: plot([{ latex: L(b.name), tone: 'ghost' }, g], [-6, 6], [-6, 7], { points: [{ x: c, y: dd }] }),
      table: {
        corner: L(''),
        colHeads: [L('a'), L('c'), L('d')],
        rowHeads: [L('\\text{Wert}')],
        cells: [[cell(a), cell(c, [{ value: Q.rat(-c), text: 'Verschiebung nach rechts ist c > 0: g(x) = f(x − c).', bug: fnBug('shift-direction') }]), cell(dd)]],
        hints: ['Der markierte Punkt ist der verschobene Ursprung bzw. Scheitel: (c | d).', 'a: Geht es vom markierten Punkt 1 nach rechts genauso weit hoch wie bei f, ist a = 1; doppelt so weit: a = 2; nach unten: a < 0.'],
      },
    };
  },
};

/** Term aus Beschreibung: a, c, d eintragen. */
export const termFromDescriptionGen: Spec = {
  id: fnGen('term-from-description'),
  title: 'Term aus Beschreibung',
  skills: [fnSkill('transformations')],
  modes: ['scratchpad'],
  difficulties: ALL,
  provokes: [fnBug('shift-direction'), fnBug('stretch-x-confused')],
  strategy: [],
  makeCore(rng, d): TaskCore {
    const c = nonZero(rng, -4, 4);
    const dd = nonZero(rng, -4, 4);
    const a = d <= 2 ? 1 : rng.pick([-1, 2, 3, -2]);
    const parts = [
      Math.abs(a) !== 1 ? `in y-Richtung mit dem Faktor ${Math.abs(a)} gestreckt` : '',
      a < 0 ? 'an der x-Achse gespiegelt' : '',
      `um ${Math.abs(c)} nach ${c > 0 ? 'rechts' : 'links'}`,
      `um ${Math.abs(dd)} nach ${dd > 0 ? 'oben' : 'unten'} verschoben`,
    ].filter(Boolean);
    return {
      start: sym('a'),
      instruction: `Der Graph von ${m('f(x)=x^2')} wird ${parts.join(', ')}. Gib a, c und d in ${m('g(x)=a\\cdot(x-c)^2+d')} an.`,
      targetForms: [],
      domain: { variables: [] },
      table: {
        corner: L(''),
        colHeads: [L('a'), L('c'), L('d')],
        rowHeads: [L('\\text{Wert}')],
        cells: [[cell(a), cell(c, [{ value: Q.rat(-c), text: `${c > 0 ? 'Nach rechts' : 'Nach links'} heißt c ${c > 0 ? '> 0' : '< 0'}: In (x − c) steht dann ${c > 0 ? 'ein Minus' : 'ein Plus'}.`, bug: fnBug('shift-direction') }]), cell(dd)]],
        hints: ['Nach rechts um c: f(x − c). Nach oben um d: + d.', 'Spiegeln an der x-Achse: Minus vor den Term; Strecken in y-Richtung: Faktor vor den Term.'],
      },
    };
  },
};

/* ───────────── F5 ───────────── */

/** Polynom aus Nullstellen mit Vielfachheiten (faktorisiert). */
function factored(zeros: readonly { x: number; k: number }[], a = 1): string {
  const f = zeros.map((z) => `${shifted(z.x)}${z.k > 1 ? `^${z.k}` : ''}`).join('');
  return `${a === 1 ? '' : a === -1 ? '-' : a}${f}`;
}
function randomZeros(rng: { int(a: number, b: number): number; pick<T>(xs: readonly T[]): T }, count: number, maxDeg: number) {
  const xs = new Set<number>();
  while (xs.size < count) xs.add(rng.int(-3, 3));
  const sorted = [...xs].sort((a, b) => a - b);
  let left = maxDeg - count;
  return sorted.map((x) => {
    const extra = left > 0 ? rng.int(0, Math.min(2, left)) : 0;
    left -= extra;
    return { x, k: 1 + extra };
  });
}

/** Nullstellen und Vielfachheiten ablesen. */
export const multiplicityGen: Spec = {
  id: fnGen('multiplicity'),
  title: 'Nullstellen mit Vielfachheit',
  skills: [fnSkill('polynomials')],
  modes: ['scratchpad'],
  difficulties: ALL,
  provokes: [fnBug('multiplicity-ignored')],
  strategy: [],
  makeCore(rng, d): TaskCore {
    const zs = randomZeros(rng, d <= 2 ? 2 : 3, d <= 2 ? 3 : 5);
    const body = factored(zs, rng.pick([1, -1, 2]));
    return {
      start: sym('N'),
      instruction: `Gib die Nullstellen von ${m(`f(x)=${body}`)} aufsteigend mit ihrer Vielfachheit an. Wechselt f dort das Vorzeichen? (1 = ja, 0 = nein)`,
      targetForms: [],
      domain: { variables: [] },
      table: {
        corner: L(''),
        colHeads: zs.map((_, i) => L(`x_${i + 1}`)),
        rowHeads: [L('\\text{Stelle}'), L('\\text{Vielfachheit}'), L('\\text{VZW}')],
        cells: [
          zs.map((z) => cell(z.x, [{ value: Q.rat(-z.x), text: `Der Faktor ${shifted(z.x)} wird 0 für x = ${z.x}.` }])),
          zs.map((z) => cell(z.k)),
          zs.map((z) => cell(z.k % 2, [{ value: Q.rat(1 - (z.k % 2)), text: 'Gerade Vielfachheit: Berührpunkt ohne Vorzeichenwechsel. Ungerade: der Graph schneidet die Achse.', bug: fnBug('multiplicity-ignored') }])),
        ],
        hints: ['Jeder Faktor (x − r)ᵏ liefert die Nullstelle r mit Vielfachheit k.', 'Vorzeichenwechsel genau bei ungerader Vielfachheit.'],
      },
    };
  },
};

/** Verhalten für x → ±∞ (Grenzwert-Zellen mit ±∞). */
export const endBehaviorGen: Spec = {
  id: fnGen('end-behavior'),
  title: 'Verhalten für x → ±∞',
  skills: [fnSkill('polynomials')],
  modes: ['scratchpad'],
  difficulties: ALL,
  provokes: [],
  strategy: [],
  makeCore(rng): TaskCore {
    const n = rng.int(2, 5);
    const a = nonZero(rng, -3, 3);
    const body = `${a === 1 ? '' : a === -1 ? '-' : a}x^${n}${plus(nonZero(rng, -5, 5))}x^${n - 1}${plus(rng.int(-9, 9))}`;
    const right: 1 | -1 = a > 0 ? 1 : -1;
    const left: 1 | -1 = (n % 2 === 0 ? right : -right) as 1 | -1;
    const inf = (s: 1 | -1): TableCell => ({ answer: Q.ZERO, answerLatex: L(s > 0 ? '+\\infty' : '-\\infty'), infinite: s });
    return {
      start: sym('f'),
      instruction: `Wie verhält sich ${m(`f(x)=${body}`)} für ${m('x\\to-\\infty')} und ${m('x\\to+\\infty')}? Antwort ${m('+\\infty')} oder ${m('-\\infty')}.`,
      targetForms: [],
      domain: { variables: [] },
      table: {
        corner: L(''),
        colHeads: [L('x\\to-\\infty'), L('x\\to+\\infty')],
        rowHeads: [L('f(x)\\to')],
        cells: [[inf(left), inf(right)]],
        hints: ['Für große |x| entscheidet nur der Summand mit der höchsten Potenz.', `${toLatex(parseLatex(`${a}x^${n}`))}: gerader Grad → beide Seiten gleich, ungerader Grad → entgegengesetzt; Vorzeichen von a entscheidet rechts.`],
      },
    };
  },
};

/** Graph zuordnen (Auswahl mit Graphen). */
export const matchGraphGen: Spec = {
  id: fnGen('match-graph'),
  title: 'Graph zuordnen',
  skills: [fnSkill('polynomials')],
  modes: ['scratchpad'],
  difficulties: ALL,
  provokes: [fnBug('multiplicity-ignored')],
  strategy: [],
  makeCore(rng): TaskCore {
    const r = rng.int(-3, 0);
    const s = r + rng.int(2, 4);
    const right = `\\frac{1}{4}${shifted(r)}^2${shifted(s)}`;
    const swapped = `\\frac{1}{4}${shifted(r)}${shifted(s)}^2`;
    const mirrored = `-${right}`;
    const shiftedZeros = `\\frac{1}{4}${shifted(-r)}^2${shifted(-s)}`;
    const box: readonly [number, number] = [-6, 6];
    const opts = shuffle(rng, [
      { text: '', correct: true, feedback: `Richtig: Bei x = ${r} berührt der Graph (doppelt), bei x = ${s} schneidet er (einfach); für große x positiv.`, plot: plot([right], box, box) },
      { text: '', correct: false, feedback: 'Hier ist die doppelte Nullstelle bei der falschen Stelle: Berühren muss der Graph bei der Nullstelle mit Exponent 2.', bug: fnBug('multiplicity-ignored'), plot: plot([swapped], box, box) },
      { text: '', correct: false, feedback: 'Gespiegelt: Der Leitkoeffizient ist positiv, für x → +∞ geht f gegen +∞.', plot: plot([mirrored], box, box) },
      { text: '', correct: false, feedback: 'Die Nullstellen liegen an den falschen Stellen: (x − r) wird 0 für x = r.', plot: plot([shiftedZeros], box, box) },
    ]).map((o, i) => ({ ...o, text: `Graph ${'ABCD'[i]}` }));
    return choiceCore({
      instruction: `Welcher Graph gehört zu ${m(`f(x)=${right}`)}?`,
      options: opts,
      explanation: 'Zuordnen: Nullstellen (wo?), Vielfachheit (schneiden oder berühren?) und Verhalten für x → ±∞ (Grad und Vorzeichen des Leitkoeffizienten).',
    });
  },
};

/* ───────────── F6 ───────────── */

/** Umkehrfunktion einer linearen Funktion: nach x auflösen (danach x und y tauschen). */
export const inverseTermGen: Spec = {
  id: fnGen('inverse-term'),
  title: 'Umkehrfunktion bestimmen',
  skills: [fnSkill('inverse')],
  modes: ['scratchpad', 'blitz', 'gap-fill'],
  difficulties: ALL,
  provokes: [eqBug('move-without-sign')],
  strategy: EQ_STRATEGY.formula('x'),
  makeCore(rng, d) {
    const a = d <= 2 ? nonZero(rng, -4, 4) : rng.pick([2, 3, -2, Q.rat(1, 2), Q.rat(2, 3)] as const);
    const aq = typeof a === 'number' ? Q.rat(a) : a;
    if (Q.eq(aq, Q.ONE)) return inverseTermGen.makeCore(rng, d, 'scratchpad');
    const b = nonZero(rng, -8, 8);
    const body = `${coef(aq, 'x')}${plus(b)}`;
    return {
      start: op('Equal', sym('y'), parseLatex(body)),
      instruction: `Bestimme die Umkehrfunktion von ${m(`f(x)=${body}`)}: Löse ${m(`y=${body}`)} nach x auf. (Danach x und y tauschen.)`,
      targetForms: [{ id: 'isolated-variable', params: { variable: 'x' } }],
      domain: {
        variables: [
          { name: 'x', set: 'R', role: 'unknown' },
          { name: 'y', set: 'R', role: 'parameter' },
        ],
      },
    };
  },
};

/** Welcher Term ist f⁻¹? (Ablenker: Kehrwert, nicht getauscht, Vorzeichen) */
export const inverseChoiceGen: Spec = {
  id: fnGen('inverse-choice'),
  title: 'Umkehrfunktion erkennen',
  skills: [fnSkill('inverse')],
  modes: ['scratchpad'],
  difficulties: ALL,
  provokes: [fnBug('inverse-reciprocal'), fnBug('inverse-not-swapped')],
  strategy: [],
  makeCore(rng, d): TaskCore {
    const a = rng.pick([2, 3, 4, -2]);
    const b = nonZero(rng, -6, 6);
    const kind = d >= 3 ? rng.pick(['linear', 'sqrt', 'exp']) : 'linear';
    const sets: Record<string, { f: string; right: string; notSwapped: string; recip: string; sign: string }> = {
      linear: { f: `${a}x${plus(b)}`, right: `\\frac{x${plus(-b)}}{${a}}`, notSwapped: `x=\\frac{y${plus(-b)}}{${a}}`, recip: `\\frac{1}{${a}x${plus(b)}}`, sign: `\\frac{x${plus(b)}}{${a}}` },
      sqrt: { f: `\\sqrt{x${plus(b)}}`, right: `x^2${plus(-b)}\\ (x\\ge 0)`, notSwapped: `x=y^2${plus(-b)}`, recip: `\\frac{1}{\\sqrt{x${plus(b)}}}`, sign: `x^2${plus(b)}\\ (x\\ge 0)` },
      exp: { f: `e^{x}${plus(b)}`, right: `\\ln\\left(x${plus(-b)}\\right)`, notSwapped: `x=\\ln\\left(y${plus(-b)}\\right)`, recip: `\\frac{1}{e^{x}${plus(b)}}`, sign: `\\ln\\left(x${plus(b)}\\right)` },
    };
    const s = sets[kind]!;
    return choiceCore({
      instruction: `Gegeben ist ${m(`f(x)=${s.f}`)}.`,
      question: 'Welcher Term ist die Umkehrfunktion?',
      options: shuffle(rng, [
        { text: m(`f^{-1}(x)=${s.right}`), correct: true, feedback: 'Richtig: Nach x auflösen, dann x und y tauschen. Probe: f(f⁻¹(x)) = x.' },
        { text: m(`f^{-1}:\\ ${s.notSwapped}`), correct: false, feedback: 'Aufgelöst, aber nicht getauscht – f⁻¹ soll wieder von x abhängen.', bug: fnBug('inverse-not-swapped') },
        { text: m(`f^{-1}(x)=${s.recip}`), correct: false, feedback: 'Das ist der Kehrwert 1/f(x). Das „−1“ bei f⁻¹ bedeutet Umkehrung, nicht Kehrwert.', bug: fnBug('inverse-reciprocal') },
        { text: m(`f^{-1}(x)=${s.sign}`), correct: false, feedback: `Beim Auflösen wird ${plus(b)} auf die andere Seite gebracht – mit umgekehrtem Vorzeichen.` },
      ]),
      explanation: 'Umkehrfunktion: y = f(x) nach x auflösen, x und y tauschen; D und W tauschen die Rollen. Probe: f(f⁻¹(x)) = x.',
    });
  },
};

/** Auf welchem Intervall ist eine Parabel umkehrbar? */
export const restrictDomainGen: Spec = {
  id: fnGen('restrict-domain'),
  title: 'Definitionsbereich einschränken',
  skills: [fnSkill('inverse')],
  modes: ['scratchpad'],
  difficulties: ALL,
  provokes: [fnBug('vertex-sign')],
  tip: fnLaw('vertex-direct'),
  strategy: [],
  makeCore(rng): TaskCore {
    const h = nonZero(rng, -3, 3);
    const k = rng.int(-3, 3);
    const body = `${shifted(h)}^2${plus(k)}`;
    return {
      ...choiceCore({
        instruction: `${m(`f(x)=${body}`)} ist auf ℝ nicht umkehrbar.`,
        question: 'Auf welchem größten Intervall rechts vom Scheitel ist f umkehrbar?',
        options: shuffle(rng, [
          { text: m(`[${h};\\infty[`), correct: true, feedback: `Richtig: Ab dem Scheitel x = ${h} steigt f streng – jeder y-Wert kommt nur einmal vor.` },
          { text: m(`[${-h};\\infty[`), correct: false, feedback: `Der Scheitel liegt bei x = ${h}: (x ${plus(-h)}) wird dort 0.`, bug: fnBug('vertex-sign') },
          ...(k !== h ? [{ text: m(`[${k};\\infty[`), correct: false, feedback: `${k} ist die y-Koordinate des Scheitels – sie gehört zum Wertebereich.` }] : []),
          { text: m('\\mathbb{R}'), correct: false, feedback: 'Auf ℝ nimmt f jeden Wert über dem Scheitel zweimal an – nicht umkehrbar.' },
        ]),
        explanation: 'Eine Funktion ist umkehrbar, wo sie streng monoton ist. Bei Parabeln: links oder rechts vom Scheitel.',
      }),
      plot: plot([body], [-6, 6], [-4, 8], { points: [{ x: h, y: k, label: 'S' }] }),
    };
  },
};

/** Graph der Umkehrfunktion: Spiegelung an y = x. */
export const mirrorGraphGen: Spec = {
  id: fnGen('mirror-graph'),
  title: 'Graph der Umkehrfunktion',
  skills: [fnSkill('inverse')],
  modes: ['scratchpad'],
  difficulties: ALL,
  provokes: [fnBug('inverse-reciprocal')],
  strategy: [],
  makeCore(rng): TaskCore {
    const b = rng.int(-2, 2);
    const c = rng.pick([
      { f: `e^{x}${plus(b)}`, inv: `\\ln\\left(x${plus(-b)}\\right)`, xAxis: `-e^{x}${plus(-b)}`, yAxis: `e^{-x}${plus(b)}` },
      { f: `\\sqrt{x}${plus(b)}`, inv: `\\left(x${plus(-b)}\\right)^2`, xAxis: `-\\sqrt{x}${plus(-b)}`, yAxis: `\\sqrt{-x}${plus(b)}` },
      { f: `2x${plus(b)}`, inv: `\\frac{x${plus(-b)}}{2}`, xAxis: `-2x${plus(-b)}`, yAxis: `-2x${plus(b)}` },
    ]);
    const box: readonly [number, number] = [-5, 5];
    const diag = { latex: L('x'), tone: 'ghost' as const, dashed: true };
    const ghost = { latex: L(c.f), tone: 'ghost' as const };
    const invCurve = c.inv.startsWith('\\left(x') ? { latex: L(c.inv), from: b } : { latex: L(c.inv) };
    const opts = shuffle(rng, [
      { text: '', correct: true, feedback: 'Richtig: gespiegelt an der Winkelhalbierenden y = x (gestrichelt).', plot: plot([diag, ghost, invCurve], box, box) },
      { text: '', correct: false, feedback: 'Das ist die Spiegelung an der x-Achse (−f), nicht die Umkehrfunktion.', plot: plot([diag, ghost, c.xAxis], box, box) },
      { text: '', correct: false, feedback: 'Das ist die Spiegelung an der y-Achse f(−x).', plot: plot([diag, ghost, c.yAxis], box, box) },
    ]).map((o, i) => ({ ...o, text: `Graph ${'ABC'[i]}` }));
    return choiceCore({
      instruction: `Blass: der Graph von ${m(`f(x)=${c.f}`)}.`,
      question: 'Welcher kräftige Graph gehört zur Umkehrfunktion?',
      options: opts,
      explanation: 'Der Graph von f⁻¹ ist der an y = x gespiegelte Graph von f: Aus dem Punkt (a | b) wird (b | a).',
    });
  },
};

export const QUADRATIC_GENERATORS: readonly Spec[] = [
  vertexFormGen,
  vertexZerosGen,
  parabolaFromVertexGen,
  describeTransformGen,
  transformParamsGen,
  termFromDescriptionGen,
  multiplicityGen,
  endBehaviorGen,
  matchGraphGen,
  inverseTermGen,
  inverseChoiceGen,
  restrictDomainGen,
  mirrorGraphGen,
];

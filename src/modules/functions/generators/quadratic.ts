/** Generatoren F3 Quadratische Funktionen, F4 Transformationen, F5 Polynome, F6 Umkehrfunktion. */
import { parseLatex } from '@core/cas/adapter/latex-parser';
import { again, askCore, tx } from '@core/learning/generator/ask';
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
import { ALL, coef, L, line, m, nonZero, par, plot, plus, pt, shifted, tex, type Spec } from './common';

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
    // Stufe 1 ohne Zahl am Ende, 2 mit Zahl, 3 mit Vorzahl, 4 mit ungerader Zahl vor x
    const a = d === 3 ? rng.pick([2, 3, -1, -2]) : 1;
    const h = nonZero(rng, -6, 6);
    const k = d <= 1 ? -h * h : rng.int(-6, 6);
    const b = d >= 4 ? 2 * nonZero(rng, -4, 4) + 1 : -2 * a * h;
    const c = d >= 4 ? nonZero(rng, -6, 6) : a * h * h + k;
    if (Math.abs(c) > 30) return vertexFormGen.makeCore(rng, d, 'scratchpad');
    const body = `${coef(Q.rat(a), 'x^2')}${b === 1 ? '+' : b === -1 ? '-' : plus(b)}x${plus(c)}`;
    return {
      start: parseLatex(body),
      instruction: 'Bringe den Term durch quadratische Ergänzung in die Scheitelpunktform.',
      targetForms: [{ id: 'fn/vertex-form' }],
      domain: { variables: [{ name: 'x', set: 'R', role: 'unknown' }] },
    };
  },
  asks: {
    5(rng) {
      const [h, k, a] = [nonZero(rng, -5, 5), rng.int(-7, 7), rng.pick([1, 1, 2, -1])];
      const [b, c] = [-2 * a * h, a * h * h + k];
      const head = a === 1 ? 'x^2' : a === -1 ? '-x^2' : `${a}x^2`;
      return askCore({
        instruction: `Die Parabel ${tx(`f(x)=${head}+b\\cdot x+c`)} hat den Scheitel ${tx(pt('S', h, k))}. Wie groß sind ${tx('b')} und ${tx('c')}?`,
        find: [
          { name: 'b', value: b, wrong: [[-b, 'In der Klammer steht x minus die x-Koordinate des Scheitels.', fnBug('vertex-sign')], [-a * h, 'In der Mitte steht das doppelte Produkt, der Faktor 2 fehlt.']] },
          { name: 'c', value: c, wrong: [[k, 'Das ist die y-Koordinate des Scheitels. Beim Ausmultiplizieren kommt noch etwas dazu.', fnBug('square-no-balance')]] },
        ],
        check: `${head}+b\\cdot x+c=${a}\\cdot \\left(x${plus(-h)}\\right)^2${plus(k)}`,
        hints: ['Schreib die Parabel zuerst in der Scheitelpunktform auf.', `${tx(`${coef(Q.rat(a), `${shifted(h)}^2`)}${plus(k)}`)}. Multipliziere aus.`],
        solution: `Ausmultipliziert: ${tx(`b=${b}`)} und ${tx(`c=${a * h * h}${plus(k)}=${c}`)}.`,
      });
    },
  },
};

/** Scheitel und Nullstellen aus der Scheitelpunktform. */
export const vertexZerosGen: Spec = {
  id: fnGen('vertex-zeros'),
  title: 'Scheitel und Nullstellen',
  skills: [fnSkill('quadratic')],
  modes: ['scratchpad'],
  difficulties: [1, 3, 5],
  provokes: [fnBug('vertex-sign')],
  tip: fnLaw('vertex-direct'),
  strategy: [],
  makeCore(rng, d): TaskCore {
    const r = rng.int(-5, 3);
    const s = r + 2 * rng.int(1, 3);
    const a = d <= 2 ? 1 : rng.pick([3, -1, 2, -2]);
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
        hints: ['Scheitelpunktform a(x − d)² + e: Scheitel S(d | e).', `Nullstellen: ${m('f(x)=0')} heißt ${m(`${shifted(h)}^2=${tex(Q.rat(-e, a))}`)}. Wurzel ziehen, ± nicht vergessen.`],
      },
      ...(d <= 2 ? { plot: plot([body], [-7, 7], [-10, 8]) } : {}),
    };
  },
  asks: {
    5(rng) {
      const r = rng.int(-6, 4);
      const w = rng.int(1, 4);
      const s = r + 2 * w;
      const a = rng.pick([1, -1, 2, -2, 3]);
      const [h, e] = [r + w, -a * w * w];
      return askCore({
        instruction: `Eine Parabel ${tx(`f(x)=${coef(Q.rat(a), `${shifted(r)}${shifted(s)}`)}`)} hat die Nullstellen ${r} und ${s}. Wo liegt ihr Scheitel ${tx('S\\left(x_S\\mid y_S\\right)')}?`,
        find: [
          { name: 'x_S', value: h, wrong: [[r + s, 'Teile die Summe noch durch 2.'], [-h, 'Der Scheitel liegt genau zwischen den Nullstellen.', fnBug('vertex-sign')]] },
          { name: 'y_S', value: e, wrong: [[-e, 'Setz die Mitte in f ein und achte auf die Vorzeichen.'], ...(a === 1 ? [] : [[-w * w, 'Der Faktor vor den Klammern fehlt.'] as const])] },
        ],
        hints: ['Eine Parabel ist symmetrisch: Der Scheitel liegt genau in der Mitte der Nullstellen.', `Mitte: ${tx(`x_S=${h}`)}. Setz das in f ein.`],
        solution: `${tx(`x_S=\\frac{${r}${plus(s) || '+0'}}{2}=${h}`)}. Einsetzen: ${tx(`y_S=${a === 1 ? '' : `${a}\\cdot `}${par(w)}\\cdot \\left(${-w}\\right)=${e}`)}.`,
      });
    },
  },
};

/** Parabel aus Scheitel und Punkt: a bestimmen. */
export const parabolaFromVertexGen: Spec = {
  id: fnGen('parabola-from-vertex'),
  title: 'Parabel aus Scheitel und Punkt',
  skills: [fnSkill('quadratic')],
  modes: ['scratchpad', 'blitz', 'gap-fill'],
  difficulties: [1, 2, 3, 5],
  provokes: [eqBug('move-without-sign')],
  strategy: EQ_STRATEGY.linear,
  makeCore(rng, d) {
    // Stufe 1: Scheitel auf der y-Achse, Stufe 3: a ist ein Bruch
    const h = d <= 1 ? 0 : nonZero(rng, -4, 4);
    const k = rng.int(-5, 5);
    const a: number | Rational = d <= 2 ? rng.pick([1, 2, 3, -1, -2, 4]) : rng.pick([Q.rat(1, 2), Q.rat(-1, 2), Q.rat(3, 2), Q.rat(1, 4), Q.rat(3, 4)]);
    const dx = rng.pick(d <= 1 ? [1, 2, 3] : [1, 2, 3, -1, -2, -3, 4, -4]);
    const xp = h + dx;
    const aq = typeof a === 'number' ? Q.rat(a) : a;
    const yp = Q.add(Q.mul(aq, Q.rat(dx * dx)), Q.rat(k));
    if (yp.den !== 1 || Math.abs(yp.num) > 40 || Math.abs(xp) > 6) return parabolaFromVertexGen.makeCore(rng, d, 'scratchpad');
    return {
      start: parseLatex(`${tex(yp)}=a\\cdot${h === 0 ? ` ${xp}^2` : `\\left(${xp}${plus(-h)}\\right)^2`}${plus(k)}`),
      instruction: `Eine Parabel hat den Scheitel ${m(pt('S', h, k))} und geht durch ${m(pt('P', xp, yp))}. Setze P in ${m(`f(x)=a${shifted(h)}^2${plus(k)}`)} ein und bestimme a.`,
      targetForms: [{ id: 'isolated-variable', params: { variable: 'a' } }],
      domain: { variables: [{ name: 'a', set: 'R', role: 'unknown' }] },
    };
  },
  asks: {
    5: again((rng) => {
      const [h, a, dx, k] = [rng.int(-4, 4), rng.pick([1, 2, 3, -1, -2]), rng.pick([1, 2, 3, -1, -2, -3]), rng.int(-8, 8)];
      const [x, y] = [h + dx, a * dx * dx + k];
      if (Math.abs(y) > 25) return null;
      return askCore({
        instruction: `Eine Parabel mit ${tx(`a=${a}`)} hat ihren Scheitel bei ${tx(`x=${h}`)} und geht durch ${tx(pt('P', x, y))}. Wie hoch liegt der Scheitel (${tx('y_S')}), und an welcher anderen Stelle ${tx('x_2')} hat die Parabel denselben y-Wert wie bei P?`,
        find: [
          { name: 'y_S', value: k, wrong: [[y + a * dx * dx, 'Beim Umstellen ist ein Vorzeichen verrutscht.', eqBug('move-without-sign')], [y - a * dx, 'Der Abstand zum Scheitel muss noch quadriert werden.']] },
          { name: 'x_2', value: h - dx, wrong: [[-x, 'Gespiegelt wird an der Achse durch den Scheitel, nicht an der y-Achse.', fnBug('vertex-sign')], [x, 'Gesucht ist die andere Stelle.']] },
        ],
        hints: [`P liegt ${Math.abs(dx)} neben dem Scheitel. Setz in ${tx(`${coef(Q.rat(a), `${shifted(h)}^2`)}+y_S`)} ein.`, `${tx(`${y}=${a}\\cdot ${par(dx)}^2+y_S`)}. Die zweite Stelle liegt genauso weit auf der anderen Seite.`],
        solution: `${tx(`y_S=${y}-${par(a * dx * dx)}=${k}`)}. Gespiegelt am Scheitel: ${tx(`x_2=${h}${plus(-dx)}=${h - dx}`)}.`,
      });
    }),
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
  difficulties: [1, 3],
  provokes: [fnBug('shift-direction')],
  strategy: [],
  makeCore(rng, d): TaskCore {
    const b = d <= 2 ? BASES[0]! : rng.pick(BASES);
    const c = nonZero(rng, -4, 4);
    const dd = nonZero(rng, -4, 4);
    const mirror = d >= 3 && rng.chance(0.6);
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
  difficulties: [1, 3],
  provokes: [fnBug('shift-direction')],
  strategy: [],
  makeCore(rng, d): TaskCore {
    const b = d <= 2 ? BASES[0]! : rng.pick(BASES.slice(0, 3));
    const a = d <= 2 ? 1 : rng.pick([-1, 2, -2]);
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
  difficulties: [1, 3, 5],
  provokes: [fnBug('shift-direction')],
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
  asks: {
    5(rng) {
      const [c, dd] = [nonZero(rng, -5, 5), rng.int(-7, 7)];
      const mirror = rng.chance(0.4);
      const s = mirror ? -1 : 1;
      const [b, e] = [-2 * c * s, s * c * c + dd];
      const body = `${mirror ? '-' : ''}x^2${plus(b)}x${plus(e)}`;
      return askCore({
        instruction: `Der Graph von ${tx(`g(x)=${body}`)} entsteht aus ${tx('f(x)=x^2')}${mirror ? ', erst an der x-Achse gespiegelt, dann verschoben' : ' durch Verschieben'}. Um wie viel wird nach rechts (${tx('c')}) und um wie viel nach oben (${tx('d')}) verschoben? Nach links und unten ist negativ.`,
        find: [
          { name: 'c', value: c, wrong: [[-c, 'In der Klammer steht x minus c. Das Vorzeichen dreht sich also um.', fnBug('shift-direction')], [b, 'Das ist die Zahl vor x. Ergänze zuerst zum Quadrat.']] },
          { name: 'd', value: dd, wrong: [[e, 'Ein Teil dieser Zahl steckt schon im Quadrat.', fnBug('square-no-balance')]] },
        ],
        hints: ['Bring g zuerst in die Scheitelpunktform.', `${tx(`g(x)=${mirror ? '-' : ''}${shifted(c)}^2+d`)}. Wie groß ist d, damit am Ende ${e} herauskommt?`],
        solution: `${tx(`g(x)=${mirror ? '-' : ''}${shifted(c)}^2${plus(dd)}`)}, also ${tx(`c=${c}`)} und ${tx(`d=${dd}`)}.`,
      });
    },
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
  difficulties: [1, 3, 5],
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
  asks: {
    5: again((rng) => {
      const [r, s] = [nonZero(rng, -3, 3), nonZero(rng, -3, 3)];
      if (r === s) return null;
      const [k, l] = rng.pick([[1, 2], [2, 1], [2, 2], [1, 3], [1, 1]] as const);
      const a = nonZero(rng, -3, 3);
      const at0 = (-r) ** k * (-s) ** l;
      const y0 = a * at0;
      if (Math.abs(y0) > 60) return null;
      const word = (n: number) => ['', 'einfache', 'doppelte', 'dreifache'][n];
      const f = `a\\cdot ${shifted(r)}${k > 1 ? `^${k}` : ''}${shifted(s)}${l > 1 ? `^${l}` : ''}`;
      return askCore({
        instruction: `Ein Polynom vom Grad ${k + l} hat bei ${r} eine ${word(k)} und bei ${s} eine ${word(l)} Nullstelle. Der Graph schneidet die y-Achse bei ${y0}. Wie groß ist die Vorzahl ${tx('a')} in ${tx(`f(x)=${f}`)}?`,
        find: [{ name: 'a', value: a, wrong: [[y0, `Das ist f(0). Die Klammern ergeben dort zusammen ${at0}.`], [Q.rat(y0, -r * -s), 'Die Exponenten der Klammern gehören dazu.', fnBug('multiplicity-ignored')]] }],
        check: `a\\cdot ${par(-r)}^${k}\\cdot ${par(-s)}^${l}=${y0}`,
        hints: ['Auf der y-Achse ist x = 0. Setz das ein.', `${tx(`a\\cdot ${par(-r)}${k > 1 ? `^${k}` : ''}\\cdot ${par(-s)}${l > 1 ? `^${l}` : ''}=${y0}`)}.`],
        solution: `${tx(`a\\cdot ${par(at0)}=${y0}`)}, also ${tx(`a=${a}`)}.`,
      });
    }),
  },
};

/** Verhalten für x → ±∞ (Grenzwert-Zellen mit ±∞). */
export const endBehaviorGen: Spec = {
  id: fnGen('end-behavior'),
  title: 'Verhalten für x → ±∞',
  skills: [fnSkill('polynomials')],
  modes: ['scratchpad'],
  difficulties: [1, 3],
  provokes: [],
  strategy: [],
  makeCore(rng, d): TaskCore {
    const n = rng.int(2, 5);
    const a = nonZero(rng, -3, 3);
    const lead = `${a === 1 ? '' : a === -1 ? '-' : a}x^${n}`;
    const [p, q] = [nonZero(rng, -5, 5), rng.int(-9, 9)];
    let body = `${lead}${p === 1 ? '+' : p === -1 ? '-' : plus(p)}x${n === 2 ? '' : `^${n - 1}`}${plus(q)}`;
    if (d >= 3) {
      // Stufe 3: die höchste Potenz steht nicht vorn, oder der Term ist faktorisiert
      const low = `${rng.int(1, 9)}${plus(p * 2)}x`;
      if (rng.chance(0.5)) body = `${low}${a > 0 ? '+' : ''}${lead}`;
      else {
        const k = rng.int(1, n - 1);
        body = `${a === 1 ? '' : a === -1 ? '-' : a}${shifted(p)}${k > 1 ? `^${k}` : ''}${shifted(-p)}${n - k > 1 ? `^${n - k}` : ''}`;
      }
    }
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
        hints: [d >= 3 ? 'Es zählt nur die höchste Potenz von x. Bei Klammern: Was entsteht, wenn du überall nur das x nimmst?' : 'Für große |x| entscheidet nur der Summand mit der höchsten Potenz.', `${toLatex(parseLatex(`${a}x^${n}`))}: gerader Grad → beide Seiten gleich, ungerader Grad → entgegengesetzt; Vorzeichen von a entscheidet rechts.`],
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
  difficulties: [3],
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
  difficulties: [1, 3, 4, 5],
  provokes: [eqBug('move-without-sign')],
  strategy: EQ_STRATEGY.formula('x'),
  makeCore(rng, d) {
    const vars = {
      variables: [
        { name: 'x', set: 'R' as const, role: 'unknown' as const },
        { name: 'y', set: 'R' as const, role: 'parameter' as const },
      ],
    };
    if (d >= 4) {
      // Stufe 4: ein Bruch oder eine Klammer
      const [p, q, r] = [nonZero(rng, -6, 6), rng.int(2, 5), nonZero(rng, -6, 6)];
      const body = rng.chance(0.5) ? `\\frac{x${plus(p)}}{${q}}${plus(r)}` : `${q}\\cdot\\left(x${plus(p)}\\right)${plus(r)}`;
      return {
        start: op('Equal', sym('y'), parseLatex(body)),
        instruction: `Bestimme die Umkehrfunktion von ${m(`f(x)=${body}`)}: Löse ${m(`y=${body}`)} nach x auf. (Danach x und y tauschen.)`,
        targetForms: [{ id: 'isolated-variable', params: { variable: 'x' } }],
        domain: vars,
      };
    }
    const a = d <= 2 ? nonZero(rng, -5, 5) : rng.pick([Q.rat(1, 2), Q.rat(2, 3), Q.rat(-1, 2), Q.rat(3, 4), Q.rat(1, 3)]);
    const aq = typeof a === 'number' ? Q.rat(a) : a;
    if (Q.eq(aq, Q.ONE)) return inverseTermGen.makeCore(rng, d, 'scratchpad');
    const b = nonZero(rng, -8, 8);
    const body = `${coef(aq, 'x')}${plus(b)}`;
    return {
      start: op('Equal', sym('y'), parseLatex(body)),
      instruction: `Bestimme die Umkehrfunktion von ${m(`f(x)=${body}`)}: Löse ${m(`y=${body}`)} nach x auf. (Danach x und y tauschen.)`,
      targetForms: [{ id: 'isolated-variable', params: { variable: 'x' } }],
      domain: vars,
    };
  },
  asks: {
    5: again((rng) => {
      const [k, b, x] = [rng.pick([2, 3, 4, 5, -2, -3]), nonZero(rng, -8, 8), rng.int(-5, 6)];
      const y = k * x + b;
      if (Math.abs(y) > 25 || x === y) return null;
      const kind = rng.int(0, 2);
      if (kind === 0) {
        return askCore({
          instruction: `Gegeben ist ${tx(`f(x)=${line(k, b)}`)}. Berechne ${tx(`f^{-1}(${y})`)}, ohne die Umkehrfunktion ganz aufzustellen.`,
          find: [{ name: `f^{-1}(${y})`, value: x, wrong: [[k * y + b, 'Das ist f an dieser Stelle. Die Umkehrfunktion fragt: Welches x ergibt diesen Wert?', fnBug('inverse-not-swapped')], [Q.rat(1, y === 0 ? 1 : y), 'Die Umkehrfunktion ist kein Kehrwert.', fnBug('inverse-reciprocal')]] }],
          hints: [`Gesucht ist das x, für das f(x) = ${y} ist.`, `${tx(`${line(k, b)}=${y}`)}.`],
          solution: `${tx(`${line(k, b)}=${y}`)} ergibt ${tx(`x=${x}`)}.`,
        });
      }
      // Fixpunkt oder Punkt auf dem Graphen der Umkehrfunktion
      return askCore({
        instruction: `Der Punkt ${tx(pt('P', x, y))} liegt auf dem Graphen von f. Welcher Punkt ${tx('Q\\left(a\\mid b\\right)')} liegt dann sicher auf dem Graphen der Umkehrfunktion?`,
        find: [
          { name: 'a', value: y, wrong: [[x, 'Bei der Umkehrfunktion tauschen x und y die Rollen.', fnBug('inverse-not-swapped')], [-x, 'Gespiegelt wird an der Geraden y = x, nicht an der y-Achse.']] },
          { name: 'b', value: x, wrong: [[y, 'Bei der Umkehrfunktion tauschen x und y die Rollen.', fnBug('inverse-not-swapped')], [-y, 'Gespiegelt wird an der Geraden y = x, nicht an der x-Achse.']] },
        ],
        hints: ['Die Umkehrfunktion macht aus dem Ergebnis wieder die Eingabe.', `f macht aus ${x} die Zahl ${y}. Die Umkehrfunktion macht es rückgängig.`],
        solution: `Aus ${tx(`f(${x})=${y}`)} folgt ${tx(`f^{-1}(${y})=${x}`)}, also ${tx(pt('Q', y, x))}.`,
      });
    }),
  },
};

/** Welcher Term ist f⁻¹? (Ablenker: Kehrwert, nicht getauscht, Vorzeichen) */
export const inverseChoiceGen: Spec = {
  id: fnGen('inverse-choice'),
  title: 'Umkehrfunktion erkennen',
  skills: [fnSkill('inverse')],
  modes: ['scratchpad'],
  difficulties: [1, 3],
  provokes: [fnBug('inverse-reciprocal'), fnBug('inverse-not-swapped')],
  strategy: [],
  makeCore(rng, d): TaskCore {
    const a = rng.pick([2, 3, 4, -2]);
    const b = nonZero(rng, -6, 6);
    const kind = d >= 3 ? rng.pick(['sqrt', 'exp']) : 'linear';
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
  difficulties: [2, 4],
  provokes: [fnBug('vertex-sign')],
  tip: fnLaw('vertex-direct'),
  strategy: [],
  makeCore(rng, d): TaskCore {
    const h = nonZero(rng, -3, 3);
    const k = rng.int(-3, 3);
    const body = `${shifted(h)}^2${plus(k)}`;
    if (d >= 4) {
      // Stufe 4: Die Umkehrfunktion auf dem linken oder rechten Ast angeben
      const left = rng.chance(0.5);
      const inner = `x${plus(-k)}`;
      const term = (sign: '+' | '-', shift: number, inside: string) => m(`f^{-1}(x)=${shift === 0 ? (sign === '-' ? '-' : '') : `${shift}${sign}`}\\sqrt{${inside}}`);
      return { ...choiceCore({
        instruction: `${m(`f(x)=${body}`)} wird auf ${m(left ? `]-\\infty;${h}]` : `[${h};\\infty[`)} eingeschränkt.`,
        question: 'Wie heißt die Umkehrfunktion?',
        options: shuffle(rng, [
          { text: term(left ? '-' : '+', h, inner), correct: true, feedback: `Richtig: Auf diesem Ast ist x ${left ? 'höchstens' : 'mindestens'} ${h}, deshalb ${left ? 'minus' : 'plus'} vor der Wurzel.` },
          { text: term(left ? '+' : '-', h, inner), correct: false, feedback: `Das gehört zum ${left ? 'rechten' : 'linken'} Ast: Dort ist x ${left ? 'mindestens' : 'höchstens'} ${h}.` },
          { text: term(left ? '-' : '+', -h, inner), correct: false, feedback: `Beim Auflösen wandert ${plus(-h)} auf die andere Seite und dreht das Vorzeichen.`, bug: fnBug('vertex-sign') },
          ...(k !== 0 ? [{ text: term(left ? '-' : '+', h, `x${plus(k)}`), correct: false, feedback: `Unter der Wurzel steht y ${plus(-k)}, denn die Verschiebung nach oben wird zuerst rückgängig gemacht.` }] : []),
        ]),
        explanation: 'Löse y = f(x) nach x auf. Beim Wurzelziehen entstehen zwei Vorzeichen, die Einschränkung entscheidet, welches gilt.',
      }), plot: plot([{ latex: L(body), tone: 'ghost' as const }, { latex: L(body), ...(left ? { to: h } : { from: h }) }], [-6, 6], [-4, 8]) };
    }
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
  difficulties: [2],
  provokes: [],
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

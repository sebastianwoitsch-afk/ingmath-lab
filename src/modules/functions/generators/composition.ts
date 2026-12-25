/** Generatoren F20 Verkettung und F21 Symmetrie. */
import { parseLatex } from '@core/cas/adapter/latex-parser';
import { again, askCore, tx } from '@core/learning/generator/ask';
import { choiceCore, shuffle } from '@core/learning/generator/choice';
import type { ChoiceOption, Rng, TaskCore } from '@core/learning/types';
import { neg, num, op, sym } from '@core/math/ast';
import * as Q from '@core/math/rational';
import type { FunctionDef } from '@core/math/types';
import { FR_STRATEGY } from '../../fractions-terms/rules';
import { fnBug, fnGen, fnSkill } from '../ids';
import { applyStatic, evaluateFn, makeApplyInner } from '../rules';
import { L, line, m, nonZero, par, plot, plus, X, type Spec } from './common';

const NUMBER = [{ id: 'numeric-value' as const }];
const EXPANDED = [{ id: 'fn/substituted' as const }, { id: 'expanded' as const }, { id: 'fr/collected' as const }];
const def = (body: string): FunctionDef => ({ param: 'x', body: parseLatex(body) });
const COMPOSITION = [fnSkill('composition')];
const SYMMETRY = [fnSkill('symmetry')];

/* ───────────── F20 Verkettung ───────────── */

function pair(rng: Rng, d: number): { f: string; g: string } {
  const lin = () => line(nonZero(rng, -4, 4), nonZero(rng, -6, 6));
  if (d <= 2) return { f: lin(), g: lin() };
  const square = `x^2${plus(nonZero(rng, -9, 9))}`;
  if (d === 3) return { f: square, g: line(1, nonZero(rng, -5, 5)) };
  return rng.chance(0.5) ? { f: square, g: line(rng.pick([2, 3, -1, -2]), nonZero(rng, -4, 4)) } : { f: line(rng.pick([2, 3, -1, -2]), nonZero(rng, -6, 6)), g: `x^2${term(nonZero(rng, -5, 5), 1)}` };
}

/** f(g(x)) als ein Term. */
export const composeTermGen: Spec = {
  id: fnGen('compose-term'),
  title: 'f(g(x)) als Term',
  skills: COMPOSITION,
  modes: ['scratchpad', 'gap-fill'],
  difficulties: [1, 3, 4, 5],
  provokes: [fnBug('composition-order')],
  strategy: [applyStatic, ...FR_STRATEGY.expand],
  strategyFor: (domain) => [makeApplyInner(domain.functions), ...FR_STRATEGY.expand],
  makeCore(rng, d) {
    const { f, g } = pair(rng, d);
    // f(g(x)) = g(f(x)) wäre eine Falle ohne Fehler
    const a = parseLatex(f);
    const b = parseLatex(g);
    if (f === g || commutes(f, g)) return composeTermGen.makeCore(rng, d, 'scratchpad');
    return {
      start: op('Apply', sym('f'), op('Apply', sym('g'), sym('x'))),
      instruction: `Gegeben sind ${m(`f(x)=${f}`)} und ${m(`g(x)=${g}`)}. Bilde ${m('f(g(x))')} und fasse zusammen.`,
      targetForms: EXPANDED,
      domain: { ...X, functions: { f: { param: 'x', body: a }, g: { param: 'x', body: b } } },
    };
  },
  asks: {
    5(rng) {
      const [a, b, p, q] = [rng.pick([2, 3, 4, 5, -2, -3]), nonZero(rng, -6, 6), nonZero(rng, -4, 4), nonZero(rng, -6, 6)];
      const [k, c] = [a * p, a * q + b];
      return askCore({
        instruction: `Es gilt ${tx(`f(x)=${line(a, b)}`)} und ${tx(`f(g(x))=${line(k, c)}`)}. Wie heißt die innere Funktion ${tx('g(x)=p\\cdot x+q')}?`,
        find: [
          { name: 'p', value: p, wrong: [[k, `Der Faktor ${a} von f steckt noch mit drin.`]] },
          { name: 'q', value: q, wrong: [[c - b, `Teile noch durch ${a}, denn f nimmt alles mal ${a}.`], [c, 'Die Zahl von f muss noch weg, danach geteilt werden.', fnBug('composition-order')]] },
        ],
        check: `${a}\\cdot \\left(p\\cdot x+q\\right)${plus(b)}=${line(k, c)}`,
        hints: ['Setz g(x) = p · x + q in f ein und multipliziere aus.', `${tx(`${a}p=${k}`)} und ${tx(`${a}q${plus(b)}=${c}`)}.`],
        solution: `${tx(`p=${k}:${par(a)}=${p}`)} und ${tx(`q=${c - b}:${par(a)}=${q}`)}.`,
      });
    },
  },
};

const at = (body: string, x: number): number => {
  // nur Polynome mit ganzen Zahlen: Horner über die Textform wäre umständlich, der Baum genügt
  const go = (n: ReturnType<typeof parseLatex>): number =>
    n.kind === 'num' ? n.value.num / n.value.den : n.kind === 'sym' ? x : n.kind === 'op' ? (n.op === 'Add' ? n.args.reduce((s, a) => s + go(a), 0) : n.op === 'Multiply' ? n.args.reduce((s, a) => s * go(a), 1) : n.op === 'Negate' ? -go(n.args[0]!) : n.op === 'Power' ? go(n.args[0]!) ** go(n.args[1]!) : NaN) : NaN;
  return go(parseLatex(body));
};
const commutes = (f: string, g: string): boolean => [0, 1, 2, 5].every((x) => at(f, at(g, x)) === at(g, at(f, x)));

/** f(g(a)) von innen nach außen ausrechnen. */
export const composeValueGen: Spec = {
  id: fnGen('compose-value'),
  title: 'f(g(a)) berechnen',
  skills: COMPOSITION,
  modes: ['scratchpad', 'gap-fill'],
  difficulties: [1, 3, 4, 5],
  provokes: [fnBug('composition-order')],
  strategy: [applyStatic, evaluateFn],
  strategyFor: (domain) => [makeApplyInner(domain.functions), evaluateFn],
  makeCore(rng, d) {
    for (;;) {
      const { f, g } = pair(rng, d);
      const a = rng.int(-3, 4);
      if (at(f, at(g, a)) === at(g, at(f, a)) || Math.abs(at(f, at(g, a))) > 150) continue;
      return {
        start: op('Apply', sym('f'), op('Apply', sym('g'), num(a))),
        instruction: `Gegeben sind ${m(`f(x)=${f}`)} und ${m(`g(x)=${g}`)}. Berechne ${m(`f(g(${a}))`)}, erst innen, dann außen.`,
        targetForms: NUMBER,
        domain: { variables: [], functions: { f: def(f), g: def(g) } },
      };
    }
  },
  asks: {
    5: again((rng) => {
      const [a, b, p, c, x] = [rng.pick([2, 3, -2, 4]), nonZero(rng, -6, 6), nonZero(rng, -4, 4), nonZero(rng, -8, 8), rng.int(-3, 4)];
      const inner = p * x + c;
      const v = a * inner + b;
      if (Math.abs(v) > 60) return null;
      return askCore({
        instruction: `Es gilt ${tx(`f(x)=${line(a, b)}`)}, ${tx(`g(x)=${line(p, 0)}+c`)} und ${tx(`f(g(${x}))=${v}`)}. Wie groß ist ${tx(`g(${x})`)}, und wie groß ist ${tx('c')}?`,
        find: [
          { name: `g(${x})`, value: inner, wrong: [[v, 'Das ist der Wert ganz am Ende. Mach f erst rückgängig.', fnBug('composition-order')]] },
          { name: 'c', value: c, wrong: [[inner, `Der Teil ${tx(`${p}\\cdot ${par(x)}`)} steckt noch mit drin.`]] },
        ],
        hints: ['Geh von außen nach innen zurück. Zuerst: Was wurde in f eingesetzt?', `${tx(`${a}\\cdot g(${x})${plus(b)}=${v}`)}.`],
        solution: `${tx(`g(${x})=${v - b}:${par(a)}=${inner}`)}. Dann ${tx(`c=${inner}-${par(p * x)}=${c}`)}.`,
      });
    }),
  },
};

/** Schreibweise f ∘ g: Was ist innen? */
export const composeOrderGen: Spec = {
  id: fnGen('compose-order'),
  title: 'f ∘ g richtig lesen',
  skills: COMPOSITION,
  modes: ['scratchpad'],
  difficulties: [1, 3],
  provokes: [fnBug('composition-order')],
  strategy: [],
  makeCore(rng, d): TaskCore {
    const k = nonZero(rng, -6, 6);
    const inner = `x${plus(k)}`;
    const o = d <= 2 ? { f: 'x^2', at: (s: string) => `${s}^2`, name: 'quadrieren' } : rng.pick([
      { f: '\\sqrt{x}', at: (s: string) => `\\sqrt{${s.replace(/^\\left\(|\\right\)$/g, '')}}`, name: 'Wurzel ziehen' },
      { f: 'e^{x}', at: (s: string) => `e^{${s.replace(/^\\left\(|\\right\)$/g, '')}}`, name: 'e hoch' },
      { f: '\\frac{1}{x}', at: (s: string) => `\\frac{1}{${s.replace(/^\\left\(|\\right\)$/g, '')}}`, name: 'Kehrwert nehmen' },
    ]);
    const [fName, gName] = ['f', 'g'];
    const innerFirst = o.at(`\\left(${inner}\\right)`);
    const outerFirst = `${o.f}${plus(k)}`;
    // Mal steht f außen, mal das Verschieben
    const swap = rng.chance(0.5);
    const [f, g] = swap ? [inner, o.f] : [o.f, inner];
    const [right, wrong] = swap ? [outerFirst, innerFirst] : [innerFirst, outerFirst];
    const shift = `${k < 0 ? 'minus' : 'plus'} ${Math.abs(k)}`;
    const [first, second] = swap ? [o.name, shift] : [shift, o.name];
    return choiceCore({
      instruction: `Gegeben sind ${m(`${fName}(x)=${f}`)} und ${m(`${gName}(x)=${g}`)}.`,
      question: `Welcher Term ist ${m('(f\\circ g)(x)')}?`,
      options: shuffle(rng, [
        { text: m(right), correct: true, feedback: `Richtig: f ∘ g heißt f(g(x)). Erst g (${first}), dann f (${second}).` },
        { text: m(wrong), correct: false, feedback: 'Das ist g(f(x)). Bei f ∘ g steht g näher am x und kommt zuerst dran.', bug: fnBug('composition-order') },
        { text: m(swap ? `\\left(${inner}\\right)\\cdot ${o.f}` : `${o.f}\\cdot\\left(${inner}\\right)`), correct: false, feedback: 'Das ist das Produkt f(x) · g(x). Der Kringel heißt nicht mal, sondern nacheinander.' },
      ]),
      explanation: 'f ∘ g liest man „f nach g“: erst g, dann f. Also wird g(x) als Ganzes in f eingesetzt.',
    });
  },
};

/** Eine Funktion in innere und äußere zerlegen (Vorbereitung der Kettenregel). */
export const decomposeGen: Spec = {
  id: fnGen('decompose'),
  title: 'Innere und äußere Funktion finden',
  skills: COMPOSITION,
  modes: ['scratchpad'],
  difficulties: [2, 4],
  provokes: [fnBug('composition-order')],
  strategy: [],
  makeCore(rng, d): TaskCore {
    const a = rng.int(2, 5);
    const b = nonZero(rng, -7, 7);
    const lin = `${a}x${plus(b)}`;
    const n = rng.int(2, 5);
    const c = rng.pick([
      ...(d <= 2
        ? [
            { h: `\\left(${lin}\\right)^{${n}}`, g: lin, f: `x^{${n}}` },
            { h: `\\sqrt{x^2+${a}}`, g: `x^2+${a}`, f: '\\sqrt{x}' },
            { h: `e^{${lin}}`, g: lin, f: 'e^{x}' },
          ]
        : []),
      ...(d >= 3
        ? [
            { h: `\\sin\\left(${lin}\\right)`, g: lin, f: '\\sin\\left(x\\right)' },
            { h: `\\ln\\left(x^2+${a}\\right)`, g: `x^2+${a}`, f: '\\ln\\left(x\\right)' },
            { h: `\\left(\\sin\\left(x\\right)\\right)^{${n}}`, g: '\\sin\\left(x\\right)', f: `x^{${n}}` },
          ]
        : []),
    ]);
    const show = (g: string, f: string) => `${m(`g(x)=${g}`)} und ${m(`f(x)=${f}`)}`;
    const plusForm = `${c.f}${plus(b)}`;
    return choiceCore({
      instruction: `${m(`h(x)=${c.h}`)} ist eine Verkettung ${m('h(x)=f(g(x))')}.`,
      question: 'Welche innere Funktion g und welche äußere Funktion f passen?',
      options: shuffle(rng, [
        { text: show(c.g, c.f), correct: true, feedback: 'Richtig: Mit g rechnest du zuerst, das Ergebnis steckst du in f.' },
        { text: show(c.f, c.g), correct: false, feedback: 'Innen und außen sind vertauscht. Innen steht, was du mit x zuerst rechnest.', bug: fnBug('composition-order') },
        { text: show(c.g, plusForm), correct: false, feedback: `Setz g in f ein: Es bliebe ein ${m(plus(b))} übrig, das in h nicht vorkommt.` },
      ]),
      explanation: 'Setz in Gedanken eine Zahl für x ein. Der erste Rechenschritt gehört zu g, der letzte zu f. Genau so zerlegst du später für die Kettenregel.',
    });
  },
};

/* ───────────── F21 Symmetrie ───────────── */

const term = (c: number, n: number): string => {
  const abs = Math.abs(c);
  const body = n === 0 ? String(abs) : `${abs === 1 ? '' : abs}x${n === 1 ? '' : `^{${n}}`}`;
  return `${c < 0 ? '-' : '+'}${body}`;
};
const polyOf = (ts: readonly (readonly [number, number])[]): string => ts.map(([c, n]) => term(c, n)).join('').replace(/^\+/, '');

type Kind = 'axis' | 'point' | 'none';
const exps = (rng: Rng, kind: Kind): number[] => (kind === 'axis' ? rng.pick([[4, 2], [2, 0], [4, 2, 0], [6, 2]]) : kind === 'point' ? rng.pick([[3, 1], [5, 3], [5, 3, 1], [5, 1]]) : rng.pick([[3, 2], [2, 1], [4, 1], [3, 0], [3, 2, 1]]));
const poly = (rng: Rng, kind: Kind): string => polyOf(exps(rng, kind).map((n) => [nonZero(rng, -5, 5), n] as const));

/** f(−x) bilden und vereinfachen. */
export const mirrorTermGen: Spec = {
  id: fnGen('mirror-term'),
  title: 'f(−x) berechnen',
  skills: SYMMETRY,
  modes: ['scratchpad', 'gap-fill'],
  difficulties: [1, 3],
  provokes: [],
  strategy: [applyStatic, ...FR_STRATEGY.expand],
  strategyFor: (domain) => [makeApplyInner(domain.functions), ...FR_STRATEGY.expand],
  makeCore(rng, d) {
    // Stufe 3: keine Symmetrie, nur ein Teil der Vorzeichen dreht sich
    const f = poly(rng, d <= 1 ? rng.pick(['axis', 'point']) : 'none');
    return {
      start: op('Apply', sym('f'), neg(sym('x'))),
      instruction: `Prüfe ${m(`f(x)=${f}`)} auf Symmetrie. Berechne dafür ${m('f(-x)')} und fasse zusammen.`,
      targetForms: EXPANDED,
      domain: { ...X, functions: { f: def(f) } },
    };
  },
};

const AXIS = 'achsensymmetrisch zur y-Achse';
const POINT = 'punktsymmetrisch zum Ursprung';
const NONE = 'keins von beiden';

function classify(kind: Kind, why: string): ChoiceOption[] {
  const swapped = 'Verwechselt: Bleibt der Term bei −x gleich, ist es Achsensymmetrie. Dreht sich jedes Vorzeichen um, ist es Punktsymmetrie.';
  const o = (text: string, k: Kind): ChoiceOption =>
    k === kind ? { text, correct: true, feedback: `Richtig. ${why}` } : { text, correct: false, feedback: k !== 'none' && kind !== 'none' ? swapped : `Rechne f(−x) aus. ${why}`, ...(k !== 'none' && kind !== 'none' ? { bug: fnBug('symmetry-swapped') } : {}) };
  return [o(AXIS, 'axis'), o(POINT, 'point'), o(NONE, 'none')];
}

/** Welche Symmetrie hat f? */
export const symmetryTypeGen: Spec = {
  id: fnGen('symmetry-type'),
  title: 'Symmetrie am Term erkennen',
  skills: SYMMETRY,
  modes: ['scratchpad'],
  difficulties: [1, 3],
  provokes: [fnBug('symmetry-swapped')],
  strategy: [],
  makeCore(rng, d): TaskCore {
    const kind = rng.pick(['axis', 'point', 'axis', 'point', 'none'] as const);
    const k = rng.int(2, 5);
    const special = d >= 3;
    const f = special
      ? {
          axis: rng.pick([`\\cos\\left(${k}x\\right)`, `\\frac{${k}}{x^2+1}`, `x\\cdot\\sin\\left(x\\right)`, `e^{-x^2}`]),
          point: rng.pick([`\\sin\\left(${k}x\\right)`, `\\frac{${k}x}{x^2+1}`, `x\\cdot\\cos\\left(x\\right)`, `x^3-\\frac{${k}}{x}`]),
          none: rng.pick([`e^{x}`, `\\left(x-${k}\\right)^2`, `\\sin\\left(x\\right)+${k}`]),
        }[kind]
      : poly(rng, kind);
    const why = kind === 'axis' ? 'f(−x) ist wieder f(x), der Graph links ist das Spiegelbild von rechts.' : kind === 'point' ? 'f(−x) ist −f(x), jedes Vorzeichen dreht sich um.' : 'f(−x) ist weder f(x) noch −f(x).';
    return choiceCore({
      instruction: `Untersuche ${m(`f(x)=${f}`)}.`,
      question: 'Welche Symmetrie hat der Graph?',
      options: classify(kind, why),
      explanation: 'Setze −x ein. Kommt f(x) heraus: Achsensymmetrie. Kommt −f(x) heraus: Punktsymmetrie. Bei ganzrationalen Funktionen reicht ein Blick: nur gerade Hochzahlen oder nur ungerade. Eine Zahl ohne x zählt als x⁰, also gerade.',
    });
  },
};

/** Symmetrie am Graphen. */
export const symmetryGraphGen: Spec = {
  id: fnGen('symmetry-graph'),
  title: 'Symmetrie am Graphen',
  skills: SYMMETRY,
  modes: ['scratchpad'],
  difficulties: [1],
  provokes: [fnBug('symmetry-swapped')],
  strategy: [],
  makeCore(rng): TaskCore {
    const want = rng.pick(['axis', 'point'] as const);
    const box: readonly [number, number] = [-4, 4];
    const s = rng.int(1, 2);
    const axis = rng.pick([`x^2-${s}`, `-x^2+${s}`, `\\left|x\\right|-${s}`, `\\frac{1}{4}x^4-x^2`]);
    const point = rng.pick(['x^3-2x', `-\\frac{1}{2}x^3+x`, '\\frac{1}{x}', `\\frac{1}{4}x^3`]);
    const none = rng.pick([`\\left(x-${s}\\right)^2-1`, `x+${s}`, 'e^{x}', `x^2+${s}x`]);
    const swapped = want === 'axis' ? 'Dieser Graph geht bei einer halben Drehung um den Ursprung in sich über. Das ist Punktsymmetrie.' : 'Dieser Graph spiegelt sich an der y-Achse. Das ist Achsensymmetrie.';
    const options: ChoiceOption[] = shuffle(rng, [
      { text: '', correct: true, feedback: want === 'axis' ? 'Richtig: Faltest du an der y-Achse, liegen beide Hälften aufeinander.' : 'Richtig: Eine halbe Drehung um den Ursprung bringt den Graphen auf sich selbst.', plot: plot([want === 'axis' ? axis : point], box, box) },
      { text: '', correct: false, feedback: swapped, bug: fnBug('symmetry-swapped'), plot: plot([want === 'axis' ? point : axis], box, box) },
      { text: '', correct: false, feedback: 'Weder Falten an der y-Achse noch eine halbe Drehung um den Ursprung passt.', plot: plot([none], box, box) },
    ]).map((o, i) => ({ ...o, text: `Graph ${'ABC'[i]}` }));
    return choiceCore({
      instruction: 'Stell dir vor, du faltest das Blatt an der y-Achse oder drehst es um den Ursprung.',
      question: `Welcher Graph ist ${want === 'axis' ? AXIS : POINT}?`,
      options,
      explanation: 'Achsensymmetrie: an der y-Achse falten. Punktsymmetrie: um den Ursprung eine halbe Umdrehung drehen.',
    });
  },
};

/** Funktionswerte über die Symmetrie ergänzen. */
export const symmetryValuesGen: Spec = {
  id: fnGen('symmetry-values'),
  title: 'Werte über Symmetrie ergänzen',
  skills: SYMMETRY,
  modes: ['scratchpad'],
  difficulties: [1, 3, 5],
  provokes: [fnBug('symmetry-swapped')],
  strategy: [],
  makeCore(rng, d): TaskCore {
    const axis = rng.chance(0.5);
    const xs = shuffle(rng, [1, 2, 3, 4, 5]).slice(0, 3).sort((a, b) => a - b);
    const ys = xs.map(() => nonZero(rng, -9, 9));
    if (d >= 3) {
      // Stufe 3: Werte stehen mal links, mal rechts, und verschoben um eine Zahl
      const at = xs.map((x) => (rng.chance(0.5) ? x : -x));
      const shift = nonZero(rng, -5, 5);
      const mirrored = ys.map((y) => (axis ? y : -y));
      return {
        start: sym('g'),
        instruction: `Der Graph von f ist ${axis ? AXIS : POINT}. Es gilt ${at.map((x, i) => m(`f(${x})=${ys[i]}`)).join(', ')}. Berechne die Werte von ${m(`g(x)=f(x)${plus(shift)}`)} an den gespiegelten Stellen.`,
        targetForms: [],
        domain: { variables: [] },
        table: {
          corner: L('x'),
          colHeads: at.map((x) => L(String(-x))),
          rowHeads: [L('g(x)')],
          cells: [
            mirrored.map((y, i) => ({
              answer: Q.rat(y + shift),
              answerLatex: L(String(y + shift)),
              mistakes: [
                { value: Q.rat(-y + shift), text: axis ? 'Bei Achsensymmetrie bleibt der Wert von f gleich.' : 'Bei Punktsymmetrie dreht sich das Vorzeichen von f.', bug: fnBug('symmetry-swapped') },
                ...(y !== 0 ? [{ value: Q.rat(y), text: `Das ist f(${-at[i]!}). Für g kommt noch ${shift < 0 ? '−' : '+'} ${Math.abs(shift)} dazu.` }] : []),
              ].filter((x) => !Q.eq(x.value, Q.rat(y + shift))),
            })),
          ],
          hints: ['Bestimme zuerst den Wert von f an der gespiegelten Stelle, erst danach verschieben.', axis ? 'f(−x) = f(x)' : 'f(−x) = −f(x). Die Verschiebung zerstört die Punktsymmetrie von g.'],
        },
      };
    }
    const cell = (y: number) => ({
      answer: Q.rat(axis ? y : -y),
      answerLatex: L(String(axis ? y : -y)),
      mistakes: [{ value: Q.rat(axis ? -y : y), text: axis ? 'Bei Achsensymmetrie bleibt der Wert gleich: f(−x) = f(x).' : 'Bei Punktsymmetrie dreht sich das Vorzeichen: f(−x) = −f(x).', bug: fnBug('symmetry-swapped') }],
    });
    return {
      start: sym('f'),
      instruction: `Der Graph von f ist ${axis ? AXIS : POINT}. Es gilt ${xs.map((x, i) => m(`f(${x})=${ys[i]}`)).join(', ')}. Ergänze die Werte links.`,
      targetForms: [],
      domain: { variables: [] },
      table: {
        corner: L('x'),
        colHeads: xs.map((x) => L(`-${x}`)),
        rowHeads: [L('f(x)')],
        cells: [ys.map(cell)],
        hints: [axis ? 'Achsensymmetrie: Links steht dasselbe wie rechts.' : 'Punktsymmetrie: Links steht das Gegenteil von rechts.', axis ? 'f(−x) = f(x)' : 'f(−x) = −f(x)'],
      },
    };
  },
  asks: {
    5(rng) {
      const [k, z, c, e] = [rng.int(2, 6), nonZero(rng, -5, 5), nonZero(rng, -6, 6), rng.pick([2, 3, 4, 5])];
      const even = rng.chance(0.5);
      const zero = k * z; // (k·a − k·z) = 0 für a = z
      const bracket = `\\left(${k}a${plus(-zero)}\\right)`;
      const term = even ? `${e}x^4+${bracket}x^3${plus(c)}x^2+${Math.abs(c) + 1}` : `${e}x^5+${bracket}x^2${plus(c)}x`;
      return askCore({
        instruction: `Für welche Zahl ${tx('a')} ist der Graph von ${tx(`f(x)=${term}`)} ${even ? 'achsensymmetrisch zur y-Achse' : 'punktsymmetrisch zum Ursprung'}?`,
        find: [{ name: 'a', value: z, wrong: [[-z, 'Setz deine Zahl in die Klammer ein. Es muss 0 herauskommen.'], [zero, `Teile noch durch ${k}.`], [0, 'Dann bleibt in der Klammer noch eine Zahl stehen.', fnBug('symmetry-swapped')]] }],
        check: `${k}\\cdot a${plus(-zero)}=0`,
        hints: [even ? 'Achsensymmetrie zur y-Achse: Es dürfen nur gerade Hochzahlen vorkommen.' : 'Punktsymmetrie zum Ursprung: Es dürfen nur ungerade Hochzahlen vorkommen.', `Der Teil mit ${tx(even ? 'x^3' : 'x^2')} muss wegfallen: ${tx(`${k}a${plus(-zero)}=0`)}.`],
        solution: `${tx(`${k}a=${zero}`)}, also ${tx(`a=${z}`)}. Dann fällt ${tx(even ? 'x^3' : 'x^2')} weg.`,
      });
    },
  },
};

export const COMPOSITION_GENERATORS: readonly Spec[] = [composeTermGen, composeValueGen, composeOrderGen, decomposeGen, mirrorTermGen, symmetryTypeGen, symmetryGraphGen, symmetryValuesGen];

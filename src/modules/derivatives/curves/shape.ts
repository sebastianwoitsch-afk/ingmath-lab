/** Aufgabentypen: Monotonie, Extrempunkte, Krümmung, Wendepunkte, Graphen zuordnen. */
import type { PlotSpec } from '@core/cas/plot';
import { askCore } from '@core/learning/generator/ask';
import { choiceCore, shuffle } from '@core/learning/generator/choice';
import type { ChoiceOption, Rng } from '@core/learning/types';
import { asLatex } from '@core/math/types';
import { ALL, evalPoly, m, nz, poly, polyPrime, type Spec, VALUES } from '../generators/common';
import { dfBug, dfGen, dfSkill } from '../ids';

const UNCHECKED = dfBug('extremum-unchecked');
const FLIP = dfBug('extremum-flipped');
const HEIGHT = dfBug('extremum-height');
const FIRST = dfBug('inflection-first');
const GRAPH = dfBug('graph-height');

/** k(x − p)(x − q) + c ausmultipliziert. */
const roots = (k: number, p: number, q: number, c = 0): number[] => [k, -k * (p + q), k * p * q + c];
/** Polynom dritten Grades mit Extremstellen p < q (p + q gerade). */
const cubic = (k: number, p: number, q: number, c: number): number[] => [k, (-3 * k * (p + q)) / 2, 3 * k * p * q, c];
const pair = (rng: Rng, lim: number): [number, number] => {
  const p = rng.int(-lim, lim - 2);
  return [p, p + 2 * rng.int(1, Math.max(1, Math.floor((lim - p) / 2)))];
};

export const extremaGen: Spec = {
  id: dfGen('extrema-points'),
  title: 'Hoch- und Tiefpunkte finden',
  skills: [dfSkill('extrema')],
  difficulties: ALL,
  provokes: [FLIP, HEIGHT],
  ...VALUES,
  makeCore(rng, d) {
    const zero = 'Die 0 ist die Steigung an dieser Stelle. Für die Höhe setzt du in f ein, nicht in f′.';
    if (d === 1) {
      const [a, p, y] = [rng.pick([1, 2, 3, -1, -2]), nz(rng, -6, 6), nz(rng, -9, 9)];
      const f = [a, -2 * a * p, a * p * p + y];
      return askCore({
        instruction: `Wo liegt der ${a > 0 ? 'Tiefpunkt' : 'Hochpunkt'} von ${m(`f(x)=${poly(f)}`)}?`,
        find: [
          { name: 'x', value: p, wrong: [[-p, 'Schau noch einmal auf das Vorzeichen beim Auflösen.']] },
          { name: 'y', value: y, wrong: [[0, zero, HEIGHT]] },
        ],
        hints: ['Ganz oben und ganz unten ist die Kurve waagerecht. Setz also die Ableitung gleich 0.', `${m(`f'(x)=${poly(polyPrime(f))}`)}.`],
        solution: `${m(`${poly(polyPrime(f))}=0`)} ergibt ${m(`x=${p}`)}, und ${m(`f(${p})=${y}`)}.`,
      });
    }
    if (d === 2 || d === 3) {
      const k = rng.pick([1, 1, -1]);
      const [p, r] = d === 2 ? (() => { const t = rng.int(1, 6); return [-t, t] as const; })() : pair(rng, 5);
      const f = cubic(k, p, r, rng.int(-9, 9));
      const [hi, lo] = k > 0 ? [p, r] : [r, p];
      const g = polyPrime(f);
      const swap = `Bei ${m(`x=${lo}`)} ist die zweite Ableitung positiv. Dort liegt das Tal.`;
      const y = evalPoly(f, hi);
      return askCore({
        instruction: d === 2 ? `Bei welchem x hat ${m(`f(x)=${poly(f)}`)} den Hochpunkt, bei welchem den Tiefpunkt?` : `Bestimme den Hochpunkt ${m('(x_H\\mid y_H)')} von ${m(`f(x)=${poly(f)}`)} und die Stelle des Tiefpunkts.`,
        find: [
          { name: 'x_H', value: hi, wrong: [[lo, swap, FLIP]] },
          ...(d === 3 ? [{ name: 'y_H', value: y, wrong: [[0, zero, HEIGHT] as const, [evalPoly(f, lo), 'Das ist die Höhe des Tiefpunkts.', FLIP] as const] }] : []),
          { name: 'x_T', value: lo, wrong: [[hi, `Bei ${m(`x=${hi}`)} ist die zweite Ableitung negativ. Dort liegt der Gipfel.`, FLIP]] },
        ],
        hints: [`Löse zuerst ${m(`${poly(g)}=0`)}.`, `Die zweite Ableitung ist ${m(poly(polyPrime(g)))}. Ist sie negativ, liegt dort ein Hochpunkt.`],
        solution: `${m(`${poly(g)}=0`)} ergibt ${m(String(p))} und ${m(String(r))}. Bei ${m(String(hi))} ist die zweite Ableitung negativ, also Hochpunkt${d === 3 ? ` mit der Höhe ${m(String(y))}` : ''}.`,
      });
    }
    if (d === 4) {
      const [k, p, c] = [rng.pick([1, 1, 2]), rng.int(1, 4), nz(rng, -20, 20)];
      const f = [k, 0, -2 * k * p * p, 0, c];
      const y = evalPoly(f, p);
      return askCore({
        instruction: `${m(`f(x)=${poly(f)}`)} hat zwei Tiefpunkte und dazwischen einen Hochpunkt. Bestimme den rechten Tiefpunkt und die Höhe des Hochpunkts.`,
        find: [
          { name: 'x_T', value: p, wrong: [[p * p, `Aus ${m(`x^2=${p * p}`)} musst du noch die Wurzel ziehen.`], [0, 'Dort liegt der Hochpunkt.', FLIP]] },
          { name: 'y_T', value: y, wrong: [[0, zero, HEIGHT], [c, 'Das ist die Höhe bei 0.']] },
          { name: 'y_H', value: c, wrong: [[y, 'Das ist die Höhe des Tiefpunkts.', FLIP], [0, zero, HEIGHT]] },
        ],
        hints: [`Klammere in der Ableitung ${m(`${4 * k}x`)} aus.`, `${m(`${4 * k}x\\cdot (x^2-${p * p})=0`)}.`],
        solution: `Waagerecht ist es bei 0, ${m(String(p))} und ${m(String(-p))}. Es ist ${m(`f(${p})=${y}`)} und ${m(`f(0)=${c}`)}.`,
      });
    }
    const [p, r] = pair(rng, 7);
    if (p * r === 0) return extremaGen.makeCore(rng, d, 'scratchpad');
    const [a, b] = [(-3 * (p + r)) / 2, 3 * p * r];
    return askCore({
      instruction: `${m('f(x)=x^3+ax^2+bx')} hat seine beiden Extrempunkte bei ${m(`x=${p}`)} und ${m(`x=${r}`)}. Wie groß sind a und b?`,
      find: [
        { name: 'a', value: a, wrong: [[-a, 'Prüf das Vorzeichen: Die Klammern heißen x minus Nullstelle.'], [-3 * (p + r), `In der Ableitung steht ${m('2a')}, nicht a.`]] },
        { name: 'b', value: b, wrong: [[p * r, `Vor ${m('x^2')} steht in der Ableitung eine 3. Die gilt für die ganze Klammer.`]] },
      ],
      hints: [`Die Ableitung hat genau diese beiden Nullstellen und beginnt mit ${m('3x^2')}.`, `${m(`f'(x)=3\\cdot (x${p < 0 ? '+' : '-'}${Math.abs(p)})(x${r < 0 ? '+' : '-'}${Math.abs(r)})`)}.`],
      solution: `Ausmultipliziert: ${m(poly([3, -3 * (p + r), 3 * p * r]))}. Vergleich mit ${m('3x^2+2ax+b')}: ${m(`a=${a}`)}, ${m(`b=${b}`)}.`,
    });
  },
};

const RISE = 'Die Kurve steigt dort.';
const FALL = 'Die Kurve fällt dort.';
const FLAT = 'Die Kurve ist dort waagerecht.';
export const monotoneGen: Spec = {
  id: dfGen('monotone-choice'),
  title: 'Steigt oder fällt die Kurve?',
  skills: [dfSkill('extrema')],
  difficulties: [1, 2, 3],
  provokes: [GRAPH],
  ...VALUES,
  makeCore(rng, d) {
    if (d === 1) {
      const [x, y, s] = [rng.int(-5, 9), nz(rng, -9, 9), rng.chance(0.2) ? 0 : nz(rng, -9, 9)];
      const right = s > 0 ? RISE : s < 0 ? FALL : FLAT;
      const byHeight = y > 0 ? RISE : FALL;
      const fb = (t: string): string => (t === byHeight ? `Du hast auf f geschaut. ${m(`f(${x})=${y}`)} sagt nur, wie hoch die Kurve liegt.` : `Schau auf das Vorzeichen von ${m(`f'(${x})=${s}`)}.`);
      return choiceCore({
        instruction: `Du kennst ${m(`f(${x})=${y}`)} und ${m(`f'(${x})=${s}`)}.`,
        question: `Was macht die Kurve bei ${m(`x=${x}`)}?`,
        options: [RISE, FALL, FLAT].map((t): ChoiceOption => (t === right ? { text: t, correct: true, feedback: 'Richtig. Das Vorzeichen von f′ entscheidet.' } : { text: t, correct: false, feedback: fb(t), ...(t === byHeight ? { bug: GRAPH } : {}) })),
        explanation: 'f sagt, wie hoch. f′ sagt, ob es bergauf (+) oder bergab (−) geht.',
      });
    }
    const up = rng.chance(0.5);
    const word = up ? 'steigt' : 'fällt';
    if (d === 2) {
      const [a, p, c] = [rng.pick([1, 2, 3, -1, -2]), nz(rng, -6, 6), rng.int(-9, 9)];
      const f = [a, -2 * a * p, c];
      const above = a > 0 === up;
      const o = (text: string, correct: boolean, feedback: string): ChoiceOption => ({ text, correct, feedback });
      return choiceCore({
        instruction: `${m(`f(x)=${poly(f)}`)}`,
        question: `Wo ${word} die Kurve?`,
        options: shuffle(rng, [
          o(m(`x>${p}`), above, above ? 'Richtig.' : `Setz zur Probe eine Zahl rechts von ${m(String(p))} in f′ ein.`),
          o(m(`x<${p}`), !above, above ? `Setz zur Probe eine Zahl links von ${m(String(p))} in f′ ein.` : 'Richtig.'),
          o(m(`${above ? 'x>' : 'x<'}${-p}`), false, `Löse noch einmal ${m(`${poly(polyPrime(f))}=0`)}.`),
          o('nirgends', false, 'Jede Parabel hat eine steigende und eine fallende Hälfte.'),
        ]),
        explanation: `${m(`f'(x)=${poly(polyPrime(f))}`)} ist bei ${m(String(p))} gleich 0 und wechselt dort das Vorzeichen.`,
      });
    }
    const [k, [p, r]] = [rng.pick([1, 2, -1]), pair(rng, 7)];
    const inside = k > 0 !== up;
    const factor = (z: number) => (z === 0 ? 'x' : `(x${z < 0 ? '+' : '-'}${Math.abs(z)})`);
    return choiceCore({
      instruction: `Die Ableitung einer Funktion ist ${m(`f'(x)=${k === 1 ? '' : k === -1 ? '-' : k}${factor(p)}\\cdot ${factor(r)}`)}.`,
      question: `Wo ${word} f?`,
      options: shuffle(rng, [
        { text: m(`${p}<x<${r}`), correct: inside, feedback: inside ? 'Richtig. Dazwischen hat f′ das passende Vorzeichen.' : 'Setz eine Zahl dazwischen in f′ ein und schau auf das Vorzeichen.' },
        { text: `${m(`x<${p}`)} und ${m(`x>${r}`)}`, correct: !inside, feedback: inside ? 'Setz eine große Zahl in f′ ein und schau auf das Vorzeichen.' : 'Richtig. Außen hat f′ das passende Vorzeichen.' },
        { text: m(`x>${(p + r) / 2}`), correct: false, feedback: `Bei ${m(String((p + r) / 2))} liegt der Scheitel von f′. Du brauchst die Nullstellen.`, bug: GRAPH },
      ]),
      explanation: 'Nullstellen von f′ teilen die x-Achse in Stücke. In jedem Stück genügt eine Probezahl.',
    });
  },
};

export const extremaCheckGen: Spec = {
  id: dfGen('extrema-check'),
  title: 'Gipfel, Tal oder Sattel?',
  skills: [dfSkill('extrema')],
  difficulties: [2, 4],
  provokes: [FLIP, UNCHECKED],
  ...VALUES,
  makeCore(rng, d) {
    const [H, T, S] = ['ein Hochpunkt', 'ein Tiefpunkt', 'ein Sattelpunkt'];
    if (d === 2) {
      const [x, y, s] = [rng.int(-9, 9), rng.int(-9, 9), nz(rng, -12, 12)];
      return choiceCore({
        instruction: `Du hast ausgerechnet: ${m(`f(${x})=${y}`)}, ${m(`f'(${x})=0`)} und ${m(`f''(${x})=${s}`)}.`,
        question: `Was liegt bei ${m(`x=${x}`)}?`,
        options: [
          { text: H, correct: s < 0, feedback: s < 0 ? 'Richtig. Minus heißt Kuppe.' : 'Die zweite Ableitung ist positiv, die Kurve ist dort eine Schale.', ...(s < 0 ? {} : { bug: FLIP }) },
          { text: T, correct: s > 0, feedback: s > 0 ? 'Richtig. Plus heißt Schale.' : 'Die zweite Ableitung ist negativ, die Kurve ist dort eine Kuppe.', ...(s > 0 ? {} : { bug: FLIP }) },
          { text: S, correct: false, feedback: 'Dafür müsste auch die zweite Ableitung 0 sein.' },
        ],
        explanation: 'Plus ist eine Schale, da bleibt das Wasser drin: Tiefpunkt. Minus ist eine Kuppe: Hochpunkt.',
      });
    }
    const [k, p, n, c] = [rng.pick([1, 2, -1, -3]), nz(rng, -6, 6), rng.int(3, 6), rng.int(-9, 9)];
    const odd = n % 2 === 1;
    const right = odd ? S : k > 0 ? T : H;
    const f = `${k === 1 ? '' : k === -1 ? '-' : k}(x${p < 0 ? '+' : '-'}${Math.abs(p)})^${n}${c ? `${c < 0 ? '-' : '+'}${Math.abs(c)}` : ''}`;
    return choiceCore({
      instruction: `${m(`f(x)=${f}`)} hat bei ${m(`x=${p}`)} die Steigung 0, und auch die zweite Ableitung ist dort 0.`,
      question: 'Was liegt dort vor?',
      options: [H, T, S].map((t): ChoiceOption => {
        if (t === right) return { text: t, correct: true, feedback: odd ? 'Richtig. Links und rechts geht es in dieselbe Richtung weiter.' : 'Richtig. Die Steigung wechselt dort das Vorzeichen.' };
        if (t === S) return { text: t, correct: false, feedback: `Die Hochzahl ${n} ist gerade. Links und rechts liegt die Kurve auf derselben Seite.` };
        return { text: t, correct: false, feedback: odd ? 'Steigung 0 allein genügt nicht. Prüf, ob die Steigung links und rechts ein anderes Vorzeichen hat.' : 'Setz eine Stelle knapp daneben ein: Liegt sie höher oder tiefer?', bug: odd ? UNCHECKED : FLIP };
      }),
      explanation: 'Ist auch f″ = 0, entscheidet der Vorzeichenwechsel von f′. Ohne Wechsel ist es ein Sattelpunkt.',
    });
  },
};

export const inflectionGen: Spec = {
  id: dfGen('inflection-point'),
  title: 'Wendepunkte finden',
  skills: [dfSkill('curvature')],
  difficulties: ALL,
  provokes: [FIRST],
  ...VALUES,
  makeCore(rng, d) {
    const first = 'Dort ist f′ = 0, die Kurve also waagerecht. Für den Wendepunkt setzt du f″ = 0.';
    if (d === 4) {
      const [k, p, c] = [rng.pick([1, -1]), rng.int(1, 3), rng.int(-20, 20)];
      const f = [k, 0, -6 * k * p * p, 0, c];
      return askCore({
        instruction: `${m(`f(x)=${poly(f)}`)} hat zwei Wendepunkte. Bestimme den rechten.`,
        find: [
          { name: 'x_W', value: p, wrong: [[0, first, FIRST], [p * p, `Aus ${m(`x^2=${p * p}`)} musst du noch die Wurzel ziehen.`]] },
          { name: 'y_W', value: evalPoly(f, p), wrong: [[0, 'Die 0 ist der Wert von f″. Setz in f ein.', HEIGHT]] },
        ],
        hints: ['Zweimal ableiten und gleich 0 setzen.', `${m(`${poly([12 * k, 0, -12 * k * p * p])}=0`)}.`],
        solution: `${m(`x^2=${p * p}`)}, rechts also ${m(`x=${p}`)}. Höhe ${m(`f(${p})=${evalPoly(f, p)}`)}.`,
      });
    }
    if (d === 5) {
      const [p, b] = [nz(rng, -5, 5), nz(rng, -9, 9)];
      const [a, y] = [-3 * p, p ** 3 - 3 * p ** 3 + b * p];
      return askCore({
        instruction: `${m('f(x)=x^3+ax^2+bx')} hat den Wendepunkt ${m(`(${p}\\mid ${y})`)}. Wie groß sind a und b?`,
        find: [
          { name: 'a', value: a, wrong: [[-a, 'Achte auf das Vorzeichen beim Auflösen.']] },
          { name: 'b', value: b, wrong: [[3 * p * p, 'So wäre die Kurve dort waagerecht. Das ist nicht verlangt.', FIRST]] },
        ],
        hints: [`Zuerst ${m(`f''(${p})=0`)}: Das ergibt a.`, `Dann den Punkt einsetzen: ${m(`f(${p})=${y}`)}.`],
        solution: `${m(`6\\cdot ${p < 0 ? `(${p})` : p}+2a=0`)}, also ${m(`a=${a}`)}. Aus dem Punkt folgt ${m(`b=${b}`)}.`,
      });
    }
    const [k, p] = [d === 1 ? 1 : rng.pick([1, 1, -1, 2]), nz(rng, -6 + d, 7 - d)];
    const b = d === 1 ? 0 : nz(rng, -9, 9);
    const f = [k, -3 * k * p, b, rng.int(-9, 9)];
    const y = evalPoly(f, p);
    const s = evalPoly(polyPrime(f), p);
    return askCore({
      instruction: d === 1 ? `Bei welchem x liegt der Wendepunkt von ${m(`f(x)=${poly(f)}`)}?` : d === 2 ? `Bestimme den Wendepunkt von ${m(`f(x)=${poly(f)}`)}.` : `Wo hat ${m(`f(x)=${poly(f)}`)} den Wendepunkt, und wie steil ist die Kurve dort?`,
      find: [
        { name: 'x_W', value: p, wrong: [...(d === 1 ? ([[2 * p, first, FIRST], [0, first, FIRST]] as const) : []), [-p, 'Achte auf das Vorzeichen beim Auflösen.']] },
        ...(d === 2 ? [{ name: 'y_W', value: y, wrong: [[0, 'Die 0 ist der Wert von f″. Setz in f ein.', HEIGHT] as const] }] : []),
        ...(d === 3 ? [{ name: 'm', value: s, wrong: [[0, 'Null ist dort die zweite Ableitung. Die Steigung liefert f′.', FIRST] as const, [y, 'Das ist die Höhe. Setz in f′ ein.'] as const] }] : []),
      ],
      hints: ['Zweimal ableiten, dann gleich 0 setzen.', `${m(`f''(x)=${poly(polyPrime(polyPrime(f)))}`)}.`],
      solution: `${m(`${poly(polyPrime(polyPrime(f)))}=0`)} ergibt ${m(`x=${p}`)}${d === 2 ? `, und ${m(`f(${p})=${y}`)}` : d === 3 ? `, und ${m(`f'(${p})=${s}`)}` : ''}.`,
    });
  },
};

const LEFT = 'Linkskurve (Schale)';
const RIGHT = 'Rechtskurve (Kuppe)';
export const curvatureGen: Spec = {
  id: dfGen('curvature-choice'),
  title: 'Linkskurve oder Rechtskurve?',
  skills: [dfSkill('curvature')],
  difficulties: [1, 3],
  provokes: [FIRST],
  ...VALUES,
  makeCore(rng, d) {
    if (d === 1) {
      const [x, s, c] = [rng.int(-5, 9), nz(rng, -9, 9), nz(rng, -9, 9)];
      const right = c > 0 ? LEFT : RIGHT;
      const by = s > 0 ? LEFT : RIGHT;
      return choiceCore({
        instruction: `Du kennst ${m(`f'(${x})=${s}`)} und ${m(`f''(${x})=${c}`)}.`,
        question: 'Wie ist die Kurve dort gekrümmt?',
        options: [LEFT, RIGHT, 'gar nicht, sie ist dort gerade'].map((t): ChoiceOption => (t === right ? { text: t, correct: true, feedback: 'Richtig. Für die Krümmung zählt f″.' } : { text: t, correct: false, feedback: t === by ? 'Das Vorzeichen von f′ sagt nur, ob es bergauf oder bergab geht. Für die Krümmung brauchst du f″.' : 'Schau auf das Vorzeichen von f″: plus Schale, minus Kuppe.', ...(t === by ? { bug: FIRST } : {}) })),
        explanation: 'f″ positiv: Die Steigung nimmt zu, du lenkst nach links. f″ negativ: Du lenkst nach rechts.',
      });
    }
    const [k, p, b, left] = [rng.pick([1, -1, 2]), nz(rng, -5, 5), rng.int(-9, 9), rng.chance(0.5)];
    const f = [k, -3 * k * p, b, 0];
    const above = k > 0 === left;
    return choiceCore({
      instruction: m(`f(x)=${poly(f)}`),
      question: `Wo ist die Kurve eine ${left ? 'Linkskurve' : 'Rechtskurve'}?`,
      options: shuffle(rng, [
        { text: m(`x>${p}`), correct: above, feedback: above ? 'Richtig.' : 'Setz dort eine Zahl in f″ ein und schau auf das Vorzeichen.' },
        { text: m(`x<${p}`), correct: !above, feedback: above ? 'Setz dort eine Zahl in f″ ein und schau auf das Vorzeichen.' : 'Richtig.' },
        { text: 'überall', correct: false, feedback: `Bei ${m(String(p))} wechselt f″ das Vorzeichen.` },
      ]),
      explanation: `${m(`f''(x)=${poly([6 * k, -6 * k * p])}`)} ist bei ${m(String(p))} gleich 0. Dort liegt der Wendepunkt.`,
    });
  },
};

const graph = (...cs: { c: readonly number[]; label?: string; tone?: 'main' | 'second' | 'third' }[]): PlotSpec => ({
  curves: cs.map(({ c, label, tone }) => ({ latex: asLatex(poly(c)), ...(label ? { label } : {}), ...(tone ? { tone } : {}) })),
  x: [-5, 5],
  y: [-6, 6],
});
const scale = (c: readonly number[], k: number): number[] => c.map((v) => v * k);
/** Sechsfache Stammfunktion zu k(x−p)(x−q), so verschoben, dass der Wendepunkt auf der x-Achse liegt: Beide Extrempunkte bleiben im Bild. */
const anti6 = (c: readonly number[]): number[] => {
  const f = [2 * c[0]!, 3 * c[1]!, 6 * c[2]!, 0];
  return [...f.slice(0, 3), -evalPoly(f, -c[1]! / (2 * c[0]!))];
};
const anti = (c: readonly number[]): string => `\\frac{${poly(anti6(c))}}{6}`;
/** Nullstellen mit Abstand 2 oder 4, damit die Kurve ins Bild passt. */
const near = (rng: Rng): [number, number] => {
  const w = rng.pick([2, 4]);
  const p = rng.int(-4, 4 - w);
  return [p, p + w];
};
const rawGraph = (latex: string): PlotSpec => ({ curves: [{ latex: asLatex(latex) }], x: [-5, 5], y: [-6, 6] });

/** Drei Kurven in einem Bild: Farben gemischt, jeder Name steht an einer Stelle, an der seine Kurve allein ist. */
function trio(rng: Rng, curves: readonly (readonly [name: string, c: readonly number[], latex: string])[]): PlotSpec {
  const tones = shuffle(rng, ['main', 'second', 'third'] as const);
  const points: { x: number; y: number; label: string }[] = [];
  curves.forEach(([name, c], i) => {
    let best = { score: -1, x: 0, y: 0 };
    for (let x = -4; x <= 4; x += 0.25) {
      const y = evalPoly(c, x);
      if (Math.abs(y) > 5) continue;
      const others = curves.flatMap(([, o], j) => (j === i ? [] : [x, x + 0.4].map((s) => Math.abs(evalPoly(o, s) - y))));
      const taken = points.map((q) => Math.hypot(q.x - x, q.y - y));
      const score = Math.min(...others, ...taken, Math.abs(y) + 0.6, 2.5);
      if (score > best.score) best = { score, x, y };
    }
    points.push({ x: best.x, y: Math.round(best.y * 1000) / 1000, label: name });
  });
  return { curves: curves.map(([, , latex], i) => ({ latex: asLatex(latex), tone: tones[i]! })), x: [-5, 5], y: [-6, 6], points };
}

export const matchGen: Spec = {
  id: dfGen('graph-match'),
  title: 'Welcher Graph gehört zur Ableitung?',
  skills: [dfSkill('match')],
  difficulties: [1, 2, 3, 5],
  provokes: [GRAPH],
  ...VALUES,
  makeCore(rng, d) {
    const wrongSign = 'Prüf ein Stück, auf dem f steigt. Dort muss die Ableitung über der x-Achse liegen.';
    const same = 'Das ist f selbst, nur verschoben. Die Ableitung zeigt nicht die Höhe, sondern die Steigung.';
    const pick = (text: readonly string[], opts: readonly ChoiceOption[]) => shuffle(rng, opts).map((o, i) => ({ ...o, text: text[i]! }));
    const ABC = ['A', 'B', 'C'];
    if (d === 1) {
      const [a, p, y] = [rng.pick([1, -1]), rng.int(-3, 3), rng.int(-3, 3)];
      const f = [a, -2 * a * p, a * p * p + y];
      const g = polyPrime(f);
      return { ...choiceCore({
        instruction: `Du siehst den Graphen von f. Sein ${a > 0 ? 'Tiefpunkt' : 'Hochpunkt'} liegt bei ${m(`(${p}\\mid ${y})`)}.`,
        question: 'Welcher Graph zeigt f′?',
        options: pick(ABC, [
          { text: '', correct: true, feedback: `Richtig. Bei ${m(String(p))} ist f waagerecht, dort ist f′ gleich 0.`, plot: graph({ c: g }) },
          { text: '', correct: false, feedback: wrongSign, plot: graph({ c: scale(g, -1) }) },
          { text: '', correct: false, feedback: same, bug: GRAPH, plot: graph({ c: [a, -2 * a * p, a * p * p] }) },
        ]),
        explanation: 'Wo f waagerecht ist, schneidet f′ die x-Achse. Wo f steigt, liegt f′ darüber.',
      }), plot: graph({ c: f }) };
    }
    if (d === 2 || d === 3) {
      const [k, [p, r]] = [rng.pick([1, -1]), near(rng)];
      const g = roots(k, p, r);
      const F = anti(g);
      const mir = anti(scale(g, -1));
      if (d === 2) return { ...choiceCore({
        instruction: `Du siehst den Graphen von f. Waagerecht ist er bei ${m(`x=${p}`)} und ${m(`x=${r}`)}.`,
        question: 'Welcher Graph zeigt f′?',
        options: pick(ABC, [
          { text: '', correct: true, feedback: 'Richtig. Nullstellen und Vorzeichen passen.', plot: graph({ c: g }) },
          { text: '', correct: false, feedback: wrongSign, plot: graph({ c: scale(g, -1) }) },
          { text: '', correct: false, feedback: same, bug: GRAPH, plot: rawGraph(`${F}+\\frac{1}{2}`) },
        ]),
        explanation: 'Aus Hoch- und Tiefpunkten von f werden Nullstellen von f′.',
      }), plot: rawGraph(F) };
      return { ...choiceCore({
        instruction: `Du siehst den Graphen der Ableitung f′. Er schneidet die x-Achse bei ${m(String(p))} und ${m(String(r))}.`,
        question: 'Welcher Graph kann f sein?',
        options: pick(ABC, [
          { text: '', correct: true, feedback: 'Richtig. Wo f′ über der x-Achse liegt, steigt f.', plot: rawGraph(F) },
          { text: '', correct: false, feedback: 'Hier fällt f genau dort, wo f′ positiv ist.', plot: rawGraph(mir) },
          { text: '', correct: false, feedback: `Dieser Graph hat seinen höchsten oder tiefsten Punkt dort, wo auch f′ ihn hat. Entscheidend sind aber die Nullstellen von f′.`, bug: GRAPH, plot: graph({ c: scale(roots(k, p, r), 1).map((v, i) => (i === 2 ? v + k : v)) }) },
        ]),
        explanation: 'Schneidet f′ die Achse von plus nach minus, hat f dort einen Hochpunkt. Von minus nach plus ist es ein Tiefpunkt.',
      }), plot: graph({ c: g }) };
    }
    const [k, [p, r]] = [rng.pick([1, -1]), near(rng)];
    const g = roots(k, p, r);
    const names = shuffle(rng, ['f', 'g', 'h'] as const);
    const [F, G, H] = names as unknown as [string, string, string];
    const say = (a: string, b: string, c: string): string => `${a}, dann ${b}, dann ${c}`;
    return { ...choiceCore({
      instruction: 'Im Bild sind drei Kurven: eine Funktion, ihre erste und ihre zweite Ableitung, aber durcheinander beschriftet mit f, g und h.',
      question: 'In welcher Reihenfolge entstehen sie durch Ableiten?',
      options: shuffle(rng, [
        { text: say(F, G, H), correct: true, feedback: 'Richtig. Jede Kurve ist genau dort 0, wo die vorige waagerecht ist.' },
        { text: say(H, G, F), correct: false, feedback: 'Beim Ableiten wird der Grad kleiner. Die Gerade steht am Ende.' },
        { text: say(G, F, H), correct: false, feedback: `Wo ${G} waagerecht ist, müsste ${F} gleich 0 sein. Das passt nicht.`, bug: GRAPH },
      ]),
      explanation: 'Such die waagerechten Stellen einer Kurve und schau, welche andere dort die x-Achse schneidet.',
    }), plot: trio(rng, [[F, anti6(g).map((v) => v / 6), anti(g)], [G, g, poly(g)], [H, polyPrime(g), poly(polyPrime(g))]]) };
  },
};

export const readGen: Spec = {
  id: dfGen('graph-read'),
  title: 'Aus dem Graphen von f′ ablesen',
  skills: [dfSkill('match')],
  difficulties: [2, 4],
  provokes: [GRAPH],
  ...VALUES,
  makeCore(rng, d) {
    const [k, [p, r], s] = [rng.pick([1, -1]), pair(rng, 4), rng.pick([1, 2])];
    const g = roots(k, p, r);
    const mid = (p + r) / 2;
    const [hi, lo] = k > 0 ? [p, r] : [r, p];
    const top = 'Das ist der Scheitel von f′. Hoch- und Tiefpunkte von f findest du an den Nullstellen von f′.';
    return { ...askCore({
      instruction: `Du siehst den Graphen der Ableitung ${m(`f'(x)=${poly(g)}`)}, nicht den von f. ${d === 2 ? 'Bei welchem x hat f den Hochpunkt, bei welchem den Tiefpunkt?' : `Bei welchem x hat f den Wendepunkt, und wo liegt der ${s === 1 ? 'Hochpunkt' : 'Tiefpunkt'} von f?`}`,
      find: d === 2
        ? [
            { name: 'x_H', value: hi, wrong: [[mid, top, GRAPH], [lo, 'Dort geht f′ von minus nach plus. Das ist ein Tal.', FLIP]] },
            { name: 'x_T', value: lo, wrong: [[mid, top, GRAPH], [hi, 'Dort geht f′ von plus nach minus. Das ist ein Gipfel.', FLIP]] },
          ]
        : [
            { name: 'x_W', value: mid, wrong: [[p, 'Dort ist f waagerecht. Der Wendepunkt liegt, wo f′ selbst waagerecht ist.', FIRST], [r, 'Dort ist f waagerecht. Der Wendepunkt liegt, wo f′ selbst waagerecht ist.', FIRST]] },
            { name: s === 1 ? 'x_H' : 'x_T', value: s === 1 ? hi : lo, wrong: [[mid, top, GRAPH], [s === 1 ? lo : hi, 'Achte darauf, in welche Richtung f′ das Vorzeichen wechselt.', FLIP]] },
          ],
      hints: ['Nullstellen von f′ sind waagerechte Stellen von f. Der Scheitel von f′ gehört zum Wendepunkt von f.', `f′ ist 0 bei ${m(String(p))} und ${m(String(r))}. Links von ${m(String(p))} ist f′ ${k > 0 ? 'positiv' : 'negativ'}.`],
      solution: d === 2 ? `Bei ${m(String(hi))} wechselt f′ von plus nach minus, bei ${m(String(lo))} von minus nach plus.` : `In der Mitte bei ${m(String(mid))} ist f′ waagerecht, dort liegt der Wendepunkt. Bei ${m(String(hi))} liegt der Gipfel, bei ${m(String(lo))} das Tal.`,
    }), plot: { ...graph({ c: g }), y: [-10, 10] } };
  },
};
export const SHAPE_GENERATORS: readonly Spec[] = [extremaGen, monotoneGen, extremaCheckGen, inflectionGen, curvatureGen, matchGen, readGen];

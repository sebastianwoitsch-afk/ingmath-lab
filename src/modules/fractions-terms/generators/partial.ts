/** Partialbruchzerlegung: rückwärts aus ganzzahligen Koeffizienten A, B gebaut. */
import { again, askCore, signed } from '@core/learning/generator/ask';
import { choiceCore, shuffle } from '@core/learning/generator/choice';
import type { Rng, TableCell, TaskCore } from '@core/learning/types';
import type { BugPatternId } from '@core/ids';
import { div, mul, num, pow } from '@core/math/ast';
import { toLatex } from '@core/math/latex';
import * as Q from '@core/math/rational';
import { asLatex } from '@core/math/types';
import { frBug, frGen, frSkill } from '../ids';
import { FR_STRATEGY } from '../rules';
import { ALL, poly, realXWithout, root, type Spec } from './common';

const nz = (rng: { int(a: number, b: number): number }, lo: number, hi: number) => {
  for (;;) {
    const v = rng.int(lo, hi);
    if (v !== 0) return v;
  }
};

const tx = (s: string) => `\\(${s}\\)`;
const linTex = (r: number) => (r === 0 ? 'x' : r < 0 ? `x+${-r}` : `x-${r}`);

export const partialFractionsGen: Spec = {
  id: frGen('partial-fractions'),
  skills: [frSkill('partial-fractions')],
  modes: ['scratchpad', 'blitz', 'gap-fill'],
  difficulties: ALL,
  // Lückentext braucht zwei Schritte: dann steht der Nenner ausmultipliziert da
  provokes: [],
  strategy: FR_STRATEGY.partialFractions,
  makeCore(rng, d, mode): TaskCore {
    for (;;) {
      // Stufe 2: eine Nullstelle ist 0, der Nenner lässt sich also einfach ausklammern
      const a = d === 2 ? 0 : nz(rng, -4, 4);
      const b = rng.int(-4, 4);
      const c = nz(rng, -4, 4);
      if (a === b || (d >= 4 && (c === a || c === b))) continue;
      const A = nz(rng, -4, 4);
      const B = nz(rng, -4, 4);
      const base = { instruction: 'Zerlege in Partialbrüche: Nenner in Linearfaktoren, Ansatz A/(x − a) + B/(x − b), Koeffizienten durch Einsetzen der Nullstellen.', plain: 'Zerlege in Partialbrüche.', targetForms: [{ id: 'fr/partial-fractions' as const }] };
      if (d >= 4 && mode !== 'gap-fill') {
        // Stufe 4: drei verschiedene Nullstellen
        const C = nz(rng, -4, 4);
        const p = [A * b * c + B * a * c + C * a * b, -A * (b + c) - B * (a + c) - C * (a + b), A + B + C];
        if (p.some((v) => Math.abs(v) > 30)) continue;
        return { ...base, start: div(poly(p), mul(root(a), root(b), root(c))), instruction: 'Zerlege in Partialbrüche. Der Nenner hat drei verschiedene Nullstellen, also gehören drei Brüche in den Ansatz.', domain: realXWithout(a, b, c) };
      }
      // P(x) = A(x − b) + B(x − a)
      const numerator = poly([-A * b - B * a, A + B]);
      const den = d <= 1 && mode !== 'gap-fill' ? mul(root(a), root(b)) : poly([a * b, -(a + b), 1]);
      return { ...base, start: div(numerator, den), domain: realXWithout(a, b) };
    }
  },
  asks: {
    5: again((rng) => {
      const [a, b] = [nz(rng, -4, 4), rng.int(-4, 4)];
      const [A, B] = [nz(rng, -5, 5), nz(rng, -5, 5)];
      if (a === b || A + B === 0) return null;
      const f = (r: number) => (r === 0 ? 'x' : `x${signed(-r)}`);
      const den = `${b === 0 ? 'x' : `\\left(${f(b)}\\right)`}\\left(${f(a)}\\right)`;
      const eq = `\\frac{p\\cdot x+q}{${den}}=\\frac{${A}}{${f(a)}}${B < 0 ? '-' : '+'}\\frac{${Math.abs(B)}}{${f(b)}}`;
      const q = -A * b - B * a;
      return askCore({
        instruction: `Rückwärts gedacht: Welche Zahlen ${tx('p')} und ${tx('q')} standen im Zähler? ${tx(eq)}`,
        find: [
          { name: 'p', value: A + B },
          { name: 'q', value: q, wrong: [[-q, 'Prüfe die Vorzeichen: Jeder Zähler wird mit der ganzen anderen Klammer malgenommen.'], [A + B, 'Das ist die Zahl vor x. q ist die Zahl ohne x.']] },
        ],
        check: eq,
        hints: ['Bring rechts beide Brüche auf den gemeinsamen Nenner.', `Der Zähler ist ${tx(`${A}\\cdot ${b === 0 ? 'x' : `\\left(${f(b)}\\right)`}${signed(B)}\\cdot \\left(${f(a)}\\right)`)}.`],
        solution: `Vor x steht ${tx(`p=${A}${signed(B)}=${A + B}`)}. Ohne x bleibt ${tx(`q=${q}`)}, denn ${tx(`${A}\\cdot ${b > 0 ? `\\left(-${b}\\right)` : -b}${signed(B)}\\cdot ${a > 0 ? `\\left(-${a}\\right)` : -a}=${q}`)}.`,
      });
    }),
  },
};

export const partialDoubleGen: Spec = {
  id: frGen('partial-fractions-double'),
  title: 'Doppelte Nullstelle zerlegen',
  skills: [frSkill('partial-fractions-double')],
  modes: ['scratchpad', 'blitz'],
  difficulties: [2, 3, 5],
  provokes: [frBug('pbz-missing-square')],
  strategy: FR_STRATEGY.partialFractions,
  makeCore(rng, d): TaskCore {
    const a = d >= 3 ? nz(rng, -5, 5) : rng.int(-3, 3);
    const A = nz(rng, -3, 3);
    const B = nz(rng, -5, 5);
    // P(x) = A(x − a) + B
    return {
      // Ab Stufe 3 ist der Nenner ausmultipliziert: Das Binom musst du selbst sehen
      start: div(poly([B - A * a, A]), d >= 3 ? poly([a * a, -2 * a, 1]) : pow(root(a), num(2))),
      instruction: d >= 3 ? 'Zerlege in Partialbrüche. Achte auf die Nullstellen des Nenners.' : 'Zerlege in Partialbrüche. Bei der doppelten Nullstelle lautet der Ansatz A/(x − a) + B/(x − a)².',
      targetForms: [{ id: 'fr/partial-fractions' as const }],
      domain: realXWithout(a),
    };
  },
  asks: {
    5: again((rng) => {
      const a = nz(rng, -4, 4);
      const [A, B] = [nz(rng, -4, 4), nz(rng, -6, 6)];
      const q = B - A * a;
      if (q === 0) return null;
      const eq = `\\frac{${A === 1 ? '' : A === -1 ? '-' : A}x${signed(q)}}{\\left(x${signed(-a)}\\right)^2}=\\frac{A}{x${signed(-a)}}+\\frac{B}{\\left(x${signed(-a)}\\right)^2}`;
      return askCore({
        instruction: `Bestimme ${tx('A')} und ${tx('B')}: ${tx(eq)}`,
        find: [
          { name: 'A', value: A },
          { name: 'B', value: B, wrong: [[q, 'Das ist die Zahl aus dem Zähler. Von A · (x − a) kommt noch etwas dazu.', frBug('pbz-missing-square')], [q - A * a, 'Beim Einsetzen der Nullstelle ist ein Vorzeichen verrutscht.']] },
        ],
        check: eq,
        hints: [`Mal ${tx(`\\left(x${signed(-a)}\\right)^2`)}: Dann steht links nur noch der Zähler.`, `B bekommst du, wenn du x = ${a} einsetzt. A ist die Zahl vor x.`],
        solution: `Vor x steht ${tx(`A=${A}`)}. Einsetzen von ${a} liefert ${tx(`B=${B}`)}.`,
      });
    }),
  },
};

/** Welcher Ansatz passt? (Auswahl) */
export const partialAnsatzGen: Spec = {
  id: frGen('partial-ansatz'),
  title: 'Richtigen Ansatz wählen (Auswahl)',
  skills: [frSkill('partial-fractions-double')],
  modes: ['scratchpad'],
  difficulties: [2, 4],
  provokes: [frBug('pbz-missing-square')],
  strategy: FR_STRATEGY.partialFractions,
  makeCore(rng, d): TaskCore {
    const a = nz(rng, -4, 4);
    let b = nz(rng, -4, 4);
    if (b === a) b = -a;
    const [la, lb] = [linTex(a), linTex(b)];
    const m = tx;
    const bug = frBug('pbz-missing-square');
    if (d >= 4) {
      // Stufe 4: dreifache Nullstelle oder zwei doppelte
      const triple = rng.chance(0.5);
      const frac = (name: string, l: string, k: number) => `\\frac{${name}}{${k === 1 ? l : `(${l})^${k}`}}`;
      return choiceCore({
        instruction: `Gesucht ist die Partialbruchzerlegung von ${m(`\\frac{x${signed(rng.int(1, 9))}}{(${la})^${triple ? 3 : 2}\\,(${lb})${triple ? '' : '^2'}}`)}.`,
        question: 'Welcher Ansatz ist richtig?',
        options: shuffle(rng, [
          { text: m(triple ? `${frac('A', la, 1)}+${frac('B', la, 2)}+${frac('C', la, 3)}+${frac('D', lb, 1)}` : `${frac('A', la, 1)}+${frac('B', la, 2)}+${frac('C', lb, 1)}+${frac('D', lb, 2)}`), correct: true, feedback: 'Richtig: Der Nenner hat Grad 4, also braucht es vier Konstanten.' },
          { text: m(triple ? `${frac('A', la, 1)}+${frac('B', la, 3)}+${frac('C', lb, 1)}` : `${frac('A', la, 2)}+${frac('B', lb, 2)}`), correct: false, feedback: 'Es fehlt mindestens eine Potenz. Jede Potenz von 1 bis zur Vielfachheit gehört in den Ansatz.', bug },
          { text: m(`${frac('A', la, 1)}+${frac('B', lb, 1)}`), correct: false, feedback: 'So sieht der Ansatz bei einfachen Nullstellen aus. Hier sind sie mehrfach.', bug },
          { text: m(triple ? `${frac('A', la, 1)}+${frac('B', la, 2)}+${frac('C', la, 3)}` : `${frac('A', la, 1)}+${frac('B', la, 2)}+${frac('C', lb, 1)}`), correct: false, feedback: triple ? `Die Nullstelle von ${m(lb)} fehlt ganz.` : `Bei ${m(lb)} fehlt die zweite Potenz.`, bug },
        ]),
        explanation: 'Zähle zur Probe die Konstanten: Es sind immer genau so viele wie der Grad des Nenners.',
      });
    }
    return choiceCore({
      instruction: `Gesucht ist die Partialbruchzerlegung von ${m(`\\frac{x${signed(rng.int(1, 9))}}{(${la})^2\\,(${lb})}`)}.`,
      question: 'Welcher Ansatz ist richtig?',
      options: shuffle(rng, [
        { text: m(`\\frac{A}{${la}}+\\frac{B}{(${la})^2}+\\frac{C}{${lb}}`), correct: true, feedback: 'Richtig: Für die doppelte Nullstelle braucht es beide Potenzen, für die einfache einen Bruch.' },
        { text: m(`\\frac{A}{${la}}+\\frac{C}{${lb}}`), correct: false, feedback: 'Bei der doppelten Nullstelle fehlt der Term B/(x − a)². Mit nur zwei Konstanten lässt sich der Zähler nicht immer darstellen.', bug },
        { text: m(`\\frac{A}{(${la})^2}+\\frac{C}{${lb}}`), correct: false, feedback: 'Auch A/(x − a) gehört dazu: jede Potenz von 1 bis zur Vielfachheit.', bug },
        { text: m(`\\frac{Ax+B}{(${la})^2}+\\frac{C}{${lb}}`), correct: false, feedback: 'Das ist gleichwertig möglich, aber nicht die übliche Form – und die Zerlegung ist damit noch nicht fertig.' },
      ]),
      explanation: 'Jede Nullstelle der Vielfachheit k bekommt k Brüche: A₁/(x − a) + … + A_k/(x − a)^k.',
    });
  },
};
/* ───────────── Sonderfälle ───────────── */

const SPECIAL = [frSkill('partial-fractions-special')];

/** P(x) = A(x² + e) + (Bx + C)(x − a), ganzzahlig von hinten gebaut. */
function quadraticCase(rng: Rng, d: number) {
  for (;;) {
    const a = d <= 2 ? 0 : nz(rng, -2, 2);
    const e = rng.pick(d <= 2 ? [1, 2, 3, 4] : [1, 2, 3, 4, 5]);
    const A = nz(rng, -4, 4);
    const B = nz(rng, -4, 4);
    const C = rng.int(-4, 4);
    const p = [A * e - C * a, C - B * a, A + B];
    if (p.some((c) => Math.abs(c) > 12) || p[1] === 0 && p[2] === 0 && p[0] === 0) continue;
    return { a, e, A, B, C, p };
  }
}

/** A, B und C bestimmen (Tabelle). */
export const partialQuadraticGen: Spec = {
  id: frGen('partial-quadratic'),
  title: 'Mit x² + e im Nenner zerlegen',
  skills: SPECIAL,
  modes: ['scratchpad'],
  difficulties: [2, 4],
  provokes: [frBug('pbz-special-ansatz')],
  strategy: FR_STRATEGY.partialFractions,
  makeCore(rng, d): TaskCore {
    const { a, e, A, B, C, p } = quadraticCase(rng, d);
    const start = div(poly(p), mul(root(a), poly([e, 0, 1])));
    const cell = (v: number, mistakes: readonly { value: ReturnType<typeof Q.rat>; text: string; bug?: BugPatternId }[] = []): TableCell => ({ answer: Q.rat(v), answerLatex: asLatex(String(v)), ...(mistakes.length ? { mistakes } : {}) });
    const pa = p[0]! + p[1]! * a + p[2]! * a * a;
    return {
      start,
      instruction: `Zerlege ${tx(toLatex(start))} mit dem Ansatz A/${a === 0 ? 'x' : `(${linTex(a).replace(/([+-])/, ' $1 ').replace('-', '−')})`} + (Bx + C)/(x² + ${e}). Bestimme A, B und C.`,
      targetForms: [],
      domain: realXWithout(a),
      table: {
        corner: asLatex(''),
        colHeads: [asLatex('A'), asLatex('B'), asLatex('C')],
        rowHeads: [asLatex('\\text{Wert}')],
        cells: [[
          cell(A, [{ value: Q.rat(pa), text: `Noch durch ${tx(`x^2+${e}`)} an der Stelle ${a} teilen, also durch ${a * a + e}.` }]),
          cell(B, [{ value: Q.rat(0), text: 'B ist nicht 0: Über x² + e gehört Bx + C, eine Zahl allein reicht nicht.', bug: frBug('pbz-special-ansatz') }]),
          cell(C),
        ]],
        hints: [`A findest du durch Zuhalten: x = ${a} einsetzen, den Faktor ${linTex(a)} weglassen.`, `Zahlen vor x² vergleichen: A + B = ${p[2]}. Danach x = ${a === 0 ? 1 : 0} einsetzen, das liefert C.`],
      },
    };
  },
};

/** Zählergrad ≥ Nennergrad: erst teilen, dann zerlegen. */
export const partialImproperGen: Spec = {
  id: frGen('partial-improper'),
  title: 'Erst teilen, dann zerlegen',
  skills: SPECIAL,
  modes: ['scratchpad', 'gap-fill'],
  difficulties: [2, 3, 5],
  provokes: [],
  strategy: FR_STRATEGY.partialFractions,
  makeCore(rng, d): TaskCore {
    for (;;) {
      const a = d <= 2 ? 0 : nz(rng, -3, 3);
      const b = rng.int(-3, 3);
      if (a === b) continue;
      const [A, B] = [nz(rng, -4, 4), nz(rng, -4, 4)];
      const den = [a * b, -(a + b), 1];
      const rest = [-A * b - B * a, A + B];
      // ganzrationaler Teil: k oder x + k
      const k = d >= 4 ? rng.int(-3, 3) : nz(rng, -3, 3);
      const q = d >= 4 ? [k, 1] : [k];
      const p = [0, 0, 0, 0];
      q.forEach((qc, i) => den.forEach((dc, j) => (p[i + j]! += qc * dc)));
      p[0]! += rest[0]!;
      p[1]! += rest[1]!;
      if (p.some((c) => Math.abs(c) > 12)) continue;
      return {
        start: div(poly(p), poly(den)),
        instruction: 'Der Zählergrad ist nicht kleiner als der Nennergrad. Teile zuerst (Polynomdivision), dann zerlege den Rest in Partialbrüche.',
        targetForms: [{ id: 'fr/partial-fractions' as const }],
        domain: realXWithout(a, b),
      };
    }
  },
};

/** Welcher Ansatz, und was kommt zuerst? */
export const partialSpecialChoiceGen: Spec = {
  id: frGen('partial-special-choice'),
  title: 'Sonderfall erkennen (Auswahl)',
  skills: SPECIAL,
  modes: ['scratchpad'],
  difficulties: [3],
  provokes: [frBug('pbz-special-ansatz')],
  strategy: FR_STRATEGY.partialFractions,
  makeCore(rng): TaskCore {
    const bug = frBug('pbz-special-ansatz');
    const a = nz(rng, -4, 4);
    const e = rng.int(1, 5);
    if (rng.chance(0.5)) {
      return choiceCore({
        instruction: `Gesucht ist die Partialbruchzerlegung von ${tx(`\\frac{x+${rng.int(1, 9)}}{(${linTex(a)})(x^2+${e})}`)}.`,
        question: 'Welcher Ansatz ist richtig?',
        options: shuffle(rng, [
          { text: tx(`\\frac{A}{${linTex(a)}}+\\frac{Bx+C}{x^2+${e}}`), correct: true, feedback: `Richtig: x² + ${e} hat keine Nullstelle, lässt sich also nicht weiter zerlegen. Darüber steht Bx + C.` },
          { text: tx(`\\frac{A}{${linTex(a)}}+\\frac{B}{x^2+${e}}`), correct: false, feedback: 'Mit nur zwei Zahlen geht es meist nicht auf. Über einem quadratischen Nenner darf auch x stehen: Bx + C.', bug },
          { text: tx(`\\frac{A}{${linTex(a)}}+\\frac{B}{x-${e}}+\\frac{C}{x+${e}}`), correct: false, feedback: `Das wäre der Ansatz für x² − ${e * e}. x² + ${e} hat keine reelle Nullstelle.` },
        ]),
        explanation: 'Der Zähler im Ansatz ist immer einen Grad kleiner als der Nenner: über x − a eine Zahl, über x² + e ein Term Bx + C.',
      });
    }
    let b = nz(rng, -4, 4);
    if (b === a) b = -a;
    const den = poly([a * b, -(a + b), 1]);
    const c = rng.int(1, 9);
    return choiceCore({
      instruction: `Zerlegt werden soll ${tx(`\\frac{x^2+${c}}{${toLatex(den)}}`)}.`,
      question: 'Was ist der erste Schritt?',
      options: shuffle(rng, [
        { text: 'Polynomdivision, denn oben und unten steht derselbe Grad.', correct: true, feedback: 'Richtig: Erst wenn der Zählergrad kleiner ist, passt der Ansatz.' },
        { text: `Direkt der Ansatz ${tx(`\\frac{A}{${linTex(a)}}+\\frac{B}{${linTex(b)}}`)}.`, correct: false, feedback: 'Für große x geht der Bruch gegen 1, dieser Ansatz aber gegen 0. Er kann nicht passen.', bug },
        { text: 'Das x² oben und unten wegkürzen.', correct: false, feedback: 'Gekürzt werden nur Faktoren, nie Summanden.' },
      ]),
      explanation: 'Prüfe immer zuerst die Grade: Ist der Zählergrad nicht kleiner als der Nennergrad, kommt die Polynomdivision vor dem Ansatz.',
    });
  },
};


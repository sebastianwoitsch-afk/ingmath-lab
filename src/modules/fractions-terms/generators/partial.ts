/** Partialbruchzerlegung: rückwärts aus ganzzahligen Koeffizienten A, B gebaut. */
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
      const a = rng.int(-3, 3);
      const b = rng.int(-3, 3);
      if (a === b) continue;
      const A = nz(rng, -4, 4);
      const B = nz(rng, -4, 4);
      // P(x) = A(x − b) + B(x − a)
      const p1 = A + B;
      const p0 = -A * b - B * a;
      const numerator = poly([p0, p1]);
      const den = d <= 1 && mode !== 'gap-fill' ? mul(root(a), root(b)) : poly([a * b, -(a + b), 1]);
      return {
        start: div(numerator, den),
        instruction: 'Zerlege in Partialbrüche: Nenner in Linearfaktoren, Ansatz A/(x − a) + B/(x − b), Koeffizienten durch Einsetzen der Nullstellen.',
        targetForms: [{ id: 'fr/partial-fractions' as const }],
        domain: realXWithout(a, b),
      };
    }
  },
};

export const partialDoubleGen: Spec = {
  id: frGen('partial-fractions-double'),
  title: 'Doppelte Nullstelle zerlegen',
  skills: [frSkill('partial-fractions-double')],
  modes: ['scratchpad', 'blitz'],
  difficulties: [2, 3, 4, 5],
  provokes: [frBug('pbz-missing-square')],
  strategy: FR_STRATEGY.partialFractions,
  makeCore(rng): TaskCore {
    const a = rng.int(-3, 3);
    const A = nz(rng, -3, 3);
    const B = nz(rng, -5, 5);
    // P(x) = A(x − a) + B
    return {
      start: div(poly([B - A * a, A]), pow(root(a), num(2))),
      instruction: 'Zerlege in Partialbrüche. Bei der doppelten Nullstelle lautet der Ansatz A/(x − a) + B/(x − a)².',
      targetForms: [{ id: 'fr/partial-fractions' as const }],
      domain: realXWithout(a),
    };
  },
};

/** Welcher Ansatz passt? (Auswahl) */
export const partialAnsatzGen: Spec = {
  id: frGen('partial-ansatz'),
  title: 'Richtigen Ansatz wählen (Auswahl)',
  skills: [frSkill('partial-fractions-double')],
  modes: ['scratchpad'],
  difficulties: [2, 3, 4],
  provokes: [frBug('pbz-missing-square')],
  strategy: FR_STRATEGY.partialFractions,
  makeCore(rng): TaskCore {
    const a = nz(rng, -3, 3);
    let b = nz(rng, -3, 3);
    if (b === a) b = -a;
    const lin = (r: number) => (r < 0 ? `x+${-r}` : `x-${r}`);
    const m = (s: string) => `\\(${s}\\)`;
    return choiceCore({
      instruction: `Gesucht ist die Partialbruchzerlegung von ${m(`\\frac{x+5}{(${lin(a)})^2\\,(${lin(b)})}`)}.`,
      question: 'Welcher Ansatz ist richtig?',
      options: shuffle(rng, [
        { text: m(`\\frac{A}{${lin(a)}}+\\frac{B}{(${lin(a)})^2}+\\frac{C}{${lin(b)}}`), correct: true, feedback: 'Richtig: Für die doppelte Nullstelle braucht es beide Potenzen, für die einfache einen Bruch.' },
        { text: m(`\\frac{A}{${lin(a)}}+\\frac{C}{${lin(b)}}`), correct: false, feedback: 'Bei der doppelten Nullstelle fehlt der Term B/(x − a)². Mit nur zwei Konstanten lässt sich der Zähler nicht immer darstellen.', bug: frBug('pbz-missing-square') },
        { text: m(`\\frac{A}{(${lin(a)})^2}+\\frac{C}{${lin(b)}}`), correct: false, feedback: 'Auch A/(x − a) gehört dazu: jede Potenz von 1 bis zur Vielfachheit.', bug: frBug('pbz-missing-square') },
        { text: m(`\\frac{Ax+B}{(${lin(a)})^2}+\\frac{C}{${lin(b)}}`), correct: false, feedback: 'Das ist gleichwertig möglich, aber nicht die übliche Form – und die Zerlegung ist damit noch nicht fertig.' },
      ]),
      explanation: 'Jede Nullstelle der Vielfachheit k bekommt k Brüche: A₁/(x − a) + … + A_k/(x − a)^k.',
    });
  },
};
/* ───────────── Sonderfälle ───────────── */

const SPECIAL = [frSkill('partial-fractions-special')];
const tx = (s: string) => `\\(${s}\\)`;
const linTex = (r: number) => (r === 0 ? 'x' : r < 0 ? `x+${-r}` : `x-${r}`);

/** P(x) = A(x² + e) + (Bx + C)(x − a), ganzzahlig von hinten gebaut. */
function quadraticCase(rng: Rng, d: number) {
  for (;;) {
    const a = rng.int(-2, 2);
    const e = rng.pick(d <= 2 ? [1, 4] : [1, 2, 3, 4, 5]);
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
  difficulties: [2, 3, 4, 5],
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
  difficulties: [2, 3, 4, 5],
  provokes: [],
  strategy: FR_STRATEGY.partialFractions,
  makeCore(rng, d): TaskCore {
    for (;;) {
      const a = rng.int(-3, 3);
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
  difficulties: [2, 3, 4, 5],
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


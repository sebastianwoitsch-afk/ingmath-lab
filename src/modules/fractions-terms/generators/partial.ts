/** Partialbruchzerlegung: rückwärts aus ganzzahligen Koeffizienten A, B gebaut. */
import { choiceCore, shuffle } from '@core/learning/generator/choice';
import type { TaskCore } from '@core/learning/types';
import { div, mul, num, pow } from '@core/math/ast';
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

/** Auswahl: gedrehte Differenzen kürzen, (a − x)/(x − a). */
import { tx } from '@core/learning/generator/ask';
import { choiceCore, shuffle } from '@core/learning/generator/choice';
import { frBug, frGen, frSkill } from '../ids';
import type { Spec } from './common';

export const oppositeGen: Spec = {
  id: frGen('opposite-difference'),
  title: 'Gedrehte Differenz kürzen',
  skills: [frSkill('rational-reduce')],
  modes: ['scratchpad'],
  difficulties: [2, 4],
  provokes: [frBug('swapped-difference'), frBug('cancel-to-zero')],
  strategy: [],
  makeCore(rng, d) {
    const [a, k] = [rng.int(2, 9), rng.int(2, 5)];
    const [term, right, wrong, zero, why] =
      d <= 2
        ? [`\\frac{${a}-x}{x-${a}}`, '-1', '1', '0', `${a} − x = −(x − ${a})`]
        : [`\\frac{${k * a}-${k}x}{x-${a}}`, `-${k}`, `${k}`, '0', `${k * a} − ${k}x = −${k}(x − ${a})`];
    return choiceCore({
      instruction: `Kürze ${tx(term)} (x ist nicht ${a}).`,
      question: 'Was bleibt übrig?',
      options: shuffle(rng, [
        { text: tx(right), correct: true, feedback: `Richtig. ${why}, der Rest kürzt sich.` },
        { text: tx(wrong), correct: false, feedback: `Setz x = ${a + 1} ein: Oben kommt etwas Negatives heraus, unten 1.`, bug: frBug('swapped-difference') },
        { text: tx(zero), correct: false, feedback: 'Beim Kürzen bleibt ein Faktor 1 oder −1 übrig, nie 0.', bug: frBug('cancel-to-zero') },
        { text: tx(`${term}`), correct: false, feedback: 'Doch, hier lässt sich kürzen: Klammere oben ein Minus aus.' },
      ]),
      explanation: `${why}. Eine gedrehte Differenz kürzt sich zu −1.`,
    });
  },
};

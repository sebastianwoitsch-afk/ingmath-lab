/** Wurzel-Leiter: Sinus und Kosinus der Standardwinkel sofort hinschreiben. */
import { askCore, dec, tx } from '@core/learning/generator/ask';
import { choiceCore, shuffle } from '@core/learning/generator/choice';
import { fnGen, fnSkill } from '../ids';
import type { Spec } from './common';

const VALUES = { modes: ['scratchpad'], strategy: [] } as const;
const SKILLS = [fnSkill('root-ladder')];
const STEPS = [0, 30, 45, 60, 90] as const;
const deg = (a: number): string => `${a}^{\\circ}`;
const NICE = ['0', '\\frac{1}{2}', '\\frac{\\sqrt{2}}{2}', '\\frac{\\sqrt{3}}{2}', '1'];
const NEXT = 'Mit den fertigen Werten zerlegst du Kräfte im Kopf: Ein Seil zieht schräg mit 100 N unter 60 Grad, dann wirken waagerecht genau 50 N. Den Tangens bekommst du als Sinus durch Kosinus.';

export const ladderValueGen: Spec = {
  id: fnGen('ladder-value'),
  title: 'Die Zahl unter der Wurzel',
  skills: SKILLS,
  difficulties: [1, 2, 3, 4, 5],
  provokes: [],
  ...VALUES,
  next: NEXT,
  makeCore(rng, d) {
    if (d === 5) {
      const k = rng.int(0, 4);
      const cos = rng.chance(0.5);
      const angle = STEPS[cos ? 4 - k : k]!;
      return askCore({
        instruction: `Für welchen Winkel zwischen 0 und 90 Grad gilt ${tx(`\\${cos ? 'cos' : 'sin'}\\alpha=\\frac{\\sqrt{${k}}}{2}`)}?`,
        find: [{ name: '\\alpha\\text{ in Grad}', value: angle, wrong: [[STEPS[cos ? k : 4 - k]!, cos ? 'Das wäre der Sinus. Beim Kosinus zählst du die Leiter von oben.' : 'Das wäre der Kosinus. Beim Sinus zählst du die Leiter von unten.']] }],
        hints: ['Die Sprossen sind 0, 30, 45, 60 und 90 Grad. Unter der Wurzel steht 0, 1, 2, 3, 4.', cos ? 'Beim Kosinus läuft die Leiter rückwärts: 0 Grad hat die 4.' : 'Beim Sinus läuft die Leiter vorwärts: 0 Grad hat die 0.'],
        solution: `Sprosse ${k}${cos ? ' von oben' : ''}: ${angle} Grad.`,
      });
    }
    if (d === 4) {
      const F = 20 * rng.int(2, 25);
      const cos = rng.chance(0.5);
      const angle = rng.pick(cos ? [0, 60, 90] : [0, 30, 90]);
      const k = STEPS.indexOf(angle as 0);
      const v = (F * Math.sqrt(cos ? 4 - k : k)) / 2;
      const other = Math.round(F * Math.sqrt(cos ? k : 4 - k) * 500) / 1000;
      return askCore({
        instruction: `Ein Seil zieht mit ${F} N unter ${angle} Grad zum Boden. Wie groß ist der ${cos ? 'waagerechte' : 'senkrechte'} Anteil in N? Er ist ${tx(`${F}\\cdot\\${cos ? 'cos' : 'sin'}${deg(angle)}`)}.`,
        find: [{ name: '\\text{Anteil}', value: v, wrong: [[Number(other.toFixed(3)), `Das ist der ${cos ? 'senkrechte' : 'waagerechte'} Anteil. Sinus und Kosinus sind vertauscht.`], [F === v ? 0 : F, 'Schau noch einmal auf die Leiter, welcher Wert zu diesem Winkel gehört.']] }],
        decimal: true,
        hints: [`Schreib den Wert mit der Leiter hin: Wurzel aus ${cos ? 4 - k : k}, halbiert.`, `${tx(`\\${cos ? 'cos' : 'sin'}${deg(angle)}=${dec(v / F)}`)}.`],
        solution: `${tx(`${F}\\cdot ${dec(v / F)}=${dec(v)}`)} N.`,
      });
    }
    const cos = d === 1 ? false : d === 2 ? true : rng.chance(0.5);
    const k = rng.int(d === 1 ? 0 : 0, 4);
    // Stufe 3: Winkel über 90 Grad, gespiegelt
    const base = STEPS[k]!;
    const obtuse = d === 3;
    const angle = obtuse ? 180 - base : base;
    const under = cos ? 4 - k : k;
    const sign = obtuse && cos && under > 0 ? -1 : 1;
    return askCore({
      instruction: `Schreib ohne Taschenrechner auf: ${tx(`\\${cos ? 'cos' : 'sin'}${deg(angle)}=${obtuse ? 'v\\cdot' : ''}\\frac{\\sqrt{n}}{2}`)}. Welche Zahl ${tx('n')} steht unter der Wurzel${obtuse ? `, und welches Vorzeichen ${tx('v')} gehört davor (1 oder −1; bei 0 schreibst du 1)` : ''}?`,
      find: [
        { name: 'n', value: under, wrong: [[4 - under, cos ? 'Das ist der Sinus. Beim Kosinus zählst du von oben.' : 'Das ist der Kosinus. Beim Sinus zählst du von unten.']] },
        ...(obtuse ? [{ name: 'v', value: sign, wrong: [[-sign, cos ? 'Zwischen 90 und 180 Grad liegt der Punkt links von der Mitte. Dort ist der Kosinus negativ.' : 'Zwischen 90 und 180 Grad liegt der Punkt noch über der Achse. Dort ist der Sinus positiv.'] as const] }] : []),
      ],
      hints: [`Die Leiter: 0, 30, 45, 60, 90 Grad gehören zu 0, 1, 2, 3, 4.${cos ? ' Beim Kosinus rückwärts.' : ''}`, obtuse ? `${angle} Grad ist das Spiegelbild von ${base} Grad.` : `${angle} Grad ist Sprosse ${k}${cos ? `, von oben also ${under}` : ''}.`],
      solution: `${tx(`\\${cos ? 'cos' : 'sin'}${deg(angle)}=${sign < 0 ? '-' : ''}${NICE[under]}`)}.`,
    });
  },
};

export const ladderPickGen: Spec = {
  id: fnGen('ladder-pick'),
  title: 'Den richtigen Wert erkennen',
  skills: SKILLS,
  difficulties: [1, 2, 3],
  provokes: [],
  ...VALUES,
  next: NEXT,
  makeCore(rng, d) {
    const fn = d === 1 ? 'sin' : d === 2 ? 'cos' : 'tan';
    const k = rng.int(d === 3 ? 0 : 1, 3);
    const TAN = ['0', '\\frac{\\sqrt{3}}{3}', '1', '\\sqrt{3}'];
    const pool = fn === 'tan' ? [...TAN, '\\frac{1}{2}'] : NICE;
    const right = fn === 'tan' ? TAN[k]! : NICE[fn === 'sin' ? k : 4 - k]!;
    const why = fn === 'tan' ? `Sinus durch Kosinus: ${tx(`\\frac{\\sqrt{${k}}}{\\sqrt{${4 - k}}}`)}` : fn === 'sin' ? `Sprosse ${k}: ${tx(`\\frac{\\sqrt{${k}}}{2}`)}` : `Von oben gezählt Sprosse ${4 - k}: ${tx(`\\frac{\\sqrt{${4 - k}}}{2}`)}`;
    return choiceCore({
      instruction: 'Ohne Taschenrechner, nur mit der Leiter 0, 1, 2, 3, 4 unter der Wurzel.',
      question: `Wie groß ist ${tx(`\\${fn}${deg(STEPS[k]!)}`)}?`,
      options: shuffle(rng, [right, ...shuffle(rng, pool.filter((x) => x !== right)).slice(0, 3)].map((x) => ({ text: tx(x), correct: x === right, feedback: x === right ? `Richtig. ${why}.` : `Nein. ${why}.` }))),
      explanation: `${why}.`,
    });
  },
};
export const LADDER_GENERATORS: readonly Spec[] = [ladderValueGen, ladderPickGen];

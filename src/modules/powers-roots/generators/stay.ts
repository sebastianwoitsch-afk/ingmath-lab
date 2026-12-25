/** Auswahl „Welche Umformung stimmt?“: Was darf man zusammenziehen oder zerlegen, was bleibt stehen? */
import { tx } from '@core/learning/generator/ask';
import { choiceCore, shuffle } from '@core/learning/generator/choice';
import type { TaskCore } from '@core/learning/types';
import { prBug, prSkill } from '../ids';
import { gid, type Spec } from './common';

type Line = readonly [latex: string, feedback: string, bug?: ReturnType<typeof prBug>];
const which = (rng: Parameters<Spec['makeCore']>[0], instruction: string, right: Line, wrong: readonly Line[], explanation: string, question = 'Welche Zeile stimmt?'): TaskCore =>
  choiceCore({
    instruction,
    question,
    options: shuffle(rng, [
      { text: tx(right[0]), correct: true, feedback: `Richtig. ${right[1]}` },
      ...wrong.map(([latex, feedback, bug]) => ({ text: tx(latex), correct: false, feedback, ...(bug ? { bug } : {}) })),
    ]),
    explanation,
  });
const BASE = { modes: ['scratchpad'], strategy: [] } as const;

export const rootOrStayGen: Spec = {
  id: gid('root-or-stay'),
  title: 'Wurzeln: zusammenfassen oder stehen lassen?',
  skills: [prSkill('root-laws')],
  difficulties: [2, 4],
  provokes: [prBug('sqrt-sum-merge'), prBug('unlike-roots'), prBug('root-number-only')],
  ...BASE,
  makeCore(rng, d) {
    const [p, q] = shuffle(rng, [2, 3, 5, 7, 11]).slice(0, 2) as [number, number];
    if (d <= 2)
      return which(rng, 'Zwei Wurzeln treffen aufeinander, einmal mit Mal und zweimal mit Plus.',
        [`\\sqrt{${p}}\\cdot\\sqrt{${q}}=\\sqrt{${p * q}}`, 'Bei Mal darfst du unter einer Wurzel zusammenfassen.'],
        [
          [`\\sqrt{${p}}+\\sqrt{${q}}=\\sqrt{${p + q}}`, `Rechne grob nach: Links steht etwa ${(Math.sqrt(p) + Math.sqrt(q)).toFixed(1).replace('.', ',')}, rechts etwa ${Math.sqrt(p + q).toFixed(1).replace('.', ',')}.`, prBug('sqrt-sum-merge')],
          [`\\sqrt{${p}}+\\sqrt{${p}}=\\sqrt{${2 * p}}`, `Zwei gleiche Wurzeln sind zweimal diese Wurzel, also 2√${p}.`, prBug('sqrt-sum-merge')],
        ],
        'Wurzeln verschmelzen nur bei Mal und Geteilt. Bei Plus bleiben verschiedene Wurzeln stehen.');
    const [c, e, k] = [rng.int(2, 5), rng.int(2, 5), rng.int(2, 6)];
    return which(rng, 'Vereinfacht wurde jeweils die linke Seite (x ist nicht negativ).',
      [`\\sqrt{${k * k}x}=${k}\\sqrt{x}`, `Aus der ${k * k} wird ${k}, das x behält seine Wurzel.`],
      [
        [`\\sqrt{${k * k}x}=${k}x`, `Probe: (${k}x)² ist ${k * k}x², nicht ${k * k}x.`, prBug('root-number-only')],
        [`${c}\\sqrt{${p}}+${e}\\sqrt{${q}}=${c + e}\\sqrt{${p + q}}`, `√${p} und √${q} sind verschiedene Sorten, die bleiben getrennt.`, prBug('unlike-roots')],
      ],
      'Die Wurzel gilt für jeden Faktor. Zusammenzählen kannst du nur gleiche Wurzeln.');
  },
};

export const splitExponentGen: Spec = {
  id: gid('split-exponent'),
  title: 'Plus und Minus in der Hochzahl zerlegen',
  skills: [prSkill('product-same-base')],
  difficulties: [2, 4],
  provokes: [prBug('exponent-sum-split')],
  ...BASE,
  makeCore(rng, d) {
    const [b, n] = [rng.pick(['2', '3', '5', 'e']), rng.int(2, 4)];
    return d <= 2
      ? which(rng, `Die Hochzahl von ${tx(`${b}^{x+${n}}`)} soll zerlegt werden.`, [`${b}^{x+${n}}=${b}^x\\cdot ${b}^${n}`, 'Plus in der Hochzahl wird zu Mal bei den Potenzen.'],
          [[`${b}^{x+${n}}=${b}^x+${b}^${n}`, `Setz x = 0 ein: Links steht ${b}^${n}, rechts eins mehr.`, prBug('exponent-sum-split')], [`${b}^{x+${n}}=\\left(${b}^x\\right)^${n}`, 'Eine Potenz von einer Potenz nimmt die Hochzahlen mal.']],
          'Gleiche Basis, Potenzen mal: Hochzahlen addieren. Das Gesetz gilt in beide Richtungen.')
      : which(rng, `Die Hochzahl von ${tx(`${b}^{x-${n}}`)} soll zerlegt werden.`, [`${b}^{x-${n}}=\\frac{${b}^x}{${b}^${n}}`, 'Minus in der Hochzahl wird zu Geteilt.'],
          [[`${b}^{x-${n}}=${b}^x-${b}^${n}`, 'Setz x = 0 ein: Links steht etwas Positives, rechts etwas Negatives.', prBug('exponent-sum-split')], [`${b}^{x-${n}}=\\frac{${b}^${n}}{${b}^x}`, 'Zähler und Nenner sind vertauscht.']],
          'Gleiche Basis, Potenzen geteilt: Hochzahlen abziehen. Das Gesetz gilt in beide Richtungen.');
  },
};

export const logOrStayGen: Spec = {
  id: gid('log-or-stay'),
  title: 'Logarithmen: zerlegen oder stehen lassen?',
  skills: [prSkill('log-laws')],
  difficulties: [2, 4],
  provokes: [prBug('log-difference-split'), prBug('inverse-cancel-early')],
  ...BASE,
  makeCore(rng, d) {
    const a = rng.int(2, 9);
    if (d <= 2)
      return which(rng, `Links steht jeweils ein Term mit ln (x ist größer als ${a}).`, [`\\ln\\left(\\frac{x}{${a}}\\right)=\\ln(x)-\\ln(${a})`, 'Ein Bruch im Logarithmus wird zu Minus.'],
        [[`\\ln(x-${a})=\\ln(x)-\\ln(${a})`, 'Für eine Differenz im Logarithmus gibt es kein Gesetz. Der Term bleibt stehen.', prBug('log-difference-split')], [`\\ln(x+${a})=\\ln(x)+\\ln(${a})`, `Rechts steht ln(${a}x), nicht ln(x + ${a}).`, prBug('log-sum-of-arguments')]],
        'Zerlegen kannst du nur Mal, Geteilt und Hoch im Logarithmus.');
    return rng.chance(0.5)
      ? which(rng, 'e und ln heben sich manchmal auf, aber nicht immer.', [`\\ln\\left(${a}e^x\\right)=\\ln(${a})+x`, 'Erst zerlegen, dann heben sich ln und e auf.'],
          [[`\\ln\\left(${a}e^x\\right)=${a}x`, `Setz x = 0 ein: Links steht ln ${a}, rechts 0.`, prBug('inverse-cancel-early')], [`\\ln\\left(e^x+${a}\\right)=x+\\ln(${a})`, 'Im Logarithmus steht hier Plus. Dafür gibt es kein Gesetz.', prBug('log-sum-of-arguments')]],
          'ln und e heben sich nur auf, wenn sie direkt aufeinandertreffen.')
      : which(rng, 'e und ln heben sich manchmal auf, aber nicht immer (x ist positiv).', [`e^{${a}\\ln(x)}=x^${a}`, `Die ${a} wird im Logarithmus zur Hochzahl, dann heben sich e und ln auf.`],
          [[`e^{${a}\\ln(x)}=${a}x`, `Setz x = 1 ein: Links steht 1, rechts ${a}.`, prBug('inverse-cancel-early')], [`e^{\\ln(x)+${a}}=x+${a}`, 'Plus in der Hochzahl wird zu Mal bei den Potenzen.', prBug('exponent-sum-split')]],
          'ln und e heben sich nur auf, wenn sie direkt aufeinandertreffen.');
  },
};

export const rootExistsGen: Spec = {
  id: gid('root-exists'),
  title: 'Gibt es diese Wurzel?',
  skills: [prSkill('root-definition')],
  difficulties: [1, 3],
  provokes: [prBug('root-of-negative'), prBug('missing-absolute')],
  ...BASE,
  makeCore(rng, d) {
    const [a, b] = [rng.int(2, 9), rng.int(2, 5)];
    if (d <= 1)
      return which(rng, 'Gerechnet wird mit reellen Zahlen.', [`\\sqrt{-${a * a}}`, 'Keine Zahl ergibt mit sich selbst malgenommen etwas Negatives.'],
        [[`\\sqrt[3]{-${b ** 3}}`, `Die gibt es: (−${b}) · (−${b}) · (−${b}) = −${b ** 3}.`], [`\\sqrt{(-${a})^2}`, `Unter der Wurzel steht +${a * a}. Die Wurzel ist ${a}.`], ['\\sqrt{0}', 'Die Wurzel aus 0 ist 0.']],
        'Bei gerader Wurzelzahl darf unter der Wurzel nichts Negatives stehen, bei ungerader schon.', 'Welche Wurzel gibt es nicht?');
    return which(rng, 'Gerechnet wird mit reellen Zahlen.', [`\\sqrt[3]{-${b ** 3}}=-${b}`, `Probe: (−${b})³ = −${b ** 3}.`],
      [[`\\sqrt{-${a * a}}=-${a}`, `Probe: (−${a}) · (−${a}) = +${a * a}. Diese Wurzel gibt es nicht.`, prBug('root-of-negative')], [`\\sqrt{(-${a})^2}=-${a}`, `Eine Quadratwurzel ist nie negativ, hier kommt ${a} heraus.`, prBug('missing-absolute')]],
      'Bei gerader Wurzelzahl darf unter der Wurzel nichts Negatives stehen, bei ungerader schon.');
  },
};

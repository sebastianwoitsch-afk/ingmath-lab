/** Auswahl „Welche Zeile stimmt?“ für Brüche und Terme (p30): macht Fehler möglich, die in den Rechenaufgaben nicht vorkommen. */
import { which, WHICH } from '@core/learning/generator/which';
import { bugPatternId } from '@core/ids';
import { frBug, frGen, frSkill } from '../ids';
import type { Spec } from './common';

const core = (slug: string) => bugPatternId('core', slug);

export const reduceOrStayGen: Spec = {
  id: frGen('reduce-or-stay'),
  title: 'Kürzen oder stehen lassen?',
  skills: [frSkill('fraction-reduce')],
  difficulties: [2, 4],
  provokes: [core('cancel-across-sum')],
  ...WHICH,
  makeCore(rng, d) {
    const k = rng.int(2, 6);
    const [a, b] = rng.pick([[2, 5], [3, 4], [2, 7], [5, 6], [3, 8]] as const);
    if (d <= 2)
      return which(rng, `Welche ${k} darf weggekürzt werden?`, [`\\frac{${a}\\cdot ${k}}{${b}\\cdot ${k}}=\\frac{${a}}{${b}}`, `Die ${k} ist oben und unten ein Faktor.`],
        [[`\\frac{${a}+${k}}{${b}+${k}}=\\frac{${a}}{${b}}`, `Rechne nach: Links steht ${a + k} Teile von ${b + k}. Summanden lassen sich nicht kürzen.`, core('cancel-across-sum')], [`\\frac{${a}\\cdot ${k}}{${b}\\cdot ${k}}=\\frac{${a}}{${b}\\cdot ${k}}`, `Gekürzt wird immer oben und unten zugleich.`, frBug('reduce-one-side')]],
        'Kürzen heißt: oben und unten durch dieselbe Zahl teilen. Das geht nur, wenn sie ein Faktor ist.');
    return which(rng, 'Gekürzt wurde jeweils die linke Seite.', [`\\frac{x+${k * a}}{${k}}=\\frac{x}{${k}}+${a}`, `Beide Summanden werden durch ${k} geteilt: ${k * a} : ${k} = ${a}.`],
      [[`\\frac{x+${k * a}}{${k}}=x+${a}`, `Setz x = 0 und x = 1 ein: Nur die ${k * a} wurde geteilt, das x nicht.`, core('cancel-across-sum')], [`\\frac{x+${k}}{${k}}=x`, `Setz x = 0 ein: Links steht 1, rechts 0.`, core('cancel-across-sum')]],
      'Ein Bruchstrich gilt für jeden Summanden darüber. Kürzen darfst du nur Faktoren.');
  },
};

export const bracketTimesBracketGen: Spec = {
  id: frGen('bracket-times-bracket'),
  title: 'Klammer mal Klammer',
  skills: [frSkill('distribute')],
  difficulties: [3, 4],
  provokes: [frBug('pairwise-product')],
  ...WHICH,
  makeCore(rng, d) {
    const [a, b] = [rng.int(1, 6), rng.int(2, 7)];
    const s = d >= 4 ? -1 : 1;
    const [p, q] = [a + s * b, s * a * b];
    const mid = p === 0 ? '' : `${p < 0 ? '-' : '+'}${Math.abs(p) === 1 ? '' : Math.abs(p)}x`;
    const end = q < 0 ? `${q}` : `+${q}`;
    const left = `(x+${a})(x${s < 0 ? '-' : '+'}${b})`;
    return which(rng, `Ein Beet ist x + ${a} Meter lang und x ${s < 0 ? '−' : '+'} ${b} Meter breit. Wie groß ist die Fläche?`, [`${left}=x^2${mid}${end}`, 'Vier Teilflächen: Jeder Summand wird mit jedem malgenommen.'],
      [...(p === 0 ? [] : [[`${left}=x^2${end}`, 'Das sind nur zwei der vier Teilflächen. Die gemischten Stücke fehlen.', frBug('pairwise-product')] as const]), [`${left}=2x${p < 0 ? '' : '+'}${p}`, 'Hier wurden die Klammern zusammengezählt statt malgenommen.'], [`${left}=x^2${mid}${q < 0 ? `+${-q}` : `-${q}`}`, 'Die letzte Zahl hat das falsche Vorzeichen.']],
      'Klammer mal Klammer: jeder Summand mit jedem, das sind vier Produkte.');
  },
};

export const temptingOrderGen: Spec = {
  id: frGen('tempting-order'),
  next: 'Schau vor jedem Trick kurz auf die Rechenzeichen. Runde Zahlen locken, aber zusammenfassen darfst du nur, was auch zusammengehört.',
  title: 'Verlockende Reihenfolge',
  skills: [frSkill('mental-tricks')],
  difficulties: [1, 3],
  provokes: [frBug('left-to-right')],
  ...WHICH,
  makeCore(rng, d) {
    const [a, k] = [rng.pick([10, 20, 25, 30, 40, 45]), rng.int(3, 9)];
    const b = 100 - a;
    if (d <= 1)
      return which(rng, `${a} und ${b} ergeben zusammen 100. Das ist hier eine Falle.`, [`${a}+${b}\\cdot ${k}=${a + b * k}`, `Erst mal: ${b} · ${k} = ${b * k}, dann plus ${a}.`],
        [[`${a}+${b}\\cdot ${k}=${100 * k}`, 'So hättest du zuerst zusammengezählt. Punkt geht vor Strich.', frBug('left-to-right')], [`${a}+${b}\\cdot ${k}=${a * k + b}`, `Die ${k} steht bei der ${b}, nicht bei der ${a}.`]], 'Ein Rechenvorteil gilt nur, wenn die Reihenfolge ihn erlaubt.');
    return which(rng, `Beide Produkte enthalten die ${k}. Wer schlau rechnet, klammert sie aus.`, [`${a}\\cdot ${k}+${b}\\cdot ${k}=100\\cdot ${k}`, `${k} ausklammern: (${a} + ${b}) · ${k}.`],
      [[`${a}+${b}\\cdot ${k}=100\\cdot ${k}`, `Hier gehört die ${k} nur zur ${b}. Ausklammern geht nicht.`, frBug('left-to-right')], [`${a}\\cdot ${k}+${b}\\cdot ${k}=100\\cdot ${2 * k}`, `Die ${k} wird nur einmal ausgeklammert.`]], 'Ausklammern kannst du nur, was in jedem Summanden als Faktor steht.');
  },
};

export const subtractFractionGen: Spec = {
  id: frGen('subtract-fraction'),
  title: 'Minus vor einem Bruch',
  skills: [frSkill('rational-add')],
  difficulties: [2, 4],
  provokes: [frBug('minus-before-fraction')],
  ...WHICH,
  makeCore(rng, d) {
    const [a, n, k] = [rng.int(2, 9), rng.int(3, 9), rng.int(2, 4)];
    const den = d <= 2 ? `${n}` : `x+${n}`;
    const left = `\\frac{${k}x}{${den}}-\\frac{x-${a}}{${den}}`;
    const lead = k - 1 === 1 ? 'x' : `${k - 1}x`;
    return which(rng, 'Beide Brüche haben schon denselben Nenner.', [`${left}=\\frac{${lead}+${a}}{${den}}`, `Das Minus gilt für den ganzen Zähler: ${k}x − x + ${a}.`],
      [[`${left}=\\frac{${lead}-${a}}{${den}}`, `Der Bruchstrich hält den Zähler zusammen wie eine Klammer. Aus −${a} wird +${a}.`, frBug('minus-before-fraction')], [`${left}=\\frac{${k + 1}x-${a}}{${den}}`, 'Zwischen den Brüchen steht Minus, nicht Plus.']],
      'Setz beim Abziehen eine Klammer um den zweiten Zähler, dann drehst du jedes Vorzeichen um.');
  },
};

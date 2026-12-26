/** Auswahl „Welche Umformung stimmt?“: Was darf man zusammenziehen oder zerlegen, was bleibt stehen? */
import { tx } from '@core/learning/generator/ask';
import { shuffle } from '@core/learning/generator/choice';
import { which, WHICH } from '@core/learning/generator/which';
import { bugPatternId } from '@core/ids';
import { prBug, prSkill } from '../ids';
import { gid, type Spec } from './common';

const BASE = WHICH;
const core = (slug: string) => bugPatternId('core', slug);

export const rootOrStayGen: Spec = {
  id: gid('root-or-stay'),
  title: 'Wurzeln: zusammenfassen oder stehen lassen?',
  skills: [prSkill('root-laws')],
  difficulties: [2, 4],
  provokes: [prBug('sqrt-sum-merge'), prBug('unlike-roots'), prBug('root-number-only'), core('root-of-sum'), core('power-product-from-sum')],
  ...BASE,
  makeCore(rng, d) {
    const [p, q] = shuffle(rng, [2, 3, 5, 7, 11]).slice(0, 2) as [number, number];
    if (d <= 2 && rng.chance(0.4)) {
      const [a, b, c] = rng.pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17]] as const);
      return which(rng, `Eine Rampe geht ${a} m hoch und ${b} m weit. Ihre Länge ist ${tx(`\\sqrt{${a}^2+${b}^2}`)}.`, [`\\sqrt{${a}^2+${b}^2}=${c}`, `Erst zusammenzählen: ${a * a} + ${b * b} = ${c * c}, dann die Wurzel ziehen.`],
        [[`\\sqrt{${a}^2+${b}^2}=${a + b}`, `So lang wäre der Weg erst hoch und dann geradeaus. Schräg ist kürzer.`, core('root-of-sum')], [`\\sqrt{${a}^2+${b}^2}=${a * b}`, 'Zusammenfassen zu einer Potenz geht nur bei Mal, hier steht Plus.', core('power-product-from-sum')]],
        'Eine Wurzel über einer Summe ziehst du erst, wenn die Summe ausgerechnet ist.');
    }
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
  provokes: [prBug('exponent-sum-split'), prBug('add-exponents-on-sum')],
  ...BASE,
  makeCore(rng, d) {
    const [b, n] = [rng.pick(['2', '3', '5', 'e']), rng.int(2, 4)];
    if (d <= 2 && rng.chance(0.4)) {
      const k = n + rng.int(1, 3);
      return which(rng, `Einmal steht Plus zwischen den Potenzen, einmal Mal.`, [`x^${n}\\cdot x^${k}=x^{${n + k}}`, `Bei Mal zählst du die Faktoren zusammen: ${n} + ${k} = ${n + k}.`],
        [[`x^${n}+x^${k}=x^{${n + k}}`, `Setz x = 1 ein: Links steht 2, rechts 1. Bei Plus bleibt beides stehen.`, prBug('add-exponents-on-sum')], [`x^${n}\\cdot x^${k}=x^{${n * k}}`, 'Malgenommen wird nur bei einer Potenz von einer Potenz.', core('product-multiplies-exponents')]],
        'Hochzahlen addierst du nur, wenn die Potenzen malgenommen werden.');
    }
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
  provokes: [prBug('log-difference-split'), prBug('inverse-cancel-early'), prBug('log-of-one')],
  ...BASE,
  makeCore(rng, d) {
    const a = rng.int(2, 9);
    if (d <= 2 && rng.chance(0.4))
      return which(rng, `Der ln fragt: e hoch wie viel?`, ['\\ln(1)=0', 'e hoch 0 ist 1.'],
        [['\\ln(1)=1', 'e hoch 1 ist e, also ungefähr 2,7, und nicht 1.', prBug('log-of-one')], [`\\ln(${a})=\\frac{${a}}{e}`, 'Der Logarithmus sucht eine Hochzahl. Geteilt wird hier nicht.', prBug('log-wrong-definition')]],
        'Jede Zahl (außer 0) hoch 0 ist 1. Darum ist jeder Logarithmus von 1 gleich 0.');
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

export const powerOrStayGen: Spec = {
  id: gid('power-or-stay'),
  title: 'Potenzen: verteilen oder stehen lassen?',
  skills: [prSkill('same-exponent')],
  difficulties: [2, 4],
  provokes: [core('power-of-sum'), prBug('coefficient-not-powered'), core('power-product-from-sum'), prBug('factor-into-base')],
  ...BASE,
  makeCore(rng, d) {
    const [a, b, n] = [rng.int(2, 5), rng.int(2, 6), rng.pick([2, 3])];
    if (d <= 2) {
      const c = a === b ? b + 1 : b;
      return which(rng, 'Manchmal darf die Hochzahl verteilt werden, manchmal nicht.', [`(${a}\\cdot ${c})^${n}=${a}^${n}\\cdot ${c}^${n}`, 'Bei Mal gilt die Hochzahl für jeden Faktor.'],
        [[`(${a}+${c})^${n}=${a}^${n}+${c}^${n}`, `Rechne nach: Links steht ${(a + c) ** n}, rechts ${a ** n + c ** n}.`, core('power-of-sum')], [`${a}^${n}+${c}^${n}=(${a}\\cdot ${c})^${n}`, `Rechne nach: Links steht ${a ** n + c ** n}, rechts ${(a * c) ** n}.`, core('power-product-from-sum')]],
        'Eine Hochzahl verteilst du über Mal und Geteilt, nie über Plus und Minus.');
    }
    return which(rng, 'Welche Zahl gehört zur Potenz, welche nicht?', [`(${a}x)^${n}=${a ** n}x^${n}`, `Die Klammer holt die ${a} mit hinein: ${a}^${n} = ${a ** n}.`.replace(`${a}^${n}`, n === 2 ? `${a}²` : `${a}³`)],
      [[`(${a}x)^${n}=${a}x^${n}`, `Ein Würfel oder Quadrat mit ${a}-facher Kante wird mehr als ${a}-mal so groß. Die ${a} bekommt die Hochzahl auch.`, prBug('coefficient-not-powered')], [`${a}\\cdot ${b}^x=${a * b}^x`, `Setz x = 0 ein: Links steht ${a}, rechts 1.`, prBug('factor-into-base')]],
      'In der Klammer gilt die Hochzahl für jeden Faktor. Ohne Klammer nur für das, was direkt davor steht.');
  },
};

export const zeroExponentGen: Spec = {
  id: gid('zero-exponent'),
  title: 'Hoch 0 und hoch minus',
  skills: [prSkill('zero-negative-exponent')],
  difficulties: [1, 2, 3],
  provokes: [prBug('zero-exponent-zero'), core('negative-exponent-sign')],
  ...BASE,
  makeCore(rng, d) {
    const [a, n] = [rng.int(2, 9), rng.int(2, 3)];
    if (d <= 1)
      return which(rng, `Geh die Reihe rückwärts: ${tx(`${a}^2=${a * a}`)}, ${tx(`${a}^1=${a}`)}. Bei jedem Schritt wird durch ${a} geteilt.`, [`${a}^0=1`, `${a} : ${a} = 1.`],
        [[`${a}^0=0`, `Der nächste Schritt ist ${a} : ${a}, und das ist 1.`, prBug('zero-exponent-zero')], [`${a}^0=${a}`, `Das wäre ${a} hoch 1.`]], 'Jede Zahl außer 0 ergibt hoch 0 genau 1.');
    if (d === 2)
      return which(rng, `Geh die Reihe rückwärts: ${tx(`${a}^1=${a}`)}, ${tx(`${a}^0=1`)}. Bei jedem Schritt wird durch ${a} geteilt.`, [`${a}^{-1}=\\frac{1}{${a}}`, `1 : ${a} ist ein ${a === 2 ? 'Halbes' : 'Bruch mit der ' + a + ' unten'}.`],
        [[`${a}^{-1}=-${a}`, 'Geteilt wird durch eine positive Zahl, also bleibt der Wert positiv.', core('negative-exponent-sign')], [`${a}^{-1}=0`, `1 : ${a} ist klein, aber nicht 0.`]], 'Hoch −1 heißt Kehrwert.');
    return which(rng, 'Vereinfacht wurde jeweils die linke Seite (x ist nicht 0).', [`${a}x^0=${a}`, 'x hoch 0 ist 1, die Zahl davor bleibt stehen.'],
      [[`${a}x^0=0`, 'x hoch 0 ist 1, nicht 0.', prBug('zero-exponent-zero')], [`${a}^{-${n}}=-${a ** n}`, 'Ein Minus in der Hochzahl heißt Kehrwert. Der Wert bleibt positiv.', core('negative-exponent-sign')]],
      'Hoch 0 gibt 1. Minus in der Hochzahl gibt den Kehrwert.');
  },
};

export const rationalizeFactorGen: Spec = {
  id: gid('rationalize-factor'),
  title: 'Womit erweitern?',
  skills: [prSkill('rationalize-denominator')],
  difficulties: [3, 4],
  provokes: [core('binomial-missing-cross-term')],
  ...BASE,
  makeCore(rng, d) {
    if (d >= 4) {
      const [k, m] = [rng.int(2, 4), rng.pick([2, 3, 5, 6, 7])];
      const b = rng.int(1, 4);
      const q = k * k * m;
      if (q <= b * b) return rationalizeFactorGen.makeCore(rng, d, 'scratchpad');
      const root = `${k}\\sqrt{${m}}`;
      return which(rng, `Im Nenner steht ${tx(`${root}+${b}`)}. Mit welchem Produkt verschwindet die Wurzel?`, [`(${root}+${b})(${root}-${b})=${q - b * b}`, `Drittes Binom: ${k * k} · ${m} − ${b * b} = ${q - b * b}.`],
        [[`(${root}+${b})(${root}+${b})=${q + b * b}`, `In der Mitte fehlt ${2 * b * k}√${m}. Die Wurzel bleibt also stehen.`, core('binomial-missing-cross-term')], [`(${root}+${b})(${root}-${b})=${k * m - b * b}`, `Auch die ${k} vor der Wurzel wird quadriert: ${k * k} · ${m} = ${q}.`, prBug('coefficient-not-powered')]],
        'Erweitert wird mit demselben Term und umgekehrtem Vorzeichen. Dann entsteht das dritte Binom.');
    }
    const [m, b] = rng.pick([[5, 2], [7, 2], [3, 1], [6, 2], [10, 3], [11, 3], [13, 3], [7, 1]] as const);
    return which(rng, `Im Nenner steht ${tx(`\\sqrt{${m}}-${b}`)}. Mit welchem Produkt verschwindet die Wurzel?`, [`(\\sqrt{${m}}-${b})(\\sqrt{${m}}+${b})=${m - b * b}`, `Drittes Binom: ${m} − ${b * b} = ${m - b * b}. Die gemischten Teile heben sich auf.`],
      [[`(\\sqrt{${m}}-${b})(\\sqrt{${m}}-${b})=${m + b * b}`, `In der Mitte fehlt −${2 * b}√${m}. Die Wurzel bleibt also stehen.`, core('binomial-missing-cross-term')], [`(\\sqrt{${m}}-${b})\\cdot\\sqrt{${m}}=${m}-${b}`, `Auch die ${b} wird mit √${m} malgenommen, dort bleibt eine Wurzel.`]],
      'Erweitert wird mit demselben Term und umgekehrtem Vorzeichen. Dann entsteht das dritte Binom.');
  },
};

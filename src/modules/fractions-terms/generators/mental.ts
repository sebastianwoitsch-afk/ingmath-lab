/**
 * Rechenvorteile: Jede Aufgabe ist so gebaut, dass genau ein Trick sie kopfrechenbar macht.
 * Der Referenzweg zeigt den Trick-Schritt, danach wird ausgerechnet.
 */
import type { DifficultyLevel, NumberPolicy, Rng } from '@core/learning/types';
import { askCore, dec, tx } from '@core/learning/generator/ask';
import { div, mul, num, pow } from '@core/math/ast';
import { frBug, frGen, frSkill } from '../ids';
import { conjugateProduct, evaluateMental, nearSquare, percentSwap, squareFive, times25, timesNear100 } from '../rules/mental';
import { ALL, NUMERIC, type Spec } from './common';

const SKILLS = [frSkill('mental-tricks')];
const MODES = ['scratchpad', 'blitz', 'gap-fill'] as const;
const NUMBER = [{ id: 'numeric-value' as const }];

/** Kopfrechen-Garantie der Tricks: Eingaben bis 1001, Zwischenwerte bis fünfstellig, keine Brüche außer /100. */
export function mentalPolicy(d: DifficultyLevel): NumberPolicy {
  return { maxAbsCoefficient: 1001, maxAbsIntermediate: d <= 2 ? 10_000 : 40_000, maxDenominator: 100, maxExponent: 2, allowNegative: true };
}

/** Richtzeit im Blitz je Stufe (Sekunden): so schnell geht es mit Trick. */
export const TRICK_SECONDS: Record<DifficultyLevel, number> = { 1: 10, 2: 9, 3: 8, 4: 7, 5: 6 };

const pickTen = (rng: Rng, lo: number, hi: number): number => 10 * rng.int(lo, hi);

export const squareFiveGen: Spec = {
  id: frGen('mental-square-five'),
  next: 'So bekommst du Quadratflächen im Kopf. Rückwärts erkennst du damit Wurzeln: Steht unter der Wurzel 1225, siehst du 3 mal 4 und die 25, also ist es 35.',
  title: 'Quadrat mit Endziffer 5',
  skills: SKILLS,
  modes: [...MODES],
  difficulties: [1, 3, 4, 5],
  provokes: [frBug('square-five-carry')],
  strategy: [squareFive, evaluateMental],
  policy: mentalPolicy,
  makeCore(rng, d) {
    const a = d <= 2 ? rng.int(1, 9) : rng.int(10, 19);
    return { start: pow(num(10 * a + 5), num(2)), instruction: 'Rechne im Kopf – mit dem Trick für die Endziffer 5.', targetForms: NUMBER, domain: NUMERIC };
  },
  asks: {
    4(rng) {
      const [a, tenth] = [rng.int(1, 12), rng.chance(0.7)];
      const n = 10 * a + 5;
      const [x, scale] = tenth ? [n / 10, 100] : [n * 10, 0.01];
      return askCore({
        instruction: `Rechne im Kopf: ${tx(`${dec(x)}^2`)}`,
        find: [{ name: `${dec(x)}^2`, value: (n * n) / scale, wrong: [[tenth ? (n * n) / 10 : n * n * 10, 'Die Ziffern stimmen, das Komma nicht: Beim Quadrieren zählt jede Stelle doppelt.'], [(a * a * 100 + 25) / scale, 'Fast: vorne steht a · (a + 1), nicht a · a.', frBug('square-five-carry')]] }],
        decimal: true,
        hints: [`Rechne zuerst ${tx(`${n}^2`)} mit dem Trick.`, `${tx(`${n}^2=${a}\\cdot ${a + 1}\\cdot 100+25=${n * n}`)}. Jetzt nur noch das Komma setzen.`],
        solution: `${tx(`${n}^2=${n * n}`)}, und ${tenth ? 'zwei Stellen Komma' : 'zwei Nullen dazu'}: ${tx(`${dec(x)}^2=${dec((n * n) / scale)}`)}.`,
      });
    },
    5(rng) {
      const a = rng.int(2, 19);
      const n = 10 * a + 5;
      return askCore({
        instruction: `Welche positive Zahl ergibt im Quadrat ${n * n}? Finde sie im Kopf.`,
        find: [{ name: 'n', value: n, wrong: [[n + 10, 'Zu groß: Das Produkt vorne ist a · (a + 1), a ist die kleinere der beiden Zahlen.'], [n - 10, 'Zu klein, schau dir die Zahl vor der 25 noch einmal an.']] }],
        check: `n^2=${n * n}`,
        hints: ['Hinten steht 25. Also endet die gesuchte Zahl auf 5.', `Vor der 25 steht ${a * (a + 1)}. Welche zwei Nachbarzahlen ergeben malgenommen ${a * (a + 1)}?`],
        solution: `${tx(`${a * (a + 1)}=${a}\\cdot ${a + 1}`)}, also ist die Zahl ${n}.`,
      });
    },
  },
};

export const nearSquareGen: Spec = {
  id: frGen('mental-near-square'),
  next: 'Quadrate brauchst du in vielen Formeln, zum Beispiel für Kreisflächen oder Bremswege. Der Weg über die runde Zahl zeigt dir auch gleich, ob das Ergebnis ungefähr stimmt.',
  title: 'Quadrat über die Nachbarzahl',
  skills: SKILLS,
  modes: [...MODES],
  difficulties: ALL,
  provokes: [frBug('square-sum-split')],
  strategy: [nearSquare, evaluateMental],
  policy: mentalPolicy,
  makeCore(rng, d) {
    const base = d <= 2 ? pickTen(rng, 2, 9) : pickTen(rng, 10, 16);
    const off = d <= 1 ? rng.pick([-1, 1]) : d === 2 ? rng.pick([-3, -2, 2, 3]) : rng.pick([-3, -2, -1, 1, 2, 3]);
    return { start: pow(num(base + off), num(2)), instruction: 'Rechne im Kopf – über die runde Nachbarzahl.', targetForms: NUMBER, domain: NUMERIC };
  },
  asks: {
    4(rng) {
      const [a, b] = [pickTen(rng, 2, 9), rng.pick([-2, -1, 1, 2])];
      const n = a + b;
      return askCore({
        instruction: `Rechne im Kopf: ${tx(`${dec(n / 10)}^2`)}`,
        find: [{ name: `${dec(n / 10)}^2`, value: (n * n) / 100, wrong: [[(n * n) / 10, 'Die Ziffern stimmen, das Komma nicht: zwei Stellen, denn jede zählt doppelt.'], [(a * a + b * b) / 100, 'Das doppelte Produkt in der Mitte fehlt.', frBug('square-sum-split')]] }],
        decimal: true,
        hints: [`Rechne zuerst ${tx(`${n}^2`)} über ${tx(`${a}^2`)}.`, `${tx(`${n}^2=${a * a}${b < 0 ? '-' : '+'}${Math.abs(2 * a * b)}+${b * b}=${n * n}`)}. Jetzt das Komma setzen.`],
        solution: `${tx(`${n}^2=${n * n}`)}, mit zwei Stellen hinter dem Komma also ${tx(dec((n * n) / 100))}.`,
      });
    },
    5(rng) {
      const [a, b] = [pickTen(rng, 2, 12), rng.pick([1, 2, 3])];
      const up = rng.chance(0.5);
      const n = up ? a + b : a - b;
      const diff = Math.abs(n * n - a * a);
      return askCore({
        instruction: `Du kennst ${tx(`${a}^2=${a * a}`)}. Um wie viel ist ${tx(`${n}^2`)} ${up ? 'größer' : 'kleiner'}?`,
        find: [{ name: 'u', value: diff, wrong: [[b * b, 'Der größte Teil fehlt: das doppelte Produkt.', frBug('square-sum-split')], [a * b, 'Das Produkt kommt doppelt vor.'], [up ? 2 * a * b : 2 * a * b + b * b, up ? 'Das kleine Quadrat fehlt noch.' : 'Das kleine Quadrat wird wieder dazugezählt, der Unterschied wird also kleiner.']] }],
        check: up ? `${a}^2+u=${n}^2` : `${a}^2-u=${n}^2`,
        hints: ['Schreib die Zahl als Zehner plus oder minus Rest und nimm die binomische Formel.', `${tx(`${n}^2=${a}^2${up ? '+' : '-'}2\\cdot ${a}\\cdot ${b}+${b}^2`)}.`],
        solution: `Der Unterschied ist ${tx(`2\\cdot ${a}\\cdot ${b}${up ? '+' : '-'}${b * b}=${diff}`)}.`,
      });
    },
  },
};

export const conjugateGen: Spec = {
  id: frGen('mental-conjugate'),
  next: 'Dahinter steckt die dritte binomische Formel. Rückwärts hilft sie beim Zerlegen: 2491 ist 2500 − 9, also 47 · 53.',
  title: 'Produkt um eine Mitte',
  skills: SKILLS,
  modes: [...MODES],
  difficulties: ALL,
  provokes: [],
  strategy: [conjugateProduct, evaluateMental],
  policy: mentalPolicy,
  makeCore(rng, d) {
    const m = d <= 2 ? pickTen(rng, 2, 9) : pickTen(rng, 10, 18);
    const b = d <= 1 ? rng.int(1, 3) : d === 2 ? rng.int(4, 9) : rng.int(2, 9);
    return { start: mul(num(m - b), num(m + b)), instruction: 'Rechne im Kopf – beide Faktoren liegen gleich weit um eine runde Mitte.', targetForms: NUMBER, domain: NUMERIC };
  },
  asks: {
    4(rng) {
      const [m, b] = [pickTen(rng, 2, 9), rng.int(1, 4)];
      const [x, y] = [(m - b) / 10, (m + b) / 10];
      const value = (m * m - b * b) / 100;
      return askCore({
        instruction: `Rechne im Kopf: ${tx(`${dec(x)}\\cdot ${dec(y)}`)}`,
        find: [{ name: `${dec(x)}\\cdot ${dec(y)}`, value, wrong: [[(m * m) / 100, 'Das ist das Quadrat der Mitte. Ein kleines Stück geht noch weg.'], [(m * m + b * b) / 100, 'Das kleine Quadrat wird abgezogen, nicht dazugezählt.'], [value * 10, 'Die Ziffern stimmen, das Komma nicht: zwei Stellen.']] }],
        decimal: true,
        hints: [`Die Mitte ist ${m / 10}. Beide Zahlen liegen ${dec(b / 10)} davon entfernt.`, `${tx(`${m / 10}^2-${dec(b / 10)}^2`)}.`],
        solution: `${tx(`${m / 10}^2-${dec(b / 10)}^2=${dec((m * m) / 100)}-${dec((b * b) / 100)}=${dec(value)}`)}.`,
      });
    },
    5(rng) {
      const [m, b] = [pickTen(rng, 2, 12), rng.int(2, 9)];
      return askCore({
        instruction: `Welche positive Zahl gehört für ${tx('b')} hin? ${tx(`${m - b}\\cdot ${m + b}=${m}^2-b^2`)}`,
        find: [{ name: 'b', value: b, wrong: [[b * b, 'Das ist schon das Quadrat. Gesucht ist die Zahl, die quadriert wird.'], [2 * b, 'Das ist der ganze Abstand der beiden Zahlen. Gefragt ist der Abstand zur Mitte.']] }],
        check: `${m - b}\\cdot ${m + b}=${m}^2-b^2`,
        hints: ['Vergleiche mit (m − b) · (m + b) = m² − b².', `Wie weit liegt ${m + b} von ${m} entfernt?`],
        solution: `Beide Zahlen liegen ${b} von ${m} entfernt, also ${tx(`b=${b}`)}. Das Ergebnis ist ${tx(`${m * m}-${b * b}=${m * m - b * b}`)}.`,
      });
    },
  },
};

export const times25Gen: Spec = {
  id: frGen('mental-times-25'),
  next: 'Genauso rechnest du mit 0,25 und 2,5, es verschiebt sich nur das Komma. Teilen durch 25 ist mal 4 und dann durch 100.',
  title: 'Mal 25 und mal 125',
  skills: SKILLS,
  modes: [...MODES],
  difficulties: ALL,
  provokes: [frBug('times-25-wrong-divisor')],
  strategy: [times25, evaluateMental],
  policy: mentalPolicy,
  makeCore(rng, d) {
    if (d >= 4) {
      const n = 8 * rng.int(2, 12);
      return { start: mul(num(125), num(n)), instruction: 'Rechne im Kopf – 125 ist 1000 durch 8.', targetForms: NUMBER, domain: NUMERIC };
    }
    const n = d <= 1 ? 4 * rng.int(3, 12) : d === 2 ? 4 * rng.int(13, 25) : 2 * rng.int(6, 49) + 1;
    return { start: rng.chance(0.5) ? mul(num(25), num(n)) : mul(num(n), num(25)), instruction: 'Rechne im Kopf – 25 ist 100 durch 4.', targetForms: NUMBER, domain: NUMERIC };
  },
  asks: {
    4(rng) {
      const n = 4 * rng.int(3, 25);
      const f = rng.pick([2.5, 0.25]);
      return askCore({
        instruction: `Rechne im Kopf: ${tx(`${dec(f)}\\cdot ${n}`)}`,
        find: [{ name: `${dec(f)}\\cdot ${n}`, value: f * n, wrong: [[25 * n, `Das ist 25 · ${n}. Das Komma fehlt noch.`], [f * n * 10, 'Das Komma sitzt eine Stelle zu weit rechts.'], [(f * n) / 10, 'Das Komma sitzt eine Stelle zu weit links.']] }],
        decimal: true,
        hints: [f === 2.5 ? '2,5 ist 10 durch 4.' : '0,25 ist ein Viertel.', f === 2.5 ? `Also ${tx(`${n}\\cdot 10:4`)}. Teile zuerst durch 4.` : `Also ${tx(`${n}:4`)}.`],
        solution: f === 2.5 ? `${tx(`${n}:4=${n / 4}`)}, mal 10 ist ${dec(f * n)}.` : `${tx(`${n}:4=${n / 4}`)}.`,
      });
    },
    5(rng) {
      const k = rng.pick([25, 25, 125]);
      const n = k === 25 ? rng.int(12, 88) : rng.int(6, 48);
      const parts = k === 25 ? 4 : 8;
      return askCore({
        instruction: `Welche Zahl gehört für ${tx('n')} hin? Rechne im Kopf. ${tx(`${k}\\cdot n=${k * n}`)}`,
        find: [{ name: 'n', value: n, wrong: [[(k * n * parts) / (k === 25 ? 1000 : 10_000), 'Beim Teilen durch 100 oder 1000 ist eine Stelle verrutscht.'], [n / parts, `Durch 100 teilen reicht nicht: Danach kommt noch mal ${parts}.`, frBug('times-25-wrong-divisor')]] }],
        check: `${k}\\cdot n=${k * n}`,
        hints: [`Rückwärts: Statt durch ${k} zu teilen, nimmst du mal ${parts} und teilst durch ${k === 25 ? 100 : 1000}.`, `${tx(`${k * n}\\cdot ${parts}=${k * n * parts}`)}.`],
        solution: `${tx(`${k * n}\\cdot ${parts}=${k * n * parts}`)}, durch ${k === 25 ? 100 : 1000} ist ${n}.`,
      });
    },
  },
};

export const timesNear100Gen: Spec = {
  id: frGen('mental-near-100'),
  next: 'So überschlägst du Preise: 7 Artikel zu 9,99 € sind 70 € minus 7 Cent, also 69,93 €.',
  title: 'Mal 99, 101, 999 …',
  skills: SKILLS,
  modes: [...MODES],
  difficulties: ALL,
  provokes: [frBug('near-100-wrong-sign')],
  strategy: [timesNear100, evaluateMental],
  policy: mentalPolicy,
  makeCore(rng, d) {
    const k = d <= 1 ? rng.pick([99, 101]) : d === 2 ? rng.pick([98, 102]) : rng.pick([999, 1001]);
    const n = k > 500 ? rng.int(12, 39) : rng.int(13, d <= 1 ? 59 : 89);
    return { start: mul(num(k), num(n)), instruction: 'Rechne im Kopf – über die runde Zahl daneben.', targetForms: NUMBER, domain: NUMERIC };
  },
  asks: {
    4(rng) {
      const [k, n] = [rng.pick([98, 99, 101, 102]), rng.int(12, 60)];
      const f = rng.pick([10, 100]);
      const value = (k * n) / f;
      return askCore({
        instruction: `Rechne im Kopf: ${tx(`${dec(k / f)}\\cdot ${n}`)}`,
        find: [{ name: `${dec(k / f)}\\cdot ${n}`, value, wrong: [[((200 - k) * n) / f, 'Der Ausgleich geht in die andere Richtung.', frBug('near-100-wrong-sign')], [k * n, 'Das Komma fehlt noch.'], [(100 * n) / f, 'Das ist erst die runde Zahl. Der Ausgleich fehlt noch.']] }],
        decimal: true,
        hints: [`${dec(k / f)} liegt ganz nah an ${100 / f}.`, `${tx(`${100 / f}\\cdot ${n}${k < 100 ? '-' : '+'}${dec(Math.abs(100 - k) / f)}\\cdot ${n}`)}.`],
        solution: `${tx(`${(100 * n) / f}${k < 100 ? '-' : '+'}${dec((Math.abs(100 - k) * n) / f)}=${dec(value)}`)}.`,
      });
    },
    5(rng) {
      const [k, n] = [rng.pick([99, 101]), rng.int(12, 88)];
      return askCore({
        instruction: `Welche Zahl gehört für ${tx('n')} hin? Rechne im Kopf. ${tx(`${k}\\cdot n=${k * n}`)}`,
        find: [{ name: 'n', value: n, wrong: [[n + 1, 'Knapp daneben, mach die Probe mit 100 · n.'], [n - 1, 'Knapp daneben, mach die Probe mit 100 · n.']] }],
        check: `${k}\\cdot n=${k * n}`,
        hints: [`${k} ist fast 100. Teile also zuerst ungefähr durch 100.`, `Ungefähr ${tx(`${k * n}:100\\approx ${dec((k * n) / 100)}`)}. ${k === 99 ? 'Die gesuchte Zahl ist etwas größer.' : 'Die gesuchte Zahl ist etwas kleiner.'}`],
        solution: `Probe: ${tx(`100\\cdot ${n}${k === 99 ? '-' : '+'}${n}=${k * n}`)}, also ${tx(`n=${n}`)}.`,
      });
    },
  },
};

export const percentSwapGen: Spec = {
  id: frGen('mental-percent-swap'),
  next: 'Such dir immer die bequemere Richtung aus. 16 % von 25 sind ein Viertel von 16, also 4. Das hilft bei Rabatt, Trinkgeld und Ausschuss.',
  title: 'Prozent tauschen',
  skills: SKILLS,
  modes: [...MODES],
  difficulties: ALL,
  provokes: [],
  strategy: [percentSwap, evaluateMental],
  policy: mentalPolicy,
  makeCore(rng, d) {
    const G = d <= 1 ? 50 : d === 2 ? rng.pick([25, 20]) : rng.pick([25, 200, 50]);
    const steps: Record<number, number> = { 50: 2, 25: 4, 20: 5, 200: 1 };
    const p = steps[G]! * (d <= 1 ? rng.int(1, 24) : d === 2 ? rng.int(2, 14) : rng.int(15, 34));
    if ([10, 20, 25, 50, 100, 200].includes(p)) return percentSwapGen.makeCore(rng, d, 'scratchpad');
    return {
      start: mul(div(num(p), num(100)), num(G)),
      instruction: `Berechne ${p} % von ${G} im Kopf – tausche Prozentsatz und Grundwert.`,
      targetForms: NUMBER,
      domain: NUMERIC,
    };
  },
  asks: {
    4(rng) {
      const G = rng.pick([50, 25, 20, 5]);
      const p = rng.int(6, 88) + (rng.chance(0.5) ? 0.4 : 0.8);
      const value = (p * G) / 100;
      const part = { 50: 'die Hälfte', 25: 'ein Viertel', 20: 'ein Fünftel', 5: 'ein Zwanzigstel' }[G as 50 | 25 | 20 | 5];
      return askCore({
        instruction: `Wie viel sind ${tx(`${dec(p)}\\,\\%`)} von ${G}? Rechne im Kopf.`,
        find: [{ name: '\\text{Wert}', value, wrong: [[value * 10, 'Das Komma sitzt eine Stelle zu weit rechts.'], [value / 10, 'Das Komma sitzt eine Stelle zu weit links.']] }],
        decimal: true,
        hints: ['Tausche: a % von b ist dasselbe wie b % von a.', `${G} % von ${tx(dec(p))} sind ${part}.`],
        solution: `${G} % von ${tx(dec(p))} sind ${part} davon, also ${tx(dec(value))}.`,
      });
    },
    5(rng) {
      const G = rng.pick([20, 25, 50, 200, 400]);
      const part = rng.int(3, 24);
      const p = (100 * part) / G;
      if (!Number.isInteger(p) || p === part) return percentSwapGen.asks![5]!(rng);
      return askCore({
        instruction: `${p} % von welcher Zahl sind ${part}? Finde sie im Kopf.`,
        find: [{ name: 'n', value: G, wrong: [[(p * part) / 100, 'Du hast den Prozentwert ausgerechnet. Gesucht ist die ganze Zahl, also 100 %.'], [G / 10, 'Eine Stelle verrutscht, mach die Probe.'], [G * 10, 'Eine Stelle verrutscht, mach die Probe.']] }],
        check: `\\frac{${p}}{100}\\cdot n=${part}`,
        hints: [`${p} % sind ${part}. Wie viel sind dann 100 %?`, `Teile durch ${p} und nimm mal 100: ${tx(`\\frac{${part}\\cdot 100}{${p}}`)}.`],
        solution: `${tx(`\\frac{${part}\\cdot 100}{${p}}=${G}`)}. Probe: ${p} % von ${G} sind ${part}.`,
      });
    },
  },
};

export const MENTAL_GENERATORS: readonly Spec[] = [squareFiveGen, nearSquareGen, conjugateGen, times25Gen, timesNear100Gen, percentSwapGen];

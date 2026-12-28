/** Koeffizientensumme 0: x = 1 sofort hinschreiben, die zweite Lösung über das Produkt. */
import { askCore, lead, signed, tn, tx } from '@core/learning/generator/ask';
import { choiceCore, shuffle } from '@core/learning/generator/choice';
import type { Rng } from '@core/learning/types';
import { rat } from '@core/math/rational';
import { eqGen, eqSkill } from '../ids';
import type { Spec } from './common';

const VALUES = { modes: ['scratchpad'], strategy: [] } as const;
const SKILLS = [eqSkill('sum-zero')];
/** a·x² + b·x + c, auch mit fehlenden Gliedern; vorne höchster Grad. */
export const polyTex = (cs: readonly number[]): string => cs.map((c, i) => { const k = cs.length - 1 - i; const rest = k === 0 ? '' : k === 1 ? 'x' : `x^${k}`; return c === 0 ? '' : i === 0 ? lead(c, rest) : rest ? signed(c, rest) : signed(c); }).join('');
const sumTex = (cs: readonly number[]): string => `${cs.map((c, i) => (i ? signed(c) || '+0' : String(c))).join('')}=${cs.reduce((a, b) => a + b, 0)}`;
const nz = (rng: Rng, lo: number, hi: number): number => { for (;;) { const n = rng.int(lo, hi); if (n) return n; } };
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));

export const sumZeroRootsGen: Spec = {
  id: eqGen('sum-zero-roots'),
  title: 'Lösungen sofort hinschreiben',
  skills: SKILLS,
  difficulties: [1, 2, 3, 4, 5],
  provokes: [],
  ...VALUES,
  next: 'Mit den zwei Lösungen hast du auch die Klammern: Aus den Lösungen 1 und 4 wird (x − 1)(x − 4). Bei einer Gleichung dritten Grades nimmst du die 1 als erste Nullstelle und teilst mit Horner weiter.',
  makeCore(rng, d) {
    if (d === 5) {
      const [a, c] = [rng.int(1, 6), nz(rng, -9, 9)];
      const b = -a - c;
      return askCore({
        instruction: `Für welchen Wert von ${tx('k')} hat ${tx(`${lead(a, 'x^2')}+k\\cdot x${signed(c)}=0`)} die Lösung ${tx('x=1')}?`,
        find: [{ name: 'k', value: b, wrong: [[-b, 'Das Vorzeichen ist vertauscht: Alle drei Zahlen zusammen müssen 0 ergeben.'], [c - a, 'Setz x = 1 ein und lös nach k auf.']] }],
        check: `${a}+k${signed(c)}=0`,
        hints: ['Setz 1 für x ein. Dann bleiben nur noch die Zahlen übrig.', `${tx(`${a}+k${signed(c)}=0`)}.`],
        solution: `Die drei Zahlen müssen zusammen 0 ergeben: ${tx(`k=${b}`)}.`,
      });
    }
    const minus = d === 4;
    const [a, c] = (() => { for (;;) { const [x, y] = [d === 1 ? 1 : d === 2 ? rng.int(2, 6) : rng.int(2, 9), d === 2 ? rng.int(2, 6) * rng.int(2, 6) : nz(rng, -12, 12)]; if (y === x || (d === 3 && (y % x === 0 || gcd(x, y) > 1)) || (d === 1 && Math.abs(y) < 2) || (d === 2 && y % x !== 0) || (minus && y === x)) continue; return [x, y]; } })();
    const b = minus ? a + c : -(a + c);
    const cs = [a, b, c];
    const first = minus ? -1 : 1;
    const second = rat(minus ? -c : c, a);
    const why = minus ? `${tx(`${a}-(${b})${signed(c)}=0`)}, also ist ${tx('x=-1')} eine Lösung` : `${tx(sumTex(cs))}, also ist ${tx('x=1')} eine Lösung`;
    return askCore({
      instruction: `Eine Lösung siehst du, ohne zu rechnen: ${tx(`${polyTex(cs)}=0`)}. Wie heißt sie (${tx('u')}), und wie heißt die andere (${tx('v')})?`,
      find: [
        { name: 'u', value: first, wrong: [[-first, minus ? 'Bei x = 1 kommt nicht 0 heraus. Wechsle bei der mittleren Zahl das Vorzeichen, dann passt es.' : 'Setz die Zahl ein. Bei 1 bleiben nur die Vorzahlen übrig, und die ergeben zusammen 0.'], [second, 'Das ist die andere Lösung. Hier ist die gefragt, die du sofort siehst.']] },
        { name: 'v', value: second, wrong: [[rat(-second.num, second.den), 'Das Vorzeichen stimmt nicht: Beide Lösungen malgenommen ergeben die letzte Zahl durch die erste.'], [c, 'Teil noch durch die Zahl vor x².']] },
      ],
      hints: [minus ? 'Zähl erste und letzte Zahl zusammen. Kommt die mittlere heraus, ist −1 eine Lösung.' : 'Zähl die drei Vorzahlen zusammen. Kommt 0 heraus, ist 1 eine Lösung.', `Beide Lösungen malgenommen ergeben ${tx(`\\frac{${c}}{${a}}`)}.`],
      solution: `${why}. Die andere ist ${tx(`${tn(rat(c, a))}:(${first})=${tn(second)}`)}.`,
    });
  },
};

export const sumZeroSpotGen: Spec = {
  id: eqGen('sum-zero-spot'),
  title: 'Wo steckt die 1 als Lösung?',
  skills: SKILLS,
  difficulties: [1, 2, 3, 4],
  provokes: [],
  ...VALUES,
  next: 'Mach diesen Blick vor jeder pq-Formel. Er dauert drei Sekunden, und wenn er klappt, sparst du dir die ganze Wurzelrechnung.',
  makeCore(rng, d) {
    const n = d === 4 ? 4 : 3;
    const R = d === 1 ? 6 : 9;
    const sum = (cs: readonly number[]): number => cs.reduce((a, b) => a + b, 0);
    const make = (zero: boolean): number[] => {
      for (;;) {
        const cs = [d <= 2 ? 1 : rng.int(1, 5), ...Array.from({ length: n - 2 }, () => nz(rng, -R, R)), 0];
        cs[n - 1] = -sum(cs) + (zero ? 0 : rng.pick([-3, -2, -1, 1, 2, 3]));
        if (cs[n - 1] !== 0 && Math.abs(cs[n - 1]!) <= 20) return cs;
      }
    };
    const right = make(true);
    const wrong = [make(false), make(false), make(false)];
    return choiceCore({
      instruction: 'Vier Gleichungen, und du hast nur ein paar Sekunden.',
      question: `Welche hat die Lösung ${tx('x=1')}?`,
      options: shuffle(rng, [right, ...wrong].map((cs) => ({ text: tx(`${polyTex(cs)}=0`), correct: cs === right, feedback: cs === right ? `Richtig: ${tx(sumTex(cs))}.` : `Bei ${tx('x=1')} kommt ${sum(cs)} heraus, nicht 0: ${tx(sumTex(cs))}.` }))),
      explanation: 'Setzt du 1 ein, wird jede Potenz von x zu 1. Übrig bleibt die Summe der Vorzahlen. Ist sie 0, ist 1 eine Lösung.',
    });
  },
};
export const SUM_ZERO_GENERATORS: readonly Spec[] = [sumZeroRootsGen, sumZeroSpotGen];

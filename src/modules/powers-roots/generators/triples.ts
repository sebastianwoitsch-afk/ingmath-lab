/** Pythagoras-Zahlen: ganze Seitenlängen im rechtwinkligen Dreieck erkennen. */
import { askCore, dec, tx } from '@core/learning/generator/ask';
import { choiceCore, shuffle } from '@core/learning/generator/choice';
import type { Rng } from '@core/learning/types';
import { bugPatternId } from '@core/ids';
import { prSkill } from '../ids';
import { gid, type Spec } from './common';

type T = readonly [number, number, number];
export const TRIPLES: readonly T[] = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]];
const SPLIT = bugPatternId('core', 'root-of-sum');
const base = { modes: ['scratchpad'], strategy: [] } as const;
const pick = (rng: Rng, kLo: number, kHi: number): { t: T; k: number; a: number; b: number; c: number } => {
  const t = rng.pick(TRIPLES);
  const k = rng.int(kLo, t[2] > 13 ? Math.min(kHi, 4) : kHi);
  const [a, b] = shuffle(rng, [t[0] * k, t[1] * k]) as [number, number];
  return { t, k, a, b, c: t[2] * k };
};
const name = (t: T): string => t.join('-');

export const tripleSideGen: Spec = {
  id: gid('triple-side'),
  title: 'Dritte Seite im Kopf',
  skills: [prSkill('pythagoras')],
  difficulties: [1, 2, 3, 4, 5],
  provokes: [SPLIT],
  ...base,
  makeCore(rng, d) {
    const { t, k, a, b, c } = pick(rng, d <= 1 ? 1 : 2, d <= 1 ? 2 : 10);
    const times = k === 1 ? `Das ist das Muster ${name(t)}` : `Das ist ${name(t)}, alles mal ${k}`;
    if (d === 5) {
      const [w, h] = [a, b];
      return askCore({
        instruction: `Ein rechteckiges Blech ist ${w} cm breit. Von Ecke zu Ecke misst es ${c} cm. Wie hoch ist es, und wie groß ist seine Fläche in cm²?`,
        find: [
          { name: '\\text{Höhe}', value: h, wrong: [[c - w, 'Abziehen musst du die Quadrate, nicht die Längen.', SPLIT]] },
          { name: '\\text{Fläche}', value: w * h, wrong: [[w * c, 'Für die Fläche brauchst du die Höhe, nicht die Diagonale.'], [(w * h) / 2, 'Das ist nur das halbe Rechteck.']] },
        ],
        hints: ['Breite, Höhe und Diagonale bilden ein rechtwinkliges Dreieck. Die Diagonale ist die längste Seite.', `${times}.`],
        solution: `${times}. Die Höhe ist ${h} cm, die Fläche ${tx(`${w}\\cdot ${h}=${w * h}`)} cm².`,
        next: `Mit Breite und Höhe kennst du das ganze Blech. Der Rand ist ${tx(`2\\cdot ${w}+2\\cdot ${h}=${2 * (w + h)}`)} cm lang, zum Beispiel für eine Schweißnaht außen herum.`,
      });
    }
    if (d === 3) {
      const story = rng.pick([`Eine ${c} m lange Schräge führt ${a} m in die Höhe. Wie weit reicht sie waagerecht?`, `Ein rechtwinkliges Dreieck hat die längste Seite ${c} und eine kurze Seite ${a}. Wie lang ist die andere?`]);
      return askCore({
        instruction: story,
        find: [{ name: '\\text{Länge}', value: b, wrong: [[c - a, 'Abziehen musst du die Quadrate, nicht die Längen.', SPLIT], [c * c - a * a, 'Das ist erst das Quadrat. Zieh noch die Wurzel.']] }],
        hints: ['Die längste Seite steht schon da. Such das Zahlenmuster, in das beide Zahlen passen.', `${times}.`],
        solution: `${times}, also ${b}. Probe: ${tx(`${a}^2+${b}^2=${a * a + b * b}=${c}^2`)}.`,
        next: `Jetzt kennst du alle drei Seiten. Daraus folgen die Fläche des Dreiecks, ${tx(`${a}\\cdot ${b}:2=${(a * b) / 2}`)}, und der Umfang, ${tx(`${a}+${b}+${c}=${a + b + c}`)}.`,
      });
    }
    const s = d === 4 ? 10 : 1;
    const [A, B, C] = [a / s, b / s, c / s];
    const [q, unit] = rng.pick([[`Eine Rampe geht ${dec(Math.min(A, B))} m hoch und ${dec(Math.max(A, B))} m weit. Wie lang ist sie?`, 'm'], [`Zwei Kräfte stehen senkrecht aufeinander: ${dec(A)} kN und ${dec(B)} kN. Wie groß ist die Gesamtkraft in kN?`, 'kN'], [`Ein rechtwinkliges Dreieck hat die kurzen Seiten ${dec(A)} cm und ${dec(B)} cm. Wie lang ist die längste Seite?`, 'cm']] as const);
    return askCore({
      decimal: true,
      instruction: q,
      find: [{ name: '\\text{Ergebnis}', value: C, wrong: [[A + B, 'Die Längen selbst darfst du nicht zusammenzählen, nur ihre Quadrate. Schräg ist kürzer.', SPLIT], [C * C, 'Das ist erst das Quadrat. Zieh noch die Wurzel.'], ...(s > 1 ? [[c, 'Das Komma fehlt noch.'] as const] : [])] }],
      hints: [s > 1 ? 'Lass das Komma erst weg und such das Zahlenmuster.' : 'Lassen sich beide Zahlen durch dieselbe Zahl teilen? Dann siehst du das Muster.', `${times}${s > 1 ? ', danach das Komma setzen' : ''}.`],
      solution: `${times}. Das Ergebnis ist ${dec(C)} ${unit}.`,
      next: unit === 'kN' ? `Beide Kräfte wirken zusammen wie eine einzige mit ${dec(C)} kN. Danach fragst du meist nach ihrer Richtung. Für den Winkel zur zweiten Kraft gilt ${tx(`\\tan\\alpha=\\frac{${a}}{${b}}`)}.` : unit === 'm' ? `So viel Material brauchst du für die Schräge. Die Steigung liest du aus den kurzen Seiten ab: ${tx(`\\frac{${Math.min(a, b)}}{${Math.max(a, b)}}`)}, das sind rund ${Math.round((100 * Math.min(a, b)) / Math.max(a, b))} %.` : `Jetzt kennst du alle drei Seiten. Die Fläche des Dreiecks ist ${tx(`${dec(A)}\\cdot ${dec(B)}:2=${dec((A * B) / 2)}`)} cm².`,
    });
  },
};

export const tripleCheckGen: Spec = {
  id: gid('triple-check'),
  title: 'Rechter Winkel oder nicht?',
  skills: [prSkill('pythagoras')],
  difficulties: [2, 4],
  provokes: [],
  ...base,
  makeCore(rng, d) {
    const { t, k, a, b, c } = pick(rng, d <= 2 ? 1 : 3, d <= 2 ? 3 : 10);
    const [lo, hi] = [Math.min(a, b), Math.max(a, b)];
    const near: T[] = shuffle(rng, [[lo, hi, c + 1], [lo + 1, hi, c], [lo, hi - 1, c], [lo, hi, lo + hi]] as T[]).filter(([x, y, z]) => x * x + y * y !== z * z && x < y && y < z).slice(0, 2);
    const text = (s: T) => `${s[0]} cm, ${s[1]} cm, ${s[2]} cm`;
    return choiceCore({
      instruction: 'Ein Rahmen soll genau rechtwinklig werden. Zur Kontrolle misst du zwei Seiten und die Diagonale.',
      question: 'Bei welchen Maßen stimmt der rechte Winkel?',
      options: shuffle(rng, [
        { text: text([lo, hi, c]), correct: true, feedback: `Richtig. ${k === 1 ? `Das ist das Muster ${name(t)}` : `Das ist ${name(t)}, alles mal ${k}`}.` },
        ...near.map((s) => ({ text: text(s), correct: false, feedback: `Rechne nach: ${s[0]}² + ${s[1]}² ist ${s[0] ** 2 + s[1] ** 2}, aber ${s[2]}² ist ${s[2] ** 2}.` })),
      ]),
      explanation: `Teile alle drei Zahlen durch dieselbe Zahl. Kommt ${name(t)} heraus, ist der Winkel genau rechtwinklig. So prüfen Handwerker mit 3, 4 und 5 Metern eine Ecke.`,
      next: 'Passt die Diagonale, kannst du weiterbauen. Ist sie zu lang, steht der Winkel zu weit offen. Ist sie zu kurz, ist er zu eng. Dann schiebst du eine Ecke, bis das Maß stimmt.',
    });
  },
};

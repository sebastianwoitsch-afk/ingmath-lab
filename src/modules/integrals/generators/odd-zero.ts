/** Symmetrischer Bereich: ungerade Hochzahlen fallen weg, gerade zählen doppelt. */
import { askCore } from '@core/learning/generator/ask';
import { choiceCore, shuffle } from '@core/learning/generator/choice';
import { itGen, itSkill } from '../ids';
import { m, nz, poly, polyArea, rat60, type Spec, tex, VALUES } from './common';

const SKILLS = [itSkill('odd-zero')];
const NEXT = 'Schau bei jedem Integral zuerst auf die Grenzen. Sind sie gleich weit links und rechts von 0, streichst du alles Ungerade und rechnest nur noch von 0 bis zur oberen Grenze, mal 2. Bei Schwingungen fällt so oft die halbe Rechnung weg.';
const int = (a: number, f: string): string => `\\int_{-${a}}^{${a}}${f}\\,dx`;
/** Term mit mehreren Gliedern in Klammern. */
const body = (cs: readonly number[]): string => { const s = poly(cs); return /.[+-]/.test(s) ? `\\left(${s}\\right)` : s; };

export const oddZeroValueGen: Spec = {
  id: itGen('odd-zero-value'),
  title: 'Nur die geraden Hochzahlen zählen',
  skills: SKILLS,
  difficulties: [1, 2, 3, 4, 5],
  provokes: [],
  ...VALUES,
  next: NEXT,
  makeCore(rng, d) {
    const a = d <= 2 ? rng.int(1, 5) : rng.int(1, 3);
    if (d === 5) {
      const [k, c] = [rng.int(1, 5), nz(rng, -9, 9)];
      const I = 2 * k * a ** 3;
      return askCore({
        instruction: `Für welchen Wert von ${m('q')} gilt ${m(`\\int_{-${a}}^{${a}}\\left(q\\cdot x^2${c < 0 ? '-' : '+'}${Math.abs(c) === 1 ? '' : Math.abs(c)}x\\right)dx=${I}`)}?`,
        find: [{ name: 'q', value: 3 * k, wrong: [[k, 'Beim Integrieren von x² kommt noch der Faktor ein Drittel dazu.'], [6 * k, 'Beide Hälften zählen. Von 0 bis zur Grenze ist es nur die Hälfte.']] }],
        hints: ['Das Glied mit x fällt weg. Es bleibt nur das mit x².', `${m(`2\\cdot q\\cdot\\frac{${a}^3}{3}=${I}`)}.`],
        solution: `Das ungerade Glied ergibt 0. Aus ${m(`\\frac{${2 * a ** 3}}{3}\\cdot q=${I}`)} folgt ${m(`q=${3 * k}`)}.`,
      });
    }
    const c0 = d === 3 ? 0 : nz(rng, 1, 9);
    const c2 = d === 1 ? 0 : 3 * nz(rng, -3, 3);
    const cs = d === 1 ? [nz(rng, -9, 9), c0] : d === 2 ? [nz(rng, -5, 5), 0, nz(rng, -9, 9), c0] : d === 3 ? [nz(rng, -5, 5), c2, nz(rng, -9, 9), 0] : [nz(rng, -3, 3), 0, nz(rng, -9, 9), c2, nz(rng, -9, 9), c0];
    const even = cs.map((c, i) => ((cs.length - 1 - i) % 2 ? 0 : c));
    const flip = cs.map((c, i) => ((cs.length - 1 - i) % 2 ? Math.abs(c) : c));
    const half = polyArea(even, 0, a);
    const v = polyArea(cs, -a, a);
    return askCore({
      instruction: `Rechne im Kopf: ${m(int(a, body(cs)))}. Streich zuerst alles, was sich aufhebt.`,
      find: [{ name: '\\text{Integral}', value: rat60(v), wrong: [[rat60(half), 'Das ist nur die rechte Hälfte. Die linke ist genauso groß und kommt dazu.'], [rat60(polyArea(cs, 0, a)), 'Rechne den ganzen Bereich, auch links von 0.'], [rat60(2 * polyArea(flip, 0, a)), 'Die ungeraden Hochzahlen heben sich links und rechts auf. Sie zählen nicht mit.']] }],
      hints: ['Ungerade Hochzahl: Links und rechts von 0 ist es gleich viel, aber mit verschiedenem Vorzeichen.', `Übrig bleibt ${m(`2\\cdot\\int_0^{${a}}${body(even)}\\,dx`)}.`],
      solution: `Übrig bleibt ${m(poly(even))}. Von 0 bis ${a} sind das ${m(tex(half))}, doppelt genommen ${m(tex(v))}.`,
    });
  },
};

/** Funktionen mit bekannter Symmetrie. */
export const SPOT: Readonly<Record<'odd' | 'even' | 'none', readonly string[]>> = {
  odd: ['x^3-4x', 'x^5+2x', 'x\\cdot\\cos x', '\\sin x', 'x^2\\cdot\\sin x', 'x\\cdot e^{x^2}', 'x^3\\cdot\\cos x'],
  even: ['x^2', 'x^4+x^2', '\\cos x', 'x\\cdot\\sin x', 'x^2+3', 'e^{x^2}'],
  none: ['x^3+1', 'e^x', '(x+1)^2', 'x^2+x', 'x^3+x^2'],
};
export const oddZeroSpotGen: Spec = {
  id: itGen('odd-zero-spot'),
  title: 'Welches Integral ist sofort 0?',
  skills: SKILLS,
  difficulties: [1, 3, 4],
  provokes: [],
  ...VALUES,
  next: NEXT,
  makeCore(rng, d) {
    const a = rng.pick([1, 2, 3]);
    const simple = (xs: readonly string[]) => xs.filter((x) => !/cos|sin|e\^/.test(x));
    const from = (k: 'odd' | 'even' | 'none') => rng.pick(d === 1 ? simple(SPOT[k]) : d === 4 ? SPOT[k].filter((x) => k === 'none' || /cos|sin|e\^/.test(x)) : SPOT[k]);
    const right = from('odd');
    const [e, n, o] = [from('even'), from('none'), d === 1 ? 'x^3' : from('odd')];
    const wrap = (f: string) => (/^[^(]*[+-]/.test(f.replace(/\{[^}]*\}/g, '')) ? `\\left(${f}\\right)` : f);
    return choiceCore({
      instruction: 'Zwei Dinge musst du prüfen: die Grenzen und die Funktion.',
      question: 'Welches Integral ist 0, ohne dass du rechnest?',
      options: shuffle(rng, [
        { text: m(int(a, wrap(right))), correct: true, feedback: 'Richtig. Links kommt genau das Gegenteil von rechts heraus.' },
        { text: m(int(a, wrap(e))), correct: false, feedback: `Setz ${m('-x')} ein: Es kommt dasselbe heraus. Beide Hälften sind gleich groß und verdoppeln sich.` },
        { text: m(int(a, wrap(n))), correct: false, feedback: `Setz ${m('-x')} ein: Es kommt weder dasselbe noch das Gegenteil heraus. Hier hebt sich nicht alles auf.` },
        { text: m(`\\int_0^{${a}}${wrap(o)}\\,dx`), correct: false, feedback: 'Die Funktion passt, aber der Bereich fängt erst bei 0 an. Es fehlt die Hälfte, die ausgleicht.' },
      ]),
      explanation: `Die Grenzen liegen gleich weit links und rechts von 0, und die Funktion erfüllt ${m('f(-x)=-f(x)')}. Dann heben sich beide Hälften auf.`,
    });
  },
};
export const ODD_ZERO_GENERATORS: readonly Spec[] = [oddZeroValueGen, oddZeroSpotGen];

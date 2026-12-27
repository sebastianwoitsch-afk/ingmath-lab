/** Tangente und Normale, Regel von de l’Hospital. */
import { askCore } from '@core/learning/generator/ask';
import { choiceCore, shuffle } from '@core/learning/generator/choice';
import { dfBug, dfGen, dfSkill } from '../ids';
import { ALL, evalPoly, frac, lead, m, nz, par, poly, polyPrime, q, signed, type Spec, VALUES } from './common';

const VAL = dfBug('value-as-slope');
const NORM = dfBug('normal-slope');
const HQ = dfBug('hospital-quotient');
const HU = dfBug('hospital-unchecked');

const line = (k: number, b: number): string => poly([k, b]);

export const tangentGen: Spec = {
  id: dfGen('tangent-line'),
  title: 'Tangente aufstellen',
  skills: [dfSkill('tangent')],
  difficulties: ALL,
  provokes: [VAL],
  ...VALUES,
  makeCore(rng, d) {
    if (d === 5) {
      const [a, x0] = [rng.pick([1, 2, -1]), nz(rng, -4, 4)];
      const [b, c] = [nz(rng, -6, 6), rng.int(-6, 6)];
      const s = 2 * a * x0 + b;
      const f = [a, b, c];
      const y = evalPoly(f, x0);
      return askCore({
        instruction: `Welche Tangente an ${m(`f(x)=${poly(f)}`)} ist parallel zur Geraden ${m(`y=${s === 0 ? '5' : line(s, rng.pick([20, 25, 30]))}`)}? Gib die Berührstelle und den Abschnitt b in ${m('y=mx+b')} an.`,
        find: [
          { name: 'x', value: x0, wrong: [[s, 'Das ist die Steigung. Gesucht ist die Stelle, an der f diese Steigung hat.', VAL]] },
          { name: 'b', value: y - s * x0, wrong: [[y, 'Das ist die Höhe des Berührpunkts. Geh von dort zur y-Achse zurück.']] },
        ],
        hints: ['Parallel heißt gleiche Steigung. Setz also die Ableitung gleich dieser Steigung.', `${m(`${poly(polyPrime(f))}=${s}`)} ergibt ${m(`x=${x0}`)}.`],
        solution: `Berührpunkt ${m(`(${x0}\\mid ${y})`)}, also ${m(`b=${y}-${par(s)}\\cdot ${par(x0)}=${y - s * x0}`)}.`,
      });
    }
    const f = d === 1 ? [1, 0, 0] : d === 2 ? [1, 0, nz(rng, -9, 9)] : d === 3 ? [rng.pick([1, 2, 3, -1, -2]), nz(rng, -6, 6), rng.int(-9, 9)] : [1, nz(rng, -3, 3), nz(rng, -5, 5), rng.int(-5, 5)];
    const x0 = d === 1 ? nz(rng, -12, 12) : nz(rng, -4, 4);
    const [y, s] = [evalPoly(f, x0), evalPoly(polyPrime(f), x0)];
    return askCore({
      instruction: `Wie heißt die Tangente ${m('y=mx+b')} an ${m(`f(x)=${poly(f)}`)} bei ${m(`x=${x0}`)}?`,
      find: [
        { name: 'm', value: s, wrong: [[y, 'Das ist die Höhe des Punkts. Die Steigung kommt aus der Ableitung.', VAL]] },
        { name: 'b', value: y - s * x0, wrong: [[y, 'So hoch ist der Berührpunkt. Auf der y-Achse liegt die Gerade woanders.'], [y + s * x0, 'Achte auf das Vorzeichen: b ist Höhe minus Steigung mal Stelle.']] },
      ],
      hints: ['Erst die Steigung aus der Ableitung, dann die Höhe des Punkts. Mit beidem findest du b.', `${m(`f'(x)=${poly(polyPrime(f))}`)} und ${m(`f(${x0})=${y}`)}.`],
      solution: `${m(`m=${s}`)}, und ${m(`b=${y}-${par(s)}\\cdot ${par(x0)}=${y - s * x0}`)}. Die Tangente ist ${m(`y=${line(s, y - s * x0)}`)}.`,
    });
  },
};
export const normalGen: Spec = {
  id: dfGen('normal-line'),
  title: 'Normale aufstellen',
  skills: [dfSkill('tangent')],
  difficulties: [2, 3, 4],
  provokes: [NORM],
  ...VALUES,
  makeCore(rng, d) {
    if (d === 2) {
      const [a, b] = [nz(rng, -9, 9), rng.int(1, 5)];
      const s = q(a, b);
      return askCore({
        instruction: `Die Tangente hat die Steigung ${m(frac(a, b))}. Welche Steigung hat die Normale, also die Gerade senkrecht dazu?`,
        find: [{ name: 'm_n', value: q(-s.den, s.num), wrong: [[q(-a, b), 'Das Vorzeichen stimmt, jetzt noch den Kehrwert nehmen.', NORM], [q(b, a), 'Der Kehrwert stimmt, jetzt noch das Vorzeichen drehen.', NORM]] }],
        hints: ['Senkrecht heißt: Kehrwert und Vorzeichen drehen.', 'Probe: Beide Steigungen malgenommen ergeben −1.'],
        solution: `${m(`m_n=${frac(-s.den, s.num)}`)}.`,
      });
    }
    const f = d === 3 ? [1, 0, nz(rng, -6, 6)] : [rng.pick([1, 2, -1]), nz(rng, -5, 5), rng.int(-5, 5)];
    const x0 = nz(rng, -4, 4);
    const [y, s] = [evalPoly(f, x0), evalPoly(polyPrime(f), x0)];
    if (!s) return normalGen.makeCore(rng, d, 'scratchpad');
    return askCore({
      instruction: `Wie heißt die Normale ${m('y=mx+b')} an ${m(`f(x)=${poly(f)}`)} bei ${m(`x=${x0}`)}? Sie steht senkrecht auf der Tangente.`,
      find: [
        { name: 'm', value: q(-1, s), wrong: [[-s, 'Nimm auch den Kehrwert, nicht nur das andere Vorzeichen.', NORM], [s, 'Das ist die Steigung der Tangente.'], [q(1, s), 'Dreh noch das Vorzeichen.', NORM]] },
        { name: 'b', value: q(y * s + x0, s), wrong: [[y - s * x0, 'Das gehört zur Tangente. Rechne mit der Steigung der Normalen.']] },
      ],
      hints: [`Die Tangente hat dort die Steigung ${s}.`, `Die Normale geht durch ${m(`(${x0}\\mid ${y})`)} und hat die Steigung ${m(frac(-1, s))}.`],
      solution: `${m(`m=${frac(-1, s)}`)} und ${m(`b=${y}-\\left(${frac(-1, s)}\\right)\\cdot ${par(x0)}=${frac(y * s + x0, s)}`)}.`,
    });
  },
};
export const linearizeGen: Spec = {
  id: dfGen('tangent-approx'),
  title: 'Mit der Tangente schätzen',
  skills: [dfSkill('tangent')],
  difficulties: [3, 5],
  provokes: [VAL],
  ...VALUES,
  makeCore(rng, d) {
    const r = rng.int(2, 12);
    const h = d === 3 ? rng.pick([1, 2, 3, -1, -2]) : nz(rng, -6, 6);
    if (d === 3) {
      const x = r * r;
      return askCore({
        instruction: `Nah am Berührpunkt liegt die Tangente fast auf der Kurve. Schätz damit ${m(`\\sqrt{${x + h}}`)}: Geh von ${m(`\\sqrt{${x}}=${r}`)} aus und nimm die Steigung von ${m('\\sqrt{x}')} dort. Gib einen Bruch an.`,
        find: [{ name: `\\sqrt{${x + h}}\\approx`, value: q(2 * r * r + h, 2 * r), wrong: [[r + h, `Die Steigung ist nicht 1, sondern ${m(`\\frac{1}{${2 * r}}`)}.`], [q(h, 2 * r), `Das ist nur die Änderung. Zähl sie zu ${r} dazu.`]] }],
        hints: [`Steigung bei ${x}: ${m(`\\frac{1}{2\\cdot ${r}}`)}.`, `${m(`${r}+\\frac{1}{${2 * r}}\\cdot ${par(h)}`)}.`],
        solution: `${m(`${r}${h < 0 ? '-' : '+'}${`\\frac{${Math.abs(h)}}{${2 * r}}`}=${frac(2 * r * r + h, 2 * r)}`)}. Genauer sind es ${Math.sqrt(x + h).toFixed(3).replace('.', ',')}.`,
      });
    }
    const t = h / 100;
    const v = r * r + 2 * r * t;
    return askCore({
      instruction: `Ein Quadrat soll ${r} cm Seitenlänge haben, ist aber ${m(String(Math.abs(t)).replace('.', '{,}'))} cm ${h < 0 ? 'kürzer' : 'länger'} geraten. Schätz mit der Tangente an ${m('A=x^2')}: Um wie viel cm² weicht die Fläche ungefähr ab? Mit Vorzeichen.`,
      find: [{ name: '\\Delta A', value: q(2 * r * h, 100), wrong: [[q(Math.round(v * 100), 100), 'Das ist die ganze Fläche. Gefragt ist nur die Abweichung.'], [q(h * r * r, 100), 'Die Steigung ist 2x, nicht x².', VAL]] }],
      decimal: true,
      hints: [`Die Fläche ändert sich ungefähr um Steigung mal Abweichung. Die Steigung von x² bei ${r} ist ${2 * r}.`, `${m(`${2 * r}\\cdot ${par(h)}`)} Hundertstel.`],
      solution: `${m(`${2 * r}\\cdot ${h < 0 ? `(${String(t).replace('.', '{,}')})` : String(t).replace('.', '{,}')}=${String((2 * r * h) / 100).replace('.', '{,}')}`)} cm².`,
    });
  },
};

export const hospitalGen: Spec = {
  id: dfGen('hospital-limit'),
  title: 'Grenzwerte mit de l’Hospital',
  skills: [dfSkill('hospital')],
  difficulties: ALL,
  provokes: [dfBug('inner-missing')],
  ...VALUES,
  makeCore(rng, d) {
    const [a, b] = [rng.int(2, 9), rng.int(2, 9)];
    const ask = (u: string, v: string, at: string, L: { num: number; den: number }, h: string, sol: string, bad: readonly (readonly [number | { num: number; den: number }, string, typeof HQ?])[] = []) =>
      askCore({
        instruction: `Bestimme ${m(`\\lim_{x\\to ${at}}\\frac{${u}}{${v}}`)}.`,
        find: [{ name: '\\text{Grenzwert}', value: L, wrong: [...bad, [0, 'Oben kommt 0 heraus, unten aber auch. 0/0 kann alles sein.']] }],
        hints: [`Setz zuerst ${at === '\\infty' ? 'in Gedanken eine riesige Zahl' : at} ein. Kommt ${at === '\\infty' ? '∞/∞' : '0/0'} heraus, leitest du Zähler und Nenner getrennt ab.`, h],
        solution: sol,
      });
    if (d === 1) {
      const [u, du] = rng.pick([[`\\sin(${a}x)`, `${a}\\cos(${a}x)`], [`e^{${a}x}-1`, `${a}e^{${a}x}`]] as const);
      return ask(u, b === 9 ? 'x' : `${b}x`, '0', q(a, b === 9 ? 1 : b), `${m(`\\frac{${du}}{${b === 9 ? 1 : b}}`)}, dann 0 einsetzen.`, `Abgeleitet: ${m(`\\frac{${du}}{${b === 9 ? 1 : b}}`)}. Bei 0 ist das ${m(frac(a, b === 9 ? 1 : b))}.`, [[q(1, b === 9 ? 1 : b), `Vergiss die innere Ableitung ${a} nicht.`, dfBug('inner-missing')]]);
    }
    if (d === 2) {
      const [p, r] = [nz(rng, -6, 6), nz(rng, -9, 9)];
      if (p === r) return hospitalGen.makeCore(rng, d, 'scratchpad');
      return ask(poly([1, -(p + r), p * r]), `x${signed(-p)}`, String(p), q(p - r, 1), `${m(`\\frac{${poly([2, -(p + r)])}}{1}`)}, dann ${p} einsetzen.`, `Abgeleitet: ${m(`\\frac{${poly([2, -(p + r)])}}{1}`)}. Bei ${p} ergibt das ${m(String(p - r))}. Kürzen führt zum selben Ergebnis.`, [[2 * p, `Auch ${m(lead(-(p + r) || 1, 'x'))} wird abgeleitet.`]]);
    }
    if (d === 3) {
      const c = rng.int(2, 12);
      return rng.chance(0.5)
        ? ask(`${lead(c, '\\ln(x)')}`, `x^${a}-1`, '1', q(c, a), `${m(`\\frac{${c}/x}{${a}x^{${a - 1}}}`)}, dann 1 einsetzen.`.replace(`${c}/x`, `\\frac{${c}}{x}`), `Oben steht ${m(`\\frac{${c}}{x}`)}, unten ${m(`${a}x^{${a - 1}}`)}. Bei 1 ist das ${m(frac(c, a))}.`, [[c, 'Leite auch den Nenner ab.']])
        : ask(`e^{${lead(a, 'x')}}-1`, `\\sin(${b}x)`, '0', q(a, b), `${m(`\\frac{${a}e^{${a}x}}{${b}\\cos(${b}x)}`)}, dann 0 einsetzen.`, `Oben ${a}, unten ${b}: ${m(frac(a, b))}.`, [[1, 'Vergiss die inneren Ableitungen nicht.', dfBug('inner-missing')]]);
    }
    if (d === 4) {
      return rng.chance(0.6)
        ? ask(`1-\\cos(${a}x)`, `${b === 9 ? '' : b}x^2`, '0', q(a * a, 2 * (b === 9 ? 1 : b)), `Nach dem ersten Mal steht wieder 0/0 da: ${m(`\\frac{${a}\\sin(${a}x)}{${2 * (b === 9 ? 1 : b)}x}`)}. Leite noch einmal ab.`, `Zweimal abgeleitet: ${m(`\\frac{${a * a}\\cos(${a}x)}{${2 * (b === 9 ? 1 : b)}}`)}, bei 0 also ${m(frac(a * a, 2 * (b === 9 ? 1 : b)))}.`)
        : ask(`${lead(a * b, 'x^2')}+x`, `${lead(b, 'x^2')}${signed(rng.int(1, 9))}`, '\\infty', q(a, 1), `Zweimal ableiten: ${m(`\\frac{${2 * a * b}}{${2 * b}}`)}.`, `${m(`\\frac{${2 * a * b}}{${2 * b}}=${a}`)}. Es zählen nur die höchsten Potenzen.`);
    }
    const c = rng.int(2, 30);
    return askCore({
      instruction: `Für welche Zahl a ist ${m(`\\lim_{x\\to 0}\\frac{\\sin(ax)}{${b}x}=${c}`)}?`,
      find: [{ name: 'a', value: b * c, wrong: [[c, `Unten steht noch die ${b}.`], [q(c, b), `Die ${b} steht im Nenner, also malnehmen.`]] }],
      hints: ['Leite oben und unten getrennt ab. Die innere Ableitung ist a.', `${m(`\\frac{a}{${b}}=${c}`)}.`],
      solution: `${m(`a=${b}\\cdot ${c}=${b * c}`)}.`,
    });
  },
};
export const hospitalCheckGen: Spec = {
  id: dfGen('hospital-check'),
  title: 'Darf ich de l’Hospital benutzen?',
  skills: [dfSkill('hospital')],
  difficulties: [1, 3],
  provokes: [HU, HQ],
  ...VALUES,
  makeCore(rng, d) {
    const [a, b, k] = [rng.int(2, 9), rng.int(2, 9), rng.int(2, 5)];
    const ok = rng.chance(0.5);
    if (d === 1) {
      const t = ok ? rng.pick([`\\frac{e^x-1}{${a}x}`, `\\frac{\\sin(x)}{${a}x}`, `\\frac{x^2+${a}x}{${b}x}`]) : rng.pick([`\\frac{x+${a}}{x+${b}}`, `\\frac{\\cos(x)}{x+${a}}`, `\\frac{e^x}{x+${a}}`]);
      return choiceCore({
        instruction: `Du suchst ${m(`\\lim_{x\\to 0}${t}`)}.`,
        question: 'Wie geht es weiter?',
        options: [
          { text: 'Beim Einsetzen kommt 0/0 heraus. Zähler und Nenner getrennt ableiten.', correct: ok, feedback: ok ? 'Richtig.' : 'Setz 0 ein: Unten kommt keine 0 heraus.', ...(ok ? {} : { bug: HU }) },
          { text: 'Einfach 0 einsetzen genügt.', correct: !ok, feedback: ok ? 'Beim Einsetzen kommt 0/0 heraus, das ist noch kein Ergebnis.' : 'Richtig. Der Nenner ist nicht 0, also ist der Wert schon das Ergebnis.' },
          { text: 'Getrennt ableiten, das geht bei jedem Bruch.', correct: false, feedback: 'Nur bei 0/0 oder ∞/∞. Sonst kommt etwas Falsches heraus.', bug: HU },
          { text: 'Den ganzen Bruch mit der Quotientenregel ableiten.', correct: false, feedback: 'Das ergibt die Steigung des Bruchs. Gesucht ist sein Grenzwert.', bug: HQ },
        ],
        explanation: 'Immer zuerst einsetzen. Nur bei 0/0 oder ∞/∞ hilft die Regel.',
      });
    }
    return choiceCore({
      instruction: `${m(`\\lim_{x\\to 0}\\frac{\\sin(${a}x)}{${k}x}`)} hat die Form 0/0.`,
      question: 'Welcher nächste Schritt stimmt?',
      options: shuffle(rng, [
        { text: m(`\\lim_{x\\to 0}\\frac{${a}\\cos(${a}x)}{${k}}`), correct: true, feedback: 'Richtig. Oben und unten einzeln abgeleitet.' },
        { text: m(`\\lim_{x\\to 0}\\frac{${a}\\cos(${a}x)\\cdot ${k}x-\\sin(${a}x)\\cdot ${k}}{${k * k}x^2}`), correct: false, feedback: 'Das ist die Quotientenregel. Hier leitest du Zähler und Nenner getrennt ab.', bug: HQ },
        { text: m(`\\lim_{x\\to 0}\\frac{\\cos(${a}x)}{${k}}`), correct: false, feedback: `Die innere Ableitung ${a} fehlt.`, bug: dfBug('inner-missing') },
        { text: m(`\\lim_{x\\to 0}\\frac{${a}\\cos(${a}x)}{${k}x}`), correct: false, feedback: 'Der Nenner wird auch abgeleitet.' },
      ]),
      explanation: 'Zähler ableiten, Nenner ableiten, neu einsetzen. Mehr ist es nicht.',
    });
  },
};
export const APPLY_GENERATORS: readonly Spec[] = [tangentGen, normalGen, linearizeGen, hospitalGen, hospitalCheckGen];

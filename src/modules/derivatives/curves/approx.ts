/** Aufgabentypen: Taylorpolynom, Restfehler, Differenzierbarkeit. */
import { askCore, dec } from '@core/learning/generator/ask';
import { choiceCore, shuffle } from '@core/learning/generator/choice';
import type { ChoiceOption } from '@core/learning/types';
import { ALL, evalPoly, frac, lead, m, nz, par, poly, polyPrime, q, signed, type Spec, VALUES } from '../generators/common';
import { dfBug, dfGen, dfSkill } from '../ids';

const FACT = dfBug('taylor-factorial');
const CENTER = dfBug('taylor-center');
const LAST = dfBug('taylor-last-term');
const CONT = dfBug('continuous-smooth');
/** a durch b, dahinter gekürzt, falls sich dadurch etwas ändert. */
const over = (a: number, b: number): string => { const [raw, r] = [`${a < 0 ? '-' : ''}\\frac{${Math.abs(a)}}{${b}}`, frac(a, b)]; return raw === r ? raw : `${raw}=${r}`; };
const noFact = 'Teile noch durch die Fakultät: Beim x² durch 2, beim x³ durch 6, beim x⁴ durch 24.';

export const taylorGen: Spec = {
  id: dfGen('taylor-coefficients'),
  title: 'Taylorpolynom aufstellen',
  skills: [dfSkill('taylor')],
  difficulties: ALL,
  provokes: [FACT, CENTER],
  ...VALUES,
  makeCore(rng, d) {
    if (d === 1) {
      const [c, k] = [rng.int(1, 4), nz(rng, -6, 6)];
      return askCore({
        instruction: `Nah bei 0 soll ${m(`f(x)=${lead(c, `e^{${lead(k, 'x')}}`)}`)} durch ${m(`T(x)=${c}+ax+bx^2`)} ersetzt werden. Wie groß sind a und b?`,
        find: [
          { name: 'a', value: c * k, wrong: [[c, 'Die innere Ableitung fehlt.', dfBug('inner-missing')]] },
          { name: 'b', value: q(c * k * k, 2), wrong: [[c * k * k, noFact, FACT], [q(c * k, 2), 'Beim zweiten Ableiten kommt der innere Faktor noch einmal dazu.', dfBug('inner-missing')]] },
        ],
        hints: ['a ist die erste Ableitung bei 0, b die halbe zweite Ableitung bei 0.', `${m(`f'(0)=${c * k}`)} und ${m(`f''(0)=${c * k * k}`)}.`],
        solution: `${m(`a=${c * k}`)} und ${m(`b=${over(c * k * k, 2)}`)}.`,
      });
    }
    if (d === 2) {
      const [f0, f1, f2, f3] = [rng.int(-5, 5), nz(rng, -6, 6), nz(rng, -12, 12), nz(rng, -12, 12)];
      return askCore({
        instruction: `Von f kennst du nur Werte bei 0: ${m(`f(0)=${f0}`)}, ${m(`f'(0)=${f1}`)}, ${m(`f''(0)=${f2}`)}, ${m(`f'''(0)=${f3}`)}. Welche Vorzahlen stehen im Taylorpolynom vor ${m('x^2')} und vor ${m('x^3')}?`,
        find: [
          { name: 'x^2', value: q(f2, 2), wrong: [[f2, noFact, FACT]] },
          { name: 'x^3', value: q(f3, 6), wrong: [[f3, noFact, FACT], [q(f3, 3), 'Drei Fakultät ist 3 · 2 · 1 = 6, nicht 3.', FACT]] },
        ],
        hints: ['Jede Ableitung wird durch die passende Fakultät geteilt.', `${m('2!=2')} und ${m('3!=6')}.`],
        solution: `${m(over(f2, 2))} und ${m(over(f3, 6))}.`,
      });
    }
    if (d === 3) {
      const [c, k, cos] = [rng.int(1, 5), rng.int(1, 5), rng.chance(0.5)];
      const f = lead(c, `\\${cos ? 'cos' : 'sin'}(${lead(k, 'x')})`);
      const [u, v] = cos ? [q(-c * k * k, 2), q(c * k ** 4, 24)] : [q(c * k, 1), q(-c * k ** 3, 6)];
      return askCore({
        instruction: cos ? `Ersetze ${m(`f(x)=${f}`)} bei 0 durch ein Polynom vierten Grades ${m(`T(x)=${c}+ax^2+bx^4`)}.` : `Ersetze ${m(`f(x)=${f}`)} bei 0 durch ein Polynom dritten Grades ${m('T(x)=ax+bx^3')}.`,
        find: [
          { name: 'a', value: u, wrong: cos ? [[-c * k * k, noFact, FACT], [q(c * k * k, 2), 'Aus cos wird beim zweiten Ableiten minus cos.', dfBug('cos-sign')]] : [[c, 'Die innere Ableitung fehlt.', dfBug('inner-missing')]] },
          { name: 'b', value: v, wrong: [[cos ? c * k ** 4 : -c * k ** 3, noFact, FACT], [q(-v.num, v.den), 'Die Vorzeichen wechseln sich ab.']] },
        ],
        hints: [cos ? `Bei 0 sind die Ableitungen von cos der Reihe nach 1, 0, ${m('-1')}, 0, 1.` : `Bei 0 sind die Ableitungen von sin der Reihe nach 0, 1, 0, ${m('-1')}.`, `Jedes Ableiten bringt den Faktor ${k}. Danach durch ${cos ? '2 und 24' : '1 und 6'} teilen.`],
        solution: `${m(`a=${frac(u.num, u.den)}`)} und ${m(`b=${frac(v.num, v.den)}`)}.`,
      });
    }
    if (d === 4) {
      const t = rng.int(0, 2);
      const p = t === 1 ? rng.int(1, 6) ** 2 : t === 0 ? rng.int(1, 9) : nz(rng, -5, 5);
      const s = Math.sqrt(Math.abs(p));
      const f = ['\\ln(x)', '\\sqrt{x}', 'x^3'][t]!;
      const [b, c] = t === 0 ? [q(1, p), q(-1, 2 * p * p)] : t === 1 ? [q(1, 2 * s), q(-1, 8 * s ** 3)] : [q(3 * p * p, 1), q(3 * p, 1)];
      const step = `(x${signed(-p)})`;
      const der = [`\\frac{1}{x}`, `\\frac{1}{2\\sqrt{x}}`, '3x^2'][t]!;
      return askCore({
        instruction: `Entwickle ${m(`f(x)=${f}`)} an der Stelle ${m(`x=${p}`)}, also als ${m(`T(x)=f(${p})+b\\cdot ${step}+c\\cdot ${step}^2`)}. Wie groß sind b und c?`,
        find: [
          { name: 'b', value: b, wrong: [...(t === 2 ? ([[0, `Du hast bei 0 eingesetzt. Gefragt ist die Stelle ${m(String(p))}.`, CENTER]] as const) : [])] },
          { name: 'c', value: c, wrong: [[q(2 * c.num, c.den), noFact, FACT], ...(t === 2 ? ([[0, `Du hast bei 0 eingesetzt. Gefragt ist die Stelle ${m(String(p))}.`, CENTER]] as const) : []), [q(-c.num, c.den), 'Prüf das Vorzeichen der zweiten Ableitung.']] },
        ],
        hints: [`Setz ${m(String(p))} in die Ableitungen ein, nicht 0.`, `${m(`f'(x)=${der}`)}. Für c nimmst du die Hälfte der zweiten Ableitung.`],
        solution: `${m(`b=${frac(b.num, b.den)}`)} und ${m(`c=${frac(c.num, c.den)}`)}.`,
      });
    }
    const k = nz(rng, -6, 6);
    if (rng.chance(0.5)) {
      const n = rng.int(1, 3);
      const x = n === 1 ? 'x' : `x^${n}`;
      return askCore({
        instruction: `Bestimme das Taylorpolynom von ${m(`f(x)=${x}\\cdot e^{${lead(k, 'x')}}`)} bei 0. Welche Vorzahlen haben ${m(`x^${n + 1}`)} und ${m(`x^${n + 2}`)}?`,
        find: [
          { name: `x^${n + 1}`, value: k, wrong: [[1, `Das ist die Vorzahl von ${m(x)}.`]] },
          { name: `x^${n + 2}`, value: q(k * k, 2), wrong: [[k * k, 'In der Reihe der e-Funktion steht x² durch 2.', FACT]] },
        ],
        hints: ['Oft hintereinander mit der Produktregel ableiten geht, dauert aber. Nimm die bekannte Reihe der e-Funktion und multiplizier sie.', `${m(`e^{${lead(k, 'x')}}=1${signed(k, 'x')}+${frac(k * k, 2)}x^2+\\ldots`)}.`],
        solution: `Alles mal ${m(x)}: ${m(String(k))} vor ${m(`x^${n + 1}`)} und ${m(frac(k * k, 2))} vor ${m(`x^${n + 2}`)}.`,
      });
    }
    return askCore({
      instruction: `Bestimme das Taylorpolynom dritten Grades von ${m(`f(x)=\\ln(1${signed(k, 'x')})`)} bei 0. Welche Vorzahlen haben ${m('x^2')} und ${m('x^3')}?`,
      find: [
        { name: 'x^2', value: q(-k * k, 2), wrong: [[-k * k, noFact, FACT], [q(k * k, 2), 'Die zweite Ableitung ist hier negativ.']] },
        { name: 'x^3', value: q(k ** 3, 3), wrong: [[2 * k ** 3, noFact, FACT], [q(k ** 3, 6), 'Die dritte Ableitung bei 0 ist doppelt so groß, wie du denkst: Es kommt eine 2 dazu.']] },
      ],
      hints: [`Nimm ${m('\\ln(1+u)=u-\\frac{u^2}{2}+\\frac{u^3}{3}-\\ldots')} und setz ${m(`u=${lead(k, 'x')}`)} ein.`, `${m(`u^2=${k * k}x^2`)} und ${m(`u^3=${k ** 3}x^3`)}.`],
      solution: `${m(frac(-k * k, 2))} vor ${m('x^2')} und ${m(frac(k ** 3, 3))} vor ${m('x^3')}.`,
    });
  },
};

export const taylorValueGen: Spec = {
  id: dfGen('taylor-value'),
  title: 'Mit Taylor im Kopf schätzen',
  skills: [dfSkill('taylor')],
  difficulties: [2, 3, 4],
  provokes: [FACT],
  ...VALUES,
  makeCore(rng, d) {
    const [c, n] = [rng.int(1, 6), d === 3 ? rng.int(1, 9) : nz(rng, d === 2 ? -6 : -4, d === 2 ? 6 : 4)];
    const h = dec(n / 10);
    const [f, T, v, bad] = d === 2
      ? [`e^{${h}}`, '1+x+\\frac{x^2}{2}', 200 + 20 * n + n * n, 200 + 20 * n + 2 * n * n]
      : d === 3
        ? [`\\cos(${h})`, '1-\\frac{x^2}{2}', 200 - n * n, 200 - 2 * n * n]
        : [`\\ln(${dec(1 + n / 10)})`, 'x-\\frac{x^2}{2}', 20 * n - n * n, 20 * n - 2 * n * n];
    const real = c * (d === 2 ? Math.exp(n / 10) : d === 3 ? Math.cos(n / 10) : Math.log(1 + n / 10));
    const u = { num: c * v, den: 200 };
    return askCore({
      instruction: `Schätz ${m(lead(c, f))} ohne Taschenrechner mit ${m(`${d === 2 ? 'e^x' : d === 3 ? '\\cos(x)' : '\\ln(1+x)'}\\approx ${T}`)}.`,
      find: [{ name: '\\approx', value: q(u.num, u.den), wrong: [[q(c * bad, 200), 'Das Quadrat wird noch halbiert.', FACT], [q(v, 200), `Nimm am Ende noch mal ${c}.`]] }],
      decimal: true,
      hints: [`Setz ${m(`x=${h}`)} ein.`, `Das Quadrat ist ${m(dec((n * n) / 100))}, die Hälfte davon ${m(dec((n * n) / 200))}.`],
      solution: `${m(`${dec(v / 200)}${c > 1 ? `\\cdot ${c}=${dec((c * v) / 200)}` : ''}`)}. Der genaue Wert ist etwa ${m(dec(Number(real.toFixed(4))))}.`,
    });
  },
};

export const taylorMatchGen: Spec = {
  id: dfGen('taylor-match'),
  title: 'Welches Polynom gehört zu welcher Funktion?',
  skills: [dfSkill('taylor')],
  difficulties: [1, 3],
  provokes: [FACT],
  ...VALUES,
  makeCore(rng, d) {
    const [k, t] = [rng.int(1, 9), rng.int(0, 2)];
    const X = lead(k, 'x');
    const f = [`e^{${X}}`, `\\cos(${X})`, `\\sin(${X})`][t]!;
    const term = (a: number, b: number, p: number): string => { const r = q(a, b); return r.den === 1 ? signed(r.num, `x^${p}`) : `${r.num < 0 ? '-' : '+'}\\frac{${Math.abs(r.num)}}{${r.den}}x^${p}`; };
    if (d === 1) {
      const T = [`1+${X}${term(k * k, 2, 2)}`, `1${term(-k * k, 2, 2)}`, X];
      const why = ['Bei 0 ist die e-Funktion 1 und steigt mit der inneren Zahl.', 'Der Kosinus startet bei 1, waagerecht, und fällt dann.', 'Der Sinus startet bei 0 und geht schräg nach oben.'];
      return choiceCore({
        instruction: `Du suchst ein Polynom, das nah bei 0 zu ${m(`f(x)=${f}`)} passt.`,
        question: 'Welches ist es?',
        options: shuffle(rng, T.map((x, i): ChoiceOption => ({ text: m(x), correct: i === t, feedback: i === t ? 'Richtig.' : why[t]! }))),
        explanation: 'Schau zuerst auf Höhe und Steigung bei 0. Damit scheiden die meisten Polynome sofort aus.',
      });
    }
    const [a, da, b, db, p1, p2] = t === 0 ? [k * k, 2, k ** 3, 6, 2, 3] : t === 1 ? [-k * k, 2, k ** 4, 24, 2, 4] : [-(k ** 3), 6, k ** 5, 120, 3, 5];
    const head = t === 2 ? X : t === 0 ? `1+${X}` : '1';
    return choiceCore({
      instruction: `Taylorpolynom von ${m(`f(x)=${f}`)} bei 0.`,
      question: 'Welches stimmt?',
      options: shuffle(rng, [
        { text: m(`${head}${term(a!, da!, p1!)}${term(b!, db!, p2!)}`), correct: true, feedback: 'Richtig.' },
        { text: m(`${head}${term(a!, 1, p1!)}${term(b!, 1, p2!)}`), correct: false, feedback: noFact, bug: FACT },
        { text: m(`${head}${term(a!, p1!, p1!)}${term(b!, p2!, p2!)}`).replace(m(`${head}${term(a!, da!, p1!)}${term(b!, db!, p2!)}`), '—'), correct: false, feedback: 'Geteilt wird durch die Fakultät, nicht durch die Hochzahl.', bug: FACT },
        { text: m(`${head}${term(-a!, da!, p1!)}${term(b!, db!, p2!)}`), correct: false, feedback: t === 0 ? 'Bei der e-Funktion sind hier alle Ableitungen positiv.' : 'Bei Sinus und Kosinus wechseln die Vorzeichen: Nach dem ersten Summanden kommt ein Minus.' },
      ]),
      explanation: 'Jede Ableitung bei 0 bringt einen inneren Faktor mit und wird durch ihre Fakultät geteilt.',
    });
  },
};

const F = [1, 1, 2, 6, 24, 120, 720, 5040, 40320, 362880];
export const taylorErrorGen: Spec = {
  id: dfGen('taylor-error'),
  title: 'Wie groß ist der Fehler höchstens?',
  skills: [dfSkill('taylor-error')],
  difficulties: ALL,
  provokes: [LAST],
  ...VALUES,
  makeCore(rng, d) {
    if (d <= 2) {
      // [Funktion, Näherung, Grad und Nenner des ersten weggelassenen Glieds, Grad und Nenner des letzten benutzten]
      const all: readonly (readonly [string, string, number, number, number, number])[] = d === 1
        ? [['\\sin(x)', 'x', 3, 6, 1, 1], ['\\cos(x)', '1', 2, 2, 0, 1]]
        : [['\\cos(x)', '1-\\frac{x^2}{2}', 4, 24, 2, 2], ['\\sin(x)', 'x-\\frac{x^3}{6}', 5, 120, 3, 6], ['\\ln(1+x)', 'x-\\frac{x^2}{2}', 3, 3, 2, 2]];
      const [f, T, p, den, lp, ld] = rng.pick(all);
      const [a, b] = d === 1 ? [rng.int(1, 9), 10] : [1, rng.int(2, 10)];
      const r = q(a ** p, b ** p * den);
      return askCore({
        instruction: `Für kleine x nimmt man ${m(`${f}\\approx ${T}`)}. Der Fehler ist höchstens so groß wie das erste weggelassene Glied der Reihe. Wie groß ist er bei ${m(`x=${frac(a, b)}`)} höchstens? Gib einen Bruch an.`,
        find: [{ name: '\\text{Fehler}\\le', value: r, wrong: [[q(a ** lp, b ** lp * ld), 'Das ist das letzte Glied, das du noch benutzt. Der Fehler richtet sich nach dem nächsten.', LAST], [q(a ** p, b ** p), `Teile noch durch ${den}.`, FACT]] }],
        hints: [`Das nächste Glied ist ${m(`\\frac{x^${p}}{${den}}`)}, ohne Vorzeichen.`, `${m(`\\left(${frac(a, b)}\\right)^${p}=${frac(a ** p, b ** p)}`)}.`],
        solution: `${m(`\\frac{1}{${den}}\\cdot ${frac(a ** p, b ** p)}=${frac(r.num, r.den)}`)}.`,
      });
    }
    if (d === 3) {
      const [n, b, M] = [rng.int(1, 3), rng.int(2, 5), rng.int(1, 12)];
      const r = q(M, b ** (n + 1) * F[n + 1]!);
      return askCore({
        instruction: `Du ersetzt f bei 0 durch das Taylorpolynom vom Grad ${n}. Auf dem ganzen Stück von 0 bis ${m(frac(1, b))} ist die ${n + 1}. Ableitung höchstens ${M}. Wie groß ist der Fehler bei ${m(`x=${frac(1, b)}`)} höchstens?`,
        find: [{ name: '\\text{Fehler}\\le', value: r, wrong: [[q(M, b ** n * F[n]!), `Nimm die Hochzahl und die Fakultät von ${n + 1}, nicht von ${n}.`, LAST], [q(M, b ** (n + 1)), `Teile noch durch ${m(`${n + 1}!=${F[n + 1]}`)}.`, FACT]] }],
        hints: [`Restglied: größter Wert der nächsten Ableitung mal ${m(`x^${n + 1}`)}, geteilt durch ${m(`${n + 1}!`)}.`, `${m(`\\frac{${M}}{${F[n + 1]}}\\cdot \\left(${frac(1, b)}\\right)^${n + 1}`)}.`],
        solution: `${m(`\\frac{${M}}{${F[n + 1]}\\cdot ${b ** (n + 1)}}=${frac(r.num, r.den)}`)}.`,
      });
    }
    if (d === 4) {
      const [t, N] = [rng.int(0, 2), rng.pick([4, 10, 15, 20, 30, 50, 100, 150, 200, 500, 600, 1000, 2000, 5000, 10000])];
      // Glieder: e^{-1}: 1/n!; cos 1: 1/(2n)!; sin 1: 1/(2n+1)!
      const at = (i: number): number => [i, 2 * i, 2 * i + 1][t]!;
      let i = 0;
      while (at(i) < 9 && F[at(i)]! <= N) i++;
      if (F[at(i)] === undefined || F[at(i)]! <= N) return taylorErrorGen.makeCore(rng, d, 'scratchpad');
      const S = ['e^{-1}=1-\\frac{1}{1!}+\\frac{1}{2!}-\\frac{1}{3!}+\\ldots', '\\cos(1)=1-\\frac{1}{2!}+\\frac{1}{4!}-\\ldots', '\\sin(1)=1-\\frac{1}{3!}+\\frac{1}{5!}-\\ldots'][t]!;
      return askCore({
        instruction: `${m(S)}. Wie viele Summanden brauchst du mindestens, damit das erste weggelassene Glied sicher kleiner als ${m(`\\frac{1}{${N}}`)} ist? Die 1 am Anfang zählt mit.`,
        find: [{ name: '\\text{Anzahl}', value: i, wrong: [[i + 1, 'Das Glied, das klein genug ist, darfst du schon weglassen.', LAST], [i - 1, `Das nächste Glied wäre noch ${m(`\\frac{1}{${F[at(i - 1)]}}`)}, das ist zu groß.`]] }],
        hints: ['Such die erste Fakultät, die größer als die Grenze ist.', `Der Reihe nach: 1, 2, 6, 24, 120, 720, 5040. Hier kommen ${['alle', 'die geraden: 1, 2, 24, 720', 'die ungeraden: 1, 6, 120, 5040'][t]} vor.`],
        solution: `${m(`${at(i)}!=${F[at(i)]}`)} ist die erste, die größer als ${N} ist. Dieses Glied lässt du weg, davor stehen ${i} ${i === 1 ? 'Summand' : 'Summanden'}.`,
      });
    }
    const [c, cos] = [rng.int(1, 14), rng.chance(0.5)];
    const [p, den] = cos ? [4, 24] : [3, 6];
    const t = q(c ** p, 10 ** p * den);
    return askCore({
      instruction: `Bis zu welchem ${m('x>0')} liegt der Fehler von ${m(cos ? '\\cos(x)\\approx 1-\\frac{x^2}{2}' : '\\sin(x)\\approx x')} sicher unter oder bei ${m(frac(t.num, t.den))}? Rechne mit dem ersten weggelassenen Glied.`,
      find: [{ name: 'x', value: q(c, 10), wrong: [[q(c ** p, 10 ** p), `Zieh noch die ${p === 3 ? 'dritte' : 'vierte'} Wurzel.`], [q(2 * t.num, t.den), 'Das ist das falsche Glied. Nimm das erste, das weggelassen wird.', LAST]] }],
      hints: [`Das erste weggelassene Glied ist ${m(`\\frac{x^${p}}{${den}}`)}.`, `${m(`x^${p}=${den}\\cdot ${frac(t.num, t.den)}=${frac(c ** p, 10 ** p)}`)}.`],
      solution: `${m(`x=${frac(c, 10)}`)}.`,
    });
  },
};

export const seriesGen: Spec = {
  id: dfGen('taylor-series'),
  title: 'Taylorreihen erkennen',
  skills: [dfSkill('taylor-error')],
  difficulties: [2, 4],
  provokes: [],
  ...VALUES,
  makeCore(rng, d) {
    const [k, t] = [rng.int(1, 9), rng.int(0, 4)];
    const X = lead(k, 'x');
    const f = [`e^{${X}}`, `\\sin(${X})`, `\\cos(${X})`, `\\ln(1+${X})`, `\\frac{1}{1-${X}}`];
    const [u, w] = [X, (n: number) => (k === 1 ? `x^${n}` : `(${X})^${n}`)];
    const S = [`1+${u}+\\frac{${w(2)}}{2!}+\\frac{${w(3)}}{3!}+\\ldots`, `${u}-\\frac{${w(3)}}{3!}+\\frac{${w(5)}}{5!}-\\ldots`, `1-\\frac{${w(2)}}{2!}+\\frac{${w(4)}}{4!}-\\ldots`, `${u}-\\frac{${w(2)}}{2}+\\frac{${w(3)}}{3}-\\ldots`, `1+${u}+${w(2)}+${w(3)}+\\ldots`];
    if (d === 2) {
      const tips = ['Alle Hochzahlen, alles plus, Fakultäten im Nenner: die e-Funktion.', 'Nur ungerade Hochzahlen: der Sinus.', 'Nur gerade Hochzahlen, Start bei 1: der Kosinus.', 'Einfache Zahlen statt Fakultäten im Nenner, Vorzeichen im Wechsel: der Logarithmus.', 'Gar kein Nenner: die geometrische Reihe.'];
      const others = shuffle(rng, [0, 1, 2, 3, 4].filter((i) => i !== t)).slice(0, 3);
      return choiceCore({
        instruction: m(S[t]!),
        question: 'Zu welcher Funktion gehört diese Reihe?',
        options: shuffle(rng, [t, ...others].map((i): ChoiceOption => ({ text: m(f[i]!), correct: i === t, feedback: i === t ? 'Richtig.' : tips[t]! }))),
        explanation: tips[t]!,
      });
    }
    const e = k === 1 ? '1' : `\\frac{1}{${k}}`;
    const range = t < 3 ? 0 : t === 3 ? 1 : 2;
    const O = ['für alle x', m(`-${e}<x\\le ${e}`), m(`-${e}<x<${e}`)];
    const why = ['Fakultäten wachsen schneller als jede Potenz. Die Reihe passt für alle x.', `Die Glieder müssen klein werden, also ${m(`|${X}|<1`)}. Am rechten Rand hilft der Vorzeichenwechsel, am linken Rand stünde ${m('\\ln(0)')}.`, `Eine geometrische Reihe hat nur einen Wert, wenn der Faktor zwischen ${m('-1')} und 1 liegt.`];
    return choiceCore({
      instruction: `${m(`${f[t]}=${S[t]}`)}`,
      question: 'Für welche x stimmt das?',
      options: O.map((text, i): ChoiceOption => ({ text, correct: i === range, feedback: i === range ? 'Richtig.' : why[range]! })),
      explanation: why[range]!,
    });
  },
};

const pieces = (l: string, r: string, p: number): string => `f(x)=\\begin{cases}${l}&x\\le ${p}\\\\${r}&x>${p}\\end{cases}`;
export const smoothGen: Spec = {
  id: dfGen('smooth-join'),
  title: 'Knickfrei verbinden',
  skills: [dfSkill('smooth')],
  difficulties: ALL,
  provokes: [CONT],
  ...VALUES,
  makeCore(rng, d) {
    if (d === 1) {
      const [k, p, c] = [nz(rng, -6, 6), nz(rng, -6, 6), rng.int(-5, 5)];
      return askCore({
        instruction: `Wie steil ist ${m(`f(x)=${lead(k, `|x${signed(-p)}|`)}${signed(c)}`)} links von ${m(`x=${p}`)}, wie steil rechts davon?`,
        find: [
          { name: '\\text{links}', value: -k, wrong: [[k, 'Links ist der Inhalt des Betrags negativ. Der Betrag dreht das Vorzeichen um.'], [0, 'Waagerecht ist es hier nirgends.']] },
          { name: '\\text{rechts}', value: k, wrong: [[-k, 'Rechts ist der Inhalt des Betrags positiv, da bleibt alles, wie es ist.']] },
        ],
        hints: ['Ohne Betragsstriche sind es zwei Geraden.', `Rechts gilt ${m(`${lead(k, `(x${signed(-p)})`)}`)}, links das Gegenteil davon.`],
        solution: `Links ${m(String(-k))}, rechts ${m(String(k))}. Die Steigungen sind verschieden, also gibt es bei ${m(String(p))} keine Ableitung.`,
      });
    }
    if (d === 2 || d === 3) {
      const [k, u, p, c] = [d === 2 ? 1 : rng.pick([1, -1, 2, 3]), d === 2 ? 0 : nz(rng, -6, 6), nz(rng, -5, 5), rng.int(-9, 9)];
      const f = [k, u, c];
      const [y, s] = [evalPoly(f, p), evalPoly(polyPrime(f), p)];
      return askCore({
        instruction: `Eine Rutsche hat bis ${m(`x=${p}`)} die Form ${m(poly(f))} und läuft danach als Gerade ${m('mx+b')} weiter. Der Übergang soll ohne Sprung und ohne Knick sein. Wie groß sind m und b?`,
        find: [
          { name: 'm', value: s, wrong: [[y, 'Das ist die Höhe an der Nahtstelle. Die Steigung kommt aus der Ableitung.', dfBug('value-as-slope')], [0, 'So hätte die Rutsche dort einen Knick.', CONT]] },
          { name: 'b', value: y - s * p, wrong: [[y, 'So hoch ist die Nahtstelle selbst. Geh von dort zur y-Achse.']] },
        ],
        hints: ['Zwei Bedingungen: gleiche Steigung und gleiche Höhe an der Nahtstelle.', `Links ist die Steigung ${m(String(s))} und die Höhe ${m(String(y))}.`],
        solution: `${m(`m=${s}`)}, und aus der Höhe folgt ${m(`b=${y}-${par(s)}\\cdot ${par(p)}=${y - s * p}`)}.`,
      });
    }
    const p = nz(rng, -3, 3);
    if (d === 4) {
      const [a, b] = [nz(rng, -4, 4), rng.int(-9, 9)];
      const [s, y] = [2 * a * p, a * p * p + b];
      const t = y - s * p;
      return askCore({
        instruction: `${m(pieces('ax^2+b', poly([s, t]), p))} Für welche a und b ist f bei ${m(`x=${p}`)} differenzierbar?`,
        find: [
          { name: 'a', value: a, wrong: [[s, `Links ist die Steigung ${m(`${2 * p}a`)}, nicht a.`], [-a, 'Prüf das Vorzeichen.']] },
          { name: 'b', value: b, wrong: [[t, 'Das ist der Achsenabschnitt der Geraden. Vergleiche die Höhen an der Nahtstelle.', CONT]] },
        ],
        hints: ['Erst die Steigungen gleichsetzen, dann die Höhen.', `${m(`${2 * p}a=${s}`)} und ${m(`${p * p}a+b=${y}`)}.`],
        solution: `${m(`a=${a}`)}, dann ${m(`b=${y}-${par(p * p * a)}=${b}`)}.`,
      });
    }
    const [a, k] = [nz(rng, -3, 3), nz(rng, -5, 5)];
    const b = 2 * k * p - 3 * a * p * p;
    const c = a * p ** 3 + b * p - k * p * p;
    return askCore({
      instruction: `${m(pieces('ax^3+bx', poly([k, 0, c]), p))} Für welche a und b ist der Übergang bei ${m(`x=${p}`)} ohne Sprung und ohne Knick?`,
      find: [{ name: 'a', value: a, wrong: [[-a, 'Prüf das Vorzeichen.']] }, { name: 'b', value: b, wrong: [[-b, 'Prüf das Vorzeichen.']] }],
      hints: ['Zwei Gleichungen: gleiche Höhe, gleiche Steigung.', `${m(`${p ** 3}a${signed(p, 'b')}=${k * p * p + c}`)} und ${m(`${3 * p * p}a+b=${2 * k * p}`)}.`],
      solution: `${m(`b=${2 * k * p}-${3 * p * p}a`)} in die erste Gleichung: ${m(`a=${a}`)}, ${m(`b=${b}`)}.`,
    });
  },
};

const OPT = ['stetig und differenzierbar', 'stetig, aber nicht differenzierbar', 'nicht stetig, also auch nicht differenzierbar'];
export const smoothCheckGen: Spec = {
  id: dfGen('smooth-check'),
  title: 'Glatt, Knick oder Sprung?',
  skills: [dfSkill('smooth')],
  difficulties: [1, 3],
  provokes: [CONT],
  ...VALUES,
  makeCore(rng, d) {
    const kind = rng.int(0, 2);
    const p = nz(rng, -4, 5);
    const f = [rng.pick([1, -1, 2]), rng.int(-3, 3), rng.int(-5, 5)];
    const [y, s] = d === 1 ? [rng.int(-9, 9), nz(rng, -6, 6)] : [evalPoly(f, p), evalPoly(polyPrime(f), p)];
    const y2 = kind === 2 ? y + nz(rng, -4, 4) : y;
    const s2 = kind === 1 ? s + nz(rng, -4, 4) : s;
    const fb = [
      kind === 1 ? 'Kein Sprung heißt noch nicht kein Knick. Vergleiche auch die Steigungen.' : 'Vergleiche zuerst die Höhen: Da ist eine Lücke.',
      kind === 0 ? 'Auch die Steigungen passen zusammen.' : 'Vergleiche zuerst die Höhen: Da ist eine Lücke.',
      'Die Höhen auf beiden Seiten sind gleich, es gibt keinen Sprung.',
    ];
    return choiceCore({
      instruction: d === 1
        ? `Zwei Kurvenstücke treffen sich bei ${m(`x=${p}`)}. Links kommt die Kurve auf der Höhe ${m(String(y))} mit der Steigung ${m(String(s))} an. Rechts startet sie auf der Höhe ${m(String(y2))} mit der Steigung ${m(String(s2))}.`
        : m(pieces(poly(f), poly([s2, y2 - s2 * p]), p)),
      question: `Wie ist f bei ${m(`x=${p}`)}?`,
      options: OPT.map((text, i): ChoiceOption => ({ text, correct: i === kind, feedback: i === kind ? 'Richtig.' : fb[i]!, ...(i === 0 && kind === 1 ? { bug: CONT } : {}) })),
      explanation: 'Gleiche Höhe: stetig. Zusätzlich gleiche Steigung: differenzierbar.',
    });
  },
};
export const APPROX_GENERATORS: readonly Spec[] = [taylorGen, taylorValueGen, taylorMatchGen, taylorErrorGen, seriesGen, smoothGen, smoothCheckGen];

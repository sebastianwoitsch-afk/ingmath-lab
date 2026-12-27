/** Werte und Auswahl zu Substitution, partieller Integration und Partialbrüchen. */
import { askCore } from '@core/learning/generator/ask';
import { choiceCore, shuffle } from '@core/learning/generator/choice';
import { itBug as B, itGen, itSkill } from '../ids';
import { ALL, frac, int, lead, m, nz, par, poly, q, shownInt, signed, type Spec, VALUES } from './common';

export const linearValue: Spec = {
  id: itGen('linear-value'), title: 'Klammer ax + b mit Grenzen', skills: [itSkill('linear')], difficulties: [2, 4, 5], provokes: [B('inner-forgotten')], ...VALUES,
  makeCore(rng, d) {
    const a = rng.int(2, 6);
    if (d === 2) {
      const [U, k] = [rng.int(2, 15), rng.int(1, 5)];
      return askCore({
        instruction: `F ist eine Stammfunktion von f, und es gilt ${m(`F(0)=0`)} und ${m(`F(${a * k})=${U}`)}. Wie groß ist ${shownInt(0, k, `f(${a}x)`)}?`,
        find: [{ name: '\\text{Wert}', value: q(U, a), wrong: [[U, `Teile noch durch die ${a} vor dem x.`, B('inner-forgotten')], [a * U, `Beim Integrieren wird geteilt, nicht malgenommen.`, B('inner-multiplied')]] }],
        hints: [`Eine Stammfunktion von ${m(`f(${a}x)`)} ist ${m(`\\frac{1}{${a}}F(${a}x)`)}.`, `Bei ${m(`x=${k}`)} steht innen ${a * k}.`],
        solution: `${m(`\\frac{1}{${a}}(F(${a * k})-F(0))=${frac(U, a)}`)}. Der Graph ist auf ein ${['', '', 'halbes', 'Drittel', 'Viertel', 'Fünftel', 'Sechstel'][a]} der Breite zusammengeschoben.`.replace('ein halbes der', 'die Hälfte der'),
      });
    }
    const n = d === 4 ? 2 : rng.int(2, 3);
    const lo = d === 4 ? 0 : rng.int(-1, 1);
    const b = nz(rng, -4, 4);
    const hi = lo + rng.int(1, 2);
    const [p, r] = [a * lo + b, a * hi + b];
    const [top, all] = [r ** (n + 1) - p ** (n + 1), a * (n + 1)];
    return askCore({
      instruction: `Wie groß ist ${shownInt(lo, hi, `(${poly([a, b])})^${n}`)}?`,
      find: [{ name: '\\text{Wert}', value: q(top, all), wrong: [[q(top, n + 1), `Teile noch durch ${a}, die Zahl vor dem x.`, B('inner-forgotten')], [q(top * a, n + 1), `Durch ${a} teilen, nicht malnehmen.`, B('inner-multiplied')], [q(-top, all), 'Obere Grenze minus untere Grenze.', B('bounds-swapped')]] }],
      hints: [`Stammfunktion: ${m(`\\frac{(${poly([a, b])})^${n + 1}}{${n + 1}\\cdot ${a}}`)}.`, `Die Klammer ist oben ${r} und unten ${p}.`],
      solution: `${m(`\\frac{${par(r)}^${n + 1}-${par(p)}^${n + 1}}{${all}}=${frac(top, all)}`)}.`,
    });
  },
};
export const substitutionBounds: Spec = {
  id: itGen('substitution-bounds'), title: 'Grenzen mit umrechnen', skills: [itSkill('substitution')], difficulties: [2, 3, 5], provokes: [B('old-bounds'), B('du-factor')], ...VALUES,
  makeCore(rng, d) {
    const [c, a] = [nz(rng, -5, 9), rng.int(0, 2)];
    const b = a + rng.int(1, 3);
    const [p, r] = [a * a + c, b * b + c];
    const g = `x^2${signed(c)}`;
    if (d === 2) return askCore({
      instruction: `In ${shownInt(a, b, `2x\\cdot f(${g})`)} setzt du ${m(`u=${g}`)}. Das Integral wird zu ${m('\\int f(u)\\,du')}. Welche Grenzen gehören dazu?`,
      find: [{ name: '\\text{unten}', value: p, wrong: [[a, 'Das ist die Grenze für x. Setz sie in u ein.', B('old-bounds')]] }, { name: '\\text{oben}', value: r, wrong: [[b, 'Das ist die Grenze für x. Setz sie in u ein.', B('old-bounds')]] }],
      hints: ['Setz die alten Grenzen nacheinander in u ein.', `${m(`${a}^2${signed(c)}`)} und ${m(`${b}^2${signed(c)}`)}.`],
      solution: `Unten ${p}, oben ${r}. Ab jetzt kommt x nicht mehr vor.`,
    });
    const [k, n] = [d === 3 ? 2 * rng.int(1, 3) : rng.int(1, 5), d === 3 ? 1 : 2];
    const half = k === 2 ? '' : frac(k, 2);
    const val = q(k * (r ** (n + 1) - p ** (n + 1)), 2 * (n + 1));
    return askCore({
      instruction: `Berechne ${shownInt(a, b, `${lead(k, 'x')}\\cdot(${g})${n === 1 ? '' : `^${n}`}`)} mit ${m(`u=${g}`)}.`,
      find: [
        { name: '\\text{neue Grenze oben}', value: r, wrong: [[b, 'Das ist die Grenze für x.', B('old-bounds')]] },
        { name: '\\text{Wert}', value: val, wrong: [[q(k * (r ** (n + 1) - p ** (n + 1)), n + 1), `${m('du=2x\\,dx')}: Der Faktor ½ fehlt noch.`, B('du-factor')], [q(k * (b ** (n + 1) - a ** (n + 1)), 2 * (n + 1)), 'Du hast mit u gerechnet, aber die Grenzen von x eingesetzt.', B('old-bounds')]] },
      ],
      hints: [`${m('x\\,dx=\\frac{1}{2}du')}. Die Grenzen werden zu ${p} und ${r}.`, `${m(`${half}\\int_{${p}}^{${r}}u${n === 1 ? '' : `^${n}`}\\,du`)}.`],
      solution: `${m(`${half && `${half}\\cdot`}\\frac{${par(r)}^${n + 1}-${par(p)}^${n + 1}}{${n + 1}}=${frac(val.num, val.den)}`)}.`,
    });
  },
};
export const substitutionChoice: Spec = {
  id: itGen('substitution-choice'), title: 'Was ist hier u?', skills: [itSkill('substitution')], difficulties: [1, 3], provokes: [B('product-single')], ...VALUES,
  makeCore(rng, d) {
    const [k, c, n] = [rng.int(2, 9), rng.int(1, 9), rng.int(3, 7)];
    type Row = readonly [t: string, u: string, bad: readonly [string, string], du: string];
    const [t, u, bad, du] = rng.pick<Row>(d === 1 ? [
      [`2x\\cdot(x^2+${c})^${n}`, `x^2+${c}`, ['2x', `(x^2+${c})^${n}`], '2x'],
      [`3x^2\\cdot e^{x^3+${c}}`, `x^3+${c}`, ['3x^2', `e^{x^3+${c}}`], '3x^2'],
      [`2x\\cdot\\cos(x^2+${c})`, `x^2+${c}`, ['2x', `\\cos(x^2+${c})`], '2x'],
    ] : [
      [`\\frac{${k}x}{x^2+${c}}`, `x^2+${c}`, [`${k}x`, `\\frac{1}{x^2+${c}}`], '2x'],
      [`${k}\\cos(x)\\cdot\\sin^${n}(x)`, '\\sin(x)', ['\\cos(x)', `\\sin^${n}(x)`], '\\cos(x)'],
      [`\\frac{\\ln(x)+${c}}{${k}x}`, `\\ln(x)+${c}`, [`${k}x`, `\\frac{1}{${k}x}`], '\\frac{1}{x}'],
    ]);
    return choiceCore({
      instruction: `Du willst ${m(`\\int ${t}\\,dx`)} mit einer Substitution lösen.`,
      question: 'Was setzt du gleich u?',
      options: shuffle(rng, [
        { text: m(`u=${u}`), correct: true, feedback: `Richtig. Seine Ableitung ${m(du)} steht als Faktor schon da${d === 3 ? ', höchstens bis auf eine Zahl' : ''}.` },
        { text: m(`u=${bad[0]}`), correct: false, feedback: 'Dann bleibt im anderen Teil ein x übrig, das du nicht loswirst.' },
        { text: m(`u=${bad[1]}`), correct: false, feedback: 'Zu viel auf einmal. Nimm nur das Innere, dessen Ableitung daneben steht.' },
        { text: 'Gar nichts, ich integriere beide Teile einzeln.', correct: false, feedback: 'Das geht nur bei Summen, nicht bei einem Produkt oder Bruch.', bug: B('product-single') },
      ]),
      explanation: 'Such das Innere, dessen Ableitung als Faktor daneben steht. Eine fehlende Zahl stört nicht, die gleichst du vor dem Integral aus.',
    });
  },
};
export const partsChoice: Spec = {
  id: itGen('parts-choice'), title: 'Was leite ich ab, was integriere ich?', skills: [itSkill('parts')], difficulties: [1, 3], provokes: [B('product-single')], ...VALUES,
  makeCore(rng, d) {
    const k = rng.int(2, 9);
    const [a, b] = [rng.int(2, 9), rng.int(2, 9)];
    const row = d === 1
      ? rng.pick([[`${k}x`, `e^{${a}x}`, String(k)], [`${k}x`, `\\sin(${a}x)`, String(k)], [`${k}x`, `\\cos(${a}x)`, String(k)]] as const)
      : rng.pick([['\\ln(x)', `${k}x^${b}`, '\\frac{1}{x}'], ['\\ln(x)', `${b === 2 ? 3 : b}x^${k}`, '\\frac{1}{x}'], [`x^2+${k}`, `e^{${b}x}`, '2x']] as const);
    const [u, v, du] = row;
    const prod = u.includes('+') ? `(${u})\\cdot ${v}` : u.startsWith('\\ln') ? `${v}\\cdot ${u}` : `${u}\\cdot ${v}`;
    return choiceCore({
      instruction: `Du integrierst ${m(prod)} partiell.`,
      question: 'Was leitest du ab (u), was integrierst du (v′)?',
      options: shuffle(rng, [
        { text: `${m(`u=${u}`)} und ${m(`v'=${v}`)}`, correct: true, feedback: `Richtig. Abgeleitet bleibt nur ${m(du)}, das macht das zweite Integral leichter.` },
        { text: `${m(`u=${v}`)} und ${m(`v'=${u}`)}`, correct: false, feedback: u.startsWith('\\ln') ? 'Dann müsstest du ln integrieren. Abgeleitet wird ln dagegen ganz einfach.' : 'Dann wird die Hochzahl von x immer größer statt kleiner.' },
        { text: 'Beide Faktoren einzeln integrieren und malnehmen.', correct: false, feedback: 'So ein Gesetz gibt es nicht. Leite das Ergebnis ab, dann siehst du es.', bug: B('product-single') },
      ]),
      explanation: 'u soll beim Ableiten einfacher werden: ln zuerst, sonst die Potenz von x. Der Rest ist v′.',
    });
  },
};
export const partsValue: Spec = {
  id: itGen('parts-value'), title: 'Partiell mit gegebenen Werten', skills: [itSkill('parts')], difficulties: [2, 4], provokes: [B('parts-sign')], ...VALUES,
  makeCore(rng, d) {
    const [ua, ub, va, vb, I] = d === 2 ? [0, rng.int(1, 6), rng.int(1, 5), rng.int(1, 9), rng.int(1, 12)] : [nz(rng, -5, 5), nz(rng, -5, 5), nz(rng, -5, 5), nz(rng, -5, 5), nz(rng, -9, 9)];
    const [a, b] = [rng.int(0, 2), rng.int(3, 7)];
    const E = ub * vb - ua * va;
    return askCore({
      instruction: `Zwischen ${a} und ${b} kennst du ${m(`u(${a})=${ua}`)}, ${m(`u(${b})=${ub}`)}, ${m(`v(${a})=${va}`)}, ${m(`v(${b})=${vb}`)} und ${m(`${int(a, b, "u'\\cdot v")}=${I}`)}. Wie groß ist ${shownInt(a, b, "u\\cdot v'")}?`,
      find: [{ name: '\\text{Wert}', value: E - I, wrong: [[E + I, 'Das zweite Integral wird abgezogen.', B('parts-sign')], [ub * vb - I, `Die untere Grenze gehört auch dazu: ${m(`u(${a})\\cdot v(${a})`)}.`, B('lower-forgotten')], [E, 'Das zweite Integral fehlt noch.']] }],
      hints: [`${m("\\int u\\cdot v'\\,dx=[u\\cdot v]-\\int u'\\cdot v\\,dx")}, mit Grenzen in der eckigen Klammer.`, `${m(`${ub}\\cdot ${par(vb)}-${par(ua)}\\cdot ${par(va)}=${E}`)}.`],
      solution: `${m(`${E}-${par(I)}=${E - I}`)}.`,
    });
  },
};
export const partialCoefs: Spec = {
  id: itGen('partial-numbers'), title: 'Partialbrüche aufstellen und integrieren', skills: [itSkill('partial')], difficulties: ALL, provokes: [B('whole-denominator')], ...VALUES,
  makeCore(rng, d) {
    const hi = d === 1 ? 4 : 7;
    const [r, s] = [rng.int(1, hi), -rng.int(1, hi)];
    const [A, C] = d === 1 ? [rng.int(1, 6), rng.int(1, 6)] : [nz(rng, -6, 6), nz(rng, -6, 6)];
    const x = (k: number): string => `x${signed(-k)}`;
    const k = d >= 4 ? rng.int(1, 5) : 0;
    if (d >= 4) {
      // k·(r − s)/((x − r)(x − s)): beide Zahlen gleich, nur das Vorzeichen nicht
      const w = r - s;
      const n = d === 4 ? w * k : k;
      return askCore({
        instruction: `Es ist ${m(`\\int\\frac{${n}}{${poly([1, -(r + s), r * s])}}\\,dx=A\\ln|${x(r)}|+B\\ln|${x(s)}|+C`)}. Wie groß sind A und B?`,
        find: [{ name: 'A', value: q(n, w), wrong: [[n, `Der Zähler allein reicht nicht. Teile durch ${w}, das ist die andere Klammer an der Stelle ${r}.`, B('whole-denominator')], [q(-n, w), 'Das ist B.']] }, { name: 'B', value: q(-n, w), wrong: [[q(n, w), `Bei ${s} ist die andere Klammer negativ.`], [n, 'Teile durch den Wert der anderen Klammer.', B('whole-denominator')]] }],
        hints: ['Zerleg in zwei Brüche. Halte dazu die eine Klammer zu und setz ihre Nullstelle in den Rest ein.', `Für A: ${m(`\\frac{${n}}{${r}${signed(-s)}}`)}. Für B: ${m(`\\frac{${n}}{${s}${signed(-r)}}`)}.`],
        solution: `${m(`A=${frac(n, w)}`)} und ${m(`B=${frac(-n, w)}`)}.`,
      });
    }
    return askCore({
      instruction: `Vor dem Integrieren zerlegst du: ${m(`\\frac{${poly([A + C, -(A * s + C * r)])}}{${d === 3 ? poly([1, -(r + s), r * s]) : `(${x(r)})(${x(s)})`}}=\\frac{A}{${x(r)}}+\\frac{B}{${x(s)}}`)}. Wie groß sind A und B?`,
      find: [{ name: 'A', value: A, wrong: [[C, 'Das ist B.'], [A * (r - s), `Teile noch durch die andere Klammer an der Stelle ${r}.`]] }, { name: 'B', value: C, wrong: [[A, 'Das ist A.'], [C * (s - r), `Teile noch durch die andere Klammer an der Stelle ${s}.`]] }],
      hints: [`Halte ${m(`(${x(r)})`)} zu und setz im Rest ${m(`x=${r}`)} ein. Das ist A. Für B genauso mit ${s}.`, `Für A: ${m(`\\frac{${A * (r - s)}}{${r - s}}`)}.`],
      solution: `${m(`A=${A}`)}, ${m(`B=${C}`)}. Die Stammfunktion ist dann ${m(`${lead(A, `\\ln|${x(r)}|`)}${signed(C, `\\ln|${x(s)}|`)}+C`)}.`,
    });
  },
};
export const TOOL_GENERATORS: readonly Spec[] = [linearValue, substitutionBounds, substitutionChoice, partsChoice, partsValue, partialCoefs];

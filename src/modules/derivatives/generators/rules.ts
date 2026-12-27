/** Produkt-, Quotienten- und Kettenregel, verbunden und mehrfach. */
import { askCore } from '@core/learning/generator/ask';
import { choiceCore, shuffle } from '@core/learning/generator/choice';
import { dfBug, dfGen, dfSkill } from '../ids';
import { DF_HIGHER } from '../rules';
import { ALL, derive, frac, lead, lines, m, nz, par, poly, q, signed, type Spec, unit, VALUES } from './common';

const TERM = dfBug('product-termwise');
const QTERM = dfBug('quotient-termwise');
const QORD = dfBug('quotient-order');
const INNER = dfBug('inner-missing');
const F = ['e^x', '\\sin(x)', '\\cos(x)', '\\ln(x)'] as const;
/** Lineare Klammer ax + b ohne gemeinsamen Faktor im Kopf. */
const linear = (a: number, b: number): string => poly([a, b]);

export const productGen: Spec = {
  id: dfGen('product-derive'),
  title: 'Produkte ableiten',
  skills: [dfSkill('product')],
  difficulties: ALL,
  provokes: [TERM],
  ...lines(),
  makeCore(rng, d) {
    const i = rng.int(0, 3);
    const f = F[i]!;
    const set = i === 3 ? 'R+' : 'R';
    const n = rng.int(2, 5);
    if (d === 1) return derive(`x${rng.chance(0.4) ? '' : `^${n}`}\\cdot ${f}`, set);
    if (d === 2) return derive(`${rng.int(2, 9)}x${rng.chance(0.4) ? '' : `^${n}`}\\cdot ${f}`, set);
    if (d === 3) return derive(`(${linear(rng.int(1, 5), nz(rng, -9, 9))})\\cdot ${f}`, set);
    if (d === 4) return derive(`(${poly([rng.int(1, 3), nz(rng, -4, 4), rng.int(-5, 5)])})\\cdot ${F[rng.int(0, 2)]}`);
    const [a, b] = rng.pick([[0, 1], [0, 2], [1, 2], [0, 3], [1, 3]] as const);
    return derive(`${lead(nz(rng, -5, 5), F[a])}\\cdot ${F[b]}${signed(nz(rng, -6, 6), 'x')}`, b === 3 ? 'R+' : 'R');
  },
};
export const productValuesGen: Spec = {
  id: dfGen('product-values'),
  title: 'Produktregel mit gegebenen Werten',
  skills: [dfSkill('product')],
  difficulties: [1, 3, 5],
  provokes: [TERM],
  ...VALUES,
  makeCore(rng, d) {
    const r = d === 1 ? () => rng.int(1, 6) : () => nz(rng, -6, 6);
    const [u, v, du, dv] = [r(), r(), r(), r()];
    const x = rng.int(0, 5);
    if (d === 5) {
      const p = du * v + u * dv;
      return askCore({
        instruction: `An einer Stelle gilt ${m(`u=${u}`)}, ${m(`v=${v}`)} und ${m(`u'=${du}`)}. Das Produkt ${m('u\\cdot v')} hat dort die Steigung ${p}. Wie groß ist ${m("v'")}?`,
        find: [{ name: "v'", value: dv, wrong: [[q(p, du), 'Das wäre u′ · v′. Die Produktregel hat zwei Summanden.', TERM], [p - du * v, `Teile noch durch ${u}.`]] }],
        hints: [`${m("(u\\cdot v)'=u'\\cdot v+u\\cdot v'")}. Setz alles ein, was du kennst.`, `${m(`${p}=${du}\\cdot ${par(v)}+${par(u)}\\cdot v'`)}.`],
        solution: `${m(`v'=(${p}${signed(-du * v)}):${par(u)}=${dv}`)}.`,
      });
    }
    const story = d === 1 && rng.chance(0.5);
    return askCore({
      instruction: story
        ? `Ein Rechteck wächst. Gerade ist es ${u} cm breit und ${v} cm hoch. Die Breite nimmt um ${du} cm je Sekunde zu, die Höhe um ${dv} cm je Sekunde. Wie schnell wächst die Fläche (in cm² je Sekunde)?`
        : `Bei ${m(`x=${x}`)} gilt ${m(`u=${u}`)}, ${m(`v=${v}`)}, ${m(`u'=${du}`)} und ${m(`v'=${dv}`)}. Wie groß ist dort die Ableitung von ${m('u\\cdot v')}?`,
      find: [{ name: "(u\\cdot v)'", value: du * v + u * dv, wrong: [[du * dv, 'Die Ableitung eines Produkts ist nicht das Produkt der Ableitungen.', TERM], [u * v, 'Das ist das Produkt selbst, nicht seine Ableitung.'], [du * v, 'Der zweite Summand fehlt: u mal v abgeleitet.', TERM]] }],
      hints: ['Zwei Summanden: der erste abgeleitet mal der zweite, dazu der erste mal der zweite abgeleitet.', `${m(`${du}\\cdot ${par(v)}+${par(u)}\\cdot ${par(dv)}`)}.`],
      solution: `${m(`${du}\\cdot ${par(v)}+${par(u)}\\cdot ${par(dv)}=${du * v}${signed(u * dv)}=${du * v + u * dv}`)}.`,
    });
  },
};

export const quotientGen: Spec = {
  id: dfGen('quotient-derive'),
  title: 'Brüche ableiten',
  skills: [dfSkill('quotient')],
  difficulties: ALL,
  provokes: [QTERM, QORD],
  ...lines(),
  makeCore(rng, d) {
    const [a, b, c] = [nz(rng, -5, 5), nz(rng, -7, 7), nz(rng, -7, 7)];
    if (d === 1) return derive(`\\frac{${lead(rng.int(1, 6), 'x')}}{x${signed(b)}}`);
    if (d === 2) return a * c === b ? quotientGen.makeCore(rng, d, 'scratchpad') : derive(`\\frac{${linear(a, b)}}{x${signed(c)}}`);
    if (d === 3) return derive(rng.chance(0.5) ? `\\frac{${lead(rng.int(1, 6), 'x')}}{x^2${signed(rng.int(1, 9))}}` : `\\frac{x^2${rng.chance(0.4) ? '' : signed(c)}}{x${signed(b)}}`);
    if (d === 4) return derive(rng.chance(0.5) ? `\\frac{${lead(rng.int(1, 6), rng.pick(['e^x', '\\ln(x)', '\\sin(x)', '\\cos(x)']))}}{x}` : `\\frac{x${rng.chance(0.5) ? signed(b) : ''}}{${rng.int(2, 4)}e^x}`.replace(/\{(\d)e\^x\}/, (_, k: string) => (Number(k) % 2 ? '{e^x}' : `{${k}e^x}`)), 'R+');
    return derive(rng.chance(0.5) ? `\\frac{x^2${signed(c)}}{x^2${signed(rng.int(10, 20) - 9)}}` : `\\frac{${lead(rng.int(1, 5), 'e^x')}}{x^2${rng.chance(0.5) ? signed(rng.int(1, 9)) : ''}}`, 'R+');
  },
};
export const quotientValuesGen: Spec = {
  id: dfGen('quotient-values'),
  title: 'Quotientenregel mit Werten',
  skills: [dfSkill('quotient')],
  difficulties: [2, 4, 5],
  provokes: [QTERM, QORD],
  ...VALUES,
  makeCore(rng, d) {
    if (d === 5) {
      const s = rng.int(1, 9);
      const k = rng.int(1, 9);
      return askCore({
        instruction: `An welcher positiven Stelle hat ${m(`f(x)=\\frac{${lead(k, 'x')}}{x^2+${s * s}}`)} die Steigung 0?`,
        find: [{ name: 'x', value: s, wrong: [[s * s, 'Zieh noch die Wurzel.'], [0, 'Dort ist die Höhe 0, die Steigung aber nicht.']] }],
        hints: ['Ein Bruch ist 0, wenn sein Zähler 0 ist. Du brauchst also nur den Zähler der Ableitung.', `Zähler: ${m(`${k}(x^2+${s * s})-${lead(k, 'x')}\\cdot 2x`)}, das ist ${m(`${k}(${s * s}-x^2)`)}.`],
        solution: `${m(`${s * s}-x^2=0`)}, also ${m(`x=${s}`)}. Dort ist der Bruch am größten.`,
      });
    }
    const r = d === 2 ? () => rng.int(1, 5) : () => nz(rng, -5, 5);
    const [u, v, du, dv] = [r(), r(), r(), r()];
    return askCore({
      instruction: `An einer Stelle gilt ${m(`u=${u}`)}, ${m(`v=${v}`)}, ${m(`u'=${du}`)} und ${m(`v'=${dv}`)}. Wie groß ist dort die Ableitung von ${m('\\frac{u}{v}')}?`,
      find: [{ name: "\\left(\\frac{u}{v}\\right)'", value: q(du * v - u * dv, v * v), wrong: [[q(du, dv), 'Oben und unten einzeln ableiten geht hier nicht.', QTERM], [q(u * dv - du * v, v * v), 'Im Zähler beginnt es mit dem abgeleiteten Zähler.', QORD], [du * v - u * dv, 'Teile noch durch das Quadrat des Nenners.']] }],
      hints: ['Zähler abgeleitet mal Nenner, minus Zähler mal Nenner abgeleitet. Alles durch Nenner im Quadrat.', `${m(`\\frac{${du}\\cdot ${par(v)}-${par(u)}\\cdot ${par(dv)}}{${par(v)}^2}`)}.`],
      solution: `${m(`\\frac{${du * v}${signed(-u * dv)}}{${v * v}}=${frac(du * v - u * dv, v * v)}`)}.`,
    });
  },
};

export const chainGen: Spec = {
  id: dfGen('chain-derive'),
  title: 'Verkettungen ableiten',
  skills: [dfSkill('chain')],
  difficulties: ALL,
  provokes: [INNER],
  ...lines(),
  makeCore(rng, d) {
    const [a, b] = [rng.int(2, 6), nz(rng, -9, 9)];
    const n = rng.int(2, 6);
    if (d === 1) return derive(`(${linear(a, b)})^${n}`);
    if (d === 2) return derive(rng.pick([`e^{${lead(nz(rng, -9, 9) === 1 ? a : rng.pick([-1, 1]) * a, 'x')}}`, `\\sin(${linear(a, rng.chance(0.4) ? 0 : b)})`, `\\cos(${linear(a, rng.chance(0.4) ? 0 : b)})`]));
    if (d === 3) return derive(rng.pick([`(x^2${signed(b)})^${rng.int(2, 5)}`, `e^{x^2${rng.chance(0.5) ? signed(b) : signed(b, 'x')}}`, `\\ln(x^2${signed(Math.abs(b))})`]));
    if (d === 4) return derive(rng.pick([`${rng.int(2, 6)}(${linear(a, b)})^${n}`, `\\sqrt{${linear(2 * rng.int(1, 5), Math.abs(b))}}`, `${rng.int(2, 6)}e^{-${rng.int(2, 6)}x}${signed(b)}`]), 'R+');
    return derive(rng.pick([`\\sin^2(x)${signed(nz(rng, -9, 9), 'x')}`, `(${poly([1, nz(rng, -4, 4), b])})^${rng.int(2, 4)}`, `\\frac{${rng.int(1, 9)}}{${linear(a, Math.abs(b))}}`, `${rng.int(2, 9)}\\ln(${poly([rng.int(1, 3), 0, Math.abs(b)])})`]), 'R+');
  },
};
export const chainPartsGen: Spec = {
  id: dfGen('chain-parts'),
  title: 'Innen und außen erkennen',
  skills: [dfSkill('chain')],
  difficulties: [1, 3],
  provokes: [INNER],
  ...VALUES,
  makeCore(rng, d) {
    const [a, b, n] = [rng.int(2, 9), nz(rng, -9, 9), rng.int(3, 7)];
    const inner = d === 1 ? linear(a, b) : `x^2${signed(b)}`;
    const din = d === 1 ? String(a) : '2x';
    const [f, outer, name] = rng.pick([
      [`(${inner})^${n}`, `${n}(${inner})^${n - 1}`, `hoch ${n}`],
      [`e^{${inner}}`, `e^{${inner}}`, 'e hoch'],
      [`\\sin(${inner})`, `\\cos(${inner})`, 'Sinus von'],
    ] as const);
    const both = `${outer}\\cdot ${din}`;
    const other = `${outer}\\cdot (${inner})`;
    return choiceCore({
      instruction: `${m(`f(x)=${f}`)} besteht aus zwei Schichten: innen ${m(inner)}, außen „${name}“.`,
      question: 'Welche Ableitung stimmt?',
      options: shuffle(rng, [
        { text: m(both), correct: true, feedback: `Richtig. Außen ableiten, das Innere stehen lassen, dann mal ${m(din)}.` },
        { text: m(outer), correct: false, feedback: `Die innere Ableitung ${m(din)} fehlt.`, bug: INNER },
        { text: m(other), correct: false, feedback: 'Mal genommen wird mit der Ableitung des Inneren, nicht mit dem Inneren selbst.' },
        { text: m(f.includes('^' + n) ? `${n}(${din})^${n - 1}` : f.startsWith('e') ? `e^{${din}}` : `\\cos(${din})`), correct: false, feedback: 'Beim Ableiten der äußeren Schicht bleibt das Innere unverändert stehen.' },
      ]),
      explanation: `Außen: ${m(outer)}. Innen abgeleitet: ${m(din)}. Beides malnehmen.`,
    });
  },
};
export const chainAskGen: Spec = {
  id: dfGen('chain-value'),
  title: 'Kettenregel mit Zahlen',
  skills: [dfSkill('chain')],
  difficulties: [2, 4, 5],
  provokes: [INNER],
  ...VALUES,
  makeCore(rng, d) {
    if (d === 2) {
      const [a, n] = [rng.int(2, 6), rng.int(2, 4)];
      const [v, x] = [rng.pick([1, 2, 3]), rng.int(-2, 3)];
      const b = v - a * x;
      if (!b) return chainAskGen.makeCore(rng, d, 'scratchpad');
      return askCore({
        instruction: `Wie steil ist ${m(`f(x)=(${linear(a, b)})^${n}`)} bei ${m(`x=${x}`)}?`,
        find: [{ name: `f'(${x})`, value: n * v ** (n - 1) * a, wrong: [[n * v ** (n - 1), `Nimm noch mal ${a}, das ist die innere Ableitung.`, INNER], [v ** n, 'Das ist die Höhe, nicht die Steigung.']] }],
        hints: ['Die Klammer bleibt beim äußeren Ableiten stehen, dann kommt die innere Ableitung als Faktor dazu.', `Die Klammer hat hier den Wert ${v}.`],
        solution: `${m(`${n}\\cdot ${v}${n > 2 ? `^${n - 1}` : ''}\\cdot ${a}=${n * v ** (n - 1) * a}`)}.`,
      });
    }
    if (d === 4) {
      const [a, n] = [rng.int(2, 9), rng.int(3, 7)];
      return askCore({
        instruction: `Die Ableitung von ${m(`f(x)=(${lead(a, 'x')}+1)^${n}`)} hat die Form ${m(`p\\cdot (${lead(a, 'x')}+1)^k`)}. Wie groß sind p und k?`,
        find: [
          { name: 'p', value: a * n, wrong: [[n, `Nimm noch mal ${a}, das ist die innere Ableitung.`, INNER], [a, `Die Hochzahl ${n} kommt auch nach vorn.`]] },
          { name: 'k', value: n - 1, wrong: [[n, 'Die Hochzahl wird um 1 kleiner.']] },
        ],
        hints: ['Vorn stehen die Hochzahl und die innere Ableitung malgenommen.', `${m(`${n}\\cdot ${a}`)} und ${m(`${n}-1`)}.`],
        solution: `${m(`p=${n}\\cdot ${a}=${a * n}`)} und ${m(`k=${n - 1}`)}.`,
      });
    }
    const [k, c] = [nz(rng, -9, 9), rng.int(2, 12)];
    return askCore({
      instruction: `${m(`f(x)=${c}\\cdot e^{kx}`)} hat bei ${m('x=0')} die Steigung ${k * c}. Wie groß ist k?`,
      find: [{ name: 'k', value: k, wrong: [[k * c, `Teile noch durch die ${c}.`], [c, 'Das ist die Höhe bei 0.']] }],
      hints: [`Die innere Ableitung von ${m('kx')} ist k.`, `${m(`f'(0)=${c}\\cdot k`)}, denn ${m('e^0=1')}.`],
      solution: `${m(`${c}\\cdot k=${k * c}`)}, also ${m(`k=${k}`)}.`,
    });
  },
};

export const combinedGen: Spec = {
  id: dfGen('combined-derive'),
  title: 'Mehrere Regeln auf einmal',
  skills: [dfSkill('combined')],
  difficulties: ALL,
  provokes: [INNER, TERM],
  ...lines(),
  makeCore(rng, d) {
    const [a, b, n] = [rng.int(2, 5), nz(rng, -5, 5), rng.int(2, 4)];
    const k = rng.pick([-3, -2, 2, 3, 4, -1]);
    if (d === 1) return derive(`${lead(rng.int(1, 6), 'x')}\\cdot e^{${lead(k, 'x')}}`);
    if (d === 2) return derive(`x\\cdot ${rng.pick(['\\sin', '\\cos'])}(${rng.int(2, 9)}x)${rng.chance(0.5) ? signed(b, 'x') : ''}`);
    if (d === 3) return derive(rng.chance(0.6) ? `x^${n}\\cdot e^{${lead(k, 'x')}}` : `(${linear(a, b)})\\cdot e^{${lead(k, 'x')}}`);
    if (d === 4) return derive(rng.chance(0.5) ? `x\\cdot (${linear(a, b)})^${n + 1}` : `x^2\\cdot \\ln(${rng.int(2, 9)}x)${signed(b, 'x')}`, 'R+');
    return derive(rng.pick([`e^{${lead(k, 'x')}}\\cdot \\sin(${a}x)`, `\\frac{e^{${a}x}}{${rng.chance(0.5) ? 'x' : `x${signed(Math.abs(b))}`}}`, `e^{${lead(k, 'x')}}\\cdot \\cos(${a}x)`]), 'R+');
  },
};
export const secondGen: Spec = {
  id: dfGen('second-derive'),
  title: 'Zweimal ableiten',
  skills: [dfSkill('combined')],
  difficulties: ALL,
  provokes: [INNER, dfBug('exponent-kept')],
  ...lines(DF_HIGHER),
  makeCore(rng, d) {
    const ask = (t: string) => `Leite ${m(`f(x)=${t}`)} zweimal ab. Zwei Striche heißen „Ableitung der Ableitung“.`;
    const [a, b, c] = [nz(rng, -5, 5), nz(rng, -9, 9), nz(rng, -9, 9)];
    const k = rng.pick([-4, -3, -2, -1, 2, 3, 4]);
    const t =
      d === 1 ? poly([rng.int(1, 6), a, b, c])
      : d === 2 ? poly([rng.int(1, 4), 0, a, b, c])
      : d === 3 ? rng.pick([`${lead(rng.int(1, 6), `e^{${lead(k, 'x')}}`)}${signed(a, 'x^2')}`, `${lead(a, `\\sin(${rng.int(2, 4)}x)`)}`, `${lead(a, `\\cos(${rng.int(2, 4)}x)`)}${signed(b, 'x')}`])
      : d === 4 ? `${lead(rng.int(1, 5), 'x')}\\cdot e^{${lead(k, 'x')}}`
      : `(${rng.chance(0.4) ? `x^2` : linear(rng.int(1, 4), b)})\\cdot e^{${lead(k, 'x')}}`.replace('(x^2)', 'x^2');
    return derive(t, 'R', ask(t), 2);
  },
};
export const higherAskGen: Spec = {
  id: dfGen('higher-value'),
  title: 'Höhere Ableitungen deuten',
  skills: [dfSkill('combined')],
  difficulties: [2, 4, 5],
  provokes: [dfBug('exponent-kept')],
  ...VALUES,
  makeCore(rng, d) {
    if (d === 2) {
      const [a, b, t] = [rng.int(1, 3), rng.int(1, 6), rng.int(1, 5)];
      return askCore({
        instruction: `Ein Schlitten legt nach t Sekunden ${m(`s(t)=${poly([a, b, 0, 0], 't')}`)} mm zurück. Wie groß sind Tempo und Beschleunigung nach ${unit(t, 'Sekunde')}? Die Beschleunigung ist die Ableitung des Tempos.`,
        find: [
          { name: 'v', value: 3 * a * t * t + 2 * b * t, wrong: [[a * t ** 3 + b * t * t, 'Das ist der Weg. Leite einmal ab.'], [3 * a * t ** 3 + 2 * b * t * t, 'Die Hochzahl muss beim Ableiten noch um 1 kleiner werden.', dfBug('exponent-kept')]] },
          { name: 'a', value: 6 * a * t + 2 * b, wrong: [[3 * a * t * t + 2 * b * t, 'Das ist das Tempo. Leite noch einmal ab.'], [6 * a * t, `Auch ${m(`${2 * b}t`)} hat eine Ableitung.`]] },
        ],
        hints: ['Einmal ableiten ergibt das Tempo, noch einmal die Beschleunigung.', `${m(`s'(t)=${poly([3 * a, 2 * b, 0], 't')}`)} und ${m(`s''(t)=${poly([6 * a, 2 * b], 't')}`)}.`],
        solution: `${m(`v=${3 * a * t * t + 2 * b * t}`)} mm/s und ${m(`a=${6 * a * t + 2 * b}`)} mm/s².`,
      });
    }
    if (d === 4) {
      const [k, c, n] = [rng.pick([2, 3, -2, -1]), rng.int(2, 9), rng.int(3, 5)];
      return askCore({
        instruction: `Leite ${m(`f(x)=${c}e^{${lead(k, 'x')}}`)} insgesamt ${n}-mal ab. Welcher Faktor steht dann vor ${m(`e^{${lead(k, 'x')}}`)}?`,
        find: [{ name: '\\text{Faktor}', value: c * k ** n, wrong: [[c * k * n, 'Bei jedem Ableiten kommt ein neuer Faktor dazu. Das ist eine Potenz, kein Mal.'], [c * k, 'So sieht es nach einmal Ableiten aus.'], [k ** n, `Die ${c} bleibt auch stehen.`]] }],
        hints: [`Jedes Ableiten bringt einen weiteren Faktor ${m(String(k))}.`, `${m(`${c}\\cdot ${par(k)}^${n}`)}.`],
        solution: `${m(`${c}\\cdot ${par(k)}^${n}=${c * k ** n}`)}.`,
      });
    }
    const n = rng.int(3, 90);
    const r = n % 4;
    const at = [0, 1, 0, -1][r]!;
    return askCore({
      instruction: `Leitest du ${m('f(x)=\\sin(x)')} immer wieder ab, wiederholt sich alles nach vier Schritten. Welchen Wert hat die ${n}. Ableitung bei ${m('x=0')}?`,
      find: [{ name: `f^{(${n})}(0)`, value: at, wrong: [[-at || 1, 'Schreib dir die vier Ableitungen der Reihe nach auf.'], [at ? 0 : -1, 'Teile die Nummer durch 4 und schau auf den Rest.']] }],
      hints: ['Der Reihe nach: cos, minus sin, minus cos, sin. Dann geht es von vorn los.', `${n} : 4 lässt den Rest ${r}.`],
      solution: `Rest ${r}, also steht dort ${m(['\\sin(x)', '\\cos(x)', '-\\sin(x)', '-\\cos(x)'][r]!)}. Bei 0 ist das ${m(String(at))}.`,
    });
  },
};
export const RULE_GENERATORS: readonly Spec[] = [productGen, productValuesGen, quotientGen, quotientValuesGen, chainGen, chainPartsGen, chainAskGen, combinedGen, secondGen, higherAskGen];

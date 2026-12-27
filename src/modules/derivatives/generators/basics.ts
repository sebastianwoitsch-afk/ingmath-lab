/** Änderungsrate, Potenzregel, Faktor- und Summenregel, Grundableitungen. */
import { askCore } from '@core/learning/generator/ask';
import { choiceCore, shuffle } from '@core/learning/generator/choice';
import type { TaskCore } from '@core/learning/types';
import { dfBug, dfGen, dfSkill } from '../ids';
import { DF_STRATEGY } from '../rules';
import { ALL, derive, evalPoly, frac, lead, lines, m, nz, par, poly, polyPrime, q, signed, type Spec, unit as unitOf, VALUES } from './common';

const DIVIDE = dfBug('rate-no-divide');
const VALUE = dfBug('rate-is-value');
const KEPT = dfBug('exponent-kept');
const NOTMUL = dfBug('exponent-not-multiplied');
const NEG = dfBug('negative-exponent');
const CONST = dfBug('constant-kept');
const EXP = dfBug('exp-as-power');
const COS = dfBug('cos-sign');

/* ───────── Änderungsrate ───────── */
export const rateGen: Spec = {
  id: dfGen('rate-average'),
  title: 'Mittlere Änderungsrate',
  skills: [dfSkill('rate')],
  difficulties: ALL,
  provokes: [DIVIDE],
  ...VALUES,
  makeCore(rng, d) {
    if (d === 1) {
      const [v, t, s] = [rng.int(2, 9), rng.int(2, 6), rng.int(0, 40)];
      const [t1, story] = [rng.int(1, 5), rng.int(0, 2)];
      const [a, b] = [s + v * t1, s + v * (t1 + t)];
      const text = [
        `Auf deiner Radtour bist du nach ${unitOf(t1, 'Minute')} ${100 * a} m weit und nach ${unitOf(t1 + t, 'Minute')} ${100 * b} m. Wie viele Meter schaffst du im Mittel je Minute?`,
        `Ein Tank enthält nach ${unitOf(t1, 'Minute')} ${a} Liter und nach ${t1 + t} Minuten ${b} Liter. Wie viele Liter laufen im Mittel je Minute dazu?`,
        `Ein Wanderweg ist nach ${t1} km ${10 * a} m hoch und nach ${t1 + t} km ${10 * b} m. Wie viele Meter geht es im Mittel je Kilometer hinauf?`,
      ][story]!;
      const f = [100, 1, 10][story]!;
      return askCore({
        instruction: text,
        find: [{ name: '\\text{Rate}', value: f * v, wrong: [[f * (b - a), `Das ist die ganze Änderung. Teile sie noch auf ${t} Schritte auf.`, DIVIDE], [q(f * b, t1 + t), 'Nimm die Unterschiede, nicht die Werte am Ende.']] }],
        hints: ['Wie viel ist dazugekommen, und wie lange hat es gedauert?', `${m(`\\frac{${f * b}-${f * a}}{${t1 + t}-${t1}}`)}.`],
        solution: `${m(`\\frac{${f * (b - a)}}{${t}}=${f * v}`)}.`,
      });
    }
    const c = d === 2 ? [1, 0, 0] : d === 3 ? [1, nz(rng, -4, 4), rng.int(-5, 9)] : d === 4 ? [rng.pick([1, 2, 3]), nz(rng, -5, 5), rng.int(-6, 6)] : [1, 0, nz(rng, -4, 4), 0];
    const a = d === 2 ? rng.int(1, 5) : rng.int(-3, 3);
    const b = a + rng.int(2, 4);
    const [fa, fb] = [evalPoly(c, a), evalPoly(c, b)];
    return askCore({
      instruction: `Wie groß ist die mittlere Steigung von ${m(`f(x)=${poly(c)}`)} zwischen ${m(`x=${a}`)} und ${m(`x=${b}`)}?`,
      find: [{ name: 'm', value: q(fb - fa, b - a), wrong: [[fb - fa, `Das ist nur der Höhenunterschied. Teile durch die Strecke ${b - a}.`, DIVIDE], [q(b - a, fb - fa || 1), 'Umgekehrt: Höhe durch Weite, nicht Weite durch Höhe.'], [q(fa - fb, b - a), 'Zieh oben und unten in derselben Reihenfolge ab.']] }],
      hints: ['Rechne beide Höhen aus. Dann teilst du den Höhenunterschied durch die Strecke auf der x-Achse.', `${m(`f(${a})=${fa}`)} und ${m(`f(${b})=${fb}`)}.`],
      solution: `${m(`\\frac{${fb}${fa < 0 ? '+' : '-'}${Math.abs(fa)}}{${b}${a < 0 ? '+' : '-'}${Math.abs(a)}}=${frac(fb - fa, b - a)}`)}.`,
    });
  },
};

export const quotientLimitGen: Spec = {
  id: dfGen('rate-limit'),
  title: 'Vom Differenzenquotienten zur Steigung',
  skills: [dfSkill('rate')],
  difficulties: [2, 3, 4, 5],
  provokes: [VALUE],
  ...VALUES,
  makeCore(rng, d) {
    const a = d <= 3 ? rng.int(1, 9) : nz(rng, -6, 6);
    if (d === 2)
      return askCore({
        instruction: `Für ${m('f(x)=x^2')} rückt der zweite Punkt immer näher an ${m(`x=${a}`)} heran. Rechne die mittlere Steigung zwischen ${a} und ${a + 1} aus, dann zwischen ${a} und ${a},1. Auf welche Zahl läuft das hinaus?`,
        find: [
          { name: `${a}\\text{ bis }${a + 1}`, value: 2 * a + 1, wrong: [[(a + 1) ** 2, 'Das ist die Höhe rechts. Zieh die Höhe links ab.', VALUE]] },
          { name: `${a}\\text{ bis }${a}{,}1`, value: q(20 * a + 1, 10), wrong: [[q(20 * a + 1, 100), 'Das ist der Höhenunterschied. Teile noch durch 0,1.', DIVIDE]] },
          { name: '\\text{genau bei }' + a, value: 2 * a, wrong: [[a * a, 'Das ist die Höhe, nicht die Steigung.', VALUE]] },
        ],
        decimal: true,
        hints: ['Höhenunterschied durch Strecke. Bei der zweiten ist die Strecke 0,1.', `Allgemein ist die mittlere Steigung zwischen ${a} und ${m(`${a}+h`)} genau ${m(`${2 * a}+h`)}.`],
        solution: `${2 * a + 1}, dann ${2 * a},1, und wenn h ganz klein wird, bleibt ${2 * a}.`,
      });
    const c = d === 3 ? [1, 0, 0] : d === 4 ? [rng.pick([2, 3, 4, 5]), 0, rng.int(1, 9)] : [1, nz(rng, -6, 6), rng.int(-5, 5)];
    const [k, b] = [c[0]!, c[1]!];
    const slope = 2 * k * a + b;
    return askCore({
      instruction: `Für ${m(`f(x)=${poly(c)}`)} ergibt der Differenzenquotient ${m(`\\frac{f(${a}+h)-f(${a})}{h}=p+${lead(k, 'h')}`)}. Wie groß ist p, und wie groß ist die Steigung ${m(`f'(${a})`)}, wenn h gegen 0 geht?`,
      find: [
        { name: 'p', value: slope, wrong: [[k * a * a + b * a, 'Teile jeden Summanden im Zähler durch h.'], [k * a + b, `Aus ${m(`(${a}+h)^2`)} kommt der Mischterm zweimal.`]] },
        { name: `f'(${a})`, value: slope, wrong: [[evalPoly(c, a), 'Das ist die Höhe des Punkts, nicht die Steigung.', VALUE], [slope + k, 'So wäre es bei h = 1. Lass h ganz klein werden.']] },
      ],
      hints: [`Multipliziere ${m(`(${a}+h)^2`)} aus. Alles ohne h hebt sich weg.`, `Im Zähler bleibt ${m(`${lead(slope, 'h')}+${lead(k, 'h^2')}`)}.`],
      solution: `Durch h geteilt bleibt ${m(`${slope}+${lead(k, 'h')}`)}. Für ${m('h\\to 0')} fällt der letzte Teil weg: ${m(`f'(${a})=${slope}`)}.`,
    });
  },
};

export const rateMeaningGen: Spec = {
  id: dfGen('rate-meaning'),
  title: 'Was sagt f, was sagt f′?',
  skills: [dfSkill('rate')],
  difficulties: [1, 3],
  provokes: [VALUE],
  ...VALUES,
  makeCore(rng, d) {
    const t = rng.int(2, 9);
    const v = rng.int(3, 40);
    const [thing, unit, per, up] = rng.pick([
      ['die Menge in einem Tank in Litern', 'Liter', 'Liter je Minute', 'läuft voller'],
      ['der gefahrene Weg in Metern', 'Meter', 'Meter je Minute', 'kommt voran'],
      ['die Temperatur in einem Ofen in Grad', 'Grad', 'Grad je Minute', 'wird wärmer'],
      ['die Höhe eines Ballons in Metern', 'Meter', 'Meter je Minute', 'steigt'],
    ] as const);
    const falls = d === 3 && rng.chance(0.5);
    const ask = d === 1 ? rng.chance(0.5) : true;
    return choiceCore({
      instruction: `${m('f(t)')} ist ${thing} nach t Minuten.`,
      question: ask ? `Was heißt ${m(`f'(${t})=${falls ? -v : v}`)}?` : `Was heißt ${m(`f(${t})=${v}`)}?`,
      options: shuffle(rng, [
        { text: `Nach ${unitOf(t, 'Minute')} sind es ${falls ? -v : v} ${unit}.`, correct: !ask, feedback: ask ? 'Das wäre f ohne Strich. Der Strich fragt nach dem Tempo der Änderung.' : 'Richtig. Ohne Strich geht es um den Wert selbst.', ...(ask ? { bug: VALUE } : {}) },
        { text: `Nach ${unitOf(t, 'Minute')} ändert es sich gerade um ${falls ? -v : v} ${per}.`, correct: ask, feedback: ask ? `Richtig. ${falls ? 'Das Minus sagt: Es wird weniger.' : `Es ${up}, und zwar in diesem Augenblick so schnell.`}` : 'Dafür müsste ein Strich am f stehen.', ...(ask ? {} : { bug: VALUE }) },
        { text: `In der Zeit bis dahin kamen insgesamt ${falls ? -v : v} ${unit} dazu.`, correct: false, feedback: 'Das wäre f(t) minus f(0). Die Ableitung sagt nur etwas über einen Augenblick.' },
      ]),
      explanation: 'f sagt, wie viel gerade da ist. f′ sagt, wie schnell es sich gerade ändert, so wie Kilometerzähler und Tacho.',
    });
  },
};

/* ───────── Potenzregel ───────── */
export const powerGen: Spec = {
  id: dfGen('power-term'),
  title: 'Potenzen ableiten',
  skills: [dfSkill('power')],
  difficulties: ALL,
  provokes: [KEPT, NOTMUL, NEG],
  ...lines(DF_STRATEGY),
  makeCore(rng, d) {
    const n = rng.int(3, 9);
    if (d === 1) return derive(`x^${rng.int(2, 25) > 9 ? `{${rng.int(10, 30)}}` : n}`);
    if (d === 2) return derive(rng.chance(0.5) ? `x^{-${rng.int(1, 12)}}` : `x^{${rng.int(10, 60)}}`, 'R*');
    if (d === 3) return rng.chance(0.25) ? derive('\\sqrt{x}', 'R+') : derive(`\\frac{1}{x${n === 9 && rng.chance(0.5) ? '' : `^{${rng.int(2, 20)}}`}}`, 'R*');
    if (d === 4) return derive(rng.chance(0.75) ? `\\frac{${rng.int(2, 9)}}{x^{${rng.int(2, 9)}}}` : `${rng.pick([2, 4, 6, 8, 10])}\\sqrt{x}`, 'R+');
    return derive(`\\frac{${rng.int(1, 6)}}{x^{${rng.int(1, 6)}}}${signed(nz(rng, -5, 5), `x^{${rng.int(2, 6)}}`)}`, 'R*');
  },
};
export const powerValueGen: Spec = {
  id: dfGen('power-value'),
  title: 'Steigung an einer Stelle',
  skills: [dfSkill('power')],
  difficulties: ALL,
  provokes: [KEPT, VALUE],
  ...VALUES,
  makeCore(rng, d) {
    if (d === 5) {
      const [n, a] = [rng.int(2, 4), rng.int(2, 6)];
      const s = n * a ** (n - 1);
      return askCore({
        instruction: `An welcher positiven Stelle hat ${m(`f(x)=x^${n}`)} die Steigung ${s}?`,
        find: [{ name: 'x', value: a, wrong: [[s, 'Das ist die Steigung selbst. Gesucht ist die Stelle.'], [n * s ** 1, 'Setz die Ableitung gleich der Steigung, nicht x.']] }],
        hints: ['Leite zuerst ab und setz die Ableitung gleich der Steigung.', `${m(`${n}x^{${n - 1}}=${s}`)}.`.replace('^{1}', '')],
        solution: `${m(`${n}x${n > 2 ? `^${n - 1}` : ''}=${s}`)}, also ${m(`x${n > 2 ? `^${n - 1}` : ''}=${s / n}`)}${n > 2 ? ` und ${m(`x=${a}`)}` : ''}.`,
      });
    }
    if (d === 4) {
      const a = rng.pick([1, 4, 9, 16, 25]);
      const k = rng.pick([1, 2, 3, 4, 6, 10]);
      const r = Math.sqrt(a);
      return askCore({
        instruction: `Wie steil ist ${m(`f(x)=${k === 1 ? '' : k}\\sqrt{x}`)} bei ${m(`x=${a}`)}?`,
        find: [{ name: `f'(${a})`, value: q(k, 2 * r), wrong: [[k * r, 'Das ist die Höhe bei dieser Stelle. Leite zuerst ab.', VALUE], [q(k * r, 2), 'Die Wurzel gehört in den Nenner: Die neue Hochzahl ist −½.', KEPT]] }],
        hints: [`${m('\\sqrt{x}=x^{\\frac{1}{2}}')}. Die Potenzregel gilt auch dafür.`, `${m(`f'(x)=\\frac{${k}}{2\\sqrt{x}}`)}.`],
        solution: `${m(`f'(${a})=\\frac{${k}}{2\\cdot ${r}}=${frac(k, 2 * r)}`)}.`,
      });
    }
    const n = d === 1 ? 2 : rng.int(2, 4);
    const a = d === 1 ? rng.int(1, 30) : d === 2 ? rng.int(2, 7) : nz(rng, -5, 5);
    if (d === 3) {
      const [k, b] = [rng.int(1, 3), nz(rng, -3, 3)];
      const v = q(-k, b ** (k + 1));
      return askCore({
        instruction: `Wie steil ist ${m(`f(x)=\\frac{1}{${k === 1 ? 'x' : `x^${k}`}}`)} bei ${m(`x=${b}`)}? Gib einen Bruch oder eine ganze Zahl an.`,
        find: [{ name: `f'(${b})`, value: v, wrong: [[q(1, b ** k), 'Das ist die Höhe. Leite zuerst ab.', VALUE], [q(-k, b ** (k - 1)), 'Um 1 kleiner heißt bei negativer Hochzahl: noch weiter ins Minus.', NEG]] }],
        hints: [`Schreib den Bruch als ${m(`x^{-${k}}`)} und nimm die Potenzregel.`, `${m(`f'(x)=-${k === 1 ? '' : k}x^{-${k + 1}}=-\\frac{${k}}{x^${k + 1}}`)}.`],
        solution: `${m(`f'(${b})=-\\frac{${k}}{${par(b)}^${k + 1}}=${frac(-k, b ** (k + 1))}`)}.`,
      });
    }
    return askCore({
      instruction: `Wie steil ist ${m(`f(x)=x^${n}`)} bei ${m(`x=${a}`)}?`,
      find: [{ name: `f'(${a})`, value: n * a ** (n - 1), wrong: [[a ** n, 'Das ist die Höhe bei dieser Stelle. Leite zuerst ab.', VALUE], [n * a ** n, 'Die Hochzahl muss noch um 1 kleiner werden.', KEPT]] }],
      hints: ['Erst ableiten, dann die Stelle einsetzen.', `${m(`f'(x)=${n}x${n > 2 ? `^${n - 1}` : ''}`)}.`],
      solution: `${m(`f'(${a})=${n}\\cdot ${a}${n > 2 ? `^${n - 1}` : ''}=${n * a ** (n - 1)}`)}.`,
    });
  },
};

/* ───────── Faktor- und Summenregel ───────── */
export const polyGen: Spec = {
  id: dfGen('poly-derive'),
  title: 'Polynome ableiten',
  skills: [dfSkill('sum')],
  difficulties: ALL,
  provokes: [CONST, KEPT, NOTMUL],
  ...lines(DF_STRATEGY),
  makeCore(rng, d) {
    const [a, b, c] = [nz(rng, -9, 9), nz(rng, -9, 9), nz(rng, -9, 9)];
    if (d === 1) return derive(poly([rng.int(2, 9), b]));
    if (d === 2) return derive(poly([rng.int(1, 9), b, c]));
    if (d === 3) return derive(rng.chance(0.5) ? poly([a, 0, b, c]) : poly([a, 0, 0, b, c]));
    if (d === 4) {
      const n = rng.int(2, 4);
      return derive(`\\frac{x^${n}}{${rng.pick([n, 2 * n, 3 * n])}}${signed(b, 'x^2')}${signed(c)}`.replace(n === 2 ? /([+-]\d*)x\^2(?=[+-]\d+$)/ : /$^/, '$1x'));
    }
    return derive(`\\frac{${rng.int(1, 6)}}{x}${signed(b, `x^${rng.int(2, 5)}`)}${signed(c, 'x')}${signed(nz(rng, -9, 9))}`, 'R*');
  },
};
export const polyAskGen: Spec = {
  id: dfGen('poly-ask'),
  title: 'Steigungen in Aufgaben',
  skills: [dfSkill('sum')],
  difficulties: ALL,
  provokes: [CONST, VALUE],
  ...VALUES,
  makeCore(rng, d): TaskCore {
    if (d === 1) {
      const [k, t] = [rng.int(2, 5), rng.int(1, 6)];
      return askCore({
        instruction: `Ein Wagen rollt los und legt nach t Sekunden ${m(`s(t)=${k}t^2`)} Meter zurück. Wie schnell ist er nach ${unitOf(t, 'Sekunde')} (in Metern je Sekunde)?`,
        find: [{ name: 'v', value: 2 * k * t, wrong: [[k * t * t, 'Das ist der Weg. Das Tempo ist die Ableitung davon.', VALUE], [k * t, 'Die Hochzahl 2 kommt als Faktor nach vorn.', NOTMUL]] }],
        hints: ['Das Tempo ist die Ableitung des Wegs.', `${m(`s'(t)=${2 * k}t`)}.`],
        solution: `${m(`s'(${t})=${2 * k}\\cdot ${t}=${2 * k * t}`)} Meter je Sekunde.`,
      });
    }
    if (d <= 3) {
      const c = d === 2 ? [nz(rng, -4, 4), nz(rng, -9, 9), nz(rng, -9, 9)] : [nz(rng, -2, 3), nz(rng, -4, 4), nz(rng, -6, 6), nz(rng, -9, 9)];
      const x = nz(rng, -3, 4);
      const p = polyPrime(c);
      return askCore({
        instruction: `Wie groß ist die Steigung von ${m(`f(x)=${poly(c)}`)} bei ${m(`x=${x}`)}?`,
        find: [{ name: `f'(${x})`, value: evalPoly(p, x), wrong: [[evalPoly(c, x), 'Das ist die Höhe. Leite zuerst ab.', VALUE], [evalPoly(p, x) + c.at(-1)!, 'Die Zahl ohne x fällt beim Ableiten weg.', CONST]] }],
        hints: ['Leite jeden Summanden einzeln ab. Danach setzt du ein.', `${m(`f'(x)=${poly(p)}`)}.`],
        solution: `${m(`f'(x)=${poly(p)}`)}, also ${m(`f'(${x})=${evalPoly(p, x)}`)}.`,
      });
    }
    if (d === 4) {
      const [a, x0] = [nz(rng, -5, 5), nz(rng, -6, 6)];
      const [b, c] = [-2 * a * x0, rng.int(-9, 9)];
      return askCore({
        instruction: `Wo hat ${m(`f(x)=${poly([a, b, c])}`)} eine waagerechte Tangente, also die Steigung 0?`,
        find: [{ name: 'x', value: x0, wrong: [[-x0, 'Achte auf das Vorzeichen beim Umstellen.'], [c, 'Gesucht ist die Stelle x, nicht die Zahl am Ende.'], [2 * x0, 'Die Vorzahl von x² wird beim Ableiten verdoppelt.']] }],
        hints: ['Leite ab und setz die Ableitung gleich 0.', `${m(`${poly([2 * a, b])}=0`)}.`],
        solution: `${m(`${poly([2 * a, b])}=0`)} ergibt ${m(`x=${x0}`)}.`,
      });
    }
    const [a, b, x1] = [nz(rng, -4, 4), nz(rng, -9, 9), rng.pick([1, 2, 3, -1, -2])];
    const [s1, s0] = [2 * a * x1 + b, b];
    return askCore({
      instruction: `${m('f(x)=ax^2+bx+4')} hat bei ${m('x=0')} die Steigung ${s0} und bei ${m(`x=${x1}`)} die Steigung ${s1}. Wie groß sind a und b?`,
      find: [
        { name: 'a', value: a, wrong: [[2 * a, 'Beim Ableiten kommt eine 2 nach vorn. Teile noch durch 2.', NOTMUL], [s1 - s0, `Teile noch durch ${2 * x1}.`]] },
        { name: 'b', value: b, wrong: [[4, 'Das ist die Zahl ohne x. Sie hat mit der Steigung nichts zu tun.', CONST]] },
      ],
      check: `2\\cdot a\\cdot ${par(x1)}+b=${s1}`,
      hints: [`${m("f'(x)=2ax+b")}. Bei 0 bleibt nur b übrig.`, `${m(`${2 * x1}a${signed(b)}=${s1}`)}.`],
      solution: `${m(`b=${b}`)} und ${m(`a=${s1 - b}:${par(2 * x1)}=${a}`)}.`,
    });
  },
};

/* ───────── eˣ, ln, sin, cos ───────── */
export const elementaryGen: Spec = {
  id: dfGen('elementary-derive'),
  title: 'Grundfunktionen ableiten',
  skills: [dfSkill('elementary')],
  difficulties: ALL,
  provokes: [EXP, COS],
  ...lines(),
  makeCore(rng, d) {
    const F = ['e^x', '\\ln(x)', '\\sin(x)', '\\cos(x)'] as const;
    const [i, j] = rng.shuffle([0, 1, 2, 3]) as [number, number];
    const k = (r = 9): number => nz(rng, -r, r);
    const [f, g] = [F[i]!, F[j]!];
    const set = [i, j].includes(1) || i === 1 ? 'R+' : 'R';
    if (d === 1) return derive(`${lead(rng.int(1, 9), f)}`, i === 1 ? 'R+' : 'R');
    if (d === 2) return derive(`${lead(k(), f)}${signed(k(), 'x')}${rng.chance(0.4) ? signed(k()) : ''}`, i === 1 ? 'R+' : 'R');
    if (d === 3) return derive(`${lead(k(), f)}${signed(k(), g)}`, set);
    if (d === 4) return derive(`${lead(k(), f)}${signed(k(), g)}${signed(k(4), `x^${rng.int(2, 5)}`)}`, set);
    return derive(`${lead(k(), f)}${signed(k(), g)}${rng.chance(0.5) ? `+\\frac{${rng.int(1, 9)}}{x}` : `${signed(rng.pick([2, 4, 6, 8]), '\\sqrt{x}')}`}`, 'R+');
  },
};
export const elementaryAskGen: Spec = {
  id: dfGen('elementary-value'),
  title: 'Steigung bei eˣ, ln, sin, cos',
  skills: [dfSkill('elementary')],
  difficulties: [2, 4, 5],
  provokes: [COS, VALUE],
  ...VALUES,
  makeCore(rng, d) {
    const [a, b, c] = [nz(rng, -8, 8), nz(rng, -8, 8), rng.int(2, 9)];
    if (d === 2) {
      const [t, value, why, bad] = rng.pick([
        [`${lead(a, '\\sin(x)')}${signed(b, 'x')}`, a + b, `\\cos(0)=1`, b],
        [`${lead(a, 'e^x')}${signed(b, 'x')}`, a + b, 'e^0=1', a],
        [`${lead(a, '\\cos(x)')}${signed(b, 'x')}`, b, '\\sin(0)=0', a + b],
      ] as const);
      return askCore({
        instruction: `Wie groß ist die Steigung von ${m(`f(x)=${t}`)} bei ${m('x=0')}?`,
        find: [{ name: "f'(0)", value, wrong: [[bad, 'Leite zuerst ab, setz dann 0 ein.', VALUE]] }],
        hints: ['Leite jeden Teil ab. Danach setzt du 0 ein.', `Merk dir ${m(why)}.`],
        solution: `Mit ${m(why)} kommt ${m(String(value))} heraus.`,
      });
    }
    if (d === 4)
      return askCore({
        instruction: `An welcher Stelle hat ${m(`f(x)=${lead(c * rng.pick([1, 2, 3]), '\\ln(x)')}`).replace(/\d+\\ln/, `${c}\\ln`)} die Steigung ${m(frac(c, Math.abs(a) + 1))}?`,
        find: [{ name: 'x', value: Math.abs(a) + 1, wrong: [[q(1, Math.abs(a) + 1), 'Setz die Ableitung gleich der Steigung und löse nach x auf.'], [c, `Die ${c} steht im Zähler. Gesucht ist der Nenner.`]] }],
        hints: ['Die Ableitung von ln x ist 1/x.', `${m(`\\frac{${c}}{x}=${`\\frac{${c}}{${Math.abs(a) + 1}}`}`)}.`],
        solution: `${m(`f'(x)=\\frac{${c}}{x}`)}, also ${m(`x=${Math.abs(a) + 1}`)}.`,
      });
    return askCore({
      instruction: `${m('f(x)=a\\cdot e^x+b\\cdot\\sin(x)')} hat bei ${m('x=0')} die Höhe ${a} und die Steigung ${a + b}. Wie groß sind a und b?`,
      find: [
        { name: 'a', value: a, wrong: [[a + b, 'Das ist die Steigung. Die Höhe bei 0 kommt nur von a.', VALUE]] },
        { name: 'b', value: b, wrong: [[a + b, 'In der Steigung stecken a und b zusammen.'], [-b, 'Die Ableitung von sin ist plus cos.', COS]] },
      ],
      check: `a+b=${a + b}`,
      hints: ['Bei 0 ist e hoch x gleich 1, der Sinus 0 und der Kosinus 1.', `Höhe: ${m(`a=${a}`)}. Steigung: ${m(`a+b=${a + b}`)}.`],
      solution: `${m(`a=${a}`)} und ${m(`b=${a + b}${signed(-a)}=${b}`)}.`,
    });
  },
};
export const cycleGen: Spec = {
  id: dfGen('elementary-choice'),
  title: 'Welche Ableitung gehört dazu?',
  skills: [dfSkill('elementary')],
  difficulties: [1, 3],
  provokes: [COS, EXP],
  ...VALUES,
  makeCore(rng, d) {
    const k = rng.int(2, 9);
    const neg = d === 3 && rng.chance(0.5);
    const s = neg ? '-' : '';
    const o = neg ? '' : '-';
    const kind = rng.int(0, 3);
    const data = [
      [`${s}${k}\\sin(x)`, `${s}${k}\\cos(x)`, [[`${o}${k}\\cos(x)`, 'Aus sin wird plus cos. Das Minus kommt erst beim Ableiten von cos.', COS], [`${s}${k}\\sin(x)`, 'Nur die e-Funktion bleibt beim Ableiten gleich.']]],
      [`${s}${k}\\cos(x)`, `${o}${k}\\sin(x)`, [[`${s}${k}\\sin(x)`, 'Beim Ableiten von cos dreht sich das Vorzeichen.', COS], [`${o}${k}\\cos(x)`, 'Aus cos wird sin.']]],
      [`${s}${k}e^x`, `${s}${k}e^x`, [[`${s}${k}xe^{x-1}`, 'Die Potenzregel gilt nur, wenn x unten steht.', EXP], [`${s}e^x`, `Die ${k} bleibt als Faktor stehen.`]]],
      [`${s}${k}\\ln(x)`, `${s}\\frac{${k}}{x}`, [[`${s}\\frac{1}{${k}x}`, `Die ${k} bleibt im Zähler.`], [`${s}${k}e^x`, 'e-Funktion und ln sind Umkehrungen, aber nicht Ableitungen voneinander.']]],
    ] as const;
    const [f, right, wrong] = data[kind]!;
    return choiceCore({
      instruction: `Leite im Kopf ab: ${m(`f(x)=${f}`)}`,
      question: 'Welche Ableitung stimmt?',
      options: shuffle(rng, [
        { text: m(right), correct: true, feedback: 'Richtig.' },
        ...wrong.map((w) => ({ text: m(w[0]), correct: false, feedback: w[1], ...((w as readonly unknown[])[2] ? { bug: (w as readonly unknown[])[2] as typeof COS } : {}) })),
        { text: m('0'), correct: false, feedback: 'Null kommt nur heraus, wenn gar kein x vorkommt.' },
      ]),
      explanation: `sin wird cos, cos wird minus sin, ln x wird 1/x, und e hoch x bleibt, wie es ist. Der Faktor ${neg ? '−' : ''}${k} bleibt immer stehen.`,
    });
  },
};
export const BASIC_GENERATORS: readonly Spec[] = [rateGen, quotientLimitGen, rateMeaningGen, powerGen, powerValueGen, polyGen, polyAskGen, elementaryGen, elementaryAskGen, cycleGen];

/** Mittelwert, Arbeit, Rotationskörper, Bogenlänge, uneigentliche Integrale. */
import { askCore } from '@core/learning/generator/ask';
import { choiceCore, shuffle } from '@core/learning/generator/choice';
import { itBug as B, itGen, itSkill } from '../ids';
import { ALL, frac, lead, m, nz, poly, polyArea, q, rat60, signed, type Spec, tex, unit, VALUES } from './common';

const MEAN = B('mean-not-divided');
export const meanGen: Spec = {
  id: itGen('mean-value'), title: 'Mittelwert einer Funktion', skills: [itSkill('mean')], difficulties: ALL, provokes: [MEAN], ...VALUES,
  makeCore(rng, d) {
    if (d === 5) {
      const [k, b, c] = [rng.int(1, 4), rng.int(2, 9), rng.int(0, 9)];
      const M = k * b * b + c;
      return askCore({
        instruction: `Bis zu welcher Stelle ${m('b>0')} muss man gehen, damit ${m(`f(x)=${poly([3 * k, 0, c])}`)} zwischen 0 und b den Mittelwert ${M} hat?`,
        find: [{ name: 'b', value: b, wrong: [[b * b, 'Zieh noch die Wurzel.']] }],
        hints: ['Integriere von 0 bis b und teile durch b.', `${m(`${lead(k, 'b^2')}${signed(c)}=${M}`)}.`],
        solution: `${m(`b^2=${b * b}`)}, also ${m(`b=${b}`)}.`,
      });
    }
    const a = d <= 2 ? 0 : rng.int(-2, 2);
    const w = rng.int(d === 1 ? 2 : 1, d === 1 ? 9 : 4) + (d === 1 ? 0 : 1);
    const b = a + w;
    const f = d === 1 ? [2 * rng.int(1, 6), rng.int(0, 9)] : d === 2 ? [3 * rng.int(1, 3), 0, rng.int(0, 9)] : d === 3 ? [3 * nz(rng, -2, 2), 2 * nz(rng, -3, 3), rng.int(-5, 5)] : [4 * nz(rng, -2, 2), 0, 2 * nz(rng, -4, 4), rng.int(-5, 5)];
    const I = polyArea(f, a, b);
    return askCore({
      instruction: d === 1 ? `Ein Ofen heizt auf. Nach t Minuten ist er um ${m(`${poly(f, 't')}`)} Grad wärmer als am Anfang. Wie viel wärmer war er im Mittel in den ersten ${w} Minuten?` : `Wie groß ist der Mittelwert von ${m(`f(x)=${poly(f)}`)} zwischen ${a} und ${b}?`,
      find: [{ name: '\\text{Mittelwert}', value: rat60(I / w), wrong: [[rat60(I), `Das ist das ganze Integral. Verteile es noch auf die Breite ${w}.`, MEAN], [rat60(I / 2), 'Geteilt wird durch die Breite, nicht durch 2.']] }],
      hints: ['Integral ausrechnen, dann durch die Breite teilen.', `Das Integral ist ${m(tex(I))}, die Breite ${w}.`],
      solution: `${m(`\\frac{1}{${w}}\\cdot ${I < 0 ? `(${tex(I)})` : tex(I)}=${tex(I / w)}`)}.`,
    });
  },
};
export const workGen: Spec = {
  id: itGen('mean-work'), title: 'Arbeit, Menge, Weg', skills: [itSkill('mean')], difficulties: [2, 3, 4], provokes: [B('derived')], ...VALUES,
  makeCore(rng, d) {
    if (d === 4) {
      const [D, s1] = [2 * rng.int(1, 9), rng.int(1, 4)];
      const s2 = s1 + rng.int(1, 4);
      const W = (D * (s2 * s2 - s1 * s1)) / 2;
      return askCore({
        instruction: `Eine Feder hat die Kraft ${m(`F(s)=${D}s`)} (in Newton, s in Zentimetern). Sie ist schon ${s1} cm gespannt. Wie viel Arbeit kostet es, sie auf ${s2} cm zu spannen (in Ncm)?`,
        find: [{ name: 'W', value: W, wrong: [[(D * s2 * s2) / 2, `So viel wäre es ab der entspannten Feder. Die ersten ${s1} cm sind schon geschafft.`, B('lower-forgotten')], [D * s2 * (s2 - s1), 'Die Kraft ist nicht die ganze Zeit so groß. Sie wächst erst an.'], [(D * (s2 - s1) ** 2) / 2, `Quadriere jede Grenze für sich, nicht den Unterschied.`]] }],
        hints: ['Arbeit ist das Integral der Kraft über den Weg.', `${m(`[${lead(D / 2, 's^2')}]_{${s1}}^{${s2}}`)}.`],
        solution: `${m(`${D / 2}\\cdot(${s2}^2-${s1}^2)=${W}`)} Ncm. Der zweite Teil des Wegs kostet mehr als der erste.`,
      });
    }
    const t = rng.int(2, 8);
    if (d === 2) {
      const D = 2 * rng.int(1, 12);
      return askCore({
        instruction: `Eine Feder drückt umso stärker zurück, je weiter du sie spannst: ${m(`F(s)=${D}s`)} (in Newton, s in Zentimetern). Wie viel Arbeit steckt nach ${t} cm in ihr (in Ncm)?`,
        find: [{ name: 'W', value: (D * t * t) / 2, wrong: [[D * t * t, 'So wäre es, wenn die Kraft von Anfang an voll da wäre. Im Mittel ist sie nur halb so groß.', B('not-divided')], [D * t, 'Das ist die Kraft am Ende, nicht die Arbeit.']] }],
        hints: ['Unter der Kraftkurve liegt ein Dreieck. Seine Fläche ist die Arbeit.', `${m(`\\int_0^{${t}}${D}s\\,ds=[${lead(D / 2, 's^2')}]_0^{${t}}`)}.`],
        solution: `${m(`${D / 2}\\cdot ${t}^2=${(D * t * t) / 2}`)} Ncm.`,
      });
    }
    const [k, v] = [rng.int(1, 3), rng.int(5, 20)];
    const T = rng.int(2, 5);
    const s = k * T ** 3 + v * T;
    return askCore({
      instruction: `Eine Pumpe läuft an und fördert ${m(`f(t)=${3 * k}t^2+${v}`)} Liter je Minute. Wie viele Liter sind es in den ersten ${unit(T, 'Minute')} zusammen?`,
      find: [{ name: '\\text{Liter}', value: s, wrong: [[3 * k * T * T + v, 'Das ist der Durchfluss am Ende, nicht die Menge.'], [6 * k * T, 'Das ist die Ableitung. Hier musst du integrieren.', B('derived')], [(3 * k * T * T + v) * T, 'So viel floss nicht von Anfang an.']] }],
      hints: ['Die Menge ist das Integral des Durchflusses.', `Stammfunktion ${m(`${lead(k, 't^3')}+${v}t`)}.`],
      solution: `${m(`${lead(k, `\\cdot ${T}^3`).replace(/^\\cdot /, '')}+${v}\\cdot ${T}=${s}`)} Liter.`,
    });
  },
};

const SQ = B('rotation-square');
export const rotationGen: Spec = {
  id: itGen('rotation-volume'), title: 'Volumen eines Rotationskörpers', skills: [itSkill('rotation')], difficulties: ALL, provokes: [SQ], ...VALUES,
  makeCore(rng, d) {
    const make = (f: string, sq: string, a: number, b: number, V: number, plain: number | undefined, more = '') => askCore({
      instruction: `${more}${m(`f(x)=${f}`)} kreist zwischen ${a} und ${b} um die x-Achse. Das Volumen ist ${m('V=k\\cdot\\pi')}. Wie groß ist k?`,
      find: [{ name: 'k', value: rat60(V), wrong: [...(plain === undefined ? [] : [[rat60(plain), 'Der Radius muss ins Quadrat: Jede Scheibe ist ein Kreis.', SQ] as const]), [rat60(2 * V), 'Ein Kreis hat die Fläche π mal Radius zum Quadrat, ohne 2.']] }],
      hints: ['Zerleg den Körper in dünne Scheiben. Jede ist ein Kreis mit dem Radius f(x).', `${m(`f(x)^2=${sq}`)}. Integriere das von ${a} bis ${b}.`],
      solution: `${m(`\\int_{${a}}^{${b}}(${sq})\\,dx=${tex(V)}`)}, also ${m(`V=${tex(V)}\\pi`)}.`,
    });
    if (d === 1) { const [k, b] = [rng.int(1, 9), rng.int(1, 6)]; const c = 2 * k; return make(`\\sqrt{${c}x}`, `${c}x`, 0, b, polyArea([c, 0], 0, b), undefined); }
    if (d === 2) { const [k, b] = [rng.int(1, 4), rng.int(1, 6)]; return make(lead(k, 'x'), lead(k * k, 'x^2'), 0, b, polyArea([k * k, 0, 0], 0, b), polyArea([k, 0], 0, b), 'Ein Kegel entsteht: '); }
    if (d === 3) { const [k, c, b] = [rng.int(1, 3), rng.int(1, 4), rng.int(1, 4)]; const s = [k * k, 2 * k * c, c * c]; return make(poly([k, c]), poly(s), 0, b, polyArea(s, 0, b), polyArea([k, c], 0, b), 'Ein Eimer liegt auf der Seite: '); }
    if (d === 4) { const r = rng.int(2, 7); const h = rng.int(1, r); const s = [-1, 0, r * r]; return make(`\\sqrt{${r * r}-x^2}`, `${r * r}-x^2`, r - h, r, polyArea(s, r - h, r), undefined, `Von einer Kugel mit Radius ${r} wird eine Kappe abgeschnitten: `); }
    const [c, a] = [rng.int(1, 5), rng.int(1, 2)];
    const b = a + rng.int(1, 2);
    const s = [1, 0, 2 * c, 0, c * c];
    return make(`x^2+${c}`, poly(s), a - 1, b, polyArea(s, a - 1, b), polyArea([1, 0, c], a - 1, b), 'Eine Vase liegt auf der Seite: ');
  },
};
export const rotationSetup: Spec = {
  id: itGen('rotation-setup'), title: 'Welches Integral gibt das Volumen?', skills: [itSkill('rotation')], difficulties: [1, 3], provokes: [SQ], ...VALUES,
  makeCore(rng, d) {
    const [k, b] = [rng.int(2, 9), rng.int(2, 9)];
    const c = rng.int(1, 9);
    const f = d === 1 ? `${k}x` : `x+${c}`;
    const br = d === 1 ? `(${f})` : `(${f})`;
    return choiceCore({
      instruction: `${m(`f(x)=${f}`)} kreist zwischen 0 und ${b} um die x-Achse.`,
      question: 'Welcher Ansatz gibt das Volumen?',
      options: shuffle(rng, [
        { text: m(`\\pi\\int_0^{${b}}${br}^2\\,dx`), correct: true, feedback: 'Richtig. Lauter dünne Kreisscheiben mit dem Radius f(x).' },
        { text: m(`\\pi\\int_0^{${b}}${br}\\,dx`), correct: false, feedback: 'Der Radius muss ins Quadrat, sonst ist es keine Kreisfläche.', bug: SQ },
        { text: m(`\\pi\\left(\\int_0^{${b}}${br}\\,dx\\right)^2`), correct: false, feedback: 'Erst quadrieren, dann integrieren: Jede Scheibe hat ihren eigenen Radius.', bug: SQ },
        { text: m(`2\\pi\\int_0^{${b}}${br}\\,dx`), correct: false, feedback: 'Das wären Umfänge, keine Kreisflächen.' },
      ]),
      explanation: 'Scheibe für Scheibe: Kreisfläche mal Dicke, dann alles zusammenzählen.',
    });
  },
};

const ARC = B('arc-square');
const TRIPLES = [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17], [7, 24, 25]] as const;
export const arcGen: Spec = {
  id: itGen('arc-length'), title: 'Wie lang ist die Kurve?', skills: [itSkill('arc')], difficulties: ALL, provokes: [ARC], ...VALUES,
  makeCore(rng, d) {
    const T = rng.pick(TRIPLES);
    const [up, run, len] = T;
    const n = rng.int(1, 5);
    if (d === 1) return askCore({
      instruction: `Ein gerades Geländer folgt ${m(`f(x)=\\frac{${up}}{${run}}x`)} von 0 bis ${run * n}. Wie lang ist es? Rechne mit ${m("\\int\\sqrt{1+f'(x)^2}\\,dx")}.`,
      find: [{ name: 'L', value: len * n, wrong: [[run * n, 'Das ist nur die Strecke am Boden.'], [(run + up) * n, 'Das wären beide Wege am Rand, nicht die Schräge.']] }],
      hints: [`Die Steigung ist überall ${m(`\\frac{${up}}{${run}}`)}. Unter der Wurzel steht ihr Quadrat.`, `${m(`\\sqrt{1+\\frac{${up * up}}{${run * run}}}=\\frac{${len}}{${run}}`)}, mal ${run * n}.`],
      solution: `${m(`\\frac{${len}}{${run}}\\cdot ${run * n}=${len * n}`)}. Pythagoras liefert dasselbe.`,
    });
    if (d === 2) {
      // Seil als flache Parabel: L ≈ w + 8h²/(3w)
      // flach genug für die Näherung: höchstens ein Zehntel Durchhang
      const w = rng.pick([30, 40, 50, 60, 80, 90, 100, 120, 150]);
      const h = rng.int(1, Math.min(9, w / 10));
      return askCore({
        instruction: `Eine Stromleitung hängt zwischen zwei Masten, die ${w} m voneinander entfernt sind. In der Mitte hängt sie ${h} m durch. Für flache Bögen ergibt das Integral ${m('L\\approx w+\\frac{8h^2}{3w}')}. Wie viel länger als ${w} m ist das Seil? Gib den Bruch in Metern an.`,
        find: [{ name: 'L-w', value: q(8 * h * h, 3 * w), wrong: [[q(3 * w * w + 8 * h * h, 3 * w), 'Das ist die ganze Länge. Gefragt ist nur, was dazukommt.'], ...(h > 1 ? [[q(8 * h, 3 * w), 'Der Durchhang geht im Quadrat ein.', ARC] as const] : [])] }],
        hints: ['Setz nur in den zweiten Summanden ein.', `${m(`\\frac{8\\cdot ${h * h}}{3\\cdot ${w}}`)}.`],
        solution: `${m(`\\frac{${8 * h * h}}{${3 * w}}=${frac(8 * h * h, 3 * w)}`)} m, also rund ${((8 * h * h) / (3 * w)).toFixed(2).replace('.', ',')} m.`,
      });
    }
    if (d === 3) {
      const [p, r] = [rng.int(1, 5), rng.int(1, 4)];
      const [a, b] = [p * p - 1, (p + r) ** 2 - 1];
      return askCore({
        instruction: `${m('f(x)=\\frac{2}{3}x\\sqrt{x}')} hat die Ableitung ${m('\\sqrt{x}')}. Wie lang ist die Kurve von ${a} bis ${b}?`,
        find: [{ name: 'L', value: q(2 * ((p + r) ** 3 - p ** 3), 3), wrong: [[q((p + r) ** 3 - p ** 3, 1), `Die Stammfunktion von ${m('\\sqrt{1+x}')} hat den Faktor ${m('\\frac{2}{3}')}.`, B('not-divided')], [b - a, 'Das ist nur die Strecke auf der x-Achse.']] }],
        hints: [`Unter der Wurzel steht ${m('1+x')}, denn ${m('(\\sqrt{x})^2=x')}.`, `Stammfunktion ${m('\\frac{2}{3}(1+x)^{\\frac{3}{2}}')}. Die Klammer ist oben ${(p + r) ** 2}, unten ${p * p}.`],
        solution: `${m(`\\frac{2}{3}(${p + r}^3-${p}^3)=${frac(2 * ((p + r) ** 3 - p ** 3), 3)}`)}.`,
      });
    }
    if (d === 4) {
      const [a, w] = [rng.int(1, 4), rng.int(1, 5)];
      const b = a + w;
      const F = (x: number): [number, number] => [x ** 4 - 3, 6 * x];
      const [[n1, d1], [n2, d2]] = [F(a), F(b)];
      return askCore({
        instruction: `Für ${m('f(x)=\\frac{x^3}{6}+\\frac{1}{2x}')} wird ${m("1+f'(x)^2")} zum Quadrat von ${m('\\frac{x^2}{2}+\\frac{1}{2x^2}')}. Wie lang ist die Kurve von ${a} bis ${b}?`,
        find: [{ name: 'L', value: q(n2 * d1 - n1 * d2, d1 * d2), wrong: [[q((b ** 4 + 3) * 6 * a - (a ** 4 + 3) * 6 * b, 36 * a * b), 'Das ist der Höhenunterschied. Achte auf das Vorzeichen beim zweiten Summanden.']] }],
        hints: ['Die Wurzel hebt das Quadrat auf. Du integrierst also nur noch die Klammer.', `Stammfunktion ${m('\\frac{x^3}{6}-\\frac{1}{2x}')}.`],
        solution: `${m(`\\left(${frac(b ** 3, 6)}-\\frac{1}{${2 * b}}\\right)-\\left(${frac(a ** 3, 6)}-\\frac{1}{${2 * a}}\\right)=${frac(n2 * d1 - n1 * d2, d1 * d2)}`)}.`,
      });
    }
    const x = run * n;
    return askCore({
      instruction: `${m(`f(x)=\\frac{${up}}{${run}}x`)} kreist von 0 bis ${x} um die x-Achse. Es entsteht ein Trichter. Seine Mantelfläche ist ${m("2\\pi\\int f(x)\\sqrt{1+f'(x)^2}\\,dx=k\\cdot\\pi")}. Wie groß ist k?`,
      find: [{ name: 'k', value: up * n * len * n, wrong: [[2 * up * n * len * n, 'Beim Integrieren von x kommt noch ein ½ dazu.', B('not-divided')], [up * n * x, 'Der Umfang wandert die Schräge entlang, nicht die Achse.']] }],
      hints: [`Die Wurzel ist überall ${m(`\\frac{${len}}{${run}}`)}.`, `${m(`2\\cdot\\frac{${up}}{${run}}\\cdot\\frac{${len}}{${run}}\\cdot\\frac{${x}^2}{2}`)}.`],
      solution: `${m(`k=${up * n}\\cdot ${len * n}=${up * n * len * n}`)}. Das ist Radius mal Schräge, wie beim Kegel.`,
    });
  },
};
export const arcSetup: Spec = {
  id: itGen('arc-setup'), title: 'Was steht unter der Wurzel?', skills: [itSkill('arc')], difficulties: [1, 3], provokes: [ARC], ...VALUES,
  makeCore(rng, d) {
    const [k, n] = [rng.int(2, 9), rng.int(1, 9)];
    const [f, sq, df, own] = d === 1 ? [`${k}x^2`, `${4 * k * k}x^2`, `${2 * k}x`, `${k * k}x^4`] : rng.chance(0.5) ? [`e^{${k}x}+${n}`, `${k * k}e^{${2 * k}x}`, `${k}e^{${k}x}`, `(e^{${k}x}+${n})^2`] : [`\\sin(${k}x)+${n}`, `${k * k}\\cos^2(${k}x)`, `${k}\\cos(${k}x)`, `(\\sin(${k}x)+${n})^2`];
    return choiceCore({
      instruction: `Du suchst die Länge der Kurve ${m(`f(x)=${f}`)}.`,
      question: 'Welcher Term wird integriert?',
      options: shuffle(rng, [
        { text: m(`\\sqrt{1+${sq}}`), correct: true, feedback: 'Richtig. 1 plus Steigung zum Quadrat.' },
        { text: m(`\\sqrt{1+${df}}`), correct: false, feedback: 'Die Steigung gehört ins Quadrat, wie bei Pythagoras.', bug: ARC },
        { text: m(`\\sqrt{1+${own}}`), correct: false, feedback: 'Gebraucht wird die Steigung f′, nicht die Höhe f.' },
      ]),
      explanation: 'Jedes winzige Stück ist die lange Seite eines rechtwinkligen Dreiecks: 1 nach rechts, f′ nach oben.',
    });
  },
};

const END = B('endless');
export const improperGen: Spec = {
  id: itGen('improper-value'), title: 'Fläche bis ins Unendliche', skills: [itSkill('improper')], difficulties: ALL, provokes: [B('not-divided'), B('bounds-swapped')], ...VALUES,
  makeCore(rng, d) {
    const a = rng.int(1, 6);
    const k = rng.int(1, 9);
    const ask = (I: string, v: number, den: number, hint: string, sol: string, bad: readonly (readonly [{ num: number; den: number }, string, typeof END?])[]) =>
      askCore({ instruction: `Wie groß ist ${m(I)}?`, find: [{ name: '\\text{Wert}', value: q(v, den), wrong: [...bad, [0, 'Der Term geht gegen 0, die Fläche aber nicht.']] }], hints: ['Setz erst eine feste Grenze b ein. Dann schaust du, wohin es läuft, wenn b immer größer wird.', hint], solution: sol });
    if (d === 1) return ask(`\\int_{${a}}^{\\infty}\\frac{${k}}{x^2}\\,dx`, k, a, `${m(`\\left[-\\frac{${k}}{x}\\right]_{${a}}^{b}=${frac(k, a)}-\\frac{${k}}{b}`)}.`, `Für große b verschwindet der Rest, es bleibt ${m(frac(k, a))}.`, [[q(-k, a), 'Die untere Grenze wird abgezogen: minus minus.', B('bounds-swapped')]]);
    if (d === 2) { const c = rng.int(1, 6); return ask(`\\int_0^{\\infty}${lead(k, `e^{-${c === 1 ? '' : c}x}`)}\\,dx`, k, c, `Stammfunktion ${m(`-${frac(k, c)}e^{-${c === 1 ? '' : c}x}`)}. Bei 0 ist die e-Funktion 1.`, `Oben läuft es gegen 0, unten steht ${m(`-${frac(k, c)}`)}. Also ${m(frac(k, c))}.`, [[q(k * c, 1), 'Durch die Zahl im Exponenten teilen, nicht malnehmen.', B('inner-multiplied')], [q(-k, c), 'Die untere Grenze wird abgezogen.', B('bounds-swapped')]]); }
    if (d === 3) { const n = rng.int(3, 5); return ask(`\\int_{${a}}^{\\infty}\\frac{${k}}{x^${n}}\\,dx`, k, (n - 1) * a ** (n - 1), `Stammfunktion ${m(`-\\frac{${k}}{${n - 1}x^{${n - 1}}}`)}.`, `${m(`\\frac{${k}}{${n - 1}\\cdot ${a}^{${n - 1}}}=${frac(k, (n - 1) * a ** (n - 1))}`)}.`, [[q(k, a ** (n - 1)), `Teile noch durch ${n - 1}.`, B('not-divided')]]); }
    if (d === 4) { const r = rng.int(1, 9); return askCore({
      instruction: `${m(`\\frac{${k}}{\\sqrt{x}}`)} schießt bei 0 nach oben. Wie groß ist trotzdem ${m(`\\int_0^{${r * r}}\\frac{${k}}{\\sqrt{x}}\\,dx`)}?`,
      find: [{ name: '\\text{Wert}', value: 2 * k * r, wrong: [[k * r, `Die Stammfunktion ist ${m(`${2 * k}\\sqrt{x}`)}.`, B('not-divided')], [2 * k * r * r, 'Zieh noch die Wurzel aus der Grenze.']] }],
      hints: ['Beginn bei einer kleinen Zahl a statt bei 0. Dann lässt du a gegen 0 gehen.', `${m(`${2 * k}\\sqrt{${r * r}}-${2 * k}\\sqrt{a}`)}.`],
      solution: `Der zweite Teil verschwindet, es bleibt ${m(`${2 * k}\\cdot ${r}=${2 * k * r}`)}.`,
    }); }
    const [n, s] = [rng.int(2, 9), rng.int(2, 6)];
    return askCore({
      instruction: `Eine Dichte soll insgesamt die Fläche 1 haben: ${m(`\\int_0^{\\infty}k\\cdot e^{-${n}x}\\,dx=1`)}. Wie groß muss k sein? Und welchen Wert hat dann ${m(`\\int_0^{\\infty}${s}k\\cdot e^{-${n * s}x}\\,dx`)}?`,
      find: [{ name: 'k', value: n, wrong: [[q(1, n), `Das Integral ist ${m(`\\frac{k}{${n}}`)}. Es soll 1 sein.`]] }, { name: '\\text{Wert}', value: 1, wrong: [[s, `Auch die Zahl im Exponenten ist ${s}-mal so groß.`, B('inner-forgotten')]] }],
      hints: [`Das erste Integral ist ${m(`\\frac{k}{${n}}`)}.`, `Das zweite ist ${m(`\\frac{${s}k}{${n * s}}`)}.`],
      solution: `${m(`k=${n}`)}. Beim zweiten kürzt sich die ${s}: wieder 1.`,
    });
  },
};
export const improperChoice: Spec = {
  id: itGen('improper-exists'), title: 'Endlich oder unendlich?', skills: [itSkill('improper')], difficulties: [1, 3], provokes: [END], ...VALUES,
  makeCore(rng, d) {
    const [k, a, n, c] = [rng.int(1, 9), rng.int(1, 6), rng.int(2, 6), rng.int(1, 5)];
    const ok = rng.chance(0.5);
    const [t, why] = ok
      ? rng.pick(d === 3 ? [[`\\frac{${k}}{x\\sqrt{x}}`, 'Die Hochzahl 3/2 ist größer als 1. Das reicht gerade.'], [`\\frac{${k}}{x^2+${n}}`, 'Der Bruch ist immer kleiner als mit x² allein, und dort ist die Fläche schon endlich.'], [`${lead(k, `x\\cdot e^{-${lead(c, 'x')}}`)}`, 'Die e-Funktion fällt so schnell, dass auch das x davor nichts ändert.']] : [[`\\frac{${k}}{x^${n}}`, `Die Stammfunktion hat x im Nenner und läuft gegen 0.`], [`${lead(k, `e^{-${lead(c, 'x')}}`)}`, 'Die e-Funktion fällt schneller als jede Potenz.']] as [string, string][])
      : rng.pick(d === 3 ? [[`\\frac{${k}x}{x^2+${n}}`, 'Weit draußen sieht das aus wie 1/x.'], [`\\frac{x+${k}}{x}`, 'Der Term geht nicht einmal gegen 0, sondern gegen 1.'], [`\\frac{${k}}{x+${n}}`, 'Das ist 1/x, nur verschoben. Der Logarithmus wächst weiter.']] : [[`\\frac{${k}}{x}`, 'ln wächst langsam, aber ohne Grenze.'], [`\\frac{${k}}{\\sqrt{x}}`, 'Die Wurzel in der Stammfunktion wächst ohne Grenze.']] as [string, string][]);
    return choiceCore({
      instruction: `Unter ${m(`f(x)=${t}`)} liegt ein Streifen von ${m(`x=${a}`)} bis ins Unendliche.`,
      question: 'Ist seine Fläche endlich?',
      options: [
        { text: 'Ja, sie nähert sich einer festen Zahl.', correct: ok, feedback: ok ? `Richtig. ${why}` : why },
        { text: 'Nein, sie wächst über jede Grenze.', correct: !ok, feedback: ok ? why : `Richtig. ${why}`, ...(ok ? { bug: END } : {}) },
        { text: 'Nein, denn der Streifen ist unendlich lang.', correct: false, feedback: ok ? 'Lang heißt nicht groß. Wird der Streifen schnell genug schmal, bleibt die Fläche endlich.' : 'Das Ergebnis stimmt hier, der Grund aber nicht: Es gibt unendlich lange Streifen mit endlicher Fläche.', bug: END },
      ],
      explanation: `Bei ${m('\\frac{1}{x^n}')} entscheidet die Hochzahl: Ist n größer als 1, bleibt die Fläche endlich. Bei ${m('\\frac{1}{x}')} gerade nicht mehr.`,
    });
  },
};
export const APPLY_GENERATORS: readonly Spec[] = [meanGen, workGen, rotationGen, rotationSetup, arcGen, arcSetup, improperGen, improperChoice];

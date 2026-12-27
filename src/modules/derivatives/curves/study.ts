/** Aufgabentypen: Kurvendiskussion, Extremwertaufgaben, Steckbriefaufgaben. */
import { askCore } from '@core/learning/generator/ask';
import { choiceCore, shuffle } from '@core/learning/generator/choice';
import type { ChoiceOption } from '@core/learning/types';
import { ALL, evalPoly, frac, lead, m, nz, par, poly, polyPrime, q, signed, type Spec, VALUES } from '../generators/common';
import { dfBug, dfGen, dfSkill } from '../ids';

const HEIGHT = dfBug('extremum-height');
const FIRST = dfBug('inflection-first');
const EDGE = dfBug('boundary-ignored');
const PEAK = dfBug('peak-one-condition');
const zero = 'Die 0 ist die Steigung dort. Für die Höhe setzt du in f ein.';

export const studyGen: Spec = {
  id: dfGen('curve-study'),
  title: 'Kurve vollständig untersuchen',
  skills: [dfSkill('discussion')],
  difficulties: ALL,
  provokes: [HEIGHT, FIRST],
  ...VALUES,
  makeCore(rng, d) {
    if (d === 1) {
      const [p, h] = [rng.int(-5, 5), rng.int(1, 4)];
      const f = [1, -2 * p, p * p - h * h];
      return askCore({
        instruction: `Untersuche ${m(`f(x)=${poly(f)}`)}: beide Nullstellen und den Tiefpunkt.`,
        find: [
          { name: 'x_1', value: p - h, wrong: [[p + h, 'Das ist die größere. Trag die kleinere zuerst ein.']] },
          { name: 'x_2', value: p + h, wrong: [[p - h, 'Das ist die kleinere.']] },
          { name: 'x_T', value: p, wrong: [[-p, 'Achte auf das Vorzeichen beim Auflösen.']] },
          { name: 'y_T', value: -h * h, wrong: [[0, zero, HEIGHT]] },
        ],
        hints: ['Nullstellen aus f = 0, Tiefpunkt aus f′ = 0.', `Der Tiefpunkt liegt genau in der Mitte zwischen den Nullstellen. ${m(`f'(x)=${poly(polyPrime(f))}`)}.`],
        solution: `Nullstellen ${m(String(p - h))} und ${m(String(p + h))}, Tiefpunkt ${m(`(${p}\\mid ${-h * h})`)}.`,
      });
    }
    if (d === 2 || d === 3) {
      const [k, p, s] = [d === 2 ? 1 : rng.pick([1, -1, 2]), nz(rng, -3, 3), d === 2 ? 0 : nz(rng, -2, 2)];
      const u = s + 3 * p;
      const f = [k, -k * (2 * s + u), k * (s * s + 2 * s * u), -k * s * s * u];
      const [xe, xw] = [s + 2 * p, s + p];
      const ye = evalPoly(f, xe);
      const kind = k * p > 0 ? 'Tiefpunkt' : 'Hochpunkt';
      return askCore({
        instruction: `Untersuche ${m(`f(x)=${poly(f)}`)}. Bei ${m(`x=${s}`)} berührt die Kurve die x-Achse. Gesucht sind die andere Nullstelle, der ${kind} und die Wendestelle.`,
        find: [
          { name: 'x_N', value: u, wrong: [[s, 'Diese Nullstelle kennst du schon.']] },
          { name: 'x_E', value: xe, wrong: [[s, 'Dort liegt der andere Extrempunkt.'], [xw, 'Dort ist f″ = 0. Für den Extrempunkt brauchst du f′ = 0.', FIRST]] },
          { name: 'y_E', value: ye, wrong: [[0, zero, HEIGHT]] },
          { name: 'x_W', value: xw, wrong: [[xe, 'Dort ist f′ = 0. Für die Wendestelle brauchst du f″ = 0.', FIRST]] },
        ],
        hints: [d === 2 ? `Klammere ${m('x^2')} aus.` : `Der Faktor ${m(`(x${signed(-s)})^2`)} steckt in f.`, `${m(`f'(x)=${poly(polyPrime(f))}`)}, und eine Nullstelle davon ist ${m(String(s))}.`],
        solution: `Weitere Nullstelle ${m(String(u))}, ${kind} ${m(`(${xe}\\mid ${ye})`)}, Wendestelle ${m(String(xw))}. Sie liegt genau in der Mitte zwischen den beiden Extremstellen.`,
      });
    }
    if (d === 4) {
      const p = rng.int(1, 3);
      const c = rng.pick([-(p ** 4), -5, -2, 0, p ** 4 - 1, p ** 4, p ** 4 + 3, rng.int(1, 80)]);
      const y = c - p ** 4;
      const n = c === 0 ? 3 : c < 0 || y === 0 ? 2 : y > 0 ? 0 : 4;
      const f = [1, 0, -2 * p * p, 0, c];
      return askCore({
        instruction: `Untersuche ${m(`f(x)=${poly(f)}`)}. Gesucht sind der rechte Tiefpunkt und die Anzahl der Nullstellen.`,
        find: [
          { name: 'x_T', value: p, wrong: [[0, 'Bei 0 liegt der Hochpunkt.'], [p * p, `Aus ${m(`x^2=${p * p}`)} ziehst du noch die Wurzel.`]] },
          { name: 'y_T', value: y, wrong: [[0, zero, HEIGHT], [c, 'Das ist die Höhe des Hochpunkts bei 0.']] },
          { name: '\\text{Nullstellen}', value: n, wrong: [[n === 4 ? 2 : 4, 'Vergleiche die Höhen von Hoch- und Tiefpunkt mit 0.']] },
        ],
        hints: ['Alle Hochzahlen sind gerade, die Kurve ist also links und rechts gleich.', `Der Hochpunkt liegt bei ${m(`(0\\mid ${c})`)}. Skizziere die Form und zähl die Schnittpunkte mit der x-Achse.`],
        solution: `Tiefpunkte bei ${m(`x=${p}`)} und ${m(`x=${-p}`)} mit der Höhe ${m(String(y))}, Hochpunkt mit der Höhe ${m(String(c))}. Das ergibt ${n === 0 ? 'keine Nullstelle' : `${n} Nullstellen`}.`,
      });
    }
    const [k, c] = [rng.pick([1, -1, 2, -2]), rng.int(-6, 6)];
    return askCore({
      instruction: `Untersuche ${m(`f(x)=${c ? `(x${signed(-c)})` : 'x'}\\cdot e^{${lead(k, 'x')}}`)}: Nullstelle, Extremstelle und Wendestelle.`,
      find: [
        { name: 'x_N', value: c, wrong: [[-c, 'Setz die Klammer gleich 0.']] },
        { name: 'x_E', value: q(c * k - 1, k), wrong: [[q(c * k - 2, k), 'Dort ist f″ = 0.', FIRST], [c, 'Produktregel nicht vergessen: Auch die Klammer wird abgeleitet.']] },
        { name: 'x_W', value: q(c * k - 2, k), wrong: [[q(c * k - 1, k), 'Dort ist f′ = 0.', FIRST]] },
      ],
      hints: [`Klammere nach dem Ableiten ${m(`e^{${lead(k, 'x')}}`)} aus. Die e-Funktion wird nie 0.`, `${m(`f'(x)=(${poly([k, 1 - k * c])})\\cdot e^{${lead(k, 'x')}}`)}.`],
      solution: `${m(`f'(x)=(${poly([k, 1 - k * c])})\\cdot e^{${lead(k, 'x')}}`)} und ${m(`f''(x)=(${poly([k * k, 2 * k - k * k * c])})\\cdot e^{${lead(k, 'x')}}`)}. Die Klammern werden 0 bei ${m(frac(c * k - 1, k))} und ${m(frac(c * k - 2, k))}.`,
    });
  },
};

export const symmetryGen: Spec = {
  id: dfGen('curve-behaviour'),
  title: 'Symmetrie und Verlauf im Großen',
  skills: [dfSkill('discussion')],
  difficulties: [1, 2, 3],
  provokes: [],
  ...VALUES,
  makeCore(rng, d) {
    if (d === 1) {
      const kind = rng.int(0, 2);
      const [a, b, c] = [rng.pick([1, 2, -1, -3]), nz(rng, -9, 9), nz(rng, -9, 9)];
      const f = kind === 0 ? [a, 0, b, 0, c] : kind === 1 ? [a, 0, b, 0] : [a, b, 0, c];
      const o = (i: number, text: string, feedback: string): ChoiceOption => ({ text, correct: i === kind, feedback: i === kind ? 'Richtig.' : feedback });
      return choiceCore({
        instruction: m(`f(x)=${poly(f)}`),
        question: 'Welche Symmetrie hat die Kurve?',
        options: [
          o(0, 'Spiegelbild an der y-Achse', 'Dafür müssten alle Hochzahlen gerade sein.'),
          o(1, 'Drehung um den Ursprung (punktsymmetrisch)', 'Dafür müssten alle Hochzahlen ungerade sein. Eine Zahl ohne x zählt als gerade.'),
          o(2, 'keine von beiden', kind === 0 ? 'Alle Hochzahlen sind gerade, auch die Zahl ohne x zählt dazu.' : 'Alle Hochzahlen sind ungerade.'),
        ],
        explanation: 'Nur gerade Hochzahlen: Spiegelbild. Nur ungerade: Drehung. Gemischt: keine von beiden.',
      });
    }
    if (d === 2) {
      const [a, n, b] = [nz(rng, -5, 5), rng.int(2, 5), nz(rng, -40, 40)];
      const f = [a, ...Array.from({ length: n - 1 }, () => 0), 0];
      f[n - 1] = b;
      const [r, l] = [a > 0, a > 0 === (n % 2 === 0)];
      const say = (left: boolean, right: boolean): string => `links nach ${left ? 'oben' : 'unten'}, rechts nach ${right ? 'oben' : 'unten'}`;
      return choiceCore({
        instruction: m(`f(x)=${poly(f)}`),
        question: 'Wohin läuft die Kurve ganz außen?',
        options: [[false, false], [false, true], [true, false], [true, true]].map(([x, y]): ChoiceOption => {
          const ok = x === l && y === r;
          return { text: say(x!, y!), correct: ok, feedback: ok ? 'Richtig. Weit draußen zählt nur die höchste Potenz.' : `Setz in Gedanken 100 und ${m('-100')} in ${m(lead(a, `x^${n}`))} ein.` };
        }),
        explanation: 'Weit draußen gewinnt immer die höchste Potenz. Alles andere fällt nicht mehr ins Gewicht.',
      });
    }
    const [p, y, even, high] = [rng.int(1, 7), nz(rng, -9, 9), rng.chance(0.5), rng.chance(0.5)];
    const [H, T] = ['Hochpunkt', 'Tiefpunkt'];
    const [mine, other] = high ? [H, T] : [T, H];
    const pt = (a: number, b: number): string => m(`(${a}\\mid ${b})`);
    const mirror = `${mine} ${pt(-p, y)}`;
    const turned = `${other} ${pt(-p, -y)}`;
    return choiceCore({
      instruction: `Ein Polynom hat nur ${even ? 'gerade' : 'ungerade'} Hochzahlen und einen ${mine} bei ${pt(p, y)}.`,
      question: 'Welchen Punkt bekommst du geschenkt?',
      options: shuffle(rng, [
        { text: mirror, correct: even, feedback: even ? 'Richtig. Das Spiegelbild behält Höhe und Art.' : 'Bei ungeraden Hochzahlen wird gedreht: Höhe und Art kehren sich um.' },
        { text: turned, correct: !even, feedback: even ? 'Bei geraden Hochzahlen wird nur gespiegelt. Die Höhe bleibt.' : 'Richtig. Beim Drehen wird aus oben unten.' },
        { text: `${mine} ${pt(p, -y)}`, correct: false, feedback: 'An derselben Stelle kann es nur einen Punkt der Kurve geben.' },
      ]),
      explanation: 'Mit Symmetrie rechnest du nur die rechte Hälfte und schreibst die linke ab.',
    });
  },
};

/** Rechteckiges Blech a × b, an dem eine ganzzahlige Ecke x den größten Kasten ergibt. */
const SHEETS = (() => {
  const out: { a: number; b: number; x: number }[] = [];
  for (let a = 6; a <= 60; a++)
    for (let b = 5; b <= a; b++) {
      const w = Math.sqrt(a * a - a * b + b * b);
      const x = (a + b - w) / 6;
      if (Number.isInteger(w) && Number.isInteger(x) && x <= 8) out.push({ a, b, x });
    }
  return out;
})();

export const optimizeGen: Spec = {
  id: dfGen('optimize-value'),
  title: 'Das Beste herausholen',
  skills: [dfSkill('optimize')],
  difficulties: ALL,
  provokes: [HEIGHT],
  ...VALUES,
  makeCore(rng, d) {
    if (d === 1) {
      const [a, p, c] = [rng.int(1, 4), rng.int(2, 9), rng.int(0, 20)];
      const f = [-a, 2 * a * p, c];
      const [what, unit] = rng.pick([['Der Gewinn einer Werkstatt bei x Stück am Tag beträgt', 'Euro'], ['Ein Wasserstrahl erreicht x Meter hinter der Düse die Höhe', 'Dezimeter'], ['Ein Motor leistet bei x tausend Umdrehungen', 'Kilowatt']] as const);
      const best = a * p * p + c;
      return askCore({
        instruction: `${what} ${m(`f(x)=${poly(f)}`)} ${unit}. Bei welchem x ist das am meisten, und wie viel ist es dann?`,
        find: [
          { name: 'x', value: p, wrong: [[2 * p, 'Vergiss die 2 nicht, die beim Ableiten nach vorn kommt.']] },
          { name: 'f(x)', value: best, wrong: [[0, 'Die 0 ist die Steigung im besten Punkt. Setz x in f ein.', HEIGHT]] },
        ],
        hints: ['Im besten Punkt ist die Kurve waagerecht.', `${m(`${poly(polyPrime(f))}=0`)}.`],
        solution: `${m(`x=${p}`)}, und ${m(`f(${p})=${best}`)}. Die Parabel ist nach unten offen, also ist es wirklich das Maximum.`,
      });
    }
    if (d === 2) {
      const k = rng.int(2, 30);
      return askCore({
        instruction: `Mit ${4 * k} m Zaun soll ein rechteckiges Gehege an einer Hauswand entstehen. An der Wand braucht es keinen Zaun. Wie lang sind die beiden Seiten, die von der Wand wegführen, damit die Fläche am größten wird? Und wie groß ist sie?`,
        find: [
          { name: 'x', value: k, wrong: [[2 * k, 'So lang wird die Seite gegenüber der Wand.'], [q(4 * k, 3), 'Drei gleich lange Seiten sind nicht am besten. Stell die Fläche als Funktion auf.']] },
          { name: 'A', value: 2 * k * k, wrong: [[k * k, 'Die andere Seite ist doppelt so lang.'], [0, 'Die 0 ist die Steigung im besten Punkt.', HEIGHT]] },
        ],
        hints: [`Zwei Seiten x, bleibt für die dritte ${m(`${4 * k}-2x`)}.`, `${m(`A(x)=x\\cdot (${4 * k}-2x)`)}, abgeleitet ${m(`${4 * k}-4x`)}.`],
        solution: `${m(`x=${k}`)}, die lange Seite ist ${2 * k} m, die Fläche ${2 * k * k} m².`,
      });
    }
    if (d === 3) {
      const { a, b, x } = rng.pick(SHEETS);
      const V = x * (a - 2 * x) * (b - 2 * x);
      return askCore({
        instruction: `Aus einem Blech von ${a} cm mal ${b} cm schneidest du an jeder Ecke ein Quadrat mit der Seite x aus und biegst die Ränder hoch. Für welches x fasst der offene Kasten am meisten? Wie viele cm³ sind es?`,
        find: [
          { name: 'x', value: x, wrong: [[q(b, 2), 'Dann bliebe von der schmalen Seite nichts übrig.', EDGE], [q(a * b, 12 * x), `Diese Lösung ist zu groß: Von ${b} cm gehen zwei Ecken ab.`, EDGE]] },
          { name: 'V', value: V, wrong: [[x * (a - x) * (b - x), 'Es fehlt an beiden Enden ein Stück, also zweimal x.'], [0, 'Die 0 ist die Steigung im besten Punkt.', HEIGHT]] },
        ],
        hints: [`${m(`V(x)=x\\cdot (${a}-2x)(${b}-2x)`)}, und x muss kleiner als ${m(frac(b, 2))} sein.`, `Abgeleitet: ${m(`${poly([12, -4 * (a + b), a * b])}=0`)}.`],
        solution: `Die Gleichung hat die Lösungen ${m(String(x))} und ${m(frac(a * b, 12 * x))}. Nur die erste passt aufs Blech. ${m(`V=${x}\\cdot ${a - 2 * x}\\cdot ${b - 2 * x}=${V}`)}.`,
      });
    }
    if (d === 4) {
      const [a, k, c] = [rng.int(1, 5), rng.int(2, 10), rng.int(0, 30)];
      const f = `${lead(a, 'x')}+\\frac{${a * k * k}}{x}${signed(c)}`;
      return askCore({
        instruction: `Die Kosten je Teil betragen bei x hundert Teilen im Los ${m(`k(x)=${f}`)} Cent. Für welche Losgröße ist ein Teil am billigsten, und was kostet es dann?`,
        find: [
          { name: 'x', value: k, wrong: [[k * k, `Aus ${m(`x^2=${k * k}`)} ziehst du noch die Wurzel.`]] },
          { name: 'k(x)', value: 2 * a * k + c, wrong: [[0, 'Die 0 ist die Steigung im besten Punkt.', HEIGHT], [a * k + c, 'Der Bruch gehört auch dazu.']] },
        ],
        hints: [`${m(`\\frac{${a * k * k}}{x}`)} abgeleitet ist ${m(`-\\frac{${a * k * k}}{x^2}`)}.`, `${m(`${a}-\\frac{${a * k * k}}{x^2}=0`)}.`],
        solution: `${m(`x^2=${k * k}`)}, also ${m(`x=${k}`)}. Dort sind beide Anteile gleich groß: ${m(`${a * k}+${a * k}${signed(c)}=${2 * a * k + c}`)}.`,
      });
    }
    const [k, t] = [rng.int(1, 10), rng.int(0, 2)];
    if (t === 0) return askCore({
      instruction: `Eine geschlossene Dose soll ${m(`${2 * k ** 3}\\pi`)} cm³ fassen und möglichst wenig Blech brauchen. Welchen Radius r und welche Höhe h bekommt sie?`,
      find: [
        { name: 'r', value: k, wrong: [[k ** 3, 'Zieh noch die dritte Wurzel.']] },
        { name: 'h', value: 2 * k, wrong: [[k, 'Am sparsamsten ist die Dose, wenn sie so hoch wie breit ist. Breit heißt Durchmesser.']] },
      ],
      hints: [`Aus dem Volumen folgt ${m(`h=\\frac{${2 * k ** 3}}{r^2}`)}. Das Blech ist ${m('O=2\\pi r^2+2\\pi rh')}.`, `Abgeleitet: ${m(`4\\pi r-\\frac{${4 * k ** 3}\\pi}{r^2}=0`)}, also ${m(`r^3=${k ** 3}`)}.`],
      solution: `${m(`r=${k}`)} und ${m(`h=${2 * k}`)}. Die beste Dose ist genauso hoch wie breit.`,
    });
    if (t === 1) return askCore({
      instruction: `Ein oben offener Behälter mit quadratischem Boden soll ${4 * k ** 3} Liter fassen und möglichst wenig Material brauchen. Wie lang wird die Bodenkante x, wie hoch wird er (in Dezimetern)?`,
      find: [
        { name: 'x', value: 2 * k, wrong: [[8 * k ** 3, 'Zieh noch die dritte Wurzel.']] },
        { name: 'h', value: k, wrong: [[2 * k, 'Ein Würfel wäre nur mit Deckel am besten.']] },
      ],
      hints: [`${m(`h=\\frac{${4 * k ** 3}}{x^2}`)}, das Material ist ${m('O=x^2+4xh')}.`, `${m(`2x-\\frac{${16 * k ** 3}}{x^2}=0`)}, also ${m(`x^3=${8 * k ** 3}`)}.`],
      solution: `${m(`x=${2 * k}`)} und ${m(`h=${k}`)}. Ohne Deckel ist er halb so hoch wie breit.`,
    });
    const n = 2 * k * k;
    return askCore({
      instruction: `An einer Mauer soll ein rechteckiger Lagerplatz von ${n} m² eingezäunt werden, die Mauer ersetzt eine lange Seite. Wie lang sind die kurzen Seiten x bei möglichst wenig Zaun, und wie viel Zaun ist nötig?`,
      find: [
        { name: 'x', value: k, wrong: [[2 * k, 'So lang ist die Seite gegenüber der Mauer.'], [k * k, `Aus ${m(`x^2=${k * k}`)} ziehst du noch die Wurzel.`]] },
        { name: 'L', value: 4 * k, wrong: [[3 * k, `Die lange Seite misst ${m(`${n}:x`)}.`], [6 * k, 'An der Mauer brauchst du keinen Zaun.']] },
      ],
      hints: [`${m(`L(x)=2x+\\frac{${n}}{x}`)}.`, `${m(`2-\\frac{${n}}{x^2}=0`)}.`],
      solution: `${m(`x=${k}`)}, die lange Seite ist ${2 * k} m. Zusammen ${4 * k} m Zaun.`,
    });
  },
};

export const boundaryGen: Spec = {
  id: dfGen('optimize-boundary'),
  title: 'Auch die Ränder prüfen',
  skills: [dfSkill('optimize')],
  difficulties: [2, 4],
  provokes: [EDGE],
  ...VALUES,
  makeCore(rng, d) {
    const p = d === 2 ? rng.int(-3, 5) : rng.int(1, 3);
    const f = d === 2 ? [1, -2 * p, rng.int(-9, 9)] : [1, 0, -3 * p * p, rng.int(-9, 9)];
    const [a, b] = d === 2 ? [p - rng.int(1, 5), p + rng.int(1, 5)] : [-p - rng.int(0, 1), p + rng.int(1, 3)];
    const inner = d === 2 ? [p] : [-p, p];
    const all = [...new Set([a, ...inner, b])];
    const ys = all.map((x) => evalPoly(f, x));
    const [hi, lo] = [Math.max(...ys), Math.min(...ys)];
    const innerY = inner.map((x) => evalPoly(f, x));
    const top = Math.max(...innerY);
    const spots = all.map((x, i) => `${m(`f(${x})=${ys[i]}`)}`).join(', ');
    return askCore({
      instruction: `x darf nur zwischen ${m(String(a))} und ${m(String(b))} liegen, die Ränder eingeschlossen. Welches ist der größte und welches der kleinste Wert von ${m(`f(x)=${poly(f)}`)}?`,
      find: [
        { name: '\\text{größter Wert}', value: hi, wrong: [[top, 'Das ist nur der Wert an der waagerechten Stelle. Am Rand liegt die Kurve höher.', EDGE], ...ys.map((y) => [y, 'Vergleiche alle Kandidaten miteinander.'] as const)] },
        { name: '\\text{kleinster Wert}', value: lo, wrong: ys.map((y) => [y, 'Vergleiche alle Kandidaten miteinander.'] as const) },
      ],
      hints: ['Kandidaten sind die waagerechten Stellen und die beiden Ränder.', `Waagerecht ist es bei ${inner.map((x) => m(String(x))).join(' und ')}. Rechne dort und an den Rändern die Höhe aus.`],
      solution: `${spots}. Größter Wert ${m(String(hi))}, kleinster ${m(String(lo))}.`,
    });
  },
};

export const setupGen: Spec = {
  id: dfGen('optimize-setup'),
  title: 'Die richtige Zielfunktion finden',
  skills: [dfSkill('optimize')],
  difficulties: [1, 3],
  provokes: [],
  ...VALUES,
  makeCore(rng, d) {
    const n = rng.int(3, 30);
    const o = (f: string, correct: boolean, feedback: string): ChoiceOption => ({ text: m(f), correct, feedback });
    const exp = 'Erst die gesuchte Größe hinschreiben, dann mit der Nebenbedingung eine Variable ersetzen.';
    if (d === 1) {
      const wall = rng.chance(0.5);
      const L = 4 * n;
      return choiceCore({
        instruction: wall ? `Mit ${L} m Zaun entsteht ein Rechteck an einer Wand (dort kein Zaun). x sind die beiden Seiten, die von der Wand wegführen.` : `Mit ${L} m Zaun entsteht ein frei stehendes Rechteck. x ist eine Seite.`,
        question: 'Welche Funktion gibt die Fläche an?',
        options: shuffle(rng, [
          o(`A(x)=x\\cdot (${L}-2x)`, wall, wall ? 'Richtig.' : `Das wäre es mit einer Wand. Hier reicht der Zaun für zwei Seiten x und zwei Seiten y, also ${m(`x+y=${L / 2}`)}.`),
          o(`A(x)=x\\cdot (${L / 2}-x)`, !wall, wall ? 'Das gilt ohne Wand, mit vier Seiten.' : 'Richtig.'),
          o(`A(x)=x\\cdot (${L}-x)`, false, 'Prüf mit einem Beispiel, ob der Zaun wirklich reicht: Es gibt mehr als zwei Seiten.'),
        ]),
        explanation: exp,
      });
    }
    const t = rng.chance(0.5);
    if (t) return choiceCore({
      instruction: `Aus einem quadratischen Karton mit ${2 * n} cm Seite schneidest du an den Ecken Quadrate mit der Seite x aus und faltest einen offenen Kasten.`,
      question: 'Welche Funktion gibt das Volumen an?',
      options: shuffle(rng, [
        o(`V(x)=x\\cdot (${2 * n}-2x)^2`, true, 'Richtig. Höhe x, und an jeder Kante fehlen zwei Stücke.'),
        o(`V(x)=x\\cdot (${2 * n}-x)^2`, false, 'An jeder Kante werden zwei Ecken weggeschnitten.'),
        o(`V(x)=x^2\\cdot (${2 * n}-2x)`, false, 'Der Boden ist ein Quadrat aus dem Rest, die Höhe ist x. Hier ist es vertauscht.'),
      ]),
      explanation: exp,
    });
    return choiceCore({
      instruction: `Ein oben offener Zylinder soll ${m(`${n}\\pi`)} cm³ fassen. r ist der Radius.`,
      question: 'Welche Funktion gibt das nötige Blech an?',
      options: shuffle(rng, [
        o(`O(r)=\\pi r^2+\\frac{${2 * n}\\pi}{r}`, true, `Richtig. Ein Boden und der Mantel ${m('2\\pi rh')} mit ${m(`h=\\frac{${n}}{r^2}`)}.`),
        o(`O(r)=2\\pi r^2+\\frac{${2 * n}\\pi}{r}`, false, 'Oben offen: Es gibt nur einen Boden.'),
        o(`O(r)=\\pi r^2+\\frac{${n}\\pi}{r}`, false, `Der Mantel ist ${m('2\\pi r\\cdot h')}. Eine 2 fehlt.`),
      ]),
      explanation: exp,
    });
  },
};

export const fitGen: Spec = {
  id: dfGen('fit-curve'),
  title: 'Funktion aus Eigenschaften aufstellen',
  skills: [dfSkill('fitting')],
  difficulties: ALL,
  provokes: [PEAK],
  ...VALUES,
  makeCore(rng, d) {
    const pt = (x: number, y: number): string => m(`(${x}\\mid ${y})`);
    const name = (k: number): string => (k > 0 ? 'Hochpunkt' : 'Tiefpunkt');
    if (d === 1) {
      const [k, z] = [nz(rng, -3, 3), rng.int(1, 5)];
      const c = -k * z * z;
      return askCore({
        instruction: `Eine Parabel ${m('f(x)=ax^2+c')} hat den ${name(-k)} ${pt(0, c)} und die Nullstelle ${m(`x=${z}`)}. Wie groß sind a und c?`,
        find: [{ name: 'a', value: k, wrong: [[-k, 'Setz zur Probe die Nullstelle ein.'], [-k * z, 'x wird quadriert, bevor du mit a malnimmst.']] }, { name: 'c', value: c }],
        hints: ['Der Punkt auf der y-Achse liefert c sofort.', `${m(`a\\cdot ${z}^2${signed(c)}=0`)}.`],
        solution: `${m(`c=${c}`)}, und ${m(`${z * z}a=${-c}`)} ergibt ${m(`a=${k}`)}.`,
      });
    }
    if (d === 2 || d === 3) {
      const [k, p] = [nz(rng, -3, 3), nz(rng, -4, 4)];
      const c = d === 2 ? 0 : nz(rng, -9, 9);
      const y = c - k * p * p;
      const [b, slip] = [-2 * k * p, q(y - c, p)];
      return askCore({
        instruction: `Eine Parabel ${m(`f(x)=ax^2+bx${d === 3 ? '+c' : ''}`)} hat den ${name(-k)} ${pt(p, y)}${d === 3 ? ` und schneidet die y-Achse bei ${m(String(c))}` : ''}. Bestimme ${d === 3 ? 'a, b und c' : 'a und b'}.`,
        find: [
          { name: 'a', value: k, wrong: [[-k, 'Setz zur Probe den Punkt ein.'], [0, 'Mit a = 0 wäre es eine Gerade. Nutz auch, dass die Steigung im Punkt 0 ist.', PEAK]] },
          { name: 'b', value: b, wrong: [[slip, 'So läuft die Kurve zwar durch den Punkt, hat dort aber nicht die Steigung 0.', PEAK], [-b, `Aus ${m(`f'(${p})=0`)} folgt ${m(`b=${-2 * p}a`)}.`]] },
          ...(d === 3 ? [{ name: 'c', value: c }] : []),
        ],
        hints: ['Ein Hoch- oder Tiefpunkt liefert zwei Gleichungen: seine Höhe und die Steigung 0.', `${m(`f(${p})=${y}`)} und ${m(`f'(${p})=${2 * p}a+b=0`)}.`],
        solution: `Aus der Steigung folgt ${m(`b=${-2 * p}a`)}. In die Höhe eingesetzt: ${m(`${-p * p}a${signed(c)}=${y}`)}, also ${m(`a=${k}`)} und ${m(`b=${b}`)}.`,
      });
    }
    if (d === 4) {
      const [k, p] = [nz(rng, -3, 3), rng.int(1, 5)];
      const [c, y] = [-3 * k * p * p, -2 * k * p ** 3];
      return askCore({
        instruction: `${m('f(x)=ax^3+bx')} hat bei ${pt(p, y)} einen ${name(-k)}. Bestimme a und b.`,
        find: [
          { name: 'a', value: k, wrong: [[-k, 'Setz zur Probe den Punkt ein.']] },
          { name: 'b', value: c, wrong: [[-c, 'Achte auf das Vorzeichen beim Umstellen.'], [q(y, p), 'So trifft die Gerade den Punkt, die Steigung ist dort aber nicht 0.', PEAK]] },
        ],
        hints: ['Zwei Gleichungen: Höhe und Steigung 0.', `${m(`${3 * p * p}a+b=0`)} und ${m(`${p ** 3}a+${lead(p, 'b')}=${y}`)}.`],
        solution: `${m(`b=${-3 * p * p}a`)} einsetzen: ${m(`${-2 * p ** 3}a=${y}`)}. Also ${m(`a=${k}`)}, ${m(`b=${c}`)}.`,
      });
    }
    const [k, p, e] = [nz(rng, -3, 3), nz(rng, -3, 3), rng.int(-9, 9)];
    const [b, w] = [-3 * k * p, -2 * k * p ** 3 + e];
    return askCore({
      instruction: `Ein Polynom dritten Grades ${m('f(x)=ax^3+bx^2+cx+d')} hat bei ${pt(0, e)} einen Extrempunkt und bei ${pt(p, w)} den Wendepunkt. Bestimme a, b, c und d.`,
      find: [
        { name: 'a', value: k, wrong: [[-k, 'Setz zur Probe den Wendepunkt ein.']] },
        { name: 'b', value: b, wrong: [[-b, 'Achte auf das Vorzeichen beim Umstellen.']] },
        { name: 'c', value: 0, wrong: [[q(w - e, p), 'Im Extrempunkt bei 0 ist die Steigung 0, und dort ist sie genau c.', PEAK]] },
        { name: 'd', value: e },
      ],
      hints: ['Der Extrempunkt bei 0 liefert d und c. Der Wendepunkt liefert zwei weitere Gleichungen.', `${m(`f''(${p})=${6 * p}a+2b=0`)}, also ${m(`b=${-3 * p}a`)}.`],
      solution: `${m(`d=${e}`)}, ${m('c=0')}, ${m(`b=${-3 * p}a`)}. Eingesetzt: ${m(`${-2 * p ** 3}a${signed(e)}=${w}`)}, also ${m(`a=${k}`)} und ${m(`b=${b}`)}.`,
    });
  },
};

export const conditionsGen: Spec = {
  id: dfGen('fit-conditions'),
  title: 'Eigenschaften in Gleichungen übersetzen',
  skills: [dfSkill('fitting')],
  difficulties: [1, 2, 3],
  provokes: [PEAK],
  ...VALUES,
  makeCore(rng, d) {
    const [p, y] = [nz(rng, -6, 6), nz(rng, -9, 9)];
    const F = (n: 0 | 1 | 2, v: number, x = p): string => m(`f${["", "'", "''"][n]}(${x})=${v}`);
    const and = (...xs: string[]): string => xs.join(' und ');
    const make = (say: string, right: string, wrong: readonly (readonly [string, string, typeof PEAK?])[], why: string) =>
      choiceCore({
        instruction: `Eigenschaft: ${say}`,
        question: 'Welche Gleichungen gehören dazu?',
        options: shuffle(rng, [{ text: right, correct: true, feedback: 'Richtig.' }, ...wrong.map(([text, feedback, bug]): ChoiceOption => ({ text, correct: false, feedback, ...(bug ? { bug } : {}) }))]),
        explanation: why,
      });
    if (d === 1) {
      const w = rng.pick(['Hochpunkt', 'Tiefpunkt']);
      return make(`${w} bei ${m(`(${p}\\mid ${y})`)}.`, and(F(0, y), F(1, 0)), [
        [F(0, y), 'Das sagt nur, dass die Kurve durch den Punkt geht. Waagerecht ist sie dort auch.', PEAK],
        [and(F(0, y), F(2, 0)), 'Die zweite Ableitung ist im Wendepunkt 0, nicht im Hoch- oder Tiefpunkt.'],
        [and(F(0, 0), F(1, y)), 'Höhe und Steigung sind vertauscht.'],
      ], 'Ein Hoch- oder Tiefpunkt steckt voller Information: Höhe und Steigung 0.');
    }
    if (d === 2) {
      const t = rng.int(0, 2);
      if (t === 0) return make(`Wendepunkt bei ${m(`(${p}\\mid ${y})`)}.`, and(F(0, y), F(2, 0)), [
        [and(F(0, y), F(1, 0)), 'Steigung 0 gehört zum Hoch- oder Tiefpunkt.'],
        [F(2, 0), 'Der Punkt selbst liegt auch auf der Kurve.', PEAK],
      ], 'Im Wendepunkt ist die zweite Ableitung 0, und der Punkt liegt auf der Kurve.');
      if (t === 1) return make(`Die Kurve berührt die x-Achse bei ${m(`x=${p}`)}.`, and(F(0, 0), F(1, 0)), [
        [F(0, 0), 'So könnte sie die Achse auch schneiden. Berühren heißt: dort zusätzlich waagerecht.', PEAK],
        [F(1, 0), 'Waagerecht ja, aber auf welcher Höhe?'],
      ], 'Berühren heißt gleiche Höhe und gleiche Steigung wie die x-Achse.');
      return make(`Die Tangente bei ${m(`(${p}\\mid ${y})`)} ist parallel zu ${m(`y=${lead(y === 2 ? 3 : 2, 'x')}`)}.`, and(F(0, y), F(1, y === 2 ? 3 : 2)), [
        [and(F(0, y), F(1, 0)), 'Parallel heißt gleiche Steigung wie die Gerade.'],
        [F(0, y === 2 ? 3 : 2), 'Die 2 oder 3 ist eine Steigung, keine Höhe.'],
      ], 'Aus jeder Aussage über eine Richtung wird eine Gleichung mit f′.');
    }
    if (rng.chance(0.5)) return make(`Sattelpunkt bei ${m(`(${p}\\mid ${y})`)}.`, and(F(0, y), F(1, 0), F(2, 0)), [
      [and(F(0, y), F(1, 0)), 'Das gilt auch für jeden Hoch- und Tiefpunkt. Eine Gleichung fehlt.', PEAK],
      [and(F(0, y), F(2, 0)), 'Das ist ein gewöhnlicher Wendepunkt. Ein Sattelpunkt ist zusätzlich waagerecht.', PEAK],
    ], 'Ein Sattelpunkt ist ein Wendepunkt mit waagerechter Tangente: drei Gleichungen.');
    const [k, b] = [nz(rng, -4, 4), nz(rng, -6, 6)];
    const h = k * p + b;
    if (h === k) return conditionsGen.makeCore(rng, d, 'scratchpad');
    return make(`Die Tangente im Wendepunkt bei ${m(`x=${p}`)} ist ${m(`y=${poly([k, b])}`)}.`, and(F(0, h), F(1, k), F(2, 0)), [
      [and(F(0, h), F(1, k)), 'Dass es ein Wendepunkt ist, liefert noch eine Gleichung.', PEAK],
      [and(F(0, b), F(1, k), F(2, 0)), `Die Höhe bei ${m(String(p))} ist ${m(`${k}\\cdot ${par(p)}${signed(b)}`)}, nicht der Achsenabschnitt.`],
    ], 'Berührpunkt, Steigung und Wendepunkt: Jede Angabe liefert eine Gleichung.');
  },
};
export const STUDY_GENERATORS: readonly Spec[] = [studyGen, symmetryGen, optimizeGen, boundaryGen, setupGen, fitGen, conditionsGen];

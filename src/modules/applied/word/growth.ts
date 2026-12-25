/** Sachaufgaben mit Potenzen und Wachstum: x in der Basis oder x in der Hochzahl. */
import { dec, tx } from '@core/learning/generator/ask';
import { grBug } from '../../basics-arithmetic/ids';
import { prBug } from '../../powers-roots/ids';
import { B, prGen, WORD } from '../ids';
import { type Situations, wordGenerators } from '../story';

const TIMES = prBug('base-times-exponent');
const show = (n: number): string => dec(n).replace('{,}', ',');

const situations: Situations = {
  1: [
    (rng) => {
      const [b, what, step, one] = rng.pick([
        [2, 'Du faltest ein Blatt Papier immer wieder in der Mitte.', 'Faltungen', 'Bei jeder Faltung verdoppelt sich die Zahl der Lagen.'],
        [2, 'Bei einem Turnier scheidet in jedem Spiel der Verlierer aus. Jede Runde halbiert das Feld, bis der Sieger feststeht.', 'Runden', 'Mit jeder Runde mehr können doppelt so viele Teams mitspielen.'],
        [3, 'Ein Gerücht: Wer es hört, erzählt es am nächsten Tag drei Neuen weiter. Am Tag 0 weiß es eine Person.', 'Tage', 'Jeden Tag erfahren es dreimal so viele Neue wie am Tag davor.'],
      ] as const);
      const x = rng.int(b === 2 ? 3 : 2, b === 2 ? 7 : 5);
      const N = b ** x;
      const target = step === 'Faltungen' ? `Am Ende liegen ${N} Lagen übereinander.` : step === 'Runden' ? `Es haben ${N} Teams gemeldet.` : `Heute erfahren es ${N} Neue.`;
      return {
        text: `${what} ${one} ${target} Wie viele ${step} sind das?`,
        find: [`die Zahl der ${step}`, ['die Zahl am Ende', `Die kennst du: ${N}.`], [`der Faktor je Schritt`, `Der steht im Text: ${b}.`]],
        equation: `${b}^x=${N}`,
        mistakes: [[`${b}\\cdot x=${N}`, `Es kommt nicht jedes Mal ${b} dazu, es wird jedes Mal mal ${b} genommen. Das ist eine Potenz.`, B.growthAdded], [`x^{${b}}=${N}`, `Basis und Hochzahl sind vertauscht. Mal ${b}, und das x-mal: ${tx(`${b}^x`)}.`], [`${b}+x=${N}`, 'Es wird malgenommen, nicht addiert.', B.growthAdded]],
        hints: ['Schreib die ersten drei Schritte auf: Womit wird jedes Mal malgenommen?', `Nach x Schritten wurde x-mal mit ${b} malgenommen, das ist ${tx(`${b}^x`)}.`],
        answer: `Es sind ${x} ${step}.`,
        noAnswer: [[`Es sind ${N / b} ${step}.`, `Du hast durch ${b} geteilt. Gesucht ist aber, wie oft du mit ${b} malnehmen musst.`, B.growthAdded], [`Es sind ${x + 1} ${step}.`, `Dann wären es schon ${N * b}.`]],
        check: `Kontrolle: ${Array.from({ length: x }, () => b).join(' · ')} = ${N}.`,
        way: 'exponential',
      };
    },
    (rng) => {
      const x = rng.int(2, 10);
      const V = x ** 3;
      return {
        text: `Ein würfelförmiger Tank fasst ${V} Liter. Ein Liter ist genau ein Würfel mit 1 dm Kante. Wie lang ist die Innenkante des Tanks?`,
        find: ['die Kantenlänge des Tanks in dm', ['der Inhalt des Tanks in Litern', `Den kennst du: ${V} Liter.`], ['die Fläche einer Seite in dm²', 'Gefragt ist nach der Kante.']],
        equation: `x^3=${V}`,
        mistakes: [[`3\\cdot x=${V}`, 'Volumen ist Kante mal Kante mal Kante, nicht dreimal die Kante.', TIMES], [`x^2=${V}`, 'Kante mal Kante ist nur eine Seitenfläche. Die Höhe fehlt.', grBug('unit-square')], [`6\\cdot x^2=${V}`, 'Das ist die Oberfläche. Gefüllt wird das Volumen.']],
        hints: ['Wie rechnest du das Volumen eines Würfels aus?', `Kante mal Kante mal Kante: ${tx(`x^3=${V}`)}.`],
        answer: `Die Kante ist ${x} dm lang.`,
        noAnswer: [[`Die Kante ist ${x} cm lang.`, 'Ein Liter ist ein Würfel mit 1 dm Kante. Die Einheit ist dm.'], [`Die Kante ist ${show(Math.round((V / 3) * 100) / 100)} dm lang.`, 'Du hast durch 3 geteilt. Gesucht ist die dritte Wurzel.', TIMES]],
        check: `Kontrolle: ${x} · ${x} · ${x} = ${V}. Das sind ${x * 10} cm.`,
        way: 'cubic',
      };
    },
  ],
  2: [
    (rng) => {
      const [a, x] = [rng.int(1, 9) * 50, rng.int(2, 7)];
      const E = a * 2 ** x;
      return {
        text: `Ein Video hat heute ${a} Aufrufe. Bisher verdoppelt sich die Zahl jeden Tag. Nach wie vielen Tagen sind es ${E}, wenn es so weitergeht?`,
        find: ['die Zahl der Tage ab heute', ['die Zahl der Aufrufe am Ende', `Die kennst du: ${E}.`], ['die neuen Aufrufe je Tag', 'Die sind jeden Tag anders. Gleich bleibt nur der Faktor 2.', B.growthAdded]],
        equation: `${a}\\cdot 2^x=${E}`,
        mistakes: [[`${a}+2\\cdot x=${E}`, 'Verdoppeln heißt jedes Mal mal 2, nicht plus 2.', B.growthAdded], [`${a}\\cdot 2\\cdot x=${E}`, 'So käme jeden Tag gleich viel dazu. Beim Verdoppeln wird der Zuwachs aber immer größer.', B.growthAdded], [`\\left(${a}\\cdot 2\\right)^x=${E}`, `Nur die 2 kommt jeden Tag dazu. Der Startwert ${a} steht einmal davor.`, prBug('coefficient-not-powered')]],
        hints: ['Startwert, dann jeden Tag mal 2. Wie schreibst du „x-mal mal 2“?', `Nach x Tagen: ${tx(`${a}\\cdot 2^x`)}. Das soll ${E} sein.`],
        answer: `Nach ${x} Tagen.`,
        noAnswer: [[`Nach ${2 ** x} Tagen.`, `Das ist ${tx('2^x')}, also der Faktor insgesamt. Gefragt ist x.`], [`Nach ${E / a / 2} Tagen.`, `Teilen durch 2 hilft nicht: Such die Hochzahl.`, B.growthAdded]],
        check: `Kontrolle: ${a}, ${a * 2}, ${a * 4} und so weiter, nach ${x} Tagen ${E}.`,
        way: 'exponential',
      };
    },
    (rng) => {
      const [n, x] = [rng.int(2, 9), rng.int(2, 6)];
      const V = n * x ** 3;
      return {
        text: `Aus ${V} cm³ geschmolzenem Zinn gießt du ${n} gleich große Würfel. Wie lang wird die Kante eines Würfels?`,
        find: ['die Kantenlänge eines Würfels in cm', ['das Volumen eines Würfels in cm³', 'Das ist ein Zwischenschritt. Gefragt ist die Kante.'], ['die Zahl der Würfel', `Die kennst du: ${n}.`]],
        equation: `${n}\\cdot x^3=${V}`,
        mistakes: [[`\\left(${n}\\cdot x\\right)^3=${V}`, `Es sind ${n} kleine Würfel, nicht ein großer mit der Kante ${tx(`${n}x`)}.`, prBug('coefficient-not-powered')], [`${n}\\cdot 3\\cdot x=${V}`, 'Volumen ist Kante mal Kante mal Kante.', TIMES], [`${n}\\cdot x^2=${V}`, 'Das wäre eine Fläche. Beim Volumen kommt die Kante dreimal vor.', grBug('unit-square')]],
        hints: ['Wie viel Zinn steckt in einem Würfel mit der Kante x?', `In einem ${tx('x^3')}, in ${n} Würfeln ${tx(`${n}\\cdot x^3`)}. Das sind ${V} cm³.`],
        answer: `Die Kante wird ${x} cm lang.`,
        noAnswer: [[`Die Kante wird ${x ** 3} cm lang.`, 'Das ist das Volumen eines Würfels in cm³.'], [`Die Kante wird ${n * x} cm lang.`, `x gilt schon für einen einzelnen Würfel.`]],
        check: `Kontrolle: ein Würfel hat ${x ** 3} cm³, ${n} davon ${V} cm³.`,
        way: 'cubic',
      };
    },
  ],
  3: [
    (rng) => {
      const [T, x, rest] = [rng.int(3, 8), rng.int(2, 5), rng.int(1, 12) * 5];
      const a = rest * 2 ** x;
      return {
        text: `Ein Medikament baut sich ab: Alle ${T} Stunden ist nur noch die Hälfte im Blut. Du nimmst ${a} mg. Nach welcher Zeit sind es noch ${rest} mg? Nimm x für die Zahl der Halbierungen.`,
        find: ['die Zahl der Halbierungen', ['die Zeit in Stunden', 'Danach ist am Ende gefragt. In der Aufgabe steht aber: x zählt die Halbierungen.'], ['die Menge im Blut in mg', `Die steht im Text: erst ${a}, dann ${rest}.`]],
        equation: `${a}\\cdot\\left(\\frac{1}{2}\\right)^x=${rest}`,
        mistakes: [[`${a}-\\frac{1}{2}\\cdot x=${rest}`, 'Es geht nicht jedes Mal gleich viel weg, sondern jedes Mal die Hälfte vom Rest.', B.growthAdded], [`${a}\\cdot\\frac{1}{2}\\cdot x=${rest}`, 'Mehrmals halbieren heißt mehrmals mal ein Halb. Das ist eine Potenz.', B.growthAdded], [`${a}\\cdot 2^x=${rest}`, 'Mit 2 würde es immer mehr. Hier wird es weniger.', B.flipped]],
        hints: ['Bei jeder Halbierung nimmst du mal ein Halb. Wie schreibst du das x-mal?', `Nach x Halbierungen: ${tx(`${a}\\cdot\\left(\\frac{1}{2}\\right)^x`)}. Das sind ${rest} mg.`],
        answer: `Nach ${x * T} Stunden.`,
        noAnswer: [[`Nach ${x} Stunden.`, `x zählt Halbierungen. Jede dauert ${T} Stunden.`], [`Nach ${T * 2} Stunden ist alles weg.`, 'Nach zwei Halbierungen ist noch ein Viertel da, nicht nichts.', B.growthAdded]],
        check: `${x} Halbierungen zu je ${T} Stunden. Kontrolle: ${Array.from({ length: x + 1 }, (_, i) => a / 2 ** i).join(', ')}.`,
        way: 'exponential',
      };
    },
    (rng) => {
      const [p, k] = [rng.pick([10, 20, 30, 40, 50]), rng.int(1, 12) * 100];
      const q = 1 + p / 100;
      const E = Math.round(k * q * q);
      return {
        text: `Ein Betrieb hat vor zwei Jahren ${k} Teile je Tag gefertigt, heute sind es ${E}. Der Zuwachs war in beiden Jahren prozentual gleich. Um wie viel Prozent ist die Fertigung je Jahr gewachsen? Nimm x für den Faktor je Jahr.`,
        find: ['der Wachstumsfaktor je Jahr', ['der Zuwachs je Jahr in Prozent', 'Danach ist am Ende gefragt. Rechnen lässt es sich leichter mit dem Faktor.'], ['der Zuwachs in Teilen', `Der ist in beiden Jahren verschieden. Gleich ist nur der Faktor.`, B.growthAdded]],
        equation: `${k}\\cdot x^2=${E}`,
        mistakes: [[`${k}\\cdot 2\\cdot x=${E}`, 'Zweimal hintereinander mal x ist x², nicht 2x.', TIMES], [`${k}+2\\cdot x=${E}`, 'So käme jedes Jahr gleich viel dazu. Der Prozentsatz ist gleich, nicht die Stückzahl.', B.growthAdded], [`${k}\\cdot 2^x=${E}`, 'Vertauscht: Die 2 zählt die Jahre, sie gehört in die Hochzahl.', B.rootOrLog]],
        hints: ['Nach einem Jahr mal x. Und nach dem zweiten?', `Zweimal mal x: ${tx(`${k}\\cdot x\\cdot x=${E}`)}.`],
        answer: `Sie ist jedes Jahr um ${p} % gewachsen.`,
        noAnswer: [[`Sie ist jedes Jahr um ${100 + p} % gewachsen.`, `Der Faktor ${show(q)} heißt: ${100 + p} % vom alten Wert. Dazugekommen sind ${p} %.`, B.restOrPart], [`Sie ist jedes Jahr um ${show(((E / k - 1) * 100) / 2)} % gewachsen.`, 'Du hast den ganzen Zuwachs halbiert. Im zweiten Jahr wächst aber schon die größere Zahl.', B.growthAdded]],
        check: `Der Faktor ist ${show(q)}, die negative Lösung passt nicht. Kontrolle: ${k} · ${show(q)} · ${show(q)} = ${E}.`,
        way: 'pure',
        decimal: true,
      };
    },
  ],
  4: [
    (rng) => {
      const [U, T, x, m] = [rng.int(1, 5) * 5, rng.pick([5, 10, 15, 20]), rng.int(2, 4), rng.int(1, 4) * 5];
      const d = m * 2 ** x;
      if (U + d > 100) return null;
      return {
        text: `Ein Werkstück kommt mit ${U + d} °C aus dem Ofen. In der Halle sind es ${U} °C. Alle ${T} Minuten halbiert sich der Unterschied zur Raumtemperatur. Wann hat es noch ${U + m} °C? Nimm x für die Zahl der Halbierungen.`,
        find: ['die Zahl der Halbierungen', ['die Temperatur in °C', 'Die Temperaturen stehen im Text.'], ['die Zeit in Minuten', 'Danach ist am Ende gefragt. x zählt hier die Halbierungen.']],
        equation: `${U}+${d}\\cdot\\left(\\frac{1}{2}\\right)^x=${U + m}`,
        mistakes: [[`${U + d}\\cdot\\left(\\frac{1}{2}\\right)^x=${U + m}`, `Halbiert wird nur der Unterschied von ${d} Grad. Kälter als ${U} °C wird es nie.`, B.wrongWhole], [`${U + d}-${d}\\cdot\\left(\\frac{1}{2}\\right)^x=${U + m}`, 'Nach x Halbierungen ist das der Rest des Unterschieds. Er liegt über der Raumtemperatur.', B.restOrPart], [`${U}+${d}\\cdot\\frac{1}{2}\\cdot x=${U + m}`, 'Mehrmals halbieren ist eine Potenz.', B.growthAdded]],
        hints: [`Zieh gedanklich die Raumtemperatur ab: Aus ${U + d} wird ${d}. Dieser Teil halbiert sich.`, `Raumtemperatur ${U}, dazu der Rest ${tx(`${d}\\cdot\\left(\\frac{1}{2}\\right)^x`)}. Zusammen ${U + m} °C.`],
        answer: `Nach ${x * T} Minuten.`,
        noAnswer: [[`Nach ${x} Minuten.`, `x zählt Halbierungen. Jede dauert ${T} Minuten.`], [`Nach ${x * T + T} Minuten.`, `Da sind es schon ${show(U + m / 2)} °C.`]],
        check: `${x} · ${T} = ${x * T} Minuten. Kontrolle: Der Unterschied sinkt über ${Array.from({ length: x + 1 }, (_, i) => d / 2 ** i).join(', ')} Grad.`,
        way: 'exponential',
      };
    },
    (rng) => {
      const [q, x] = [rng.int(3, 5), rng.int(2, 4)];
      const m = rng.int(1, 9) * 10;
      const a = m * q ** x;
      if (a > 9000) return null;
      return {
        text: `Eine Lüftung hat mehrere gleiche Filter hintereinander. Jeder hält ${tx(`\\frac{${q - 1}}{${q}}`)} der Staubteilchen zurück, die bei ihm ankommen. Vorne kommen ${a} Teilchen an, hinten ${m} heraus. Wie viele Filter sind es?`,
        find: ['die Zahl der Filter', ['die Zahl der Teilchen hinter dem ersten Filter', 'Das ist nur ein Zwischenwert.'], ['der Anteil, den ein Filter zurückhält', `Der steht im Text.`]],
        equation: `${a}\\cdot\\left(\\frac{1}{${q}}\\right)^x=${m}`,
        mistakes: [[`${a}\\cdot\\left(\\frac{${q - 1}}{${q}}\\right)^x=${m}`, `${tx(`\\frac{${q - 1}}{${q}}`)} bleibt hängen. Durch kommt der Rest, also ${tx(`\\frac{1}{${q}}`)}.`, B.restOrPart], [`${a}-\\frac{${q - 1}}{${q}}\\cdot x=${m}`, 'Jeder Filter nimmt einen Anteil weg, keine feste Zahl.', B.growthAdded], [`\\frac{${a}}{${q}\\cdot x}=${m}`, `Mehrere Filter hintereinander heißt mehrmals durch ${q}, nicht einmal durch ${tx(`${q}\\cdot x`)}.`, B.growthAdded]],
        hints: ['Rechne mit dem, was durchkommt, nicht mit dem, was hängen bleibt.', `Je Filter kommt ${tx(`\\frac{1}{${q}}`)} durch, nach x Filtern ${tx(`${a}\\cdot\\left(\\frac{1}{${q}}\\right)^x`)}.`],
        answer: `Es sind ${x} Filter.`,
        noAnswer: [[`Es sind ${a / m} Filter.`, `Das ist der Faktor insgesamt. Wie oft steckt mal ${q} darin?`, B.growthAdded], [`Es sind ${x + 1} Filter.`, `Dahinter kämen nur noch ${show(Math.round((m / q) * 10) / 10)} Teilchen an.`]],
        check: `Kontrolle: ${Array.from({ length: x + 1 }, (_, i) => a / q ** i).join(', ')}.`,
        way: 'exponential',
      };
    },
  ],
  5: [
    (rng) => {
      const [x, m] = [rng.pick([2, 3, 4, 5, 6, 10]), rng.int(1, 8) * 5];
      const M = m * x ** 3;
      return {
        text: `Das gedruckte Modell einer Statue wiegt ${m} g. Die fertige Statue ist aus demselben Material, genau gleich geformt und voll gegossen. Sie wiegt ${M} g. Wievielmal so hoch wie das Modell ist sie?`,
        find: ['der Faktor, um den die Höhe wächst', ['der Unterschied der Gewichte in g', 'Der ist leicht auszurechnen, hilft aber nicht bei der Höhe.'], ['die Höhe des Modells in cm', 'Die steht nirgends, und du brauchst sie auch nicht.']],
        equation: `${m}\\cdot x^3=${M}`,
        mistakes: [[`${m}\\cdot x=${M}`, 'Die Statue wächst in Höhe, Breite und Tiefe. Das Gewicht wächst also dreimal mit dem Faktor.', grBug('unit-square')], [`${m}\\cdot x^2=${M}`, 'So wächst eine Fläche, etwa der Lack. Das Gewicht hängt am Volumen.', grBug('unit-square')], [`${m}\\cdot 3^x=${M}`, 'Vertauscht: Die 3 steht für die drei Richtungen, sie gehört in die Hochzahl.', B.rootOrLog]],
        hints: ['Wird alles doppelt so groß: Wie viele kleine Würfel passen dann in einen großen?', `Höhe, Breite und Tiefe wachsen je mit x. Das Gewicht also mit ${tx('x^3')}.`],
        answer: `Sie ist ${x}-mal so hoch.`,
        noAnswer: [[`Sie ist ${x ** 3}-mal so hoch.`, 'So viel schwerer ist sie. Die Höhe wächst nur mit der dritten Wurzel davon.', grBug('unit-square')], [`Sie ist ${x} cm höher.`, 'x ist ein Faktor, keine Länge.']],
        check: `Kontrolle: ${x} · ${x} · ${x} = ${x ** 3}, und ${m} · ${x ** 3} = ${M}.`,
        way: 'cubic',
      };
    },
    (rng) => {
      const [T, k, a] = [rng.int(2, 6), rng.int(2, 5), rng.int(1, 9) * 100];
      const [x, E] = [T * k, a * 2 ** k];
      return {
        text: `In einer Kläranlage verdoppelt sich eine Bakterienkultur alle ${T} Stunden. Am Anfang sind es ${a} je Milliliter. Nach wie vielen Stunden sind es ${E}? Nimm x diesmal direkt für die Stunden.`,
        find: ['die Zeit in Stunden', ['die Zahl der Verdopplungen', `In der Aufgabe steht: x für die Stunden. Die Verdopplungen sind dann ${tx(`\\frac{x}{${T}}`)}.`], ['die Zahl der Bakterien', `Die steht im Text.`]],
        equation: `${a}\\cdot 2^{\\frac{x}{${T}}}=${E}`,
        mistakes: [[`${a}\\cdot 2^x=${E}`, `So würde sie sich jede Stunde verdoppeln. In x Stunden schafft sie nur ${tx(`\\frac{x}{${T}}`)} Verdopplungen.`], [`${a}\\cdot 2^{${T}\\cdot x}=${E}`, `So gäbe es in jeder Stunde ${T} Verdopplungen. Es ist umgekehrt.`, B.flipped], [`${a}+2\\cdot\\frac{x}{${T}}=${E}`, 'Verdoppeln heißt mal 2, nicht plus 2.', B.growthAdded]],
        hints: [`Wie viele Verdopplungen schafft die Kultur in x Stunden, wenn jede ${T} Stunden dauert?`, `Es sind ${tx(`\\frac{x}{${T}}`)} Verdopplungen, und die gehören in die Hochzahl.`],
        answer: `Nach ${x} Stunden.`,
        noAnswer: [[`Nach ${k} Stunden.`, `Das ist die Zahl der Verdopplungen. Jede dauert ${T} Stunden.`], [`Nach ${2 ** k} Stunden.`, `Das ist der Faktor insgesamt.`]],
        check: `${x} Stunden sind ${k} Verdopplungen. Kontrolle: ${Array.from({ length: k + 1 }, (_, i) => a * 2 ** i).join(', ')}.`,
        way: 'exponential',
      };
    },
  ],
};

export const WORD_GROWTH = wordGenerators({
  skill: WORD.growth,
  story: prGen('word-growth'),
  pick: prGen('word-growth-pick'),
  title: 'Sachaufgabe in vier Schritten',
  bugs: [B.growthAdded, B.rootOrLog, B.impossible],
  situations,
});

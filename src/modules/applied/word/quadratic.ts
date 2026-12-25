/** Sachaufgaben mit quadratischen Gleichungen: Eine der beiden Lösungen passt oft nicht zur Geschichte. */
import { bugPatternId } from '@core/ids';
import { amount, tx } from '@core/learning/generator/ask';
import { B, eqGen, WORD } from '../ids';
import { type Situations, wordGenerators } from '../story';

const CROSS = bugPatternId('core', 'binomial-missing-cross-term');
const NEG = 'Die Gleichung hat auch eine negative Lösung. Eine Länge kann aber nicht negativ sein.';

const situations: Situations = {
  1: [
    (rng) => {
      const [n, k] = [rng.int(2, 12), rng.int(2, 6)];
      const x = k * 10;
      const A = n * x * x;
      return {
        text: `Du legst eine Küchenrückwand mit ${n} gleichen quadratischen Fliesen. Zusammen bedecken sie ${A} cm². Fugen lässt du weg. Wie lang ist die Kante einer Fliese?`,
        find: ['die Kantenlänge einer Fliese in cm', ['die Fläche einer Fliese in cm²', 'Gefragt ist nach der Kante, nicht nach der Fläche.'], ['die Zahl der Fliesen', `Die kennst du: ${n}.`]],
        equation: `${n}\\cdot x^2=${A}`,
        mistakes: [[`${n}\\cdot 4\\cdot x=${A}`, '4x ist der Rand der Fliese. Bedeckt wird die Fläche, also Kante mal Kante.'], [`${n}\\cdot x=${A}`, 'Die Fläche eines Quadrats ist Kante mal Kante.'], [`\\left(${n}\\cdot x\\right)^2=${A}`, `Es sind ${n} Quadrate, nicht ein Quadrat mit der Kante ${tx(`${n}x`)}.`]],
        hints: ['Wie groß ist die Fläche einer Fliese mit der Kante x?', `Eine Fliese hat ${tx('x^2')}, ${n} Fliesen haben zusammen ${A} cm².`],
        answer: `Die Kante ist ${x} cm lang.`,
        noAnswer: [[`Die Kante ist ${x} cm oder −${x} cm lang.`, 'Eine Länge ist nie negativ. Diese Lösung streichst du.', B.impossible], [`Die Kante ist ${x * x} cm lang.`, 'Das ist die Fläche einer Fliese. Die Wurzel fehlt noch.']],
        check: `${NEG} Kontrolle: ${n} · ${x}² = ${A}.`,
        way: 'pure',
      };
    },
    (rng) => {
      const x = rng.int(2, 5);
      const h = 5 * x * x;
      return {
        text: `Von einem Baukran fällt eine Schraube ${h} m tief. In x Sekunden fällt sie ungefähr ${tx('5\\cdot x^2')} Meter weit. Wie lange dauert der Fall?`,
        find: ['die Fallzeit in Sekunden', ['die Fallhöhe in m', `Die kennst du: ${h} m.`], ['die Geschwindigkeit in m/s', 'Danach ist nicht gefragt. x steht in der Formel für die Zeit.']],
        equation: `5\\cdot x^2=${h}`,
        mistakes: [[`5\\cdot x=${h}`, 'In der Formel steht x zum Quadrat. Die Schraube wird ja immer schneller.'], [`5\\cdot ${h}^2=x`, 'Vertauscht: In die Formel gehört die Zeit, heraus kommt die Strecke.', B.flipped], [`\\left(5\\cdot x\\right)^2=${h}`, 'Nur x wird quadriert, nicht die 5.']],
        hints: ['Die Formel liefert die Strecke. Welche Strecke soll herauskommen?', `${tx('5\\cdot x^2')} soll ${h} Meter ergeben.`],
        answer: `Der Fall dauert ${x} Sekunden.`,
        noAnswer: [[`Der Fall dauert ${x} oder −${x} Sekunden.`, 'Minus heißt hier: bevor die Schraube fiel. Das ist nicht gemeint.', B.impossible], [`Der Fall dauert ${h / 5} Sekunden.`, `Das ist ${tx('x^2')}. Die Wurzel fehlt noch.`]],
        check: `Kontrolle: 5 · ${x}² = ${h}. Die negative Lösung passt nicht zu einer Zeitdauer.`,
        way: 'pure',
      };
    },
  ],
  2: [
    (rng) => {
      const [x, k] = [rng.int(3, 15), rng.int(1, 9)];
      const A = x * (x + k);
      return {
        text: `Ein rechteckiges Beet ist ${k} m länger als breit und hat ${A} m² Fläche. Wie breit ist es?`,
        find: ['die Breite des Beets in m', ['die Fläche des Beets in m²', `Die kennst du: ${A} m².`], ['das Beet', 'Ein Beet ist keine Zahl. Welche Größe suchst du, in welcher Einheit?']],
        equation: `x\\cdot\\left(x+${k}\\right)=${A}`,
        mistakes: [[`x\\cdot\\left(x-${k}\\right)=${A}`, `x ist die Breite. Die Länge ist größer, also ${tx(`x+${k}`)}.`, B.flipped], [`2\\cdot x+2\\cdot\\left(x+${k}\\right)=${A}`, 'Das ist der Umfang. Die Fläche ist Breite mal Länge.'], [`x\\cdot ${k}\\cdot x=${A}`, `${k} m länger heißt plus ${k}, nicht mal ${k}.`]],
        hints: ['Schreib die Länge mit x auf. Fläche ist Breite mal Länge.', `Breite ${tx('x')}, Länge ${tx(`x+${k}`)}, Fläche ${A} m².`],
        answer: `Das Beet ist ${x} m breit.`,
        noAnswer: [[`Das Beet ist ${x + k} m breit.`, `Das ist die Länge. Aus der Lösung −${x + k} wird durch Weglassen des Minus keine Breite.`, B.flipped], [`Das Beet ist ${x} m oder −${x + k} m breit.`, 'Eine Breite ist nie negativ.', B.impossible]],
        check: `${NEG} Kontrolle: ${x} · ${x + k} = ${A}.`,
        way: 'pure',
      };
    },
    (rng) => {
      const [x, k] = [rng.int(4, 20), rng.int(2, 12)];
      const A = (x * (x + k)) / 2;
      if (!Number.isInteger(A)) return null;
      return {
        text: `Ein Knotenblech ist ein rechtwinkliges Dreieck. Die eine Seite am rechten Winkel ist ${k} cm länger als die andere. Das Blech hat ${A} cm² Fläche. Wie lang ist die kürzere der beiden Seiten?`,
        find: ['die Länge der kürzeren Seite am rechten Winkel in cm', ['die Länge der längsten Seite in cm', 'Die schräge Seite kommt gar nicht vor.'], ['die Fläche des Blechs in cm²', `Die kennst du: ${A} cm².`]],
        equation: `\\frac{x\\cdot\\left(x+${k}\\right)}{2}=${A}`,
        mistakes: [[`x\\cdot\\left(x+${k}\\right)=${A}`, 'Das wäre ein Rechteck. Das Dreieck ist nur halb so groß.', B.edgeOnce], [`\\frac{x\\cdot\\left(x-${k}\\right)}{2}=${A}`, `x ist die kürzere Seite, die andere ist also ${tx(`x+${k}`)}.`, B.flipped], [`x+\\left(x+${k}\\right)=${A}`, 'Für die Fläche werden die Seiten malgenommen, nicht addiert.']],
        hints: ['Zwei gleiche rechtwinklige Dreiecke ergeben ein Rechteck.', `Rechteck: ${tx(`x\\cdot\\left(x+${k}\\right)`)}. Das Dreieck ist die Hälfte davon, ${A} cm².`],
        answer: `Die kürzere Seite ist ${x} cm lang.`,
        noAnswer: [[`Die kürzere Seite ist ${x + k} cm lang.`, 'Das ist die längere.', B.flipped], [`Die kürzere Seite ist ${x} cm oder −${x + k} cm lang.`, 'Eine Länge ist nie negativ.', B.impossible]],
        check: `${NEG} Kontrolle: ${x} · ${x + k} : 2 = ${A}.`,
        way: 'rational',
      };
    },
  ],
  3: [
    (rng) => {
      const [a, b, z] = rng.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29]] as const);
      const f = z > 20 ? 1 : rng.int(1, z > 10 ? 2 : 6);
      const [x, k, d] = [a * f, (b - a) * f, z * f];
      return {
        text: `Eine Leinwand für den Beamer hat eine Diagonale von ${d} dm. Sie ist ${k} dm breiter als hoch. Passt sie in eine Nische, die ${x + k} dm breit ist? Rechne zuerst die Höhe x aus.`,
        find: ['die Höhe der Leinwand in dm', ['die Diagonale in dm', `Die kennst du: ${d} dm.`], ['die Breite der Nische in dm', `Die kennst du: ${x + k} dm.`]],
        equation: `x^2+\\left(x+${k}\\right)^2=${d}^2`,
        mistakes: [[`x+\\left(x+${k}\\right)=${d}`, 'Über Eck ist kürzer als außen herum. Hier gilt der Satz des Pythagoras mit Quadraten.'], [`x^2+x^2+${k}^2=${d}^2`, `${tx(`\\left(x+${k}\\right)^2`)} hat auch ein mittleres Glied.`, CROSS], [`x^2+\\left(x-${k}\\right)^2=${d}^2`, `x ist die Höhe. Die Breite ist größer: ${tx(`x+${k}`)}.`, B.flipped]],
        hints: ['Höhe, Breite und Diagonale bilden ein rechtwinkliges Dreieck.', `Pythagoras: ${tx('\\text{Höhe}^2+\\text{Breite}^2=\\text{Diagonale}^2')} mit Höhe ${tx('x')} und Breite ${tx(`x+${k}`)}.`],
        answer: `Ja, ganz knapp: Sie ist genau ${x + k} dm breit.`,
        noAnswer: [[`Ja, mit viel Platz: Sie ist nur ${x} dm breit.`, 'Das ist die Höhe. Die Breite kommt noch dazu.', B.flipped], [`Nein: Sie ist ${d} dm breit.`, 'Das ist die Diagonale.']],
        check: `Die Höhe ist ${x} dm, die Breite ${x + k} dm. Kontrolle: ${x * x} + ${(x + k) ** 2} = ${d * d}. In echt bräuchte es etwas Luft.`,
        way: 'pure',
      };
    },
    (rng) => {
      const [t, s] = [rng.int(2, 6), rng.int(1, 3)];
      if (t <= s) return null;
      const [v, h] = [5 * (t - s), 5 * t * s];
      return {
        text: `Von einem ${h} m hohen Prüfturm schießt eine Vorrichtung eine Kugel senkrecht nach oben, mit ${v} m/s. Nach x Sekunden ist sie ungefähr ${tx(`${h}+${v}\\cdot x-5\\cdot x^2`)} Meter hoch. Wann schlägt sie auf dem Boden auf?`,
        find: ['die Zeit bis zum Aufschlag in Sekunden', ['die Höhe der Kugel in m', 'Die liefert die Formel. Gefragt ist, wann etwas passiert.'], ['die Höhe des Turms in m', `Die kennst du: ${h} m.`]],
        equation: `${h}+${v}\\cdot x-5\\cdot x^2=0`,
        mistakes: [[`${h}+${v}\\cdot x-5\\cdot x^2=${h}`, `Bei ${h} m ist die Kugel erst wieder auf Höhe des Turms. Der Boden hat die Höhe 0.`], [`${h}+${v}\\cdot x+5\\cdot x^2=0`, 'Die Erdanziehung bremst die Kugel und holt sie zurück. Deshalb steht in der Formel ein Minus.'], [`5\\cdot x^2=${h}`, 'So wäre es, wenn die Kugel nur fallen gelassen wird.']],
        hints: ['Welche Höhe hat der Boden?', `Die Höhe soll 0 sein: ${tx(`${h}+${v}\\cdot x-5\\cdot x^2=0`)}.`],
        answer: `Sie schlägt nach ${amount(t, 'Sekunde', 'Sekunden')} auf.`,
        noAnswer: [[`Sie schlägt nach ${t} und nach −${s} Sekunden auf.`, `−${amount(s, 'Sekunde', 'Sekunden')} hieße: vor dem Abschuss. Da galt die Formel noch nicht.`, B.impossible], [`Sie schlägt nach ${amount(s, 'Sekunde', 'Sekunden')} auf.`, 'Das Minus darf man nicht einfach weglassen. Setz zur Probe ein.', B.impossible]],
        check: `Kontrolle: ${h} + ${v} · ${t} − 5 · ${t * t} = 0. Die andere Lösung liegt vor dem Abschuss.`,
        way: 'pure',
      };
    },
  ],
  4: [
    (rng) => {
      const [b, k] = [rng.int(4, 12) * 5, rng.int(1, 6) * 5];
      const [a, x] = [b + k, rng.int(1, 3) * 5];
      const A = (a - 2 * x) * (b - 2 * x);
      if (2 * x >= b - 5) return null;
      const other = (a + b) / 2 - x;
      return {
        text: `Aus einem Blech von ${a} cm × ${b} cm wird ein Kasten ohne Deckel. An jeder Ecke schneidest du ein gleich großes Quadrat heraus und biegst die Ränder hoch. Der Boden soll ${A} cm² groß sein. Wie hoch wird der Kasten?`,
        find: ['die Seite des ausgeschnittenen Quadrats in cm, also auch die Höhe', ['die Länge des Bodens in cm', 'Damit ginge es umständlich. Gefragt ist die Höhe, und die ist so groß wie das Quadrat.'], ['die Fläche des Bodens in cm²', `Die ist vorgegeben: ${A} cm².`]],
        equation: `\\left(${a}-2x\\right)\\left(${b}-2x\\right)=${A}`,
        mistakes: [[`\\left(${a}-x\\right)\\left(${b}-x\\right)=${A}`, 'An jeder Seite fällt links und rechts etwas weg, also zweimal x.', B.edgeOnce], [`${a}\\cdot ${b}-x^2=${A}`, 'Es sind vier Quadrate. Und auch die hochgebogenen Ränder gehören nicht zum Boden.', B.edgeOnce], [`${a}\\cdot ${b}-4x^2=${A}`, 'Damit sind nur die Ecken weg. Die hochgebogenen Ränder gehören aber auch nicht zum Boden.']],
        hints: ['Zeichne das Blech von oben. Wie lang ist der Boden, wenn links und rechts je x wegfällt?', `Boden: ${tx(`${a}-2x`)} lang und ${tx(`${b}-2x`)} breit. Die Fläche ist ${A} cm².`],
        answer: `Der Kasten wird ${x} cm hoch.`,
        noAnswer: [[`Der Kasten wird ${String(other).replace('.', ',')} cm hoch.`, `Dafür müsstest du zweimal ${String(other).replace('.', ',')} cm abschneiden. So breit ist das Blech nicht, es hat nur ${b} cm.`, B.impossible], [`Der Kasten wird ${x} cm oder ${String(other).replace('.', ',')} cm hoch.`, `Prüf beide am Blech: Nur eine Lösung ist möglich, es ist ja nur ${b} cm breit.`, B.impossible]],
        check: `Kontrolle: Boden ${a - 2 * x} cm × ${b - 2 * x} cm, das sind ${A} cm². Die zweite Lösung ist größer als das halbe Blech.`,
        way: 'pure',
      };
    },
    (rng) => {
      const [a, k, x] = [rng.int(3, 12), rng.int(1, 6), rng.int(1, 3)];
      const b = a + k;
      const A = (a + 2 * x) * (b + 2 * x);
      const W = A - a * b;
      return {
        text: `Um einen Teich von ${b} m × ${a} m soll rundherum ein gleich breiter Weg. Teich und Weg zusammen sollen ${A} m² einnehmen. Wie breit wird der Weg?`,
        find: ['die Breite des Wegs in m', ['die Fläche des Wegs in m²', 'Gefragt ist nach der Breite.'], ['die Breite des Teichs in m', `Die kennst du: ${a} m.`]],
        equation: `\\left(${b}+2x\\right)\\left(${a}+2x\\right)=${A}`,
        mistakes: [[`\\left(${b}+x\\right)\\left(${a}+x\\right)=${A}`, 'Der Weg liegt auf beiden Seiten des Teichs, also zweimal x.', B.edgeOnce], [`${b}\\cdot ${a}+x^2=${A}`, 'Der Weg ist kein Quadrat, er läuft ganz herum.'], [`\\left(${b}-2x\\right)\\left(${a}-2x\\right)=${A}`, 'Der Weg kommt außen dazu, er wird nicht abgezogen.', B.flipped]],
        hints: ['Wie lang und wie breit ist alles zusammen? Der Weg liegt auf jeder Seite.', `Zusammen ${tx(`${b}+2x`)} lang und ${tx(`${a}+2x`)} breit, das sind ${A} m².`],
        answer: `Der Weg wird ${x} m breit.`,
        noAnswer: [[`Der Weg wird ${2 * x} m breit.`, 'So viel kommt insgesamt dazu, auf beiden Seiten zusammen.', B.edgeOnce], [`Der Weg wird ${W} m breit.`, 'Das ist seine Fläche in m².']],
        check: `Kontrolle: ${b + 2 * x} · ${a + 2 * x} = ${A}. Die andere Lösung ist negativ, einen Weg mit negativer Breite gibt es nicht.`,
        way: 'pure',
      };
    },
  ],
  5: [
    (rng) => {
      const [x, y] = [rng.int(5, 12), rng.int(13, 24)];
      const [L, A] = [2 * (x + y), 2 * x * y];
      const max = 2 * y - rng.int(2, 5);
      if (L - 2 * y >= max || L - 2 * y < 4 || L - 2 * x <= max || L > 60) return null;
      return {
        text: `An eine ${max} m lange Hauswand soll ein rechteckiger Auslauf. Die Wand ersetzt eine Seite, für die drei anderen hast du ${L} m Zaun. Der Auslauf soll ${A} m² groß werden. Wie weit reicht er von der Wand weg?`,
        find: ['der Abstand von der Wand bis zur gegenüberliegenden Seite in m', ['die Länge der Hauswand in m', `Die kennst du: ${max} m.`], ['die Länge des Zauns in m', `Die kennst du: ${L} m.`]],
        equation: `x\\cdot\\left(${L}-2x\\right)=${A}`,
        mistakes: [[`x\\cdot\\left(${L}-x\\right)=${A}`, 'Vom Zaun gehen zwei Seiten der Länge x weg, links und rechts.', B.edgeOnce], [`x\\cdot\\left(${L}-4x\\right)=${A}`, 'So wäre es, wenn alles gleich lang ist. Nur zwei Seiten sind x lang.'], [`x\\cdot ${max}=${A}`, 'Der Auslauf muss nicht die ganze Wand ausnutzen. Der Zaun bestimmt die Länge.']],
        hints: ['Zwei Zaunseiten sind x lang. Was bleibt vom Zaun für die Seite gegenüber der Wand?', `Gegenüber der Wand bleiben ${tx(`${L}-2x`)} Meter. Fläche: ${tx(`x\\cdot\\left(${L}-2x\\right)=${A}`)}.`],
        answer: `Er reicht ${y} m weit und ist ${L - 2 * y} m lang.`,
        noAnswer: [[`Er reicht ${x} m weit und ist ${L - 2 * x} m lang.`, `Rechnerisch geht das. Aber die Wand ist nur ${max} m lang.`, B.impossible], [`Beides geht: ${x} m oder ${y} m.`, `Prüf die Wandlänge: Bei ${x} m müsste die Wand ${L - 2 * x} m lang sein.`, B.impossible]],
        check: `Beide Lösungen sind positiv. Erst die Wand entscheidet: ${L - 2 * y} m passen an ${max} m, ${L - 2 * x} m nicht.`,
        way: 'pure',
      };
    },
    (rng) => {
      const [x, k, h] = [rng.int(4, 12) * 10, rng.int(1, 4) * 10, rng.int(1, 2)];
      const D = (x * (x + k) * h) / k;
      if (!Number.isInteger(D) || D > 960 || D % x !== 0 || D % (x + k) !== 0) return null;
      return {
        text: `Ein Lkw fährt ${D} km. Wäre er im Schnitt ${k} km/h schneller, käme er ${h === 1 ? 'eine Stunde' : `${h} Stunden`} früher an. Wie schnell fährt er?`,
        find: ['die Geschwindigkeit des Lkw in km/h', ['die Fahrzeit des Lkw in Stunden', 'Gefragt ist nach der Geschwindigkeit.'], ['die Strecke in km', `Die kennst du: ${D} km.`]],
        equation: `\\frac{${D}}{x}=\\frac{${D}}{x+${k}}+${h}`,
        mistakes: [[`\\frac{${D}}{x}+${h}=\\frac{${D}}{x+${k}}`, `Mit mehr Tempo wird die Zeit kürzer. Die ${h === 1 ? 'eine Stunde' : `${h} Stunden`} gehört zur schnellen Fahrt dazu, dann sind beide gleich.`, B.flipped], [`${D}\\cdot x=${D}\\cdot\\left(x+${k}\\right)-${h}`, 'Zeit ist Strecke geteilt durch Geschwindigkeit.'], [`\\frac{${D}}{x}=\\frac{${D}}{x-${k}}+${h}`, `Schneller heißt ${tx(`x+${k}`)}.`, B.flipped]],
        hints: ['Schreib beide Fahrzeiten auf. Zeit ist Strecke durch Geschwindigkeit.', `Langsam: ${tx(`\\frac{${D}}{x}`)}, schnell: ${tx(`\\frac{${D}}{x+${k}}`)}. Die langsame Fahrt dauert ${h} h länger.`],
        answer: `Er fährt ${x} km/h.`,
        noAnswer: [[`Er fährt ${x + k} km/h.`, 'So schnell müsste er fahren, um früher anzukommen.', B.flipped], [`Er fährt ${x} km/h oder −${x + k} km/h.`, 'Eine negative Geschwindigkeit hieße rückwärts. Diese Lösung streichst du.', B.impossible]],
        check: `Kontrolle: ${D} : ${x} = ${D / x} Stunden, ${D} : ${x + k} = ${D / (x + k)} Stunden.`,
        way: 'rational',
      };
    },
  ],
};

export const WORD_QUADRATIC = wordGenerators({
  skill: WORD.quadratic,
  story: eqGen('word-quadratic'),
  pick: eqGen('word-quadratic-pick'),
  title: 'Sachaufgabe in vier Schritten',
  bugs: [B.edgeOnce, B.impossible, B.flipped],
  situations,
});

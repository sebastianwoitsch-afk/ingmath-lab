/** Sachaufgaben mit zwei Unbekannten. Gleichungen stehen als „erste ∧ zweite“ in der Aufgabe. */
import { tx } from '@core/learning/generator/ask';
import { B, eqGen, WORD } from '../ids';
import { type Situations, wordGenerators } from '../story';

const and = (a: string, b: string): string => `${a}\\land ${b}`;
const c = (n: number, v: string): string => (n === 1 ? v : `${n}${v}`);

const situations: Situations = {
  1: [
    (rng) => {
      const [y, D] = [rng.int(15, 60), rng.int(4, 30)];
      const x = y + D;
      return {
        text: `Aus einer Dachlatte von ${x + y} cm sägst du zwei Stücke. Das eine ist ${D} cm länger als das andere. Es bleibt kein Rest. Wie lang sind die beiden Stücke?`,
        find: ['x ist die Länge des langen Stücks, y die des kurzen, beide in cm', ['x ist die Länge der Latte, y der Unterschied, beide in cm', `Beides kennst du schon: ${x + y} cm und ${D} cm.`], ['x ist das lange Stück, y ist das kurze', 'Fast. Schreib dazu, was du misst: die Länge in cm.']],
        equation: and(`x+y=${x + y}`, `x-y=${D}`),
        mistakes: [[`y-x=${D}`, 'x ist das lange Stück. Der Unterschied ist lang minus kurz.', B.flipped], [`x\\cdot y=${x + y}`, 'Zusammen heißt plus.'], [`x+y=${D}`, `${D} cm ist der Unterschied, nicht die Summe.`]],
        hints: ['Der Text sagt zwei Dinge: etwas über beide zusammen und etwas über den Unterschied.', `Zusammen ${x + y} cm: ${tx(`x+y=${x + y}`)}. Unterschied ${D} cm: ${tx(`x-y=${D}`)}.`],
        answer: `Die Stücke sind ${x} cm und ${y} cm lang.`,
        noAnswer: [[`Die Stücke sind ${x} cm und ${D} cm lang.`, `${D} cm ist nur der Unterschied.`], [`Beide Stücke sind ${(x + y) / 2} cm lang.`.replace('.5', ',5'), 'Dann wären sie gleich lang.']],
        check: `Kontrolle: ${x} + ${y} = ${x + y} und ${x} − ${y} = ${D}.`,
        way: 'system',
      };
    },
    (rng) => {
      const [k, y] = [rng.int(2, 5), rng.int(3, 14)];
      const S = (k + 1) * y;
      return {
        text: `Beim Pfandautomaten wirfst du ${S} Behälter ein, nur Flaschen und Dosen. Es sind ${k === 2 ? 'doppelt' : `${k}-mal`} so viele Flaschen wie Dosen. Wie viele sind es jeweils?`,
        find: ['x ist die Zahl der Flaschen, y die Zahl der Dosen', ['x ist der Pfandwert der Flaschen, y der der Dosen', 'Um Geld geht es hier gar nicht, nur um Stückzahlen.', B.countsAsValues], ['x ist die Zahl der Behälter, y die der Flaschen', `Die Zahl der Behälter kennst du: ${S}.`]],
        equation: and(`x+y=${S}`, `x=${k}y`),
        mistakes: [[`y=${k}x`, `Es gibt mehr Flaschen als Dosen. Mit dieser Gleichung wären es mehr Dosen.`, B.flipped], [`x=y+${k}`, `${k}-mal so viele heißt mal ${k}, nicht plus ${k}.`], [`${k}x+y=${S}`, `Für die Summe zählst du einfach alle Behälter: ${tx(`x+y=${S}`)}.`]],
        hints: ['Einmal geht es um alle zusammen, einmal um den Vergleich.', `Zusammen: ${tx(`x+y=${S}`)}. Setz zur Probe 1 Dose ein: Dann sind es ${k} Flaschen, also ${tx(`x=${k}y`)}.`],
        answer: `Es sind ${k * y} Flaschen und ${y} Dosen.`,
        noAnswer: [[`Es sind ${y} Flaschen und ${k * y} Dosen.`, 'Vertauscht: x waren die Flaschen, und davon gibt es mehr.', B.flipped], [`Es sind ${S - k} Flaschen und ${k} Dosen.`, `${k} war der Faktor, nicht die Zahl der Dosen.`]],
        check: `Kontrolle: ${k * y} + ${y} = ${S}, und ${k * y} ist das ${k}-Fache von ${y}.`,
        way: 'system',
      };
    },
  ],
  2: [
    (rng) => {
      const [x, y, a, b] = [rng.int(8, 40), rng.int(5, 40), rng.int(6, 12), rng.int(2, 5)];
      if (x === y) return null;
      return {
        text: `Für das Sommerfest wurden ${x + y} Karten verkauft. Erwachsene zahlen ${a} €, Kinder ${b} €. In der Kasse liegen ${a * x + b * y} €. Wie viele Karten waren es jeweils?`,
        find: ['x ist die Zahl der Erwachsenenkarten, y die der Kinderkarten', ['x ist der Preis für Erwachsene, y der für Kinder', `Die Preise kennst du schon: ${a} € und ${b} €.`, B.countsAsValues], ['x sind die Erwachsenen in €, y die Kinder in €', 'Gezählt werden Karten, nicht Euro.', B.countsAsValues]],
        equation: and(`x+y=${x + y}`, `${a}x+${b}y=${a * x + b * y}`),
        mistakes: [[`x+y=${a * x + b * y}`, `x + y zählt Karten. ${a * x + b * y} ist aber Geld, da gehören die Preise dazu.`, B.countsAsValues], [`${b}x+${a}y=${a * x + b * y}`, `Vertauscht: x sind die Erwachsenen, sie zahlen ${a} €.`, B.flipped], [`${a}x+${b}y=${x + y}`, `Links steht Geld, rechts die Zahl der Karten. Das passt nicht zusammen.`, B.countsAsValues]],
        hints: ['Eine Gleichung zählt die Karten, die andere das Geld.', `Karten: ${tx(`x+y=${x + y}`)}. Geld: ${tx(`${a}x+${b}y=${a * x + b * y}`)}.`],
        answer: `Es waren ${x} Karten für Erwachsene und ${y} für Kinder.`,
        noAnswer: [[`Es waren ${y} Karten für Erwachsene und ${x} für Kinder.`, 'Vertauscht: x waren die Erwachsenen.', B.flipped], [`Die Erwachsenen zahlten ${x} €, die Kinder ${y} €.`, 'x und y zählen Karten, kein Geld.', B.countsAsValues]],
        check: `Kontrolle: ${x} + ${y} = ${x + y} Karten und ${a} · ${x} + ${b} · ${y} = ${a * x + b * y} €.`,
        way: 'system',
      };
    },
    (rng) => {
      const [x, y] = [rng.int(4, 20), rng.int(4, 20)];
      const [a, b] = rng.pick([[12, 5], [10, 4], [8, 3], [20, 6], [6, 4], [24, 10]] as const);
      if (x === y) return null;
      return {
        text: `Im Regal stehen ${x + y} Kisten mit Lagern. In eine große passen ${a} Stück, in eine kleine ${b}. Alle sind voll, zusammen sind es ${a * x + b * y} Lager. Wie viele große und wie viele kleine Kisten sind es?`,
        find: ['x ist die Zahl der großen Kisten, y die der kleinen', ['x ist die Zahl der Lager in den großen Kisten, y die in den kleinen', 'Damit ginge es, aber gefragt ist nach Kisten.', B.countsAsValues], ['x ist die Zahl der Kisten, y die der Lager', `Beides kennst du: ${x + y} Kisten und ${a * x + b * y} Lager.`]],
        equation: and(`x+y=${x + y}`, `${a}x+${b}y=${a * x + b * y}`),
        mistakes: [[`x+y=${a * x + b * y}`, `x + y zählt Kisten, ${a * x + b * y} sind Lager.`, B.countsAsValues], [`${b}x+${a}y=${a * x + b * y}`, `Vertauscht: x sind die großen Kisten, da passen ${a} hinein.`, B.flipped], [`${a}x\\cdot ${b}y=${a * x + b * y}`, 'Zusammen heißt plus, nicht mal.']],
        hints: ['Zähl einmal die Kisten und einmal die Lager.', `Kisten: ${tx(`x+y=${x + y}`)}. Lager: ${tx(`${a}x+${b}y=${a * x + b * y}`)}.`],
        answer: `Es sind ${x} große und ${y} kleine Kisten.`,
        noAnswer: [[`Es sind ${y} große und ${x} kleine Kisten.`, 'Vertauscht: x waren die großen.', B.flipped], [`In den großen Kisten sind ${x} Lager, in den kleinen ${y}.`, 'x und y zählen Kisten.', B.countsAsValues]],
        check: `Kontrolle: ${x} + ${y} = ${x + y} Kisten und ${a} · ${x} + ${b} · ${y} = ${a * x + b * y} Lager.`,
        way: 'system',
      };
    },
  ],
  3: [
    (rng) => {
      const [x, y, a, b, p, q] = [rng.int(2, 4), rng.int(2, 6), rng.int(2, 4), rng.int(2, 5), rng.int(2, 5), rng.int(2, 5)];
      if (a * q === b * p || x === y || a === p || b === q) return null;
      return {
        text: `Im Café zahlt ihr für ${a} Kaffee und ${b} Stück Kuchen ${a * x + b * y} €. Der Nachbartisch zahlt für ${p} Kaffee und ${q} Stück Kuchen ${p * x + q * y} €. Was kosten ein Kaffee und ein Stück Kuchen?`,
        find: ['x ist der Preis eines Kaffees, y der eines Stücks Kuchen, beide in €', ['x ist die Zahl der Kaffees, y die der Kuchenstücke', 'Die Anzahlen stehen im Text. Gesucht sind die Preise.', B.countsAsValues], ['x ist unsere Rechnung, y die vom Nachbartisch', `Die kennst du: ${a * x + b * y} € und ${p * x + q * y} €.`]],
        equation: and(`${a}x+${b}y=${a * x + b * y}`, `${p}x+${q}y=${p * x + q * y}`),
        mistakes: [[`${a}x+${p}y=${a * x + b * y}`, 'Jede Gleichung gehört zu einem Tisch. Hier sind die Tische vermischt.', B.flipped], [`${q}x+${p}y=${p * x + q * y}`, 'Vertauscht: x ist der Kaffee.', B.flipped], [`x+y=${a * x + b * y}`, 'x + y wären ein Kaffee und ein Stück Kuchen. Bestellt wurde mehr.', B.countsAsValues]],
        hints: ['Eine Gleichung je Tisch: Anzahl mal Preis, beides zusammen ist die Rechnung.', `Euer Tisch: ${tx(`${a}x+${b}y=${a * x + b * y}`)}. Nachbartisch: ${tx(`${p}x+${q}y=${p * x + q * y}`)}.`],
        answer: `Ein Kaffee kostet ${x} €, ein Stück Kuchen ${y} €.`,
        noAnswer: [[`Ein Kaffee kostet ${y} €, ein Stück Kuchen ${x} €.`, 'Vertauscht: x war der Kaffee.', B.flipped], [`Ihr habt ${x} Kaffee und ${y} Stück Kuchen bestellt.`, 'x und y sind Preise.', B.countsAsValues]],
        check: `Kontrolle: ${a} · ${x} + ${b} · ${y} = ${a * x + b * y} und ${p} · ${x} + ${q} · ${y} = ${p * x + q * y}.`,
        way: 'system',
      };
    },
    (rng) => {
      const [x, y, a, b, p, q] = [rng.int(4, 15), rng.int(3, 12), rng.int(1, 3), rng.int(2, 4), rng.int(2, 4), rng.int(1, 5)];
      if (a * q === b * p || x === y || a === p) return null;
      const [A, C] = [a * x + b * y, p * x + q * y];
      const word = (n: number, one: string, many: string) => `${n === 1 ? 'ein' : n} ${n === 1 ? one : many}`;
      return {
        text: `Auf der Palettenwaage: ${word(a, 'Motor', 'Motoren')} und ${word(b, 'Getriebe', 'Getriebe')} wiegen ${A} kg. ${word(p, 'Motor', 'Motoren')} und ${word(q, 'Getriebe', 'Getriebe')} wiegen ${C} kg. Die Palette ist schon abgezogen. Wie schwer sind ein Motor und ein Getriebe?`,
        find: ['x ist das Gewicht eines Motors, y das eines Getriebes, beide in kg', ['x ist die Zahl der Motoren, y die der Getriebe', 'Die Anzahlen stehen im Text. Gesucht sind Gewichte.', B.countsAsValues], ['x ist das Gewicht der ersten Palette, y das der zweiten', `Die kennst du: ${A} kg und ${C} kg.`]],
        equation: and(`${c(a, 'x')}+${c(b, 'y')}=${A}`, `${c(p, 'x')}+${c(q, 'y')}=${C}`),
        mistakes: [[`${c(b, 'x')}+${c(a, 'y')}=${A}`, 'Vertauscht: x ist der Motor.', B.flipped], [`${a + b}\\cdot\\left(x+y\\right)=${A}`, 'So viele Paare sind es nicht. Zähl Motoren und Getriebe getrennt.', B.countsAsValues], [`${c(q, 'x')}+${c(p, 'y')}=${C}`, 'Vertauscht: x ist der Motor.', B.flipped]],
        hints: ['Eine Gleichung je Wägung: Anzahl mal Gewicht, alles zusammen.', `Erste Wägung: ${tx(`${c(a, 'x')}+${c(b, 'y')}=${A}`)}. Zweite: ${tx(`${c(p, 'x')}+${c(q, 'y')}=${C}`)}.`],
        answer: `Ein Motor wiegt ${x} kg, ein Getriebe ${y} kg.`,
        noAnswer: [[`Ein Motor wiegt ${y} kg, ein Getriebe ${x} kg.`, 'Vertauscht: x war der Motor.', B.flipped], [`Es sind ${x} Motoren und ${y} Getriebe.`, 'x und y sind Gewichte.', B.countsAsValues]],
        check: `Setz beide Werte in beide Wägungen ein: Es kommen ${A} kg und ${C} kg heraus.`,
        way: 'system',
      };
    },
  ],
  4: [
    (rng) => {
      const [y, x, t1, t2] = [rng.int(1, 4), rng.int(6, 18), rng.int(2, 4), rng.int(2, 6)];
      if (t1 === t2) return null;
      const [D1, D2] = [t1 * (x + y), t2 * (x - y)];
      return {
        text: `Ein Ausflugsboot fährt flussabwärts in ${t1} Stunden ${D1} km. Flussaufwärts schafft es in ${t2} Stunden nur ${D2} km. Der Motor läuft immer gleich stark. Wie schnell fährt das Boot in stehendem Wasser, und wie schnell fließt der Fluss?`,
        find: ['x ist die Geschwindigkeit des Boots in stehendem Wasser, y die der Strömung, beide in km/h', ['x ist die Geschwindigkeit flussabwärts, y die flussaufwärts, beide in km/h', 'Die bekommst du direkt aus Strecke und Zeit. Gefragt ist nach Boot und Fluss.'], ['x ist der Hinweg, y der Rückweg, beide in km', `Die Strecken kennst du: ${D1} km und ${D2} km.`]],
        equation: and(`${t1}\\cdot\\left(x+y\\right)=${D1}`, `${t2}\\cdot\\left(x-y\\right)=${D2}`),
        mistakes: [[`${t2}\\cdot\\left(x+y\\right)=${D2}`, 'Flussaufwärts bremst die Strömung. Dort wird sie abgezogen.', B.flipped], [`${t1}\\cdot\\left(x-y\\right)=${D1}`, 'Flussabwärts schiebt die Strömung mit. Dort kommt sie dazu.', B.flipped], [`${t1}\\cdot x+y=${D1}`, 'Die Strömung wirkt die ganze Zeit, nicht nur einmal. Es fehlt die Klammer.']],
        hints: ['Mit dem Strom addieren sich die Geschwindigkeiten, gegen den Strom wird abgezogen. Strecke ist Zeit mal Geschwindigkeit.', `Abwärts: ${tx(`${t1}\\cdot\\left(x+y\\right)=${D1}`)}. Aufwärts: ${tx(`${t2}\\cdot\\left(x-y\\right)=${D2}`)}.`],
        answer: `Das Boot fährt ${x} km/h, der Fluss fließt mit ${y} km/h.`,
        noAnswer: [[`Das Boot fährt ${y} km/h, der Fluss fließt mit ${x} km/h.`, 'Dann käme das Boot flussaufwärts gar nicht voran.', B.impossible], [`Das Boot fährt ${x + y} km/h, der Fluss fließt mit ${y} km/h.`, 'So schnell ist es flussabwärts, mit Strömung.']],
        check: `Kontrolle: abwärts ${t1} · ${x + y} = ${D1}, aufwärts ${t2} · ${x - y} = ${D2}.`,
        way: 'system',
      };
    },
    (rng) => {
      const [p, q] = rng.pick([[10, 30], [5, 25], [20, 60], [10, 50], [15, 40], [0, 20]] as const);
      const [y, x] = [rng.int(1, 9) * 10, rng.int(1, 9) * 10];
      const M = x + y;
      const t = (p * x + q * y) / M;
      if (!Number.isInteger(t) || x === y) return null;
      const left = p === 0 ? '' : `${p}x+`;
      return {
        text: `Im Labor stehen zwei Säuren: ${p === 0 ? 'Wasser (0 % Säure)' : `eine mit ${p} %`} und eine mit ${q} %. Du sollst daraus ${M} ml mit ${t} % mischen. Wie viel nimmst du von jeder?`,
        find: [`x ist die Menge mit ${p} %, y die mit ${q} %, beide in ml`, ['x und y sind die Anteile der beiden Säuren in Prozent', `Die kennst du: ${p} % und ${q} %.`, B.countsAsValues], ['x ist die Menge der Mischung in ml, y ihr Säureanteil', `Beides ist vorgegeben: ${M} ml mit ${t} %.`]],
        equation: and(`x+y=${M}`, `${left}${q}y=${t}\\cdot ${M}`),
        mistakes: [[`${left}${q}y=${t}`, `Rechts muss auch die Menge stehen: ${t} % von ${M} ml.`, B.countsAsValues], [`${q}x${p === 0 ? '' : `+${p}y`}=${t}\\cdot ${M}`, `Vertauscht: x ist die Säure mit ${p} %.`, B.flipped], [`x+y=${t}`, `x und y sind Mengen in ml. Zusammen ergeben sie ${M}.`, B.countsAsValues]],
        hints: ['Eine Gleichung für die Menge, eine für die reine Säure. Menge mal Prozent, auf beiden Seiten.', `Menge: ${tx(`x+y=${M}`)}. Säure: ${tx(`${left}${q}y=${t}\\cdot ${M}`)}.`],
        answer: `Du nimmst ${x} ml mit ${p} % und ${y} ml mit ${q} %.`,
        noAnswer: [[`Du nimmst ${y} ml mit ${p} % und ${x} ml mit ${q} %.`, 'Vertauscht. Prüf es mit der zweiten Gleichung.', B.flipped], [`Du nimmst von beiden ${M / 2} ml.`, `Dann läge der Anteil genau in der Mitte, bei ${String((p + q) / 2).replace('.', ',')} %.`]],
        check: `Kontrolle: ${x} + ${y} = ${M}. Und ${t} liegt ${t < (p + q) / 2 ? `näher an ${p}, also brauchst du davon mehr` : `näher an ${q}, also brauchst du davon mehr`}.`,
        way: 'system',
      };
    },
  ],
  5: [
    (rng) => {
      const [x, y] = [rng.int(1, 8), rng.int(2, 9)];
      if (x >= y) return null;
      const D = 9 * (y - x);
      return {
        text: `Der Code am Zahlenschloss hat zwei Ziffern. Zusammengezählt ergeben sie ${x + y}. Vertauschst du sie, wird die Zahl um ${D} größer. Wie lautet der Code? Nimm x für die Zehnerziffer.`,
        find: ['x ist die Zehnerziffer, y die Einerziffer', ['x ist der Code, y der vertauschte Code', 'Dann kannst du die Summe der Ziffern nicht hinschreiben. Nimm die einzelnen Ziffern.'], ['x ist die Einerziffer, y die Zehnerziffer', 'In der Aufgabe steht es andersherum.', B.flipped]],
        equation: and(`x+y=${x + y}`, `10y+x=10x+y+${D}`),
        mistakes: [[`y-x=${D}`, 'Das ist der Unterschied der Ziffern. An der Zehnerstelle zählt eine Ziffer aber zehnmal so viel.', B.countsAsValues], [`10y+x+${D}=10x+y`, `Die vertauschte Zahl ist die größere. Die ${D} gehören zur anderen Seite.`, B.flipped], [`y+x=x+y+${D}`, 'Eine Ziffer an der Zehnerstelle zählt zehnmal so viel.', B.countsAsValues]],
        hints: ['Was ist eine Zahl mit den Ziffern x und y wert? Denk an 47 = 10 · 4 + 7.', `Der Code ist ${tx('10x+y')}, vertauscht ${tx('10y+x')}. Der zweite ist um ${D} größer.`],
        answer: `Der Code ist ${x}${y}.`,
        noAnswer: [[`Der Code ist ${y}${x}.`, 'Das ist der vertauschte. x war die Zehnerziffer.', B.flipped], [`Der Code ist ${x + y}.`, 'Das ist die Summe der Ziffern.']],
        check: `Kontrolle: ${x} + ${y} = ${x + y} und ${y}${x} − ${x}${y} = ${D}.`,
        way: 'system',
      };
    },
    (rng) => {
      const [L, a, b] = [rng.pick([4, 5, 6, 8, 10]), rng.int(1, 4), rng.int(2, 9)];
      const [F1, F2] = [rng.int(1, 9) * 2, rng.int(1, 9) * 2];
      const M = F1 * a + F2 * b;
      const y = M / L;
      const x = F1 + F2 - y;
      if (a >= b || b >= L || !Number.isInteger(y) || x === y || x <= 0) return null;
      return {
        text: `Ein ${L} m langer Träger liegt links und rechts auf. ${a} m vom linken Lager drückt eine Last von ${F1} kN, ${b} m vom linken Lager eine von ${F2} kN. Das Eigengewicht darfst du weglassen. Welche Kräfte tragen die beiden Lager?`,
        find: ['x ist die Kraft im linken Lager, y die im rechten, beide in kN', ['x ist der Abstand der ersten Last, y der der zweiten, beide in m', `Die Abstände kennst du: ${a} m und ${b} m.`], ['x ist die erste Last, y die zweite, beide in kN', `Die kennst du: ${F1} kN und ${F2} kN.`]],
        equation: and(`x+y=${F1 + F2}`, `${L}y=${F1}\\cdot ${a}+${F2}\\cdot ${b}`),
        mistakes: [[`${L}y=${F1}+${F2}`, 'Beim Drehen zählt Kraft mal Abstand. Bei den Lasten fehlen die Abstände.', B.countsAsValues], [`${L}x=${F1}\\cdot ${a}+${F2}\\cdot ${b}`, 'Du drehst um das linke Lager. Dort hat x keinen Hebel, gegen die Lasten hält das rechte Lager y.', B.flipped], [`y=${F1}\\cdot ${a}+${F2}\\cdot ${b}`, `Auch das rechte Lager hat einen Hebelarm: ${L} m.`]],
        hints: ['Zwei Bedingungen: Nach oben und unten gleich viel Kraft. Und nichts dreht sich um das linke Lager.', `Kräfte: ${tx(`x+y=${F1 + F2}`)}. Drehung um links: ${tx(`${L}y=${F1}\\cdot ${a}+${F2}\\cdot ${b}`)}.`],
        answer: `Links ${x} kN, rechts ${y} kN.`,
        noAnswer: [[`Links ${y} kN, rechts ${x} kN.`, 'Vertauscht: x war das linke Lager.', B.flipped], [`Beide Lager tragen ${(F1 + F2) / 2} kN.`, 'Das gilt nur, wenn die Lasten gleichmäßig verteilt sind.']],
        check: `Kontrolle: ${x} + ${y} = ${F1 + F2}. Drehung: ${L} · ${y} = ${M}.`,
        way: 'system',
      };
    },
  ],
};

export const WORD_SYSTEM = wordGenerators({
  skill: WORD.system,
  story: eqGen('word-system'),
  pick: eqGen('word-system-pick'),
  title: 'Sachaufgabe in vier Schritten',
  bugs: [B.countsAsValues, B.flipped, B.impossible],
  situations,
});

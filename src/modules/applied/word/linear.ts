/** Sachaufgaben mit linearen Gleichungen. */
import { amount, dec, tx } from '@core/learning/generator/ask';
import { B, eqGen, WORD } from '../ids';
import { type Situations, wordGenerators } from '../story';

const show = (n: number): string => dec(n).replace('{,}', ',');

const situations: Situations = {
  1: [
    (rng) => {
      const [g, k, x] = [rng.int(3, 9), rng.int(2, 4), rng.int(3, 15)];
      if (g === k) return null;
      const T = g + k * x;
      return {
        text: `Ein Taxi kostet ${g} € Grundgebühr und dazu ${k} € für jeden Kilometer. Am Ziel zeigt die Uhr ${T} €. Wie weit seid ihr gefahren?`,
        find: ['die gefahrene Strecke in km', ['der Fahrpreis in €', `Der steht auf der Uhr: ${T} €.`], ['das Taxi', 'Ein Taxi ist keine Zahl. Schreib dazu, was du misst und in welcher Einheit.']],
        equation: `${g}+${k}\\cdot x=${T}`,
        mistakes: [[`\\left(${g}+${k}\\right)\\cdot x=${T}`, 'Die Grundgebühr zahlst du nur einmal, nicht für jeden Kilometer.'], [`${g}\\cdot x+${k}=${T}`, 'Vertauscht: Mit den Kilometern wächst der Preis je Kilometer, nicht die Grundgebühr.'], [`${k}\\cdot x=${T}`, 'Die Grundgebühr fehlt noch.']],
        hints: ['Was zahlst du nur einmal, was für jeden Kilometer?', `Einmal ${g} €, dazu ${tx(`${k}\\cdot x`)} für die Kilometer. Zusammen ${T} €.`],
        answer: `Ihr seid ${x} km gefahren.`,
        noAnswer: [[`Die Fahrt hat ${x} € gekostet.`, `x zählt Kilometer. Der Preis war ${T} €.`], [`Ihr seid ${T - g} km gefahren.`, `${T - g} € ist der Preis ohne Grundgebühr. Teile noch durch ${k}.`]],
        check: `Kontrolle: ${g} + ${k} · ${x} = ${T}.`,
        way: 'linear',
      };
    },
    (rng) => {
      const [n, x, r] = [rng.int(3, 8), rng.int(4, 12), rng.int(2, 6)];
      const L = n * x + r;
      return {
        text: `Von einer Rolle mit ${L} m Kabel schneidest du ${n} gleich lange Stücke ab. Auf der Rolle bleiben ${r} m. Wie lang ist jedes Stück?`,
        find: ['die Länge eines Stücks in m', ['die Zahl der Stücke', `Die kennst du: ${n}.`], ['die Länge des Rests in m', `Der ist bekannt: ${r} m.`]],
        equation: `${n}\\cdot x+${r}=${L}`,
        mistakes: [[`${n}\\cdot x=${L}+${r}`, 'Der Rest gehört zur Rolle dazu. Die Stücke allein sind kürzer als das ganze Kabel.'], [`${n}\\cdot\\left(x+${r}\\right)=${L}`, 'Der Rest bleibt nur einmal übrig, nicht bei jedem Stück.'], [`${n}+x+${r}=${L}`, `${n} Stücke der Länge x sind zusammen ${tx(`${n}\\cdot x`)}, nicht ${tx(`${n}+x`)}.`]],
        hints: ['Alle Stücke zusammen und der Rest ergeben die ganze Rolle.', `${n} Stücke sind ${tx(`${n}\\cdot x`)} Meter. Dazu ${r} m Rest macht ${L} m.`],
        answer: `Jedes Stück ist ${x} m lang.`,
        noAnswer: [[`Alle Stücke zusammen sind ${x} m lang.`, `Zusammen sind sie ${n * x} m lang. x ist nur eines davon.`], [`Es sind ${x} Stücke.`, `Es sind ${n} Stücke. x ist ihre Länge.`]],
        check: `Kontrolle: ${n} · ${x} + ${r} = ${L}.`,
        way: 'linear',
      };
    },
  ],
  2: [
    (rng) => {
      const [x, k] = [rng.int(6, 40), rng.int(3, 20)];
      const S = 2 * x + k;
      return {
        text: `Lea und Tom haben beim Flohmarkt zusammen ${S} € eingenommen. Lea hat ${k} € mehr als Tom. Wie viel hat Lea eingenommen? Nimm x für Toms Betrag.`,
        find: ['Toms Betrag in €', ['Leas Betrag in €', 'Auch damit ginge es. In der Aufgabe steht aber: x für Toms Betrag.'], ['der Unterschied in €', `Der ist bekannt: ${k} €.`]],
        equation: `x+\\left(x+${k}\\right)=${S}`,
        mistakes: [[`x+\\left(x-${k}\\right)=${S}`, `Lea hat mehr als Tom, also ${tx(`x+${k}`)}. Du hast es umgedreht.`, B.flipped], [`x+${k}=${S}`, `Das ist nur Leas Betrag. ${S} € haben beide zusammen.`], [`x+${k}\\cdot x=${S}`, `${k} € mehr heißt plus ${k}, nicht mal ${k}.`]],
        hints: ['Schreib zuerst Leas Betrag mit x auf. Dann addiere beide.', `Tom: ${tx('x')}, Lea: ${tx(`x+${k}`)}. Zusammen ${S} €.`],
        answer: `Lea hat ${x + k} € eingenommen.`,
        noAnswer: [[`Lea hat ${x} € eingenommen.`, 'x war Toms Betrag. Gefragt ist Lea.'], [`Lea hat ${Math.floor(S / 2)} € eingenommen.`, 'Das wäre etwa die Hälfte. Lea hat aber mehr als Tom.']],
        check: `Kontrolle: ${x} € und ${x + k} € sind zusammen ${S} €, und der Unterschied ist ${k} €.`,
        way: 'linear',
      };
    },
    (rng) => {
      const [x, k] = [rng.int(5, 40), rng.int(3, 25)];
      const U = 2 * x + 2 * (x + k);
      return {
        text: `Ein rechteckiger Rahmen aus Winkelprofil ist ${k} cm länger als breit. Du verbrauchst dafür ${U} cm Profil. Wie breit ist der Rahmen?`,
        find: ['die Breite des Rahmens in cm', ['die verbrauchte Profillänge in cm', `Die ist bekannt: ${U} cm.`], ['der Rahmen', 'Ein Rahmen ist keine Zahl. Welche Größe suchst du, in welcher Einheit?']],
        equation: `2\\cdot x+2\\cdot\\left(x+${k}\\right)=${U}`,
        mistakes: [[`x+\\left(x+${k}\\right)=${U}`, 'Ein Rechteck hat vier Seiten: zweimal die Breite und zweimal die Länge.', B.edgeOnce], [`2\\cdot x+2\\cdot\\left(x-${k}\\right)=${U}`, `Der Rahmen ist länger als breit. Die Länge ist also ${tx(`x+${k}`)}.`, B.flipped], [`x\\cdot\\left(x+${k}\\right)=${U}`, 'Länge mal Breite ist die Fläche. Das Profil läuft aber außen herum.']],
        hints: ['Das Profil läuft einmal außen herum. Wie viele Seiten sind das?', `Breite ${tx('x')}, Länge ${tx(`x+${k}`)}, beides zweimal. Zusammen ${U} cm.`],
        answer: `Der Rahmen ist ${x} cm breit.`,
        noAnswer: [[`Der Rahmen ist ${x + k} cm breit.`, 'Das ist die Länge.', B.flipped], [`Der Rahmen ist ${x} cm lang.`, `x war die Breite. Lang ist er ${x + k} cm.`]],
        check: `Kontrolle: 2 · ${x} + 2 · ${x + k} = ${U}.`,
        way: 'linear',
      };
    },
  ],
  3: [
    (rng) => {
      const [x, k1, dk] = [rng.int(2, 12), rng.int(3, 12), rng.int(2, 6)];
      const [g1, k2] = [rng.int(5, 40), k1 + dk];
      const g2 = g1 - dk * x;
      if (g2 < 0 || g2 === g1) return null;
      const second = g2 === 0 ? 'keine Grundgebühr' : `${g2} € Grundgebühr`;
      return {
        text: `Du brauchst für ein paar Stunden einen Bohrhammer. Verleih A nimmt ${g1} € Grundgebühr und ${k1} € je Stunde. Verleih B nimmt ${second}, dafür ${k2} € je Stunde. Bei welcher Mietdauer kosten beide gleich viel?`,
        find: ['die Mietdauer in Stunden', ['der Preis in €', 'Gefragt ist nach der Dauer. Den Preis könntest du danach ausrechnen.'], ['der Verleih', 'Ein Verleih ist keine Zahl.']],
        equation: `${g1}+${k1}\\cdot x=${g2 === 0 ? '' : `${g2}+`}${k2}\\cdot x`,
        mistakes: [[`${g1}\\cdot x+${k1}=${g2 === 0 ? '' : `${g2}\\cdot x+`}${k2}`, 'Vertauscht: Mit den Stunden wächst der Stundenpreis, die Grundgebühr kommt einmal dazu.'], [`${g1}+${k1}\\cdot x+${g2 === 0 ? '' : `${g2}+`}${k2}\\cdot x=0`, 'Gleich viel heißt: A gleich B. Addiert wird hier nichts.'], [`${g1}+${k1}=${g2 === 0 ? '' : `${g2}+`}${k2}\\cdot x`, 'Auch bei A zählt jede Stunde. Dort fehlt das x.']],
        hints: ['Schreib für jeden Verleih einen Term für den Preis. „Gleich viel“ ist das Gleichheitszeichen.', `A: ${tx(`${g1}+${k1}x`)}, B: ${tx(`${g2 === 0 ? '' : `${g2}+`}${k2}x`)}. Beide sollen gleich sein.`],
        answer: `Bei ${x} Stunden kosten beide gleich viel.`,
        noAnswer: [[`Beide kosten ${x} €.`, `x sind Stunden. Kosten würde es ${g1 + k1 * x} €.`], [`Ab ${x} Stunden ist B billiger.`, `B wird mit jeder Stunde schneller teurer. Danach lohnt sich A.`, B.flipped]],
        check: `Kontrolle: A kostet ${g1} + ${k1} · ${x} = ${g1 + k1 * x}, B kostet ${g2 === 0 ? '' : `${g2} + `}${k2} · ${x} = ${g2 + k2 * x}.`,
        way: 'linear',
      };
    },
    (rng) => {
      const [x, k] = [rng.int(12, 60), rng.int(4, 20)];
      const L = x + 2 * x + (2 * x - k);
      return {
        text: `Eine abgesetzte Welle hat drei Abschnitte. Der zweite ist doppelt so lang wie der erste. Der dritte ist ${k} mm kürzer als der zweite. Insgesamt ist die Welle ${L} mm lang. Wie lang ist der dritte Abschnitt? Nimm x für den ersten.`,
        find: ['die Länge des ersten Abschnitts in mm', ['die Länge des dritten Abschnitts in mm', 'Danach ist am Ende gefragt. Rechnen lässt es sich aber leichter mit dem ersten, und so steht es auch in der Aufgabe.'], ['die Länge der ganzen Welle in mm', `Die ist bekannt: ${L} mm.`]],
        equation: `x+2\\cdot x+\\left(2\\cdot x-${k}\\right)=${L}`,
        mistakes: [[`x+2\\cdot x+\\left(2\\cdot x+${k}\\right)=${L}`, `Kürzer heißt weniger, also ${tx(`2x-${k}`)}.`, B.flipped], [`x+2\\cdot x+\\left(x-${k}\\right)=${L}`, 'Der dritte wird mit dem zweiten verglichen, nicht mit dem ersten.'], [`x+\\left(x+2\\right)+\\left(x+2-${k}\\right)=${L}`, 'Doppelt so lang heißt mal 2, nicht plus 2.']],
        hints: ['Schreib alle drei Längen mit x auf, eine nach der anderen.', `Erster: ${tx('x')}, zweiter: ${tx('2x')}, dritter: ${tx(`2x-${k}`)}. Zusammen ${L} mm.`],
        answer: `Der dritte Abschnitt ist ${2 * x - k} mm lang.`,
        noAnswer: [[`Der dritte Abschnitt ist ${x} mm lang.`, 'Das ist der erste. Rechne noch den dritten aus.'], [`Der dritte Abschnitt ist ${2 * x + k} mm lang.`, 'Er ist kürzer als der zweite, nicht länger.', B.flipped]],
        check: `Kontrolle: ${x} + ${2 * x} + ${2 * x - k} = ${L}.`,
        way: 'linear',
      };
    },
  ],
  4: [
    (rng) => {
      const [v1, v2, h] = [rng.pick([15, 18, 20, 24, 12]), rng.pick([30, 36, 40, 45, 60]), rng.int(1, 3)];
      const x = (v1 * h) / (v2 - v1);
      if (!Number.isInteger(x * 2)) return null;
      return {
        text: `Mia fährt mit dem Fahrrad los und schafft ${v1} km in der Stunde. ${h === 1 ? 'Eine Stunde' : `${h} Stunden`} später fährt Jonas mit dem Roller hinterher, mit ${v2} km in der Stunde. Nach wie vielen Kilometern holt er sie ein? Nimm x für die Fahrzeit von Jonas.`,
        find: ['die Fahrzeit von Jonas in Stunden', ['die Strecke bis zum Treffpunkt in km', 'Danach ist am Ende gefragt. In der Aufgabe steht aber: x für die Fahrzeit von Jonas.'], ['die Fahrzeit von Mia in Stunden', `Mia ist ${h === 1 ? 'eine Stunde' : `${h} Stunden`} länger unterwegs als Jonas.`, B.flipped]],
        equation: `${v1}\\cdot\\left(x+${h}\\right)=${v2}\\cdot x`,
        mistakes: [[`${v1}\\cdot\\left(x-${h}\\right)=${v2}\\cdot x`, 'Mia ist früher losgefahren, also länger unterwegs, nicht kürzer.', B.flipped], [`${v1}\\cdot x=${v2}\\cdot\\left(x+${h}\\right)`, 'Den Vorsprung hat Mia, nicht Jonas.', B.flipped], [`${v1}\\cdot x+${h}=${v2}\\cdot x`, `Der Vorsprung sind ${amount(h, 'Stunde', 'Stunden')}, keine ${h} km. In dieser Zeit fährt Mia ${v1 * h} km.`]],
        hints: ['Beim Einholen haben beide dieselbe Strecke hinter sich. Strecke ist Geschwindigkeit mal Zeit.', `Mia: ${tx(`${v1}\\cdot\\left(x+${h}\\right)`)}, Jonas: ${tx(`${v2}\\cdot x`)}. Die Strecken sind gleich.`],
        answer: `Er holt sie nach ${show(v2 * x)} km ein.`,
        noAnswer: [[`Er holt sie nach ${show(x)} km ein.`, 'x ist eine Zeit in Stunden. Rechne noch die Strecke aus.'], [`Er holt sie nach ${show(v1 * x)} km ein.`, 'So weit fährt Mia in der Zeit von Jonas. Ihr Vorsprung fehlt.']],
        check: `Kontrolle: Jonas ${v2} · ${show(x)} = ${show(v2 * x)}, Mia ${v1} · ${show(x + h)} = ${show(v1 * (x + h))}.`,
        way: 'linear',
        decimal: true,
      };
    },
    (rng) => {
      const [a, t, per] = rng.pick([[20, 50, 0.6], [25, 50, 0.5], [10, 40, 0.5], [10, 25, 0.2], [20, 60, 1], [40, 60, 0.5], [30, 50, 0.4], [20, 40, 1 / 3]] as const);
      const V = rng.int(2, 8) * 5 * (per === 1 / 3 ? 3 : 1);
      const x = Math.round(V * per * 1000) / 1000;
      if (!Number.isInteger(x)) return null;
      const [A, T] = [dec(a / 100), dec(t / 100)];
      return {
        text: `Im Kühlkreislauf einer Fräse sind ${V} Liter Gemisch mit ${a} % Konzentrat. Vor dem Winter sollen es ${t} % sein. Wie viele Liter reines Konzentrat musst du dazugießen?`,
        find: ['die Menge des zugegebenen Konzentrats in Litern', ['die Menge des fertigen Gemischs in Litern', 'Die ergibt sich am Ende. Gefragt ist, was du dazugießt.'], ['der Anteil des Konzentrats in Prozent', `Der ist vorgegeben: ${t} %.`]],
        equation: `x+${A}\\cdot ${V}=${T}\\cdot\\left(x+${V}\\right)`,
        mistakes: [[`x+${A}\\cdot ${V}=${T}\\cdot ${V}`, 'Durch das Zugießen wird auch das Gemisch mehr. Rechts steht die neue Gesamtmenge.', B.wrongWhole], [`x+${V}=${T}\\cdot\\left(x+${V}\\right)`, `In den ${V} Litern ist nicht alles Konzentrat, sondern nur ${a} %.`, B.wrongWhole], [`x+${A}=${T}`, 'Prozente darf man hier nicht einfach addieren. Rechne mit Litern Konzentrat.']],
        hints: ['Zähl nur das Konzentrat: vorher plus neu gleich nachher.', `Vorher ${tx(`${A}\\cdot ${V}`)}, neu ${tx('x')}, nachher ${t} % von ${tx(`x+${V}`)}.`],
        answer: `Du musst ${x} Liter Konzentrat dazugießen.`,
        noAnswer: [[`Du musst ${x + V} Liter Konzentrat dazugießen.`, 'So viel Gemisch ist es am Ende.', B.restOrPart], [`Du musst ${show(((t - a) / 100) * V)} Liter Konzentrat dazugießen.`, 'So wäre es, wenn die Gesamtmenge gleich bliebe.', B.wrongWhole]],
        check: `Kontrolle: ${show((a / 100) * V)} + ${x} = ${show((a / 100) * V + x)} Liter Konzentrat in ${x + V} Litern, das sind ${t} %.`,
        way: 'linear',
        decimal: true,
      };
    },
  ],
  5: [
    (rng) => {
      const [m, n, k] = [rng.int(4, 9), rng.int(2, 4), rng.int(4, 24)];
      const x = (n * k - k) / (m - n);
      if (m <= n + 1 || !Number.isInteger(x) || x < 2 || x > 18 || m * x > 70 || m * x < 20) return null;
      return {
        text: `Ein Vater ist heute ${m}-mal so alt wie seine Tochter. In ${k} Jahren wird er nur noch ${n === 2 ? 'doppelt' : `${n}-mal`} so alt sein wie sie. Wie alt ist der Vater heute? Nimm x für das heutige Alter der Tochter.`,
        find: ['das heutige Alter der Tochter in Jahren', [`das Alter der Tochter in ${k} Jahren`, 'In der Aufgabe steht: das heutige Alter.'], ['das heutige Alter des Vaters in Jahren', 'Danach ist am Ende gefragt. x steht hier aber für die Tochter.']],
        equation: `${m}\\cdot x+${k}=${n}\\cdot\\left(x+${k}\\right)`,
        mistakes: [[`${m}\\cdot x=${n}\\cdot\\left(x+${k}\\right)`, `Auch der Vater wird ${k} Jahre älter.`], [`${m}\\cdot x+${k}=${n}\\cdot x+${k}`, `Das ${n}-Fache gilt für ihr Alter in ${k} Jahren, also für die ganze Summe. Es fehlt eine Klammer.`], [`x+${k}=${n}\\cdot\\left(${m}\\cdot x+${k}\\right)`, 'Umgedreht: Der Vater ist der Ältere.', B.flipped]],
        hints: [`Schreib beide Alter auf: heute und in ${k} Jahren. Das sind vier Terme.`, `In ${k} Jahren: Vater ${tx(`${m}x+${k}`)}, Tochter ${tx(`x+${k}`)}. Der Vater ist dann ${n}-mal so alt.`],
        answer: `Der Vater ist heute ${m * x} Jahre alt.`,
        noAnswer: [[`Der Vater ist heute ${x} Jahre alt.`, 'So alt ist die Tochter.', B.impossible], [`Der Vater ist heute ${m * x + k} Jahre alt.`, `So alt ist er erst in ${k} Jahren.`]],
        check: `Kontrolle: heute ${m * x} und ${x}, in ${k} Jahren ${m * x + k} und ${x + k}. Das ist ${n}-mal so viel.`,
        way: 'linear',
      };
    },
    (rng) => {
      const [F1, a, F2, b, F3] = [rng.int(3, 9) * 10, rng.int(2, 4), rng.int(1, 5) * 10, rng.int(1, 3), rng.int(1, 4) * 10];
      const x = (F1 * a - F2 * b) / F3;
      if (!Number.isInteger(x * 2) || x <= 0 || x > 4 || x === b) return null;
      return {
        text: `Ein 8 m langer Balken liegt in der Mitte auf, wie eine Wippe. Links steht in ${a} m Abstand von der Mitte eine Kiste mit ${F1} kg. Rechts steht in ${b} m Abstand schon eine mit ${F2} kg. Wie weit von der Mitte musst du rechts eine dritte Kiste mit ${F3} kg stellen, damit der Balken waagerecht bleibt?`,
        find: ['der Abstand der dritten Kiste von der Mitte in m', ['das Gewicht der dritten Kiste in kg', `Das ist bekannt: ${F3} kg.`], ['die Länge des Balkens in m', 'Die steht im Text. Zum Rechnen brauchst du sie nicht.']],
        equation: `${F1}\\cdot ${a}=${F2}\\cdot ${b}+${F3}\\cdot x`,
        mistakes: [[`${F1}=${F2}+${F3}\\cdot x`, 'Bei einer Wippe zählt nicht nur das Gewicht, sondern Gewicht mal Abstand.'], [`${F1}\\cdot ${a}+${F2}\\cdot ${b}=${F3}\\cdot x`, 'Die zweite Kiste steht rechts und hilft der dritten. Sie gehört auf die andere Seite.', B.flipped], [`${F1}\\cdot ${a}=\\left(${F2}+${F3}\\right)\\cdot x`, 'Die beiden rechten Kisten haben verschiedene Abstände.']],
        hints: ['Im Gleichgewicht ist links und rechts die Summe aus Gewicht mal Abstand gleich groß.', `Links: ${tx(`${F1}\\cdot ${a}`)}. Rechts: ${tx(`${F2}\\cdot ${b}+${F3}\\cdot x`)}.`],
        answer: `Sie muss ${show(x)} m rechts von der Mitte stehen.`,
        noAnswer: [[`Sie muss ${show(x)} m links von der Mitte stehen.`, 'Links ist es schon schwer genug. Die Kiste soll rechts helfen.', B.flipped], [`Sie muss ${show(x + 8)} m rechts von der Mitte stehen.`, 'So lang ist der Balken gar nicht: Von der Mitte sind es nur 4 m.', B.impossible]],
        check: `Kontrolle: links ${F1 * a}, rechts ${F2 * b} + ${show(F3 * x)} = ${F1 * a}. Und ${show(x)} m passt noch auf den Balken.`,
        way: 'linear',
        decimal: true,
      };
    },
  ],
};

export const WORD_LINEAR = wordGenerators({
  skill: WORD.linear,
  story: eqGen('word-linear'),
  pick: eqGen('word-linear-pick'),
  title: 'Sachaufgabe in vier Schritten',
  bugs: [B.flipped, B.edgeOnce, B.impossible],
  situations,
});

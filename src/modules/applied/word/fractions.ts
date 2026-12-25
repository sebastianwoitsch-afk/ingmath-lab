/** Sachaufgaben mit Brüchen und Prozent. x ist immer das gesuchte Ganze. */
import { dec, tx } from '@core/learning/generator/ask';
import { grBug } from '../../basics-arithmetic/ids';
import { B, frGen, WORD } from '../ids';
import { type Situations, wordGenerators } from '../story';

const f = (a: number, b: number): string => `\\frac{${a}}{${b}}`;
const euro = (n: number): string => (Number.isInteger(n) ? `${n}` : n.toFixed(2).replace('.', ','));
const PCT = grBug('percent-add');

const situations: Situations = {
  1: [
    (rng) => {
      const [p, q] = rng.pick([[3, 4], [2, 3], [3, 8], [2, 5], [5, 8], [3, 5], [5, 6]] as const);
      const W = p * rng.int(3, 12);
      const T = (W / p) * q;
      return {
        text: `Am Regenfass im Garten zeigt der Schwimmer: Es ist zu ${tx(f(p, q))} voll. Darin sind gerade ${W} Liter. Wie viele Liter passen insgesamt hinein?`,
        find: ['der Inhalt des vollen Fasses in Litern', ['die Wassermenge, die gerade drin ist', `Die kennst du schon, es sind ${W} Liter. Gesucht ist das volle Fass.`], ['das Fass', 'Ein Fass ist keine Zahl. Schreib dazu, was du misst und in welcher Einheit.']],
        equation: `${f(p, q)}\\cdot x=${W}`,
        mistakes: [[`x=${f(p, q)}\\cdot ${W}`, `Der Anteil gehört zum vollen Fass, nicht zu den ${W} Litern. Das Ergebnis wäre kleiner als das, was schon drin ist.`, B.wrongWhole], [`${f(q - p, q)}\\cdot x=${W}`, `${tx(f(q - p, q))} ist der leere Teil. Die ${W} Liter sind der volle Teil.`, B.restOrPart], [`x-${f(p, q)}=${W}`, 'Der Bruch ist ein Anteil vom Fass, keine Literzahl. Er muss mit x malgenommen werden.']],
        hints: ['Sag es in Worten: Ein Anteil vom Ganzen ist so viel, wie gerade drin ist.', `Anteil mal volles Fass gleich ${W} Liter. „Von“ heißt mal.`],
        answer: `In das Fass passen ${T} Liter.`,
        noAnswer: [[`In das Fass passen ${T - W} Liter.`, 'So viel ist noch frei. Gefragt ist das ganze Fass.', B.restOrPart], [`In das Fass passen ${dec((W * p) / q).replace('{,}', ',')} Liter.`, `Das kann nicht sein, es sind ja schon ${W} Liter drin.`, B.impossible]],
        check: `Kontrolle: ${tx(`${f(p, q)}\\cdot ${T}=${W}`)}. Und ${T} ist mehr als ${W}, das passt.`,
        way: 'linear',
      };
    },
    (rng) => {
      const [p, x] = [rng.pick([20, 25, 30, 40, 60, 75, 80]), rng.int(3, 15) * 20];
      const W = (p * x) / 100;
      return {
        text: `In der Endkontrolle sind heute schon ${W} Teile geprüft. Auf dem Bildschirm steht: ${p} % der Lieferung erledigt. Aus wie vielen Teilen besteht die Lieferung?`,
        find: ['die Zahl aller Teile der Lieferung', ['die Zahl der geprüften Teile', `Die kennst du schon: ${W}. Gesucht ist die ganze Lieferung.`], ['der Fortschritt in Prozent', `Der steht schon da: ${p} %.`]],
        equation: `${f(p, 100)}\\cdot x=${W}`,
        mistakes: [[`x=${f(p, 100)}\\cdot ${W}`, `Die ${p} % beziehen sich auf die ganze Lieferung, nicht auf die ${W} geprüften Teile.`, B.wrongWhole], [`${f(100 - p, 100)}\\cdot x=${W}`, `${100 - p} % sind noch offen. Geprüft sind ${p} %.`, B.restOrPart], [`${p}\\cdot x=${W}`, `Prozent heißt Hundertstel. ${p} % sind ${tx(f(p, 100))}, nicht ${p}.`, grBug('percent-shift')]],
        hints: ['Wovon sind das Prozent? Von der ganzen Lieferung, und die heißt x.', `${p} Hundertstel von x sind ${W} Teile.`],
        answer: `Die Lieferung hat ${x} Teile.`,
        noAnswer: [[`Es fehlen noch ${x} Teile.`, `Das ist die ganze Lieferung. Offen sind nur noch ${x - W}.`, B.restOrPart], [`Die Lieferung hat ${dec((W * p) / 100).replace('{,}', ',')} Teile.`, `So wenige können es nicht sein, ${W} sind ja schon geprüft.`, B.impossible]],
        check: `Kontrolle: ${p} % von ${x} sind ${W}.`,
        way: 'linear',
      };
    },
  ],
  2: [
    (rng) => {
      const [q, k] = [rng.int(3, 8), rng.int(4, 15)];
      const [x, R] = [q * k * 5, (q - 1) * k * 5];
      return {
        text: `Von einer Stahlstange hast du ${tx(f(1, q))} abgesägt. Der Rest ist noch ${R} cm lang. Wie lang war die Stange vorher?`,
        find: ['die Länge der ganzen Stange in cm', ['die Länge des Rests in cm', `Die ist bekannt: ${R} cm.`], ['die Länge des abgesägten Stücks in cm', 'Damit ginge es auch, aber gefragt ist die ganze Stange. Nimm x am besten für das, wonach gefragt wird.']],
        equation: `x-${f(1, q)}\\cdot x=${R}`,
        mistakes: [[`x-${f(1, q)}=${R}`, `Abgesägt wurde ein Anteil der Stange, nicht ${tx(f(1, q))} cm. Es fehlt das „von x“.`, B.wrongWhole], [`${f(1, q)}\\cdot x=${R}`, `Das wäre das abgesägte Stück. ${R} cm ist aber der Rest.`, B.restOrPart], [`x=${R}+${f(1, q)}\\cdot ${R}`, 'Der Anteil bezieht sich auf die ganze Stange, nicht auf den Rest.', B.wrongWhole]],
        hints: ['Ganze Stange minus abgesägtes Stück ist der Rest.', `Das abgesägte Stück ist ${tx(`${f(1, q)}\\cdot x`)}. Also Stange minus Stück gleich ${R}.`],
        answer: `Die Stange war ${x} cm lang.`,
        noAnswer: [[`Die Stange war ${x - R} cm lang.`, 'So lang war nur das abgesägte Stück.', B.restOrPart], [`Die Stange war ${x} m lang.`, 'Prüf die Einheit: Der Rest war in Zentimetern angegeben.']],
        check: `Kontrolle: ${tx(f(1, q))} von ${x} sind ${x - R}, und ${x} − ${x - R} = ${R}.`,
        way: 'linear',
      };
    },
    (rng) => {
      const [p, x] = [rng.pick([10, 15, 20, 25, 30, 40]), rng.int(3, 18) * 20];
      const E = ((100 - p) * x) / 100;
      return {
        text: `Im Schlussverkauf hängt an einer Winterjacke ein rotes Schild: ${p} % reduziert, jetzt nur noch ${E} €. Du willst wissen, was sie im November gekostet hat.`,
        find: ['der alte Preis in €', ['der neue Preis in €', `Der steht auf dem Schild: ${E} €.`], ['der Rabatt in Prozent', `Der steht schon da: ${p} %.`]],
        equation: `x-${dec(p / 100)}\\cdot x=${E}`,
        mistakes: [[`x=${E}+${dec(p / 100)}\\cdot ${E}`, `Die ${p} % wurden vom alten Preis abgezogen, nicht vom neuen.`, B.wrongWhole], [`${dec(p / 100)}\\cdot x=${E}`, `Das wäre nur der Rabatt. Bezahlt wird der Rest.`, B.restOrPart], [`x-${p}=${E}`, `${p} % sind nicht ${p} €. Es sind ${p} Hundertstel vom alten Preis.`]],
        hints: ['Alter Preis minus Rabatt ist der neue Preis.', `Der Rabatt ist ${tx(`${dec(p / 100)}\\cdot x`)}. Übrig bleiben ${E} €.`],
        answer: `Die Jacke kostete vorher ${x} €.`,
        noAnswer: [[`Die Jacke kostete vorher ${x - E} €.`, 'So viel sparst du. Gefragt war der alte Preis.', B.restOrPart], [`Die Jacke kostete vorher ${euro(E * (1 + p / 100))} €.`, `Mach die Probe: ${p} % davon abgezogen ergibt nicht ${E} €.`, B.wrongWhole]],
        check: `Kontrolle: ${p} % von ${x} € sind ${x - E} €, es bleiben ${E} €.`,
        way: 'linear',
        decimal: true,
      };
    },
  ],
  3: [
    (rng) => {
      const [a, b] = rng.pick([[3, 4], [2, 5], [4, 5], [3, 5], [4, 6], [3, 8], [2, 6]] as const);
      const x = a * b * rng.int(1, 5) * (a * b < 13 ? 2 : 1);
      const R = x - x / a - x / b;
      return {
        text: `Ihr wandert drei Tage. Am ersten Tag schafft ihr ${tx(f(1, a))} der ganzen Strecke, am zweiten ${tx(f(1, b))} der ganzen Strecke. Für den dritten Tag bleiben ${R} km. Wie lang ist die Tour?`,
        find: ['die Länge der ganzen Tour in km', ['die Strecke am dritten Tag in km', `Die ist bekannt: ${R} km.`], ['die Zahl der Tage', 'Das sind drei, das steht im Text.']],
        equation: `x-${f(1, a)}\\cdot x-${f(1, b)}\\cdot x=${R}`,
        mistakes: [[`x-${f(1, a)}-${f(1, b)}=${R}`, 'Die Brüche sind Anteile der Tour, keine Kilometer. Es fehlt jeweils „mal x“.', B.wrongWhole], [`${f(1, a)}\\cdot x+${f(1, b)}\\cdot x=${R}`, `Das sind die ersten beiden Tage. ${R} km ist der Rest.`, B.restOrPart], [`x\\cdot\\left(1-${f(1, a)}\\right)\\cdot\\left(1-${f(1, b)}\\right)=${R}`, 'So rechnest du, wenn der zweite Anteil vom Rest genommen wird. Hier gehört er zur ganzen Strecke.', B.wrongWhole]],
        hints: ['Ganze Tour minus Tag 1 minus Tag 2 ist Tag 3.', `Beide Anteile gehören zur ganzen Tour: ${tx(`${f(1, a)}\\cdot x`)} und ${tx(`${f(1, b)}\\cdot x`)}. Übrig bleiben ${R} km.`],
        answer: `Die Tour ist ${x} km lang.`,
        noAnswer: [[`Die Tour ist ${x - R} km lang.`, 'So weit seid ihr nach zwei Tagen. Der dritte fehlt noch.', B.restOrPart], [`Am dritten Tag geht ihr ${x} km.`, `Am dritten Tag sind es ${R} km. ${x} km ist die ganze Tour.`, B.restOrPart]],
        check: `Kontrolle: ${x / a} km und ${x / b} km und ${R} km sind zusammen ${x} km.`,
        way: 'linear',
      };
    },
    (rng) => {
      const x = rng.int(2, 30) * 100;
      const total = x * 1.19;
      const G = Math.round(total);
      return {
        text: `Auf einer Rechnung für Blechzuschnitte steht unten: ${G} €, darin sind 19 % Mehrwertsteuer enthalten. Für die Buchhaltung brauchst du den Betrag der Steuer. Nimm für x den Betrag ohne Steuer.`,
        find: ['der Betrag ohne Steuer in €', ['der Rechnungsbetrag mit Steuer in €', `Der steht schon da: ${G} €.`], ['der Steuersatz in Prozent', 'Der ist bekannt: 19 %.']],
        equation: `x+0{,}19\\cdot x=${G}`,
        mistakes: [[`x=${G}-0{,}19\\cdot ${G}`, `Die 19 % werden auf den Betrag ohne Steuer gerechnet, nicht auf ${G} €.`, B.wrongWhole], [`0{,}19\\cdot x=${G}`, `Das wäre nur die Steuer. ${G} € ist alles zusammen.`, B.restOrPart], [`x+19=${G}`, '19 % sind nicht 19 €.']],
        hints: ['Betrag ohne Steuer plus Steuer ist der Rechnungsbetrag.', `Die Steuer ist ${tx('0{,}19\\cdot x')}. Zusammen sind es ${G} €.`],
        answer: `In der Rechnung stecken ${G - x} € Steuer.`,
        noAnswer: [[`In der Rechnung stecken ${x} € Steuer.`, 'Das ist der Betrag ohne Steuer, also x. Gefragt war nach der Steuer.', B.restOrPart], [`In der Rechnung stecken ${euro(G * 0.19)} € Steuer.`, `Das sind 19 % vom Endbetrag. Die Steuer wird aber auf den kleineren Betrag gerechnet.`, B.wrongWhole]],
        check: `x ist ${x} €. Die Steuer ist der Rest: ${G} − ${x} = ${G - x}. Kontrolle: 19 % von ${x} sind ${G - x}.`,
        way: 'linear',
        decimal: true,
      };
    },
  ],
  4: [
    (rng) => {
      const [q, k] = [rng.int(3, 6), rng.int(2, 9) * 10];
      const x = q * rng.int(6, 20) * 5;
      const R = x - x / q - k;
      if (R < 20) return null;
      return {
        text: `Das Lager gibt am Montag ${tx(f(1, q))} seiner Dichtungen aus. Am Dienstag holt die Werkstatt weitere ${k} Stück. Danach zählst du noch ${R} Dichtungen. Ein Karton fasst übrigens 50 Stück. Wie viele waren es am Montagmorgen?`,
        find: ['die Zahl der Dichtungen am Montagmorgen', ['die Zahl der Dichtungen am Dienstagabend', `Die hast du gezählt: ${R}.`], ['die Zahl der Kartons', 'Nach Kartons ist nicht gefragt. Diese Angabe brauchst du nicht.']],
        equation: `x-${f(1, q)}\\cdot x-${k}=${R}`,
        mistakes: [[`x-${f(1, q)}-${k}=${R}`, `Am Montag ging ein Anteil weg, nicht ${tx(f(1, q))} Stück.`, B.wrongWhole], [`x-${f(1, q)}\\cdot x=${R}`, `Die ${k} Stück vom Dienstag fehlen noch.`], [`${f(1, q)}\\cdot x-${k}=${R}`, 'Am Montag blieb der Rest im Lager, nicht der ausgegebene Teil.', B.restOrPart]],
        hints: ['Geh der Reihe nach durch die Tage: Anfang, minus Montag, minus Dienstag, gleich Rest.', `Montag: minus ${tx(`${f(1, q)}\\cdot x`)}. Dienstag: minus ${k}. Übrig: ${R}.`],
        answer: `Am Montagmorgen waren es ${x} Dichtungen.`,
        noAnswer: [[`Am Montagmorgen waren es ${x - x / q} Dichtungen.`, 'So viele waren es am Montagabend.', B.restOrPart], [`Am Montagmorgen waren es ${x} Kartons.`, 'x zählt Dichtungen, keine Kartons.']],
        check: `Kontrolle: ${x} − ${x / q} − ${k} = ${R}. Die Angabe zum Karton war überflüssig.`,
        way: 'linear',
      };
    },
    (rng) => {
      const [p, x, k] = [rng.pick([5, 10, 20]), rng.int(3, 20) * 40, rng.int(1, 6) * 5];
      const N = x - (p * x) / 100 - k;
      return {
        text: `Ein Kunde braucht ${N} einwandfreie Bolzen. Erfahrungsgemäß sind ${p} % der gefertigten Bolzen Ausschuss. Von den guten gehen außerdem ${k} Stück als Muster ins Labor. Wie viele Bolzen müsst ihr fertigen?`,
        find: ['die Zahl der gefertigten Bolzen', ['die Zahl der guten Bolzen', 'Der Ausschuss bezieht sich auf alle gefertigten. Nimm für x die Zahl, auf die sich die Prozente beziehen.', B.wrongWhole], ['die Zahl der bestellten Bolzen', `Die ist bekannt: ${N}.`]],
        equation: `x-${dec(p / 100)}\\cdot x-${k}=${N}`,
        mistakes: [[`x=${N}+${dec(p / 100)}\\cdot ${N}+${k}`, `Die ${p} % gelten für alle gefertigten Bolzen, nicht für die bestellten.`, B.wrongWhole], [`x-${dec(p / 100)}\\cdot x+${k}=${N}`, `Die Muster gehen weg, sie kommen nicht dazu.`], [`${dec(p / 100)}\\cdot x-${k}=${N}`, `${p} % sind der Ausschuss. Der Kunde bekommt den Rest.`, B.restOrPart]],
        hints: ['Gefertigt minus Ausschuss minus Muster ist das, was der Kunde bekommt.', `Ausschuss: ${tx(`${dec(p / 100)}\\cdot x`)}, Muster: ${k}. Übrig bleiben sollen ${N}.`],
        answer: `Ihr müsst ${x} Bolzen fertigen.`,
        noAnswer: [[`Ihr müsst ${(p * x) / 100} Bolzen fertigen.`, 'So groß ist der Ausschuss.', B.restOrPart], [`Ihr müsst ${N - k} Bolzen fertigen.`, 'Weniger als bestellt kann nicht reichen.', B.impossible]],
        check: `Kontrolle: ${(p * x) / 100} Ausschuss und ${k} Muster weg, es bleiben ${N}.`,
        way: 'linear',
        decimal: true,
      };
    },
  ],
  5: [
    (rng) => {
      const [a, b] = rng.pick([[3, 4], [3, 2], [4, 3], [5, 4], [4, 5], [2, 5], [5, 3]] as const);
      const x = a * b * rng.int(2, 9) * 10;
      const R = (x * (a - 1) * (b - 1)) / (a * b);
      return {
        text: `Von deinem Monatsgeld geht ${tx(f(1, a))} für die Miete weg. Vom Rest gibst du ${tx(f(1, b))} für Essen aus. Danach bleiben dir ${R} €. Wie hoch ist dein Monatsgeld?`,
        find: ['das ganze Monatsgeld in €', ['das Geld nach der Miete in €', 'Das ist nur ein Zwischenstand. Gefragt ist nach dem ganzen Monatsgeld.', B.restOrPart], ['die Miete in €', 'Nach der Miete ist nicht gefragt.']],
        equation: `x\\cdot\\left(1-${f(1, a)}\\right)\\cdot\\left(1-${f(1, b)}\\right)=${R}`,
        mistakes: [[`x-${f(1, a)}\\cdot x-${f(1, b)}\\cdot x=${R}`, `Der zweite Anteil gilt nur für das, was nach der Miete übrig ist, nicht für das ganze Geld.`, B.wrongWhole], [`x\\cdot ${f(1, a)}\\cdot ${f(1, b)}=${R}`, 'Du hast die ausgegebenen Teile malgenommen. Es zählt aber jeweils, was übrig bleibt.', B.restOrPart], [`x-${f(1, a)}-${f(1, b)}=${R}`, 'Die Brüche sind Anteile, keine Eurobeträge.', B.wrongWhole]],
        hints: ['Rechne in zwei Schritten: Was bleibt nach der Miete? Und was bleibt davon nach dem Essen?', `Nach der Miete bleiben ${tx(f(a - 1, a))} von x. Davon bleiben ${tx(f(b - 1, b))}. Das sind ${R} €.`],
        answer: `Dein Monatsgeld ist ${x} €.`,
        noAnswer: [[`Dein Monatsgeld ist ${(x * (a - 1)) / a} €.`, 'So viel hast du nach der Miete.', B.restOrPart], [`Du gibst ${x} € aus.`, `Ausgegeben sind ${x - R} €. ${x} € ist alles zusammen.`, B.restOrPart]],
        check: `Kontrolle: Miete ${x / a} €, es bleiben ${x - x / a} €. Davon ${(x - x / a) / b} € für Essen, es bleiben ${R} €.`,
        way: 'linear',
      };
    },
    (rng) => {
      const [p, q] = [rng.pick([10, 20, 30, 40, 50]), rng.pick([10, 20])];
      const x = rng.int(2, 20) * 50;
      const E = Math.round((x * (100 - p) * (100 - q)) / 10) / 1000;
      if (!Number.isInteger(E)) return null;
      return {
        text: `Ein Motor treibt ein Getriebe an. Im Motor gehen ${p} % der Leistung verloren. Im Getriebe gehen von dem, was ankommt, noch einmal ${q} % verloren. An der Welle misst du ${E} W. Welche Leistung nimmt der Motor auf?`,
        find: ['die aufgenommene Leistung des Motors in W', ['die Leistung an der Welle in W', `Die hast du gemessen: ${E} W.`], ['der Verlust in Prozent', 'Die beiden Verluste stehen im Text.']],
        equation: `${dec(1 - p / 100)}\\cdot ${dec(1 - q / 100)}\\cdot x=${E}`,
        mistakes: [[`${dec(1 - (p + q) / 100)}\\cdot x=${E}`, `Verluste nacheinander darf man nicht addieren. Die ${q} % gelten nur noch für das, was im Getriebe ankommt.`, PCT], [`${dec(p / 100)}\\cdot ${dec(q / 100)}\\cdot x=${E}`, 'Du hast mit den Verlusten gerechnet. An der Welle kommt an, was übrig bleibt.', B.restOrPart], [`x=${dec(1 - p / 100)}\\cdot ${dec(1 - q / 100)}\\cdot ${E}`, 'Die Prozente beziehen sich auf die aufgenommene Leistung, nicht auf die gemessene.', B.wrongWhole]],
        hints: ['Rechne mit dem, was jeweils übrig bleibt, nicht mit dem Verlust.', `Nach dem Motor bleiben ${100 - p} %, davon nach dem Getriebe ${100 - q} %. Das sind ${E} W.`],
        answer: `Der Motor nimmt ${x} W auf.`,
        noAnswer: [[`Der Motor nimmt ${x - E} W auf.`, 'Das ist der gesamte Verlust.', B.restOrPart], [`Der Motor nimmt ${dec((E * (100 - p) * (100 - q)) / 10000).replace('{,}', ',')} W auf.`, 'Es kann nicht mehr herauskommen, als hineingeht.', B.impossible]],
        check: `Kontrolle: ${x} W, nach dem Motor ${dec((x * (100 - p)) / 100).replace('{,}', ',')} W, nach dem Getriebe ${E} W.`,
        way: 'linear',
        decimal: true,
      };
    },
  ],
};

export const WORD_FRACTIONS = wordGenerators({
  skill: WORD.fractions,
  story: frGen('word-fractions'),
  pick: frGen('word-fractions-pick'),
  title: 'Sachaufgabe in vier Schritten',
  bugs: [B.wrongWhole, B.restOrPart, B.impossible],
  situations,
});

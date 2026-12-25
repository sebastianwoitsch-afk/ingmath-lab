/** Themenkarte „Welcher Weg passt?“. */
import { analogy, box, faded, h, life, ol, p, quiz, sec, sheet, show, steps, table, tip, ul, warn, wrong } from '@core/knowledge/sheet-build';
import { EQ, eqSkill } from '../../equations/ids';
import { appliedLaw as L } from '../laws';
import { CHOOSE } from '../ids';

const r = String.raw;

export const CHOOSE_SHEET = sheet({
  id: 'eq/choose',
  moduleId: EQ,
  title: 'Welcher Weg passt?',
  icon: '🧭',
  minutes: 14,
  skills: [CHOOSE.factor, CHOOSE.power, CHOOSE.quadratic, CHOOSE.equation, CHOOSE.model],
  related: [eqSkill('pq'), eqSkill('exp-equations')],
  lead: r`Du kennst jetzt viele Verfahren. In der Klausur steht aber nicht dabei, welches du nehmen sollst. Diese Karte zeigt, woran du es in wenigen Sekunden erkennst.`,
  sections: [
    sec('idea', 'Worum geht es?', [
      analogy(
        'Der Werkzeugkasten',
        r`Ein guter Handwerker schaut zuerst auf die Schraube und greift dann in den Kasten. Kreuzschlitz, Sechskant oder Torx: Ein Blick genügt. Wer immer nur zur Zange greift, bekommt vieles auch auf, braucht aber länger und macht manches kaputt. Deine Zange ist die pq-Formel: Sie geht oft, ist aber selten das beste Werkzeug.`,
        [
          ['der Schraubenkopf', 'die Form der Aufgabe'],
          ['das passende Werkzeug', 'das Verfahren'],
          ['die Zange', 'die Formel, die immer geht'],
          ['der kurze Blick vorher', 'die Entscheidung vor der ersten Zeile'],
        ],
        r`Eine Schraube passt meist nur zu einem Werkzeug. In der Mathematik führen oft mehrere Wege zum Ziel. Falsch ist keiner davon, manche sind nur länger.`,
      ),
      p(r`**Das solltest du schon kennen:** die Verfahren selbst, etwa aus [[eq/quadratic|Quadratische Gleichungen]]. Hier lernst du nur noch das Aussuchen.`),
    ]),
    sec('factor', 'Faktorisieren: ausklammern zuerst', [
      p(r`Beim Faktorisieren gibt es eine feste Reihenfolge. Zuerst holst du heraus, was in **jedem** Glied steckt. Oft wird das Muster erst danach sichtbar.`),
      ol('Gibt es einen gemeinsamen Faktor? Dann ausklammern.', r`Zwei Glieder: Ist es Quadrat minus Quadrat? Dann \((a+b)(a-b)\).`, r`Drei Glieder: Ist die Mitte das doppelte Produkt? Dann \((a\pm b)^2\).`, 'Sonst: zwei Zahlen suchen, mit passendem Produkt und passender Summe.'),
      show(r`k\cdot a^2-k\cdot b^2=k\cdot(a+b)(a-b)`, L('fr', 'factor-order')),
      steps('Erst ausklammern, dann Muster', [r`3x^2-12`, r`3\left(x^2-4\right) # gemeinsamer Faktor 3`, r`3(x+2)(x-2) # Quadrat minus Quadrat`]),
      p(r`Zum Verwechseln ähnlich: \(x^2+10x+25\) ist ein Quadrat, denn 10 ist zweimal 5. \(x^2+10x+24\) ist keines, da suchst du zwei Zahlen und findest 4 und 6.`),
    ], CHOOSE.factor),
    sec('power', 'Potenzen: Was ist gleich?', [
      p(r`Bei Potenzen stellst du zwei Fragen. Erstens: Was steht dazwischen? Bei Plus und Minus gibt es kein Gesetz. Zweitens: Was ist **gleich**, die Basis oder die Hochzahl? Das Gleiche bleibt stehen, mit dem anderen wird gerechnet.`),
      table(['Aufgabe', 'Gleich ist', 'Also'], [r`\(x^3\cdot x^4\)`, 'die Basis', r`\(x^{3+4}\)`], [r`\(25^3\cdot 4^3\)`, 'die Hochzahl', r`\(100^3\)`], [r`\(\left(x^3\right)^4\)`, 'Potenz einer Potenz', r`\(x^{3\cdot 4}\)`], [r`\(x^3+x^4\)`, 'Plus dazwischen', 'kein Gesetz'], [r`\(\lg 4+\lg 25\)`, 'die Basis 10', r`\(\lg 100\)`]),
      show(r`a^m\cdot a^n=a^{m+n}\qquad a^n\cdot b^n=(a\cdot b)^n`, L('pr', 'which-power-law')),
      steps('Gleiche Hochzahl spart viel Rechnen', [r`25^3\cdot 4^3`, r`(25\cdot 4)^3`, r`100^3`, r`1000000`]),
    ], CHOOSE.power),
    sec('quadratic', 'Quadratische Gleichungen: Fragen der Reihe nach', [
      p(r`Geh die Tabelle von oben nach unten durch und nimm die **erste** Zeile, die passt.`),
      table(['Frage', 'Beispiel', 'Weg'], ['Produkt gleich null?', r`\((x-3)(x+1)=0\)`, 'ablesen: 3 und −1'], ['x nur in einem Quadrat?', r`\((x-2)^2=9\)`, 'Wurzel ziehen, plus und minus'], ['Jedes Glied mit x?', r`\(x^2=7x\)`, 'ausklammern'], [r`Nur \(x^4\), \(x^2\) und eine Zahl?`, r`\(x^4-5x^2+4=0\)`, r`\(z=x^2\)`], ['Passen zwei ganze Zahlen?', r`\(x^2-5x+6=0\)`, 'Vieta: 2 und 3'], ['Nichts davon?', r`\(x^2+4x-1=0\)`, 'pq-Formel oder Ergänzung']),
      show(r`a\cdot b=0\iff a=0\ \lor\ b=0`, L('eq', 'choose-quadratic')),
      steps('Ausklammern statt Formel', [r`x^2=7x`, r`x^2-7x=0`, r`x\cdot(x-7)=0`, r`x=0\lor x=7`]),
      warn(r`Nie durch x teilen: Bei \(x^2=7x\) wäre die Lösung 0 weg. Und \((x-1)(x-2)=6\) darfst du nicht ablesen, denn rechts steht keine Null.`),
    ], CHOOSE.quadratic),
    sec('equation', 'Gleichungen aller Art: Wo steht das x?', [
      p(r`Such zuerst nur das x. Der Platz, an dem es steht, verrät das Werkzeug.`),
      table(['x steht', 'Beispiel', 'Erster Schritt'], ['über einer Zahl im Bruch', r`\(\frac x2+\frac x3=5\)`, 'mal Hauptnenner'], ['im Nenner', r`\(\frac{6}{x-1}=2\)`, 'verbotene Zahlen notieren, dann mal Nenner'], ['unter der Wurzel', r`\(\sqrt{x+3}=4\)`, 'quadrieren, am Ende Probe'], ['zwischen Betragsstrichen', r`\(|x-3|=5\)`, 'zwei Fälle'], ['unten in der Potenz', r`\(x^3=8\)`, 'dritte Wurzel'], ['oben in der Potenz', r`\(2^x=8\)`, 'gleiche Basis oder Logarithmus']),
      show(r`x^3=8\ \text{(Wurzel)}\qquad 2^x=8\ \text{(Logarithmus)}`, L('eq', 'where-is-x')),
      h('Erst hinsehen, dann rechnen'),
      p(r`Manche Gleichungen haben gar keine Lösung, und das siehst du sofort. Eine Wurzel, ein Betrag und ein Quadrat sind nie negativ. Bei \(\sqrt{x+1}=-3\) brauchst du also keine einzige Zeile.`),
      steps('Potenz allein stellen, dann gleiche Basis', [r`5\cdot 2^x=40`, r`2^x=8 # :5`, r`x=3`]),
    ], CHOOSE.equation),
    sec('model', 'Wahrscheinlichkeiten: drei Fragen', [
      p(r`Hier heißt das Werkzeug **Modell**. Drei Fragen trennen fast alle Aufgaben:`),
      ol('Wird gezählt oder gemessen? Messwerte mit Mittelwert und Streuung: Normalverteilung.', 'Ist das Ergebnis schon bekannt und die Ursache gesucht? Dann rückwärts mit der Vierfeldertafel.', 'Kommt etwas zurück? Ohne Zurücklegen zählst du Auswahlen. Bei immer gleicher Wahrscheinlichkeit hilft Bernoulli.'),
      show(r`P(\text{mindestens einmal})=1-P(\text{nie})`, L('st', 'which-model')),
      p(r`Steht „mindestens einmal“ im Text, lohnt sich fast immer das Gegenteil. Mindestens eine Sechs in drei Würfen:`),
      steps('Über „nie“', [r`1-\left(\frac{5}{6}\right)^3`, r`1-\frac{125}{216}`, r`\frac{91}{216}`]),
      tip(r`Bei großen Mengen ist der Unterschied zwischen mit und ohne Zurücklegen winzig. Ob du aus 100 000 Schrauben drei ziehst und zurücklegst oder nicht, ändert fast nichts.`),
    ], CHOOSE.model),
    sec('mistakes', 'Typische Fehler', [
      wrong(r`x^3+x^4=x^7`, r`2^3+2^4=2^7`, r`Mit 2 siehst du es: 8 und 16 sind 24, nicht 128. Bei Plus gilt kein Potenzgesetz.`, r`2^3\cdot 2^4=2^7`),
      wrong(r`x^2+9=(x+3)^2`, r`1^2+9=(1+3)^2`, r`Mit x = 1 steht links 10 und rechts 16. Das doppelte Produkt fehlt.`, r`1^2+6\cdot 1+9=(1+3)^2`),
      ul(r`Bei \(2^x=8\) die Wurzel ziehen. Die Wurzel hilft nur, wenn x unten steht.`, r`Sofort losrechnen. Drei Sekunden Hinsehen sparen oft fünf Zeilen.`),
    ]),
    sec('tricks', 'So wirst du schneller', [
      ul(r`**Laut sagen, was du siehst:** „Jedes Glied hat ein x.“ Damit ist das Verfahren schon genannt.`, r`**Zurückblättern ist erlaubt:** Merkst du nach zwei Zeilen, dass es umständlich wird, fang mit einem anderen Weg neu an.`, r`**Mischen:** Üb verschiedene Aufgaben durcheinander, nicht zwanzig gleiche. Nur so lernst du das Aussuchen.`),
    ]),
  ],
  everyday: [
    life({ icon: '🎯', title: 'Darts: mindestens ein Treffer', situation: r`Du triffst die Mitte ungefähr bei jedem fünften Wurf. Heute wettest du, dass du in drei Würfen mindestens einmal triffst. Ein Freund rechnet schnell: dreimal ein Fünftel, also 60 %. Eine gute Wette?`, model: r`„Mindestens einmal“ ist das Gegenteil von „nie“. Nie heißt: dreimal daneben, jedes Mal mit vier Fünfteln.`, calc: [r`1-\left(\frac{4}{5}\right)^3`, r`1-\frac{64}{125}`, r`\frac{61}{125}`], result: r`Die Chance ist \(\frac{61}{125}\), also knapp **49 %**. Die Wette ist nicht gut.`, insight: r`Einfach addieren geht schief: Bei sechs Würfen kämen 120 % heraus. Das Gegenteil hat nur einen einzigen Pfad.` }),
    life({ icon: '🧮', title: 'Kopfrechnen beim Einkauf', situation: r`Du kaufst 25 Packungen mit je 16 Stück und willst wissen, wie viele Stück das sind. Schriftlich malnehmen wäre die Zange. Schau erst auf die Zahlen: Steckt eine bequeme 100 darin?`, model: r`25 mal 4 ist 100, und 16 ist 4 mal 4. Das Gleiche sortierst du zusammen.`, calc: [r`25\cdot 16`, r`25\cdot 4\cdot 4`, r`100\cdot 4`, r`400`], result: r`Es sind **400 Stück**.`, insight: r`Auch beim Rechnen mit Zahlen gibt es kurze und lange Wege. Der Blick vorher ist derselbe wie bei Gleichungen.` }),
    life({ icon: '🟩', title: 'Quadratischer Rasen', situation: r`Für einen quadratischen Platz hast du genau 144 m² Rollrasen gekauft. Du willst die Seitenlänge abstecken. Im Heft stand gestern die pq-Formel, und du fragst dich, ob du sie brauchst.`, model: r`x ist die Seitenlänge in m. x steckt nur in einem einzigen Quadrat, also genügt die Wurzel.`, calc: [r`x^2=144`, r`x=12\lor x=-12`], result: r`Die Seite ist **12 m** lang. Die negative Lösung streichst du.`, insight: r`Die Formel hätte dasselbe geliefert, mit p = 0 und vier Zeilen mehr.` }),
    life({ icon: '💶', title: 'Wann ist das Geld verdoppelt?', situation: r`Der Wert eines alten Fonds deiner Oma hat sich ungefähr jedes Jahrzehnt verdoppelt. Aus 500 € sind 8000 € geworden. Sie weiß nicht mehr, wie lange er lief. Zwei Freunde streiten: Der eine will die Wurzel ziehen, der andere logarithmieren.`, model: r`x zählt die Jahrzehnte. x steht oben in der Hochzahl, also hilft keine Wurzel. Rechts entsteht aber eine glatte Potenz von 2.`, calc: [r`500\cdot 2^x=8000`, r`2^x=16`, r`x=4`], result: r`Es waren 4 Jahrzehnte, also **40 Jahre**.`, insight: r`Wo steht das x? Diese eine Frage entscheidet den Streit. Und weil 16 eine glatte Zweierpotenz ist, brauchst du nicht einmal den Logarithmus.` }),
  ],
  engineering: [
    life({ icon: '🔩', title: 'Zwei Prüfungen, zwei Modelle', situation: r`In der Schachtel vor dir liegen 10 Schrauben, 2 davon sind fehlerhaft. Du nimmst 2 heraus. Dein Kollege nimmt 2 Schrauben vom laufenden Band, dort ist jede fünfte fehlerhaft. Beide fragen: Wie wahrscheinlich sind beide fehlerhaft? Ist das dieselbe Rechnung?`, model: r`Aus der Schachtel kommt nichts zurück: Nach der ersten fehlerhaften ist nur noch 1 von 9 schlecht. Am Band bleibt es bei jedem Griff ein Fünftel.`, calc: { 'Schachtel': [r`\frac{2}{10}\cdot\frac{1}{9}`, r`\frac{1}{45}`], 'Band': [r`\frac{1}{5}\cdot\frac{1}{5}`, r`\frac{1}{25}`] }, result: r`Schachtel: \(\frac{1}{45}\). Band: \(\frac{1}{25}\). Am Band ist es fast **doppelt so wahrscheinlich**.`, insight: r`Der Anteil ist beide Male ein Fünftel. Den Unterschied macht nur die Frage: Kommt etwas zurück, oder wird die Menge kleiner?` }),
    life({ icon: '⚙️', title: 'Eigenfrequenz ohne Umweg', situation: r`Zwei gekoppelte Massen schwingen. Aus der Rechnung bleibt für die Kreisfrequenz x (in 1/s) die Gleichung unten übrig. Mit x⁴ sieht sie schwer aus, und kein Rechner ist zur Hand.`, model: r`Es gibt nur \(x^4\), \(x^2\) und eine Zahl. Mit \(z=x^2\) wird sie quadratisch, und dann passen zwei ganze Zahlen: 4 und 9.`, calc: [r`x^4-13x^2+36=0`, r`\left(x^2-4\right)\left(x^2-9\right)=0`, r`x^2=4\lor x^2=9`, r`x=2\lor x=-2\lor x=3\lor x=-3`], result: r`Eine Frequenz ist positiv: **2 und 3** je Sekunde.`, insight: r`Zwei Entscheidungen hintereinander: erst einsetzen, dann Vieta statt Formel. So bleibt alles im Kopf rechenbar.` }),
  ],
  practice: [
    faded('Eine Zeile fehlt', r`Jedes Glied hat ein x, also ausklammern: Löse \(x^2=6x\).`, 1, [r`x^2-6x=0`, r`x(x-6)=0`, r`x=0\lor x=6`]),
    faded('Zwei Zeilen fehlen', r`Erst der gemeinsame Faktor, dann das Muster: Zerlege \(2x^2-18\).`, 2, [r`2x^2-18`, r`2\left(x^2-9\right)`, r`2(x+3)(x-3)`]),
    faded('Drei Zeilen fehlen', r`x steht in der Hochzahl: Löse \(4\cdot 3^x-6=30\).`, 3, [r`4\cdot 3^x-6=30`, r`4\cdot 3^x=36`, r`3^x=9`, r`x=2`]),
  ],
  quiz: quiz(
    [r`Wie löst du \(x^2=5x\) am schnellsten?`, r`\text{ausklammern}`, '', r`? Ausklammern / Durch x teilen / Wurzel ziehen`],
    [r`Welches Werkzeug holt x aus \(3^x=20\)?`, r`\text{der Logarithmus}`, '', r`? Der Logarithmus / Die dritte Wurzel / Quadrieren`],
    [r`Was machst du bei \(5x^2-45\) zuerst?`, r`\text{5 ausklammern}`, '', r`? 5 ausklammern / Dritte binomische Formel / Zwei Zahlen suchen`],
    [r`Fasse zusammen: \(2^5\cdot 5^5\) als Potenz von 10. Welche Hochzahl?`, r`5`, r`2^5\cdot 5^5=10^5`, r`5`],
    [r`Wie viele Lösungen hat \(\sqrt{x}=-2\)?`, r`0`, '', r`0`],
    [r`Aus 8 Leuten werden 3 ausgelost. Mit oder ohne Zurücklegen?`, r`\text{ohne}`, '', r`? Ohne Zurücklegen / Mit Zurücklegen / Das ist egal`],
  ),
  summary: [
    box(r`\text{Faktorisieren: ausklammern}\to\text{Muster}\to\text{zwei Zahlen}`, r`\text{Quadratisch: ablesen}\to\text{Wurzel}\to\text{ausklammern}\to\text{Vieta}\to\text{Formel}`, r`x\text{ unten: Wurzel}\qquad x\text{ oben: Logarithmus}`),
    p(r`**Merksatz:** Erst hinsehen, dann rechnen. Die Formel kommt zuletzt.`),
  ],
});

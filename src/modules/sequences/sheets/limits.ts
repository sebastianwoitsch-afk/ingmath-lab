/** Themenkarte Grenzwert einer Folge, Monotonie, Beschränktheit. */
import { analogy, box, faded, h, life, ol, p, quiz, sec, sheet, show, steps, table, tip, ul, warn, wrong } from '@core/knowledge/sheet-build';
import { SQ, sqLaw as L, sqSkill as S } from '../ids';

const r = String.raw;

export const LIMITS_SHEET = sheet({
  id: 'sq/limits',
  moduleId: SQ,
  title: 'Wohin läuft die Folge?',
  icon: '🎯',
  minutes: 13,
  skills: [S('limit'), S('monotone')],
  lead: r`Manche Folgen kommen einer Zahl immer näher, andere wachsen ohne Ende, wieder andere springen hin und her. Auf dieser Karte lernst du, das zu erkennen, meistens mit einem einzigen Blick.`,
  sections: [
    sec('idea', 'Worum geht es?', [
      analogy(
        'Der Kaffee auf dem Schreibtisch',
        r`Du stellst einen heißen Kaffee auf den Tisch, im Zimmer sind es 20 °C. Nach einer Stunde ist er lauwarm, nach zwei Stunden fast kalt, am Abend merkst du keinen Unterschied mehr zur Raumluft. Unter 20 °C fällt er aber nie. Der Kaffee **nähert sich** 20 Grad: Egal wie genau dein Thermometer ist, irgendwann zeigt es 20,0 an und bleibt dabei.`,
        [
          ['Temperatur nach n Minuten', r`das Glied \(a_n\)`],
          ['Raumtemperatur', 'der Grenzwert'],
          ['er wird nur kälter, nie wärmer', 'die Folge fällt, sie ist monoton'],
          ['kälter als 20 °C wird er nicht', '20 ist eine Schranke'],
        ],
        r`Ob der Kaffee die 20 Grad je ganz genau erreicht, ist für den Grenzwert egal. Es zählt nur, dass er ihnen beliebig nahe kommt und dort bleibt.`,
      ),
      p(r`**Das musst du schon können:** mit Brüchen rechnen, siehe [[fr/fractions|Brüche]], und Folgen lesen, siehe [[sq/sequences|Folgen]].`),
    ]),
    sec('big-n', r`Was macht 1/n?`, [
      p(r`Fast alles hängt an einer kleinen Beobachtung: Teilst du eine feste Zahl auf immer mehr Leute auf, bekommt jeder immer weniger.`),
      table(['n', '1', '10', '100', '1000', '1 000 000'], [r`\(\frac{5}{n}\)`, '5', '0,5', '0,05', '0,005', '0,000005']),
      p(r`Man sagt: \(\frac5n\) **geht gegen 0** und schreibt \(\frac{5}{n}\to 0\) für \(n\to\infty\). Das Zeichen \(\infty\) heißt nur „n wird größer als jede Zahl, die dir einfällt“.`),
      p(r`Damit kannst du schon viel: Bei \(3+\frac5n\) verschwindet der Bruch, und die 3 bleibt. Der Grenzwert ist 3.`),
    ], S('limit')),
    sec('fractions', 'Brüche: Wer wächst schneller?', [
      p(r`Bei \(\frac{3n^2+n}{n^2+4}\) wachsen Zähler und Nenner beide. Wer gewinnt? Setz in Gedanken n = 1000 ein: Oben stehen 3 Millionen und dazu lächerliche 1000. Unten steht 1 Million und dazu eine 4. Die kleinen Teile fallen nicht mehr auf.`),
      steps('Sauber aufgeschrieben', [r`\frac{3n^2+n}{n^2+4} # der Bruch`, r`\frac{3+\frac{1}{n}}{1+\frac{4}{n^2}} # oben und unten durch n² geteilt`]),
      p(r`Alles mit einem n im Nenner geht gegen 0. Übrig bleibt \(\frac{3}{1}=3\).`),
      show(r`\frac{3n^2+n}{n^2+4}\to 3`, L('limit-fraction')),
      h('Die drei Fälle'),
      table(['Höchste Potenz', 'Beispiel', 'Grenzwert'], ['oben und unten gleich', r`\(\frac{2n+7}{5n-1}\)`, r`\(\frac25\), die Vorzahlen`], ['unten höher', r`\(\frac{2n+7}{n^2+1}\)`, '0'], ['oben höher', r`\(\frac{n^2+1}{2n+7}\)`, 'keiner, wächst ohne Ende']),
      warn(r`Die Zahlen ohne n (hier 7 und −1) sind verlockend, weil sie so schön dastehen. Gerade sie zählen am Ende nicht mehr.`),
    ], S('limit')),
    sec('monotone', 'Steigt sie, und gibt es eine Decke?', [
      p(r`**Monoton** heißt: Die Folge kennt nur eine Richtung. Entweder geht es immer hinauf oder immer hinunter. **Beschränkt** heißt: Es gibt eine Decke und einen Boden, die sie nie durchbricht.`),
      p(r`Nimm \(\frac{n}{n+1}\), also ½, ⅔, ¾, ⅘. Steigt sie wirklich immer? Der Abstand zur 1 verrät es:`),
      steps('Wie viel fehlt bis zur 1?', [r`1-\frac{n}{n+1}`, r`\frac{n+1-n}{n+1}`, r`\frac{1}{n+1}`]),
      p(r`Es fehlt immer etwas, also bleibt sie unter 1. Und es fehlt immer weniger, also steigt sie. Beides mit einer Rechnung.`),
      show(r`\text{monoton und beschränkt}\ \Rightarrow\ \text{Grenzwert vorhanden}`, L('monotone-bounded')),
      h('Beschränkt allein genügt nicht'),
      p(r`Die Folge \((-1)^n\) heißt −1, 1, −1, 1 und so weiter. Sie bleibt brav zwischen −1 und 1, kommt aber nirgends an. Ein Grenzwert ist erst sicher, wenn sie außerdem nur in eine Richtung läuft.`),
      ol(r`Rechne die ersten vier Glieder aus.`, r`Schau dir \(a_{n+1}-a_n\) an: immer plus heißt steigend, immer minus heißt fallend.`, r`Such eine Zahl, die nie überschritten wird.`),
    ], S('monotone')),
    sec('mistakes', 'Typische Fehler', [
      wrong(r`\frac{3n^2+1}{n^2+4}\to\frac{1}{4}`, r`\frac{3\cdot 1000^2+1}{1000^2+4}=\frac{1}{4}`, r`Bei n = 1000 ist der Bruch schon fast 3. Die Zahlen 1 und 4 zählen nur bei ganz kleinem n.`, r`\frac{3}{1}=3`),
      ul(r`„Beschränkt, also hat sie einen Grenzwert.“ Bei \((-1)^n\) stimmt das nicht.`, r`\(\infty\) wie eine Zahl einsetzen. \(\frac{\infty}{\infty}\) hat keinen Wert, du musst vorher kürzen.`),
    ]),
    sec('tricks', 'Kopfrechentricks', [
      ul(r`**Nur die Anführer ansehen:** Oben und unten die höchste Potenz suchen, den Rest zuhalten.`, r`**Million einsetzen:** Wenn du unsicher bist, stell dir n = 1 000 000 vor.`, r`**Rangliste:** \(2^n\) wächst schneller als jede feste Potenz von n, und \(n^2\) schneller als n.`),
      tip(r`Bleibt etwas wie \((-1)^n\) allein stehen, gibt es keinen Grenzwert. Wird es durch n geteilt, verschwindet es.`),
    ]),
  ],
  everyday: [
    life({ icon: '🎮', title: 'Trefferquote im Spiel', situation: r`Du hast in einem Spiel bisher 3 von 10 Würfen getroffen, also 30 %. Ab jetzt hast du den Dreh raus und triffst jedes Mal. Nach zehn weiteren Würfen steht deine Quote schon bei 65 %. Kommst du irgendwann auf 100 %?`, model: r`Nach n weiteren Treffern hast du \(3+n\) von \(10+n\) getroffen. Oben und unten steht n mit der Vorzahl 1. Schau nach, was bis zur 1 noch fehlt.`, calc: { 'Was fehlt nach n Treffern?': [r`1-\frac{3+n}{10+n}`, r`\frac{7}{10+n}`], 'nach 690 Treffern': [r`\frac{7}{10+690}`, r`0{,}01`] }, result: r`Die Quote nähert sich **100 %**, erreicht sie aber nie. Nach 690 Treffern in Folge fehlt noch ein Prozentpunkt.`, insight: r`Die 7 Fehlwürfe vom Anfang verschwinden nicht. Sie fallen nur immer weniger ins Gewicht. Genau das heißt „Grenzwert“.` }),
    life({ icon: '📚', title: 'Vokabeln, die hängen bleiben', situation: r`Du lernst jede Woche 30 neue Vokabeln. Gleichzeitig vergisst du bis zur nächsten Woche ein Viertel von allem, was du kannst. Am Anfang wächst dein Wortschatz schnell, dann immer langsamer. Irgendwann lernst du genauso viel dazu, wie du vergisst. Bei wie vielen Vokabeln passiert das?`, model: r`Aus a Vokabeln werden \(0{,}75\,a+30\). Pendelt es sich ein, kommt wieder dieselbe Zahl a heraus.`, calc: [r`a=0{,}75\cdot a+30`, r`0{,}25\cdot a=30`, r`a=120`], result: r`Dein Wortschatz nähert sich **120 Vokabeln**.`, insight: r`Mehr Wochen helfen dann nicht mehr. Nur zwei Dinge verschieben den Grenzwert: mehr neue Wörter oder weniger vergessen. Vergisst du nur ein Zehntel, sind es schon 300.` }),
    life({ icon: '🛒', title: 'Großpackung', situation: r`Ein Online-Shop verkauft Schrauben für 2 Cent das Stück und verlangt für jede Bestellung 4 € Versand. Kaufst du zehn Schrauben, kostet dich jede einzelne 42 Cent. Deine Nachbarin sagt: „Bestell einfach mehr, dann wird es immer billiger.“ Stimmt das ohne Grenze?`, model: r`Preis je Schraube bei n Stück, in Cent: \(\frac{2n+400}{n}\). Teile oben beide Teile durch n.`, calc: { 'umgeformt': [r`\frac{2n+400}{n}`, r`2+\frac{400}{n}`], 'bei 1000 Stück': [r`2+\frac{400}{1000}`, r`2{,}4`] }, result: r`Der Preis nähert sich **2 Cent**. Bei 1000 Stück sind es 2,4 Cent.`, insight: r`Billiger als der reine Stückpreis wird es nie. Der Versand verteilt sich nur auf mehr Schrauben. Genauso verteilt eine Fabrik ihre festen Kosten auf die Stückzahl.` }),
  ],
  engineering: [
    life({ icon: '🏭', title: 'Was kostet ein Gussteil?', situation: r`Für ein Gussteil muss zuerst eine Form gebaut werden, die 6000 € kostet. Danach kostet jedes Teil 15 € Material und Arbeit. Dein Chef fragt, ob man unter 16 € pro Stück kommt, und wenn ja, ab welcher Menge.`, model: r`Kosten je Stück bei n Teilen: \(15+\frac{6000}{n}\). Der Bruch geht gegen 0, der Grenzwert ist 15. Unter 16 kommt man also, sobald der Bruch kleiner als 1 ist.`, calc: { 'genau 16 € pro Stück': [r`15+\frac{6000}{n}=16`, r`\frac{6000}{n}=1`, r`n=6000`] }, result: r`Ab **6001 Teilen** liegt der Preis unter 16 €. Unter 15 € kommt er nie.`, insight: r`Der Grenzwert sagt dir sofort, welche Wünsche unerfüllbar sind. Hätte der Chef 14,50 € verlangt, müsstest du gar nicht rechnen.` }),
    life({ icon: '🔌', title: 'Viele Widerstände parallel', situation: r`In einer Schaltung liegt ein fester Widerstand von 100 Ω. Dazu schaltest du einen zweiten parallel, den du immer größer machst. Je größer er ist, desto weniger Strom fließt durch ihn. Welchen Gesamtwiderstand misst du, wenn der zweite n Ohm hat und n immer größer wird?`, model: r`Für zwei parallele Widerstände gilt „Produkt durch Summe“: \(\frac{100n}{100+n}\). Höchste Potenz oben und unten ist n, die Vorzahlen sind 100 und 1.`, calc: { 'bei 900 Ω': [r`\frac{100\cdot 900}{100+900}`, r`90`], 'bei 9900 Ω': [r`\frac{100\cdot 9900}{100+9900}`, r`99`] }, result: r`Der Gesamtwiderstand nähert sich **100 Ω** von unten.`, insight: r`Deshalb haben Spannungsmesser einen riesigen Innenwiderstand: Dann verändern sie die Schaltung fast nicht. Du erkennst am Grenzwert, was „fast nicht“ heißt.` }),
    life({ icon: '🧮', title: 'Wann ist die Näherung gut genug?', situation: r`Ein Programm nähert einen Wert Schritt für Schritt an. Aus der Theorie weißt du: Nach n Schritten ist der Fehler höchstens \(\frac{2}{n}\) Millimeter. Die Zeichnung verlangt eine Genauigkeit von 0,01 mm. Nach wie vielen Schritten darfst du aufhören? Rechnest du zu wenige, ist das Teil Ausschuss, rechnest du zu viele, kostet es nur Zeit.`, model: r`Gesucht ist n, bei dem der Fehler genau 0,01 beträgt.`, calc: [r`\frac{2}{n}=0{,}01`, r`2=0{,}01\cdot n`, r`n=200`], result: r`Nach **200 Schritten** ist der Fehler höchstens 0,01 mm und bleibt es auch.`, insight: r`Der Grenzwert sagt, wohin es geht. Die Frage „Ab welchem n?“ sagt, wann du dort bist. In der Technik brauchst du meistens beides.` }),
  ],
  practice: [
    faded('Eine Zeile fehlt', r`Teile im Bruch \(\frac{4n+1}{2n}\) beide Teile oben durch den Nenner. Was bleibt für großes n?`, 1, [r`\frac{4n+1}{2n}`, r`\frac{4n}{2n}+\frac{1}{2n}`, r`2+\frac{1}{2n}`]),
    faded('Zwei Zeilen fehlen', r`Wie viel fehlt \(\frac{2n}{n+3}\) bis zur 2?`, 2, [r`2-\frac{2n}{n+3}`, r`\frac{2(n+3)-2n}{n+3}`, r`\frac{6}{n+3}`]),
    faded('Drei Zeilen fehlen', r`Bei welchem n ist \(\frac{5}{n}\) genau 0,02?`, 3, [r`\frac{5}{n}=0{,}02`, r`5=0{,}02\cdot n`, r`n=\frac{5}{0{,}02}`, r`n=250`]),
  ],
  quiz: quiz(
    [r`Welchem Wert nähert sich \(7+\frac{3}{n}\)?`, r`7`, '', r`7`],
    [r`Welchem Wert nähert sich \(\frac{6n+5}{2n+9}\)?`, r`3`, r`\frac{6}{2}=3`, r`3`],
    [r`Welchem Wert nähert sich \(\frac{8n}{n^2+1}\)?`, r`0`, '', r`0`],
    [r`Unter welcher Zahl bleibt \(\frac{n}{n+4}\) immer, kommt ihr aber beliebig nahe?`, r`1`, '', r`1`],
    [r`Hat \((-1)^n\cdot 3\) einen Grenzwert?`, r`\text{nein}`, '', r`? nein / ja, die 0 / ja, die 3`],
  ),
  summary: [
    box(r`\frac{5}{n}\to 0\qquad\frac{3n^2+n}{n^2+4}\to 3`, r`\text{monoton + beschränkt}\ \Rightarrow\ \text{Grenzwert}`),
    p(r`**Merksatz:** Bei großem n zählen nur die höchsten Potenzen. Alles andere darfst du zuhalten.`),
  ],
});

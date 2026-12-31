/** Themenkarte: Numerisch ableiten, Trapez- und Simpsonregel. */
import { analogy, box, faded, h, life, ol, p, quiz, sec, sheet, show, steps, table, tip, ul, warn, wrong } from '@core/knowledge/sheet-build';
import { NU, nuLaw as L, nuSkill as S } from '../ids';

const r = String.raw;

export const AREA_SHEET = sheet({
  id: 'nu/area',
  moduleId: NU,
  title: 'Steigung und Fläche aus Messwerten',
  icon: '📊',
  minutes: 15,
  skills: [S('num-diff'), S('quadrature')],
  lead: r`In der Schule steht immer eine Formel da, und du leitest ab oder integrierst. Im Betrieb steht da eine **Tabelle**: alle zehn Sekunden ein Messwert, keine Formel weit und breit. Gut, dass du beides trotzdem kannst, sogar mit Grundrechenarten.`,
  sections: [
    sec('idea', 'Worum geht es?', [
      analogy(
        'Mit dem Auto durch die Nacht',
        r`Du fährst auf der Autobahn, und deine Tochter schreibt jede Minute den **Kilometerstand** auf. Später willst du wissen, wie schnell ihr bei Minute 5 wart. Du schaust auf die Stände bei Minute 4 und Minute 6, ziehst ab und teilst durch zwei Minuten. Das ist Ableiten mit Messwerten. Jetzt andersherum: Sie schreibt jede Minute das **Tempo** auf, und du willst wissen, wie weit ihr gekommen seid. Du nimmst für jede Minute das mittlere Tempo und zählst die Wegstücke zusammen. Das ist Integrieren mit Messwerten.`,
        [
          ['Kilometerstand', r`\(f(x)\)`],
          ['Tempo', r`\(f'(x)\)`],
          ['eine Minute', r`Schrittweite \(h\)`],
          ['alle Wegstücke zusammen', 'Fläche unter der Tempokurve'],
        ],
        r`Was zwischen zwei Aufschrieben passiert ist, weiß keiner. Hast du dazwischen kurz stark gebremst, sieht man es in der Tabelle nicht.`,
      ),
      p(r`**Das musst du schon können:** was eine Steigung ist, siehe [[df/rate|Änderungsrate]], und was eine Fläche unter einer Kurve bedeutet, siehe [[it/definite|Bestimmtes Integral]].`),
    ]),
    sec('diff', 'Steigung: Nachbar rechts minus Nachbar links', [
      p(r`Wir prüfen es an einer Funktion, die du kennst: \(f(x)=x^2\) bei \(x=2\). Genau ist die Steigung 4. Mit \(h=0{,}1\) brauchst du nur die Nachbarwerte bei 1,9 und 2,1. Im Bild ist h zum besseren Sehen 1, die Nachbarn liegen dort bei 1 und 3.`),
      steps('Zentrale Differenz', [r`\frac{2{,}1^2-1{,}9^2}{0{,}2} # zwei Schritte weit auseinander`, r`\frac{4{,}41-3{,}61}{0{,}2}`, r`4`]),
      steps('Zum Vergleich: nur nach rechts', [r`\frac{2{,}1^2-2^2}{0{,}1}`, r`\frac{0{,}41}{0{,}1}`, r`4{,}1 # etwas daneben`]),
      show(r`f'(x)\approx\frac{f(x+h)-f(x-h)}{2h}`, L('central')),
      p(r`Für die **zweite** Ableitung brauchst du auch die Mitte: beide Nachbarn minus zweimal die Mitte, geteilt durch \(h^2\).`),
      steps(r`Zweite Ableitung von \(x^2\) bei 2`, [r`\frac{3{,}61-2\cdot 4+4{,}41}{0{,}1^2}`, r`\frac{0{,}02}{0{,}01}`, r`2`]),
      h('Welches h ist gut?'),
      p(r`Kleiner ist besser, denkt man. Ein Stück weit stimmt das auch. Aber dein Rechner hat nur eine begrenzte Zahl von Ziffern. Wird h winzig, zieht er zwei **fast gleiche** Zahlen ab, und übrig bleibt nur Rundungsmüll. Den teilst du dann auch noch durch eine winzige Zahl.`),
      table(['h', 'Fehler der Formel', 'Rundungsfehler'], ['groß', 'groß', 'klein'], ['mittel', 'klein', 'klein'], ['winzig', 'winzig', 'riesig']),
      tip(r`Rechne einmal mit h und einmal mit doppeltem h. Kommt fast dasselbe heraus, kannst du dem Ergebnis trauen.`),
    ], S('num-diff')),
    sec('trapez', 'Fläche mit geraden Dächern', [
      p(r`Teil die Fläche in gleich breite Streifen und setz jedem ein **schräges, gerades Dach** auf. So ein Streifen ist ein Trapez: Breite mal mittlere Höhe. Zählst du alle zusammen, gehört jeder Messwert in der Mitte zu zwei Streifen, der erste und der letzte nur zu einem. Deshalb zählen die **Randwerte halb**.`),
      steps(r`\(x^2\) von 0 bis 2 mit zwei Streifen`, [r`1\cdot\left(\frac{0}{2}+1+\frac{4}{2}\right) # Werte 0, 1, 4`, r`3 # genau wären es 8/3`]),
      show(r`T=h\cdot\left(\frac{f_0}{2}+f_1+\ldots+f_{n-1}+\frac{f_n}{2}\right)`, L('trapezoid')),
    ], S('quadrature')),
    sec('simpson', 'Fläche mit runden Dächern', [
      p(r`Die Kurve ist meistens gebogen, das Dach aber gerade. Simpson nimmt immer **zwei Streifen zusammen** und legt eine Parabel darüber. Die Rechnung ist kaum länger, nur die Gewichte ändern sich: 1, 4, 2, 4, 2, …, 4, 1.`),
      steps('Dieselbe Fläche', [r`\frac{1}{3}\cdot(0+4\cdot 1+4)`, r`\frac{8}{3} # genau richtig`]),
      show(r`S=\frac{h}{3}\cdot\left(f_0+4f_1+2f_2+4f_3+\ldots+f_n\right)`, L('simpson')),
      table(['halbe Streifenbreite', 'Fehler wird'], ['Trapezregel', '4-mal kleiner'], ['Simpsonregel', '16-mal kleiner']),
      warn(r`Simpson braucht eine **gerade** Zahl von Streifen, also eine ungerade Zahl von Messwerten. Sonst bleibt ein Streifen ohne Partner.`),
    ], S('quadrature')),
    sec('mistakes', 'Typische Fehler', [
      wrong(r`h\cdot(f_0+f_1+f_2)`, r`1\cdot(0+1+4)=\frac{0}{2}+1+\frac{4}{2}`, r`Links steht 5, rechts 3. Wer die Randwerte voll zählt, baut am Rand Streifen an, die es gar nicht gibt.`, r`1\cdot\left(\frac{0}{2}+1+\frac{4}{2}\right)=3`, undefined, r`h\cdot\left(\frac{f_0}{2}+f_1+\frac{f_2}{2}\right)`),
      ul('Bei der zentralen Differenz durch h statt durch 2h teilen.', 'Bei Simpson die 4 und die 2 vertauschen. Nach dem ersten Wert kommt immer die 4.', 'h so klein machen, wie der Rechner es zulässt.'),
    ]),
  ],
  everyday: [
    life({ icon: '🚴', title: 'Wie steil war der Anstieg?', situation: r`Deine Fahrrad-App speichert alle 100 m die Höhe: 412 m, 418 m, 427 m, 431 m. Du bist beim zweiten Messpunkt vom Rad gestiegen und willst wissen, wie steil es dort war.`, model: r`Zentral beim zweiten Wert: Nachbarn 412 und 427, dazwischen liegen 200 m.`, calc: [r`\frac{427-412}{200}`, r`0{,}075`], result: r`**7,5 %** Steigung. Absteigen war keine Schande.`, insight: r`Nur mit dem Wert davor hättest du 6 % bekommen, nur mit dem danach 9 %. Die zentrale Schätzung liegt genau dazwischen.` }),
    life({ icon: '🛁', title: 'Wie viel Wasser braucht die Dusche?', situation: r`Du misst mit einem Eimer jede Minute, wie viel Wasser gerade aus der Dusche kommt: am Anfang 0, dann 8, 12, 12, 4 Liter je Minute. Wie viel war das in vier Minuten?`, model: r`Trapezregel mit h = 1 Minute. Anfang und Ende zählen halb.`, calc: [r`1\cdot\left(\frac{0}{2}+8+12+12+\frac{4}{2}\right)`, r`34`], result: r`**34 Liter**.`, insight: r`Eine Badewanne braucht rund 150 Liter. Vier Minuten duschen sparen also mehr als drei Viertel des warmen Wassers.` }),
    life({ icon: '🏊', title: 'Wie viel Folie braucht der Teich?', situation: r`Ein Gartenteich ist krumm. Du spannst eine 6 m lange Schnur und misst alle 1,5 m die Breite: 0; 2,4; 3,2; 2,6; 0 Meter. Wie groß ist seine Fläche?`, model: r`Vier Streifen, also eine gerade Zahl: Simpson passt.`, calc: { 'Simpson': [r`\frac{1{,}5}{3}\cdot(0+4\cdot 2{,}4+2\cdot 3{,}2+4\cdot 2{,}6+0)`, r`0{,}5\cdot 26{,}4`, r`13{,}2`], 'Trapez': [r`1{,}5\cdot(2{,}4+3{,}2+2{,}6)`, r`12{,}3`] }, result: r`Ungefähr **13 m²**.`, insight: r`Die Trapezregel liegt darunter, weil sie die runden Ufer abschneidet. Bei einer Form, die nach außen gewölbt ist, ist das immer so. Für die Folie rechnest du sowieso noch Rand und Tiefe dazu.` }),
  ],
  engineering: [
    life({ icon: '🎢', title: 'Beschleunigung aus dem Videobild', situation: r`Ein Prüfstand filmt einen fallenden Körper mit 10 Bildern in der Sekunde. Du liest die Fallstrecke ab: 1,10 m, 1,69 m, 2,38 m. Fällt er frei, oder bremst ihn etwas?`, model: r`Zweite Ableitung mit h = 0,1 s: Nachbarn minus zweimal die Mitte, durch h².`, calc: [r`\frac{1{,}10-2\cdot 1{,}69+2{,}38}{0{,}1^2}`, r`\frac{0{,}1}{0{,}01}`, r`10`], result: r`**10 m/s²**, das passt zum freien Fall.`, insight: r`Vorsicht: Liest du nur einen einzigen Wert um 1 cm falsch ab, ändert sich das Ergebnis um 1 bis 2 m/s². Zweimal ableiten verstärkt jeden Ablesefehler gewaltig.` }),
    life({ icon: '⚓', title: 'Wie viel Wasser verdrängt das Schiff?', situation: r`Ein Schiffsrumpf wird alle 5 m aufgemessen. Die eingetauchten Querschnitte sind 0, 12, 20, 18, 6 Quadratmeter. Wie schwer darf das Schiff sein?`, model: r`Das Volumen ist die „Fläche“ unter den Querschnitten. Simpson mit h = 5. Jeder Kubikmeter Wasser trägt rund 1 Tonne.`, calc: [r`\frac{5}{3}\cdot(0+4\cdot 12+2\cdot 20+4\cdot 18+6)`, r`\frac{5}{3}\cdot 166 # # 276.7`], result: r`Knapp **277 Tonnen**.`, insight: r`Genau so rechnen Schiffbauer seit Jahrhunderten, lange bevor es Computer gab. Auch die Fassregel von Johannes Kepler ist dieselbe Formel: Er ärgerte sich über den Weinhändler, der den Inhalt mit einem Stab schätzte.` }),
    life({ icon: '🔋', title: 'Reicht der Akku?', situation: r`Ein Lieferroboter zieht während einer Fahrt alle 0,5 Stunden gemessen diese Leistung: 100, 180, 240, 160, 120 Watt. Der Akku hat 400 Wattstunden. Kommt er zurück?`, model: r`Energie ist die Fläche unter der Leistung. Erst Trapez, dann Simpson zur Kontrolle.`, calc: { 'Trapez': [r`0{,}5\cdot(50+180+240+160+60)`, r`345`], 'Simpson': [r`\frac{0{,}5}{3}\cdot(100+4\cdot 180+2\cdot 240+4\cdot 160+120)`, r`\frac{0{,}5}{3}\cdot 2060 # # 343.3`] }, result: r`Er braucht rund **345 Wh** und kommt mit gut 50 Wh Reserve zurück.`, insight: r`Beide Regeln liegen dicht beieinander. Das ist ein gutes Zeichen: Die Messungen waren dicht genug, und dem Ergebnis kannst du trauen.` }),
  ],
  practice: [
    faded('Eine Zeile fehlt', r`\(f(2{,}5)=9\) und \(f(3{,}5)=16\). Schätz die Steigung bei 3.`, 1, [r`\frac{16-9}{3{,}5-2{,}5}`, r`\frac{7}{1}`, r`7`]),
    faded('Zwei Zeilen fehlen', r`Trapezregel für die Werte 6, 10, 9, 4 im Abstand 2.`, 2, [r`2\cdot\left(\frac{6}{2}+10+9+\frac{4}{2}\right)`, r`2\cdot 24`, r`48`]),
    faded('Drei Zeilen fehlen', r`Simpsonregel für die Werte 1, 3, 2, 5, 4 im Abstand 1,5.`, 3, [r`\frac{1{,}5}{3}\cdot(1+4\cdot 3+2\cdot 2+4\cdot 5+4)`, r`0{,}5\cdot(1+12+4+20+4)`, r`0{,}5\cdot 41`, r`20{,}5`]),
  ],
  quiz: quiz(
    [r`\(f(4)=10\) und \(f(6)=18\). Schätz die Steigung bei 5.`, r`4`, r`\frac{18-10}{2}=4`, r`4`],
    [r`Trapezregel, Werte 2, 5, 6 im Abstand 1.`, r`9`, r`1+5+3=9`, r`9`],
    [r`Welches Gewicht hat der zweite Wert bei Simpson?`, r`4`, '', r`4`],
    [r`Geht Simpson mit 5 Streifen?`, r`\text{nein}`, '', r`? nein / ja / nur bei Geraden`],
    [r`Halbe Streifenbreite: Um welchen Faktor schrumpft der Fehler der Trapezregel?`, r`4`, r`2^2=4`, r`4`],
  ),
  summary: [
    box(r`f'(x)\approx\frac{f(x+h)-f(x-h)}{2h}`, r`T=h\cdot\left(\frac{f_0}{2}+f_1+\ldots+\frac{f_n}{2}\right)`, r`S=\frac{h}{3}\cdot(f_0+4f_1+2f_2+4f_3+\ldots+f_n)`),
    ol('Steigung: rechts minus links durch den ganzen Abstand.', 'Fläche schnell: Ränder halb, Rest ganz, mal h.', 'Fläche genau: Gewichte 1, 4, 2, 4, 1 und durch 3.', 'Zur Kontrolle zweimal rechnen, einmal mit doppeltem h.'),
  ],
});

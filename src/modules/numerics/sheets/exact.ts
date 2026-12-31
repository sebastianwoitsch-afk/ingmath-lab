/** Themenkarte: Zahlen im Rechner, Messfehler. */
import { analogy, box, faded, h, life, ol, p, quiz, sec, sheet, show, steps, table, ul, warn, wrong } from '@core/knowledge/sheet-build';
import { NU, nuLaw as L, nuSkill as S } from '../ids';

const r = String.raw;

export const EXACT_SHEET = sheet({
  id: 'nu/exact',
  moduleId: NU,
  title: 'Wie genau ist genau?',
  icon: '📏',
  minutes: 14,
  skills: [S('digits'), S('error')],
  lead: r`Tipp in eine Programmiersprache \(0{,}1+0{,}2\) ein, und oft steht da 0,30000000000000004. Der Computer ist nicht kaputt. Er **rundet**, genau wie du mit einem Zollstock. Diese Karte zeigt dir, wo solche kleinen Fehler entstehen, wann sie harmlos bleiben und wann sie dir ein Ergebnis ruinieren.`,
  sections: [
    sec('idea', 'Worum geht es?', [
      analogy(
        'Der Zollstock ohne Millimeter',
        r`Stell dir einen Zollstock vor, auf dem nur ganze Zentimeter stehen. Ein Brett ist in Wahrheit 80,3 cm lang, du schreibst 80 auf. Das ist erst einmal nicht schlimm. Jetzt legst du **zehn** solche Bretter hintereinander und rechnest 800 cm. In Wahrheit sind es 803. Aus drei Millimetern sind drei Zentimeter geworden. Genauso geht es dem Computer: Sein Zollstock ist viel feiner, aber auch er hat nur eine begrenzte Zahl von Strichen. Alles, was dazwischenliegt, wird auf den nächsten Strich geschoben.`,
        [
          ['Striche auf dem Zollstock', 'speicherbare Zahlen'],
          ['Brett liegt zwischen zwei Strichen', 'Zahl wird gerundet'],
          ['zehn Bretter hintereinander', 'Fehler wächst beim Weiterrechnen'],
          ['zwei fast gleich lange Bretter vergleichen', 'Auslöschung'],
        ],
        r`Auf dem Zollstock liegen alle Striche gleich weit auseinander. Beim Computer liegen sie bei kleinen Zahlen dichter als bei großen.`,
      ),
      p(r`**Das musst du schon können:** Dezimalzahlen und Prozent, siehe [[gr/percent|Prozent]], und für den ersten Teil Dualzahlen, siehe [[ns/systems|Zahlensysteme]].`),
    ]),
    sec('digits', 'Warum 0,1 nie genau ist', [
      p(r`Ein Computer rechnet im Dualsystem. Nach dem Komma stehen dort keine Zehntel und Hundertstel, sondern **Halbe, Viertel, Achtel, Sechzehntel** und so weiter. 0,75 ist leicht: ein Halbes und ein Viertel. Aber setz einmal ein Zehntel aus solchen Stücken zusammen:`),
      steps('Ein Zehntel zerlegen', [r`\frac{1}{10}`, r`\frac{1}{16}+\frac{3}{80} # ein Sechzehntel passt`, r`\frac{1}{16}+\frac{1}{32}+\frac{1}{160} # noch ein Zweiunddreißigstel`]),
      p(r`Der Rest ist \(\frac{1}{160}\). Das ist wieder ein Zehntel, nur 16-mal kleiner. Also geht das Spiel von vorn los und hört nie auf. An den ersten fünf Stellen steht 0, 0, 0, 1, 1.`),
      show(r`0{,}1=0{,}0001\,1001\,1001\ldots_2`, L('binary')),
      table(['Zahl', 'gekürzter Bruch', 'im Dualsystem'], ['0,75', r`\(\frac{3}{4}\)`, 'endlich'], ['0,1', r`\(\frac{1}{10}\)`, 'unendlich'], ['0,2', r`\(\frac{1}{5}\)`, 'unendlich'], ['0,375', r`\(\frac{3}{8}\)`, 'endlich']),
      p(r`**Merkregel:** Nur wenn im Nenner lauter Zweien stecken, geht es auf.`),
      h('Zwei Fallen beim Runden'),
      ul(r`**Zu früh gerundet:** \(\frac{10}{3}\cdot 60\) ist genau 200. Rundest du zuerst auf 3,3, kommen nur 198 heraus.`, r`**Fast gleiche Zahlen abgezogen:** Aus \(12{,}3456-12{,}3412\) wird mit gerundeten Zahlen \(12{,}35-12{,}34=0{,}01\). Richtig sind 0,0044. Beide Zahlen waren fast perfekt, der Unterschied ist es überhaupt nicht.`),
      show(r`\text{fast gleich minus fast gleich}=\text{fast nur Rundungsfehler}`, L('rounding')),
    ], S('digits')),
    sec('error', 'Absolut oder relativ?', [
      p(r`Ein Bolzen soll 50 mm lang sein, du misst 49,8 mm. Du kannst den Fehler auf zwei Arten angeben. **Absolut:** 0,2 mm. **Relativ:** im Vergleich zum Sollwert.`),
      steps('Relativer Fehler', [r`\frac{|49{,}8-50|}{50}`, r`\frac{0{,}2}{50} # absoluter Fehler durch Sollwert`, r`0{,}004 # das sind 0,4 %`]),
      show(r`\Delta x=|x_{\text{mess}}-x_0|,\quad\frac{\Delta x}{|x_0|}`, L('error')),
      p(r`Wofür zwei? 0,2 mm sind beim Bolzen viel, bei einer 50 m langen Brücke nichts. Erst der relative Fehler macht beides vergleichbar.`),
      h('Fehler wandern weiter'),
      p(r`Rechnest du mit Messwerten, rechnen die Fehler mit. Wir fragen immer: Wie schlimm kann es **höchstens** werden?`),
      table(['Rechnung', 'Regel', 'Beispiel'], ['plus, minus', 'absolute Fehler addieren', r`\((20\pm 0{,}3)-(12\pm 0{,}2)=8\pm 0{,}5\)`], ['mal, geteilt', 'relative Fehler addieren', '1 % und 2 % geben 3 %'], ['hoch n', 'relativer Fehler mal n', 'Kante 1 %, Volumen 3 %']),
      show(r`\Delta(a\pm b)=\Delta a+\Delta b`, L('propagation')),
      warn(r`Auch beim **Abziehen** werden die Fehler zusammengezählt. Die erste Zahl kann zu groß sein und die zweite zu klein, dann wirkt beides in dieselbe Richtung.`),
    ], S('error')),
    sec('mistakes', 'Typische Fehler', [
      wrong(r`\frac{a}{b}\cdot c\approx\text{gerundet}\cdot c`, r`\frac{10}{3}\cdot 60=3{,}3\cdot 60`, r`Links steht 200, rechts 198. Der kleine Fehler von 0,03 wurde mit 60 malgenommen.`, r`\frac{10}{3}\cdot 60=\frac{600}{3}`, undefined, r`\text{erst rechnen, dann runden}`),
      ul(r`Durch den Messwert statt durch den wahren Wert teilen.`, r`Beim Abziehen auch die Fehler abziehen.`, r`Bei \(V=a^3\) den Fehler der Kante nur einmal zählen.`),
    ]),
  ],
  everyday: [
    life({ icon: '🧾', title: 'Die Restaurantrechnung zu siebt', situation: r`Ihr wart zu siebt essen, die Rechnung macht 185 €. Jemand teilt, rundet auf 26 € und sagt: „Jeder zahlt 26, das passt.“ Am Ende fehlt Geld auf dem Teller, und keiner weiß, warum.`, model: r`Gerundet wurde vor dem Malnehmen. Der Rundungsfehler zählt siebenmal.`, calc: { 'Was zusammenkommt': [r`7\cdot 26`, r`182`], 'Was fehlt': [r`185-182`, r`3`] }, result: r`Es fehlen **3 €**. Vom Trinkgeld ganz zu schweigen.`, insight: r`Rund hier lieber **auf**: Mit 27 € je Person sind es 189 €, und das Trinkgeld ist gleich mit drin. Wer rundet, sollte sich immer fragen, in welche Richtung der Fehler gehen darf.` }),
    life({ icon: '🏃', title: 'Die Laufuhr und der Halbmarathon', situation: r`Deine Uhr zeigt nach dem Halbmarathon 21,4 km. Die Strecke ist amtlich mit 21,0975 km vermessen. Du ärgerst dich: Geht die Uhr falsch, und um wie viel zu schnell zeigt sie dein Tempo an?`, model: r`Relativer Fehler: Abweichung geteilt durch die wahre Strecke.`, calc: { 'absolut in km': [r`21{,}4-21{,}0975`, r`0{,}3025`], 'relativ': [r`\frac{0{,}3025}{21{,}0975} # # 0.0143`] }, result: r`Gut **1,4 %** zu viel. Aus angezeigten 5:00 Minuten je Kilometer werden in Wahrheit rund 5:04.`, insight: r`Für eine Uhr ist das völlig normal. Zum Teil liegt es auch an dir: Vermessen wird die kürzeste Linie, du läufst in Kurven oft außen.` }),
    life({ icon: '🎂', title: 'Die Torte in der größeren Form', situation: r`Dein Rezept ist für eine Form mit 26 cm Durchmesser. Du misst deine Form schnell nach und bist dir auf 1 cm nicht sicher. Wie sehr kann die Teigmenge danebenliegen?`, model: r`Die Fläche hängt vom Durchmesser im Quadrat ab. Der relative Fehler zählt also doppelt.`, calc: { 'Fehler beim Durchmesser': [r`\frac{1}{26} # # 0.0385`], 'Fehler bei der Fläche': [r`2\cdot\frac{1}{26} # # 0.0769`] }, result: r`Knapp **8 %**. Bei 1 kg Teig sind das rund 80 g.`, insight: r`Beim Backen macht das nichts. Bei einer Rohrleitung wäre es ernst: Der Durchfluss hängt sogar von der **vierten** Potenz des Durchmessers ab, dort zählt jeder Messfehler viermal.` }),
  ],
  engineering: [
    life({ icon: '🔧', title: 'Passt die Welle in die Bohrung?', situation: r`Eine Bohrung ist mit \(20{,}05\pm 0{,}02\) mm angegeben, die Welle mit \(20{,}00\pm 0{,}02\) mm. Die Fertigung fragt: Kann es passieren, dass eine Welle nicht hineingeht?`, model: r`Spiel ist Bohrung minus Welle. Die Toleranzen werden zusammengezählt.`, calc: { 'Spiel im Mittel': [r`20{,}05-20`, r`0{,}05`], 'Unsicherheit': [r`0{,}02+0{,}02`, r`0{,}04`], 'kleinstes Spiel': [r`0{,}05-0{,}04`, r`0{,}01`] }, result: r`Im schlimmsten Fall bleiben **0,01 mm** Spiel. Es passt immer, aber knapp.`, insight: r`Hätte jemand die Toleranzen voneinander abgezogen, käme „immer genau 0,05 mm“ heraus. Mit so einer Rechnung klemmt irgendwann ein Teil der Lieferung.` }),
    life({ icon: '🛰️', title: 'Ein Zehntel, hundert Stunden lang', situation: r`1991 zählte der Rechner einer Abwehrrakete die Zeit in Zehntelsekunden. Ein Zehntel war dort auf 24 Dualstellen gekürzt, der Fehler betrug rund 0,000000095 je Zählschritt. Das klingt nach nichts. Der Rechner lief aber schon 100 Stunden ohne Neustart. Wie falsch ging die Uhr?`, model: r`Zehn Schritte je Sekunde, 3600 Sekunden je Stunde, 100 Stunden. Jeder Schritt bringt denselben kleinen Fehler.`, calc: { 'Zählschritte': [r`100\cdot 3600\cdot 10`, r`3600000`], 'Fehler in Sekunden': [r`3600000\cdot 0{,}000000095`, r`0{,}342`] }, result: r`Die Uhr ging gut **ein Drittel einer Sekunde** falsch.`, insight: r`Ein angreifendes Geschoss fliegt in dieser Zeit mehr als einen halben Kilometer. Die Abwehr suchte an der falschen Stelle, und Menschen starben. Seither ist dieser Fall ein Lehrbeispiel dafür, dass viele winzige Fehler in dieselbe Richtung einen großen ergeben.` }),
    life({ icon: '🔥', title: 'Welches Messgerät lohnt sich?', situation: r`Die Leistung eines Heizdrahts ist \(P=\frac{U^2}{R}\). Du misst die Spannung auf 1 % und den Widerstand auf 2 % genau. Das Labor hat Geld für **ein** besseres Gerät mit 0,5 %. Welches soll es kaufen?`, model: r`Die Spannung zählt doppelt, der Widerstand einfach.`, calc: { 'jetzt in %': [r`2\cdot 1+2`, r`4`], 'besseres Voltmeter in %': [r`2\cdot 0{,}5+2`, r`3`], 'besseres Ohmmeter in %': [r`2\cdot 1+0{,}5`, r`2{,}5`] }, result: r`Das bessere **Ohmmeter**: Der Fehler sinkt von 4 % auf 2,5 %.`, insight: r`Aus dem Bauch heraus hätte man wegen des Quadrats vielleicht das Voltmeter gekauft. Es kommt aber darauf an, welcher Anteil am Ende am größten ist.` }),
  ],
  practice: [
    faded('Eine Zeile fehlt', r`Gemessen sind 245 g statt 250 g. Wie groß ist der relative Fehler?`, 1, [r`\frac{|245-250|}{250}`, r`\frac{5}{250}`, r`0{,}02`]),
    faded('Zwei Zeilen fehlen', r`Rechne \(\frac{20}{3}\cdot 45\) ohne Zwischenrunden.`, 2, [r`\frac{20}{3}\cdot 45`, r`\frac{900}{3}`, r`300`]),
    faded('Zwei Zeilen fehlen', r`Bei \(I=\frac{bh^3}{12}\) kennst du b auf 1 % und h auf 0,5 %. Wie groß ist der Fehler von I in Prozent?`, 2, [r`1+3\cdot 0{,}5`, r`1+1{,}5`, r`2{,}5`]),
  ],
  quiz: quiz(
    [r`Welche Zahl speichert ein Computer genau?`, r`0{,}25`, '', r`? 0,25 / 0,3 / 0,1`],
    [r`Du misst 98 statt 100. Wie groß ist der relative Fehler in Prozent?`, r`2`, r`\frac{|98-100|}{100}\cdot 100=2`, r`2`],
    [r`\((50\pm 0{,}4)-(30\pm 0{,}1)\): Wie groß ist der Fehler?`, r`0{,}5`, r`0{,}4+0{,}1=0{,}5`, r`0{,}5`],
    [r`Der Durchmesser ist auf 3 % genau. Wie viel Prozent sind es bei der Kreisfläche?`, r`6`, r`2\cdot 3=6`, r`6`],
    [r`Wann rundest du?`, r`\text{ganz am Ende}`, '', r`? ganz am Ende / nach jedem Schritt / nie`],
  ),
  summary: [
    box(r`\text{relativ}=\frac{\text{absolut}}{\text{wahrer Wert}}`, r`\text{plus, minus: absolute Fehler addieren}`, r`\text{mal, geteilt: relative Fehler addieren}`),
    ol('Nur Brüche mit Zweierpotenz im Nenner sind im Computer genau.', 'Erst am Ende runden.', 'Fast gleiche Zahlen nicht voneinander abziehen, lieber umformen.', 'Hochzahl n heißt: Fehler n-mal zählen.'),
  ],
});

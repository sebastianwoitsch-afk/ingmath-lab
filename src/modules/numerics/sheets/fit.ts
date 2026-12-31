/** Themenkarte: Ausgleichsgerade und Ausgleichskurven. */
import { analogy, box, faded, h, life, ol, p, quiz, sec, sheet, show, steps, table, tip, ul, warn, wrong } from '@core/knowledge/sheet-build';
import { NU, nuLaw as L, nuSkill as S } from '../ids';

const r = String.raw;

export const FIT_SHEET = sheet({
  id: 'nu/fit',
  moduleId: NU,
  title: 'Die beste Gerade',
  icon: '🎯',
  minutes: 15,
  skills: [S('line-fit'), S('curve-fit')],
  lead: r`Vier Messpunkte liegen **fast** auf einer Geraden. Welche passt am besten? Nach Augenmaß zeichnet jeder eine andere. Diese Karte zeigt dir, wie du die eine Gerade ausrechnest, über die sich keiner mehr streiten kann. Und was du machst, wenn die Punkte in einem Bogen liegen.`,
  sections: [
    sec('idea', 'Worum geht es?', [
      analogy(
        'Der Stab an den Gummibändern',
        r`Schlag für jeden Messpunkt einen Nagel in ein Brett. Leg einen langen, steifen Stab dazu und verbinde ihn an jedem Nagel mit einem **Gummiband**, das nur nach oben und unten zieht. Jetzt lass los. Der Stab wackelt kurz und bleibt dann genau dort liegen, wo sich alle Bänder einig sind. Ein Nagel, der weit weg ist, zieht besonders kräftig: Doppelter Abstand spannt das Band doppelt und speichert viermal so viel Kraftarbeit. Darum zählen bei der besten Geraden die **Quadrate** der Abstände.`,
        [
          ['Nägel', 'Messpunkte'],
          ['steifer Stab', 'Ausgleichsgerade'],
          ['Länge eines Gummibands', 'Abstand vom Messpunkt zur Geraden'],
          ['gespeicherte Spannung', 'Abstand zum Quadrat'],
        ],
        r`Ein einziger grober Messfehler zieht sehr stark und kann den ganzen Stab schief ziehen. Schau dir weit entfernte Punkte deshalb erst einmal an, bevor du rechnest.`,
      ),
      p(r`**Das musst du schon können:** Geradengleichung \(y=mx+b\), siehe [[fn/linear-quadratic|Geraden und Parabeln]], und für den zweiten Teil Logarithmen, siehe [[pr/logarithm|Logarithmus]].`),
    ]),
    sec('line', 'In fünf Schritten zur besten Geraden', [
      p(r`Gemessen sind (1 | 2), (2 | 4), (3 | 3), (4 | 5). Du brauchst vier **Mittelwerte**. Der Strich über dem Buchstaben heißt „Mittelwert von“.`),
      table(['x', 'y', r`\(x\cdot y\)`, r`\(x^2\)`], ['1', '2', '2', '1'], ['2', '4', '8', '4'], ['3', '3', '9', '9'], ['4', '5', '20', '16'], ['**2,5**', '**3,5**', '**9,75**', '**7,5**']),
      p(r`In der letzten Zeile stehen die Mittelwerte. Damit hast du alles beisammen:`),
      steps('Steigung', [r`\frac{9{,}75-2{,}5\cdot 3{,}5}{7{,}5-2{,}5^2}`, r`\frac{1}{1{,}25}`, r`0{,}8`]),
      steps('Achsenabschnitt', [r`3{,}5-0{,}8\cdot 2{,}5 # Gerade geht durch den Schwerpunkt`, r`1{,}5`]),
      show(r`m=\frac{\overline{xy}-\bar{x}\cdot\bar{y}}{\overline{x^2}-\bar{x}^2},\quad b=\bar{y}-m\cdot\bar{x}`, L('line-fit')),
      p(r`Die beste Gerade heißt \(y=0{,}8x+1{,}5\). Sie trifft **keinen einzigen** Punkt genau. Das ist in Ordnung, denn jede Messung hat ihren kleinen Fehler.`),
      h('Woran erkennst du „am besten“?'),
      p(r`Rechne zu jedem Punkt den Abstand nach oben oder unten, quadrier ihn und zähl zusammen. Bei unserer Geraden sagt die Rechnung 2,3 und 3,1 und 3,9 und 4,7 voraus.`),
      steps('Summe der Quadrate', [r`(2-2{,}3)^2+(4-3{,}1)^2+(3-3{,}9)^2+(5-4{,}7)^2`, r`0{,}09+0{,}81+0{,}81+0{,}09`, r`1{,}8`]),
      p(r`Jede andere Gerade kommt auf mehr als 1,8. Probier es im Lab „Die beste Gerade“ aus.`),
      tip(r`Der fx-87DE X kann das im Menü **Statistik** allein. Von Hand rechnest du es für die Klausur und um zu verstehen, was die Zahlen bedeuten.`),
    ], S('line-fit')),
    sec('curve', 'Wenn die Punkte einen Bogen machen', [
      p(r`Kaffee kühlt ab, Bakterien vermehren sich, Bremswege wachsen. Solche Punkte liegen nie auf einer Geraden. Der Trick: **Rechne die Werte um**, bis sie es tun.`),
      steps(r`Aus \(y=5e^{2x}\) wird eine Gerade`, [r`\ln(5\cdot e^{2x}) # Logarithmus auf y`, r`\ln 5+\ln(e^{2x}) # aus mal wird plus`, r`\ln 5+2x # Steigung 2, Achsenabschnitt ln 5`]),
      show(r`y=a\cdot e^{bx}\;\Rightarrow\;\ln y=\ln a+b\cdot x`, L('log-fit')),
      table(['Vermutung', 'Auftragen', 'Steigung', 'Achsenabschnitt'], [r`\(y=a\cdot e^{bx}\)`, 'ln y gegen x', r`\(b\)`, r`\(\ln a\)`], [r`\(y=a\cdot x^b\)`, 'ln y gegen ln x', r`\(b\)`, r`\(\ln a\)`], [r`\(y=a+b\cdot x^2\)`, 'y gegen x²', r`\(b\)`, r`\(a\)`], [r`\(y=a+\frac{b}{x}\)`, 'y gegen 1 durch x', r`\(b\)`, r`\(a\)`]),
      p(r`Danach machst du genau dasselbe wie oben: Ausgleichsgerade durch die umgerechneten Punkte.`),
      warn(r`Vergiss nicht, **zurückzurechnen**. Sagt die Gerade Achsenabschnitt 0,7, dann ist das \(\ln a\), also \(a=e^{0{,}7}\approx 2{,}01\).`),
    ], S('curve-fit')),
    sec('mistakes', 'Typische Fehler', [
      wrong(r`\overline{x^2}=\bar{x}^2`, r`\frac{1^2+3^2}{2}=\left(\frac{1+3}{2}\right)^2`, r`Links steht 5, rechts 4. Erst quadrieren und dann mitteln ist etwas anderes als umgekehrt. Der Unterschied sagt, wie weit die Werte auseinanderliegen.`, r`\frac{1^2+3^2}{2}-\left(\frac{1+3}{2}\right)^2=1`, undefined, r`\overline{x^2}-\bar{x}^2=\text{Streuung}`),
      ul('Die Gerade einfach durch den ersten und den letzten Punkt legen. Dann waren alle Messungen dazwischen umsonst.', r`\(\ln a\) mit a verwechseln.`, 'Mit der Geraden weit über die Messwerte hinaus vorhersagen.'),
    ]),
  ],
  everyday: [
    life({ icon: '☕', title: 'Wie viel kostet ein Kaffee mehr?', situation: r`Du schreibst eine Woche lang auf, wie viele Kaffees du kaufst und was am Abend im Geldbeutel fehlt: 1 Kaffee 5 €, 2 Kaffees 9 €, 3 Kaffees 10 €, 4 Kaffees 14 €. Dazwischen kaufst du auch mal eine Breze. Was kostet ein Kaffee **im Schnitt**, und was gibst du sonst noch aus?`, model: r`Mittelwerte: x 2,5, y 9,5, x · y ist \(\frac{5+18+30+56}{4}=27{,}25\), x² ist 7,5.`, calc: { 'Steigung': [r`\frac{27{,}25-2{,}5\cdot 9{,}5}{7{,}5-2{,}5^2}`, r`\frac{3{,}5}{1{,}25}`, r`2{,}8`], 'Achsenabschnitt': [r`9{,}5-2{,}8\cdot 2{,}5`, r`2{,}5`] }, result: r`Rund **2,80 € je Kaffee** und etwa 2,50 € für alles andere.`, insight: r`Die Steigung ist der Preis je Stück, der Achsenabschnitt der feste Rest. Genauso trennt eine Firma ihre Kosten in „je Stück“ und „fest“.` }),
    life({ icon: '🏡', title: 'Heizkosten und Wetter', situation: r`Du willst wissen, wie viel Gas ein Grad kälteres Wetter kostet. An vier Tagen liest du ab: bei 0 °C 30 m³, bei 4 °C 24 m³, bei 8 °C 17 m³, bei 12 °C 9 m³.`, model: r`Mittelwerte: x 6, y 20, x · y ist \(\frac{0+96+136+108}{4}=85\), x² ist 56.`, calc: { 'Steigung': [r`\frac{85-6\cdot 20}{56-6^2}`, r`\frac{-35}{20}`, r`-1{,}75`], 'Achsenabschnitt': [r`20+1{,}75\cdot 6`, r`30{,}5`] }, result: r`Jedes Grad kälter kostet **1,75 m³** Gas am Tag.`, insight: r`Rechnest du aus, wo die Gerade 0 erreicht, bekommst du \(30{,}5:1{,}75\), rund 17 °C. Ab da braucht das Haus keine Heizung mehr. Weiter darf man die Gerade nicht verlängern, negatives Gas gibt es nicht.` }),
    life({ icon: '🦠', title: 'Der Sauerteig wächst', situation: r`Dein Sauerteig ist nach 0 Stunden 2 cm hoch und nach 3 Stunden 6 cm. Er wächst immer um denselben Faktor. Wann erreicht er den Rand des Glases bei 12 cm?`, model: r`\(y=2\cdot e^{bt}\). Mit dem Logarithmus wird b zur Steigung einer Geraden.`, calc: { 'b': [r`\frac{\ln 6-\ln 2}{3}`, r`\frac{\ln 3}{3} # # 0.366`], 'Zeit bis 12 cm': [r`\frac{\ln 12-\ln 2}{\frac{\ln 3}{3}} # # 4.89`] }, result: r`Nach knapp **5 Stunden**. Stell rechtzeitig einen Teller darunter.`, insight: r`Mit einer Geraden durch die beiden Messungen wärst du auf 7,5 Stunden gekommen, und der Teig läge längst auf der Arbeitsplatte.` }),
  ],
  engineering: [
    life({ icon: '🔩', title: 'Federhärte aus fünf Gewichten', situation: r`Du hängst Gewichte an eine Feder und misst: 1 cm bei 21 N, 2 cm bei 39 N, 3 cm bei 62 N. Ohne Last ist die Feder nicht gedehnt, die Gerade geht also durch den Nullpunkt. Wie hart ist die Feder?`, model: r`Beste Gerade durch den Nullpunkt: \(k=\frac{\sum xy}{\sum x^2}\).`, calc: [r`\frac{1\cdot 21+2\cdot 39+3\cdot 62}{1^2+2^2+3^2}`, r`\frac{285}{14} # # 20.36`], result: r`Rund **20,4 N je cm**.`, insight: r`Der einfache Mittelwert aus 21, 19,5 und 20,67 ergibt 20,39 und liegt hier nah dabei. Die Formel traut aber den großen Auslenkungen mehr, und das zu Recht: Dort fällt ein Ablesefehler von einem Millimeter weniger ins Gewicht.` }),
    life({ icon: '🌡️', title: 'Einen Temperaturfühler kalibrieren', situation: r`Ein Fühler liefert bei 0 °C 0,1 Volt, bei 50 °C 1,2 Volt und bei 100 °C 2,0 Volt. Die Steuerung braucht eine Umrechnung. Wie heißt die Kennlinie?`, model: r`Mittelwerte: x 50, y 1,1, x · y ist \(\frac{0+60+200}{3}\), x² ist \(\frac{12500}{3}\).`, calc: { 'Steigung in V je Grad': [r`\frac{\frac{260}{3}-50\cdot 1{,}1}{\frac{12500}{3}-50^2}`, r`\frac{95}{5000}`, r`0{,}019`], 'Achsenabschnitt in V': [r`1{,}1-0{,}019\cdot 50`, r`0{,}15`] }, result: r`Spannung = **0,019** · Temperatur + **0,15**.`, insight: r`Rückwärts gerechnet zeigt die Steuerung bei 1,2 V rund 55 °C statt 50. Ist das zu ungenau, brauchst du mehr Messpunkte oder eine Kurve statt einer Geraden.` }),
    life({ icon: '🚗', title: 'Welches Gesetz steckt im Luftwiderstand?', situation: r`Im Windkanal misst du bei 10 m/s eine Kraft von 40 N und bei 20 m/s 160 N. Du vermutest \(F=a\cdot v^b\). Welche Hochzahl steckt dahinter?`, model: r`Beide Achsen logarithmieren. Die Steigung ist b.`, calc: { 'Hochzahl': [r`\frac{\ln 160-\ln 40}{\ln 20-\ln 10}`, r`\frac{\ln 4}{\ln 2}`, r`2`], 'Vorzahl': [r`\frac{40}{10^2}`, r`0{,}4`] }, result: r`\(F=0{,}4\cdot v^2\): doppeltes Tempo, **vierfache** Kraft.`, insight: r`So finden Ingenieure Gesetze, die in keinem Buch stehen. Kommt keine ganze Zahl heraus, etwa 1,8, ist das auch in Ordnung. Dann wirken mehrere Dinge zusammen.` }),
  ],
  practice: [
    faded('Eine Zeile fehlt', r`Mittelwerte: x 3, y 10, x · y 34, x² 11. Wie groß ist die Steigung?`, 1, [r`\frac{34-3\cdot 10}{11-3^2}`, r`\frac{4}{2}`, r`2`]),
    faded('Zwei Zeilen fehlen', r`Punkte (0 | 1), (1 | 3), (2 | 4), (3 | 8). Wie groß ist die Steigung? Die Mittelwerte sind 1,5, 4, 8,75 und 3,5.`, 2, [r`\frac{8{,}75-1{,}5\cdot 4}{3{,}5-1{,}5^2}`, r`\frac{2{,}75}{1{,}25}`, r`2{,}2`]),
    faded('Zwei Zeilen fehlen', r`\(y=a\cdot e^{bx}\) geht durch (0 | 3) und (2 | 12). Wie groß ist b?`, 2, [r`\frac{\ln 12-\ln 3}{2}`, r`\frac{\ln 4}{2}`, r`\ln 2`]),
  ],
  quiz: quiz(
    [r`Durch welchen Punkt geht jede Ausgleichsgerade?`, r`\text{Schwerpunkt}`, '', r`? Schwerpunkt / Nullpunkt / erster Punkt`],
    [r`Die x-Werte sind 1, 2 und 6. Wie groß ist \(\bar{x}\)?`, r`3`, r`\frac{1+2+6}{3}=3`, r`3`],
    [r`\(\bar{x}=2\), \(\bar{y}=9\), Steigung 3. Wie groß ist b?`, r`3`, r`9-3\cdot 2=3`, r`3`],
    [r`Punkt (2 | 7), Gerade \(y=2x+1\). Wie groß ist der quadrierte Abstand?`, r`4`, r`(7-5)^2=4`, r`4`],
    [r`Werte wachsen je Schritt um 10 %. Was trägst du auf?`, r`\ln y\text{ gegen }x`, '', r`? ln y gegen x / y gegen x² / y gegen 1 durch x`],
  ),
  summary: [
    box(r`m=\frac{\overline{xy}-\bar{x}\cdot\bar{y}}{\overline{x^2}-\bar{x}^2}`, r`b=\bar{y}-m\cdot\bar{x}`, r`\ln y=\ln a+b\cdot x`),
    ol('Punkte zeichnen: Gerade, Bogen oder ein Ausreißer?', 'Vier Mittelwerte ausrechnen.', 'Steigung, dann Achsenabschnitt.', 'Bei Bögen vorher logarithmieren und am Ende zurückrechnen.'),
  ],
});

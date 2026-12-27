/** Themenkarte Differenzierbarkeit: Knick, Sprung, glatter Übergang. */
import { analogy, box, faded, h, life, ol, p, quiz, sec, sheet, show, steps, table, tip, ul, warn, wrong } from '@core/knowledge/sheet-build';
import { DF, dfLaw as L, dfSkill as S } from '../ids';

const r = String.raw;

export const SMOOTH_SHEET = sheet({
  id: 'df/smooth',
  moduleId: DF,
  title: 'Glatt, Knick oder Sprung?',
  icon: '🛤️',
  minutes: 11,
  skills: [S('smooth')],
  lead: r`Nicht jede Kurve hat an jeder Stelle eine Steigung. An einer Ecke weiß man nicht, welche gelten soll. Hier lernst du, solche Stellen zu erkennen, und wie du zwei Kurvenstücke so verbindest, dass keine Ecke entsteht.`,
  sections: [
    sec('idea', 'Worum geht es?', [
      analogy(
        'Die Holzeisenbahn',
        r`Ein Kind baut Schienen auf. Liegen zwei Schienen auf verschiedener Höhe, stürzt der Zug ab: Das ist ein **Sprung**. Liegen sie gleich hoch, stoßen aber in einem Winkel aneinander, holpert der Zug und kippt vielleicht: Das ist ein **Knick**. Erst wenn beide Schienen gleich hoch liegen **und** in dieselbe Richtung zeigen, rollt der Zug ruhig darüber.`,
        [
          ['gleiche Höhe', 'stetig'],
          ['gleiche Höhe und gleiche Richtung', 'differenzierbar'],
          ['Schienen auf verschiedener Höhe', 'Sprung'],
          ['Winkel zwischen den Schienen', 'Knick'],
        ],
        r`Ein echter Zug merkt auch, wenn auf eine gerade Schiene plötzlich eine enge Kurve folgt. Dafür müsste man zusätzlich die Krümmung vergleichen.`,
      ),
      p(r`**Das musst du schon können:** was eine Tangente ist, siehe [[df/tangent|Tangente und Normale]].`),
    ]),
    sec('abs', 'Der Betrag hat einen Knick', [
      p(r`Das einfachste Beispiel ist \(|x|\). Rechts von 0 ist das einfach x, links ist es −x. Schau dir die Steigung von der Stelle 0 aus an, einmal ein kleines Stück nach rechts, einmal nach links:`),
      steps('nach rechts', [r`\frac{|0{,}1|-|0|}{0{,}1}`, r`\frac{0{,}1}{0{,}1}`, r`1`]),
      steps('nach links', [r`\frac{|-0{,}1|-|0|}{-0{,}1}`, r`\frac{0{,}1}{-0{,}1}`, r`-1`]),
      p(r`Rechts 1, links −1. Auch wenn du noch so nah herangehst, bleibt es dabei. Eine gemeinsame Steigung gibt es nicht, also hat \(|x|\) bei 0 **keine Ableitung**. Die Kurve hat trotzdem keinen Sprung: Du kannst sie zeichnen, ohne den Stift abzusetzen.`),
      show(r`\text{differenzierbar}\Rightarrow\text{stetig}`, L('smooth')),
      warn(r`Der Pfeil gilt nur in dieser Richtung. Stetig heißt noch lange nicht differenzierbar.`),
    ], S('smooth')),
    sec('check', 'So prüfst du eine Nahtstelle', [
      ol('**Höhe:** Setz die Stelle links und rechts ein. Verschieden? Dann ist es ein Sprung, und du bist fertig.', '**Steigung:** Leite beide Stücke ab und setz die Stelle ein. Verschieden? Dann ist es ein Knick.', 'Beides gleich? Dann ist der Übergang **glatt**.'),
      p(r`Beispiel: links \(x^2\), rechts \(4x-4\), Nahtstelle bei 2.`),
      table(['', 'links', 'rechts', 'gleich?'], ['Höhe', r`\(2^2=4\)`, r`\(4\cdot 2-4=4\)`, 'ja'], ['Steigung', r`\(2\cdot 2=4\)`, '4', 'ja']),
      p(r`Glatt. Mit \(x+2\) auf der rechten Seite wäre die Höhe auch 4, die Steigung aber nur 1. Das gäbe einen Knick.`),
    ], S('smooth')),
    sec('join', 'Einen glatten Übergang bauen', [
      p(r`Jetzt andersherum. Links läuft \(x^2+1\) bis \(x=3\). Danach soll es als Gerade \(mx+b\) weitergehen, ohne Sprung und ohne Knick. Du hast zwei Unbekannte und zwei Bedingungen.`),
      p(r`**Steigung:** Links ist sie \(2\cdot 3=6\), also \(m=6\). **Höhe:** Links ist sie \(3^2+1=10\). Rechts muss also auch 10 herauskommen:`),
      steps('Höhe gleich', [r`6\cdot 3+b=10`, r`18+b=10`, r`b=-8`]),
      p(r`Die Gerade heißt \(6x-8\). Das ist nichts anderes als die Tangente an der Nahtstelle.`),
      tip(r`Fang immer mit der Steigung an. In ihrer Gleichung kommt b nicht vor, sie ist daher einfacher.`),
      h('Andere Stellen ohne Ableitung'),
      ul(r`Spitzen, etwa bei \(\sqrt{|x|}\): Die Kurve wird von beiden Seiten immer steiler.`, r`Senkrechte Stellen, etwa \(\sqrt{x}\) bei 0: Die Steigung wäre unendlich groß.`, r`Lücken und Sprünge.`),
    ], S('smooth')),
    sec('mistakes', 'Typische Fehler', [
      wrong(r`\text{stetig}\Rightarrow\text{differenzierbar}`, r`\frac{|-0{,}1|}{-0{,}1}=1`, r`Der Betrag von x ist bei 0 stetig. Rechts ist die Steigung 1, links −1.`, r`\frac{|-0{,}1|}{-0{,}1}=-1`, undefined, r`\text{differenzierbar}\Rightarrow\text{stetig}`),
      ul(r`Nur die Steigungen vergleichen. Zwei parallele Geraden haben dieselbe Steigung, dazwischen kann trotzdem ein Sprung sein.`, r`Die Nahtstelle in nur eines der beiden Stücke einsetzen.`),
    ]),
  ],
  everyday: [
    life({ icon: '💡', title: 'Der Stromtarif mit Stufe', situation: r`Ein Stromtarif kostet bis 100 kWh im Monat 40 Cent je kWh. Jede weitere kWh kostet nur noch 30 Cent. Jemand behauptet: „Bei 100 kWh springt der Preis, da lohnt es sich, eine Lampe brennen zu lassen, um in den billigen Bereich zu kommen.“ Stimmt das?`, model: r`Prüf die Nahtstelle: Höhe (Gesamtpreis) und Steigung (Preis je kWh) links und rechts.`, calc: { 'Preis bei 100 kWh in Euro': [r`0{,}4\cdot 100`, r`40`], 'Preis bei 110 kWh in Euro': [r`40+0{,}3\cdot 10`, r`43`] }, result: r`Es gibt **keinen Sprung, nur einen Knick**. Mehr Verbrauch kostet immer mehr, eben nur langsamer.`, insight: r`Mit einem Sprung nach unten wäre es anders: Bei manchen Mengenrabatten gilt der billigere Preis für die ganze Menge. Dann kann es wirklich sein, dass 101 Stück weniger kosten als 100.` }),
    life({ icon: '⚽', title: 'Der Ball an der Wand', situation: r`Ein Ball rollt mit 3 Metern je Sekunde auf eine Wand zu, prallt nach 2 Sekunden ab und rollt mit 2 Metern je Sekunde zurück. Du zeichnest seinen Abstand zur Wand über der Zeit. Wie sieht die Kurve bei 2 Sekunden aus?`, model: r`Der Abstand sinkt mit 3 je Sekunde und steigt danach mit 2 je Sekunde. Am Anfang war der Ball \(3\cdot 2=6\) Meter weg.`, calc: { 'Höhe links bei 2 s': [r`6-3\cdot 2`, r`0`], 'Höhe rechts bei 2 s': [r`2\cdot(2-2)`, r`0`] }, result: r`Die Höhen passen zusammen, die Steigungen −3 und 2 nicht: Die Kurve hat einen **Knick**.`, insight: r`Ein Knick in der Wegkurve heißt, dass sich das Tempo schlagartig ändert. Genau das ist ein Stoß. In Wirklichkeit drückt sich der Ball ein paar Millisekunden lang ein, und unter der Lupe wäre der Knick rund.` }),
    life({ icon: '📊', title: 'Steuersatz und Steuer', situation: r`„Wenn ich mehr verdiene, rutsche ich in eine höhere Steuerstufe und habe am Ende weniger.“ Das hört man oft. In einem vereinfachten Land zahlst du auf die ersten 1000 € im Monat nichts und auf alles darüber 20 %. Was passiert, wenn dein Lohn von 1000 € auf 1100 € steigt?`, model: r`Links von 1000 ist die Steuer 0. Rechts ist sie 20 % **von dem, was darüber liegt**.`, calc: { 'Steuer bei 1100 €': [r`0{,}2\cdot(1100-1000)`, r`20`], 'Es bleibt': [r`1100-20`, r`1080`] }, result: r`Du hast **80 € mehr** als vorher. Die Steuer hat bei 1000 € einen Knick, keinen Sprung.`, insight: r`Solange ein Tarif nur Knicke hat, lohnt sich jeder verdiente Euro. Der echte Tarif in Deutschland ist im mittleren Bereich sogar glatt: Der Satz steigt dort ganz allmählich.` }),
  ],
  engineering: [
    life({ icon: '🛣️', title: 'Auffahrt auf eine Brücke', situation: r`Eine Rampe folgt bis 10 Meter der Form \(0{,}02x^2\), dann beginnt die gerade Brückenauffahrt. Bei einem Knick würden Autos aufsetzen. Welche Steigung muss die Gerade haben, und wie hoch beginnt sie?`, model: r`Glatter Übergang: gleiche Höhe und gleiche Steigung bei 10. Die Ableitung der Rampe ist \(0{,}04x\).`, calc: { 'Höhe': [r`0{,}02\cdot 10^2`, r`2`], 'Steigung': [r`0{,}04\cdot 10`, r`0{,}4`], 'Abschnitt b': [r`2-0{,}4\cdot 10`, r`-2`] }, result: r`Die Gerade ist \(0{,}4x-2\): Sie beginnt auf **2 Metern** Höhe und steigt mit 40 %.`, insight: r`40 % sind für Autos viel zu steil, üblich sind höchstens 15 %. Der Übergang wäre zwar glatt, aber die Rampe muss früher enden: Bei 15 % ist \(0{,}04x=0{,}15\), also schon nach 3,75 Metern.` }),
    life({ icon: '🤖', title: 'Der Ruck im Roboterarm', situation: r`Ein Greifarm fährt laut Programm 1 Sekunde lang nach der Formel \(5t^2\) Zentimeter an und dann gleichmäßig mit 8 Zentimetern je Sekunde weiter. Bei jedem Hub gibt es einen Schlag, und die Lager gehen kaputt. Was stimmt nicht?`, model: r`Vergleiche das Tempo an der Nahtstelle t = 1. Links ist es die Ableitung \(10t\).`, calc: { 'Tempo links': [r`10\cdot 1`, r`10`], 'Tempo rechts': [r`8`], 'Unterschied': [r`8-10`, r`-2`] }, result: r`Das Tempo fällt schlagartig von **10 auf 8**. Der Weg hat dort einen Knick.`, insight: r`Abhilfe: gleichmäßig mit 10 weiterfahren oder die Anfahrt nach 0,8 Sekunden beenden, denn \(10\cdot 0{,}8=8\). Bei sehr schnellen Maschinen achtet man sogar darauf, dass auch die Beschleunigung nicht springt.` }),
    life({ icon: '🔌', title: 'Gleichrichter im Netzteil', situation: r`Ein Gleichrichter klappt die negativen Hälften einer Wechselspannung nach oben. Aus \(\sin x\) wird \(|\sin x|\). Auf dem Bildschirm sieht man unten Spitzen, und genau diese Spitzen stören im Radio nebenan. Wie groß ist dort der Steigungssprung?`, model: r`Bei \(x=\pi\) hat der Sinus die Steigung \(\cos\pi\). Links vom Umklappen gilt sie, rechts gilt das Gegenteil.`, calc: { 'links': [r`\cos(\pi)`, r`-1`], 'rechts': [r`-\cos(\pi)`, r`1`], 'Sprung der Steigung': [r`1-(-1)`, r`2`] }, result: r`Die Steigung springt von **−1 auf 1**. An jeder Spitze ist die Spannung stetig, aber nicht differenzierbar.`, insight: r`Knicke enthalten sehr hohe Frequenzen, das ist die Störung im Radio. Ein Kondensator rundet die Spitzen ab. Warum Ecken nach hohen Tönen klingen, erklärt später die Fourierreihe.` }),
  ],
  practice: [
    faded('Eine Zeile fehlt', r`Links \(x^2\) bis 4, rechts \(8x+b\). Welches b passt?`, 1, [r`8\cdot 4+b=16`, r`32+b=16`, r`b=-16`]),
    faded('Zwei Zeilen fehlen', r`Links \(ax^2\) bis 3, rechts eine Gerade mit der Steigung 12. Welches a passt?`, 2, [r`2a\cdot 3=12`, r`6a=12`, r`a=2`]),
    faded('Drei Zeilen fehlen', r`Links \(x^3\) bis 1, rechts \(mx+b\) mit \(m=3\). Welches b passt?`, 3, [r`3\cdot 1+b=1^3`, r`3+b=1`, r`b=1-3`, r`b=-2`]),
  ],
  quiz: quiz(
    [r`Welche Steigung hat \(|x|\) links von 0?`, r`-1`, '', r`-1`],
    [r`Links endet die Kurve auf Höhe 5, rechts beginnt sie auf Höhe 5. Links ist die Steigung 2, rechts 3. Was ist das?`, r`\text{ein Knick}`, '', r`? ein Knick / ein Sprung / ein glatter Übergang`],
    [r`Links \(x^2\) bis 5, rechts \(mx+b\) glatt. Wie groß ist m?`, r`10`, r`2\cdot 5=10`, r`10`],
    [r`Und wie groß ist b dann?`, r`-25`, r`10\cdot 5-25=25`, r`-25`],
    [r`Eine Funktion ist bei 2 differenzierbar. Ist sie dort auch stetig?`, r`\text{ja, immer}`, '', r`? ja, immer / nein / nur bei Polynomen`],
  ),
  summary: [
    box(r`\text{gleiche Höhe: stetig}`, r`\text{gleiche Höhe und Steigung: differenzierbar}`),
    p(r`**Merksatz:** Erst die Höhe, dann die Steigung. Der Stift darf weder abheben noch eine Ecke machen.`),
  ],
});

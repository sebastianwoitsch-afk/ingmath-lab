/** Themenkarte: Komplexe Lösungen quadratischer Gleichungen, Wechselstromzeiger. */
import { analogy, box, faded, h, life, ol, p, quiz, sec, sheet, show, steps, table, tip, ul, warn, wrong } from '@core/knowledge/sheet-build';
import { CX, cxLaw as L, cxSkill as S } from '../ids';

const r = String.raw;

export const QUADRATIC_SHEET = sheet({
  id: 'cx/quadratic',
  moduleId: CX,
  title: 'Wo es schwingt: Wurzel aus Minus',
  icon: '🔌',
  minutes: 14,
  skills: [S('quadratic'), S('phasor')],
  lead: r`Früher hast du bei \(\sqrt{-9}\) „keine Lösung“ hingeschrieben. Das war richtig, solange du nur gewöhnliche Zahlen kanntest. Mit i geht die Rechnung einfach weiter. Und sie hat eine handfeste Bedeutung: Ein Minus unter der Wurzel sagt in der Technik fast immer „**hier schwingt etwas**“.`,
  sections: [
    sec('idea', 'Worum geht es?', [
      analogy(
        'Die Sackgasse mit der Tür',
        r`Du läufst seit Jahren an einer Mauer vorbei. Dort endet die Straße, also drehst du um. Eines Tages zeigt dir jemand eine kleine **Tür** in der Mauer. Dahinter geht der Weg ganz normal weiter, nur in einem anderen Viertel. Das Minus unter der Wurzel war so eine Mauer. Das i ist der Schlüssel. Du musst nichts von dem vergessen, was du kannst: Die pq-Formel ist dieselbe, die Schritte sind dieselben. Nur hörst du nicht mehr auf.`,
        [
          ['die Mauer', r`\(\sqrt{-9}\)`],
          ['der Schlüssel', r`\(i\)`],
          ['hinter der Tür', r`\(3i\)`],
          ['zwei Wege, links und rechts gespiegelt', r`\(-2+3i\) und \(-2-3i\)`],
        ],
        r`Nicht jede Aufgabe will durch die Tür. Fragt jemand nach der Länge eines Zauns, ist „keine reelle Lösung“ weiterhin die richtige Antwort.`,
      ),
      p(r`**Das musst du schon können:** die pq-Formel, siehe [[eq/quadratic|Quadratische Gleichungen]], und den Betrag, siehe [[cx/idea|Die Zahl i]].`),
    ]),
    sec('quadratic', 'Die pq-Formel ohne Sackgasse', [
      steps(r`\(z^2+4z+13=0\)`, [r`z^2+4z+13=0`, r`z=-2\pm\sqrt{4-13} # pq-Formel wie immer`, r`z=-2\pm\sqrt{-9} # hier war früher Schluss`, r`z=-2\pm 3i # √9 ist 3, das i merkt sich das Minus`, r`z=-2+3i\lor z=-2-3i`]),
      show(r`z=-\frac{p}{2}\pm i\cdot\sqrt{q-\left(\frac{p}{2}\right)^2}`, L('quadratic')),
      p(r`Beide Lösungen sind Spiegelbilder, also zueinander konjugiert. Das ist immer so, wenn in der Gleichung nur gewöhnliche Zahlen stehen. Kennst du eine Lösung, kennst du damit auch die andere.`),
      h('Probe mit dem Satz des Vieta'),
      steps('Summe', [r`(-2+3i)+(-2-3i)`, r`-4 # das ist −p`]),
      steps('Produkt', [r`(-2+3i)(-2-3i)`, r`4-9i^2`, r`13 # das ist q`]),
      tip(r`Diese Probe geht ganz ohne Rechner. Für ein Ergebnis \(a\pm bi\) muss \(-2a=p\) und \(a^2+b^2=q\) sein.`),
    ], S('quadratic')),
    sec('phasor', 'Wechselstrom: Widerstände als Zeiger', [
      p(r`Bei Gleichstrom zählst du Widerstände in Reihe einfach zusammen. Bei Wechselstrom gibt es zwei Sorten. Ein **Widerstand** macht warm. Eine **Spule** bremst den Strom, weil sie jede Änderung träge macht. Ein **Kondensator** wirkt genau umgekehrt. Deshalb bekommen sie verschiedene Richtungen:`),
      table(['Bauteil', 'Richtung', 'als Zeiger'], ['Widerstand', 'nach rechts', r`\(R\)`], ['Spule', 'nach oben', r`\(+i\,X_L\)`], ['Kondensator', 'nach unten', r`\(-i\,X_C\)`]),
      steps('3 Ω Widerstand und 4 Ω Spule', [r`|3+4i|`, r`\sqrt{3^2+4^2} # Zeiger stehen senkrecht`, r`5 # Ohm, nicht 7`]),
      show(r`|Z|=\sqrt{R^2+X^2},\quad I=\frac{U}{|Z|}`, L('impedance')),
      p(r`Diese Länge heißt **Scheinwiderstand**. Bei 230 V fließen damit \(230:5=46\) Ampere. Der Winkel sagt, um wie viel der Strom hinterherhinkt. Sein Kosinus heißt **Leistungsfaktor**: So viel vom Strom arbeitet wirklich.`),
      warn(r`In Büchern zur Elektrotechnik heißt i meist **j**, weil i dort schon für den Strom steht. Es ist dieselbe Zahl.`),
    ], S('phasor')),
    sec('mistakes', 'Typische Fehler', [
      wrong(r`\sqrt{-a}=-\sqrt{a}`, r`\sqrt{-9}=-3`, r`Quadrier zur Probe: (−3)² ist +9, nicht −9. Nur (3i)² ergibt −9.`, r`\sqrt{-9}=3i`, undefined, r`\sqrt{-a}=i\sqrt{a}`),
      ul(r`Das i weglassen und mit \(-2\pm 3\) weiterrechnen.`, 'Widerstand und Blindwiderstand einfach zusammenzählen.', 'Spule und Kondensator zusammenzählen. Sie wirken gegeneinander, also abziehen.'),
    ]),
  ],
  everyday: [
    life({ icon: '🏀', title: 'Kommt der Ball so hoch?', situation: r`Du wirfst einen Ball senkrecht nach oben. Seine Höhe ist \(h=10t-5t^2\), in Metern und Sekunden. Der Korb hängt zu hoch: Du möchtest wissen, wann der Ball auf 6 m ist.`, model: r`\(10t-5t^2=6\). Durch −5 teilen: \(t^2-2t+1{,}2=0\).`, calc: [r`t^2-2t+1{,}2=0`, r`t=1\pm\sqrt{1-1{,}2}`, r`t=1\pm\sqrt{-0{,}2}`], result: r`Unter der Wurzel steht ein Minus: Der Ball kommt **nie** auf 6 m.`, insight: r`Hier wäre es Unsinn, mit i weiterzurechnen, denn eine Uhr zeigt keine komplexe Zeit. Aber das Ergebnis verrät etwas: Die 1 ohne i ist genau der Zeitpunkt, an dem der Ball am höchsten ist, nämlich 5 m.` }),
    life({ icon: '🌀', title: 'Der Staubsauger und die Sicherung', situation: r`Ein alter Staubsauger hat 12 Ω Widerstand und seine Motorwicklung dazu 16 Ω Blindwiderstand. Am selben Stromkreis hängt eine Sicherung mit 10 Ampere. Reicht sie bei 230 V?`, model: r`Zeiger \(12+16i\), Länge mit dem Pythagoras, dann Spannung durch Widerstand.`, calc: { 'Scheinwiderstand': [r`\sqrt{12^2+16^2}`, r`20`], 'Strom': [r`\frac{230}{20}`, r`11{,}5`] }, result: r`Es fließen **11,5 A**. Das ist mehr als die 10 A, für die der Stromkreis gedacht ist, also **nein**.`, insight: r`Mit 28 Ω, also einfach zusammengezählt, käme man auf 8,2 A und würde sich sicher fühlen. Der Fehler geht in die gefährliche Richtung.` }),
    life({ icon: '🚲', title: 'Fahrradlicht am Dynamo', situation: r`Ein Dynamo hat innen 3 Ω Widerstand. Bei schneller Fahrt kommen 4 Ω Blindwiderstand dazu, bei doppeltem Tempo sind es 8 Ω. Die Spannung verdoppelt sich dabei auch, von 6 V auf 12 V. Die Lampe hat selbst 9 Ω. Wird das Licht doppelt so hell?`, model: r`Widerstände nach rechts: \(3+9=12\). Erst \(12+4i\), dann \(12+8i\).`, calc: { 'Strom bei Tempo 1': [r`\frac{6}{\sqrt{12^2+4^2}} # # 0.474`], 'Strom bei Tempo 2': [r`\frac{12}{\sqrt{12^2+8^2}} # # 0.832`] }, result: r`Der Strom steigt nur von 0,47 auf **0,83 A**, das ist weniger als doppelt.`, insight: r`Je schneller du fährst, desto mehr bremst die Spule sich selbst. Diese Bremse ist gewollt: Sie verhindert, dass bergab die Lampe durchbrennt.` }),
  ],
  engineering: [
    life({ icon: '🏭', title: 'Der Kondensator, der Strom spart', situation: r`Ein Motor hat \(Z=4+3i\) Ω und hängt an 230 V. Der Betrieb will die Leitung entlasten. Eine Technikerin schlägt vor, einen Kondensator mit \(-3i\) Ω in Reihe zu legen. Was passiert mit dem Strom?`, model: r`Vorher Länge 5. Nachher heben sich \(3i\) und \(-3i\) auf, übrig bleiben 4 Ω.`, calc: { 'vorher': [r`\frac{230}{\sqrt{4^2+3^2}}`, r`46`], 'nachher': [r`\frac{230}{|4+3i-3i|}`, r`57{,}5`] }, result: r`Der Strom **steigt** von 46 auf 57,5 A. In Reihe war das keine gute Idee.`, insight: r`Zum Entlasten schaltet man den Kondensator **neben** den Motor, nicht in Reihe. Dann liefert er den Strom, der nur hin und her pendelt, und die Leitung muss ihn nicht mehr tragen. In Reihe entsteht dagegen Resonanz, und die kann gefährlich hohe Spannungen erzeugen.` }),
    life({ icon: '📻', title: 'Einen Sender herausfiltern', situation: r`Ein Radio stellt sich mit einer Spule und einem Kondensator auf einen Sender ein. Bei der richtigen Frequenz heben sich beide genau auf. Für ein Bastelradio gilt: Spule 600 Ω, Kondensator 600 Ω, Drahtwiderstand 5 Ω. Beim Nachbarsender sind es 660 Ω und 545 Ω. Wie stark wird er unterdrückt?`, model: r`Scheinwiderstände vergleichen: \(5+600i-600i\) gegen \(5+660i-545i\).`, calc: { 'eigener Sender': [r`|5+600i-600i|`, r`5`], 'Nachbarsender': [r`|5+660i-545i|`, r`\sqrt{5^2+115^2} # # 115.1`] }, result: r`Der Nachbar sieht einen rund **23-mal** so großen Widerstand und ist kaum zu hören.`, insight: r`Je kleiner der Drahtwiderstand, desto schärfer trennt das Radio. Darum wickelt man solche Spulen aus dickem Draht.` }),
    life({ icon: '🎯', title: 'Eine Regelung nach Wunsch', situation: r`Ein Kameraarm soll einem Ball folgen. Die Entwicklerin wünscht sich ein bestimmtes Verhalten: zügig abklingen und nur leicht überschwingen. Dafür müssen die Lösungen der Kennlinie \(-4\pm 2i\) sein. Welche Zahlen p und q stellt sie ein?`, model: r`Rückwärts mit Vieta: Summe der Lösungen ist \(-p\), Produkt ist \(q\).`, calc: { 'p': [r`-(-4+2i-4-2i)`, r`8`], 'q': [r`(-4+2i)(-4-2i)`, r`16-4i^2`, r`20`] }, result: r`Sie stellt **p = 8** und **q = 20** ein.`, insight: r`Das nennt man Polvorgabe, und so werden Drohnen, Festplattenarme und Tempomaten eingestellt. Der Realteil bestimmt, wie schnell Ruhe einkehrt, die Zahl vor dem i, wie sehr es wackelt.` }),
  ],
  practice: [
    faded('Eine Zeile fehlt', r`Löse \(z^2+49=0\).`, 1, [r`z^2+49=0`, r`z=\pm\sqrt{-49}`, r`z=7i\lor z=-7i`]),
    faded('Zwei Zeilen fehlen', r`Löse \(z^2-6z+10=0\).`, 2, [r`z^2-6z+10=0`, r`z=3\pm\sqrt{9-10}`, r`z=3\pm i`, r`z=3+i\lor z=3-i`]),
    faded('Vier Zeilen fehlen', r`Löse \(2z^2+4z+20=0\).`, 4, [r`2z^2+4z+20=0`, r`z^2+2z+10=0`, r`z=-1\pm\sqrt{1-10}`, r`z=-1\pm 3i`, r`z=-1+3i\lor z=-1-3i`]),
  ],
  quiz: quiz(
    [r`\(\sqrt{-25}\) ist …`, r`5i`, r`\sqrt{-25}=5i`, r`5i`],
    [r`Eine Lösung ist \(4+i\). Wie heißt die andere? (Gleichung ohne i)`, r`4-i`, '', r`4-i`],
    [r`Was sagt ein Minus unter der Wurzel in der Technik?`, r`\text{Es schwingt.}`, '', r`? Es schwingt. / Es ist kaputt. / Es steht still.`],
    [r`6 Ω Widerstand und 8 Ω Blindwiderstand: Scheinwiderstand in Ω?`, r`10`, r`\sqrt{6^2+8^2}=10`, r`10`],
    [r`Spule \(+9i\), Kondensator \(-9i\), Widerstand 4 Ω. Wie groß ist \(|Z|\)?`, r`4`, r`|4+9i-9i|=4`, r`4`],
  ),
  summary: [
    box(r`\sqrt{-9}=3i`, r`z=-\frac{p}{2}\pm i\sqrt{q-\left(\frac{p}{2}\right)^2}`, r`|Z|=\sqrt{R^2+X^2}`),
    ol('pq-Formel wie immer.', 'Minus unter der Wurzel: i davor, Wurzel aus der positiven Zahl.', 'Wechselstrom: Widerstand nach rechts, Spule nach oben, Kondensator nach unten, dann Pythagoras.'),
  ],
});

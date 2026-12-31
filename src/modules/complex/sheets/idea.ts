/** Themenkarte: Die Zahl i, Teilen, Zahlenebene. */
import { analogy, box, faded, h, life, ol, p, quiz, sec, sheet, show, steps, table, tip, ul, warn, wrong } from '@core/knowledge/sheet-build';
import { CX, cxLaw as L, cxSkill as S } from '../ids';

const r = String.raw;

export const IDEA_SHEET = sheet({
  id: 'cx/idea',
  moduleId: CX,
  title: 'Die Zahl i: ein Zeiger, der sich dreht',
  icon: '🧭',
  minutes: 16,
  skills: [S('arith'), S('divide'), S('plane')],
  lead: r`Vielleicht hast du gehört, dass \(i\) eine „eingebildete“ Zahl ist. Vergiss das. Stell dir lieber einen Zeiger auf einem Blatt vor. **Mal i** heißt einfach: Dreh ihn um eine Vierteldrehung. Mehr steckt nicht dahinter. Alles andere auf dieser Karte ist gewöhnliches Rechnen mit Klammern.`,
  sections: [
    sec('idea', 'Worum geht es?', [
      analogy(
        'Der Zeiger auf dem Stadtplan',
        r`Du stehst auf dem Marktplatz und sollst jemandem den Weg zum Bahnhof sagen. „3 Straßen nach rechts, 4 nach oben.“ Dafür brauchst du **zwei Zahlen**. Eine komplexe Zahl packt beide in eine einzige: \(3+4i\). Die Zahl ohne i geht nach rechts, die Zahl vor dem i geht nach oben. Zieh in Gedanken einen Pfeil vom Marktplatz zum Bahnhof, das ist der **Zeiger**. Und jetzt dreh den Plan um eine Vierteldrehung nach links. Was nach rechts ging, geht nun nach oben. Was nach oben ging, geht nach links. Genau das passiert, wenn du mit i malnimmst.`,
        [
          ['Straßen nach rechts', 'Realteil, die Zahl ohne i'],
          ['Straßen nach oben', 'Imaginärteil, die Zahl vor dem i'],
          ['Pfeil zum Ziel', 'Zeiger'],
          ['Vierteldrehung', r`mal \(i\)`],
          ['zwei Vierteldrehungen', r`mal \(i^2\), also mal \(-1\)`],
        ],
        r`Auf dem Stadtplan läufst du außen herum, das sind 7 Straßen. Der Zeiger geht quer hinüber und ist nur 5 lang.`,
      ),
      p(r`Zweimal eine Vierteldrehung zeigt genau in die Gegenrichtung. Aus 5 wird −5. Darum ist \(i\cdot i=-1\). Es ist keine Zauberei, sondern eine halbe Umdrehung.`),
      p(r`**Das musst du schon können:** Klammern ausmultiplizieren, siehe [[fr/expand|Ausmultiplizieren]].`),
    ]),
    sec('arith', 'Rechnen wie mit x, nur mit einer Zusatzregel', [
      p(r`Zusammenzählen: Zahl zu Zahl, i zu i. Beim Malnehmen multiplizierst du aus und ersetzt am Ende jedes \(i^2\) durch \(-1\).`),
      steps(r`\((2+3i)(1-i)\)`, [r`(2+3i)(1-i)`, r`2-2i+3i-3i^2 # jeder Teil mal jeder Teil`, r`2+i+3 # aus −3i² wird +3`, r`5+i`]),
      show(r`(a+bi)(c+di)=(ac-bd)+(ad+bc)\,i`, L('unit')),
      h('Hohe Potenzen von i'),
      p(r`Nach vier Vierteldrehungen stehst du wieder am Anfang. Teil die Hochzahl durch 4, nur der Rest zählt.`),
      table(['Rest', 'Wert', 'Richtung'], ['0', r`\(1\)`, 'rechts'], ['1', r`\(i\)`, 'oben'], ['2', r`\(-1\)`, 'links'], ['3', r`\(-i\)`, 'unten']),
      steps(r`\(i^{23}\)`, [r`i^{23}`, r`(i^4)^5\cdot i^3 # 23 = 4 · 5 + 3`, r`-i`]),
    ], S('arith')),
    sec('divide', 'Teilen: das i im Nenner loswerden', [
      p(r`Durch 5 kannst du teilen, durch \(1+i\) nicht so leicht. Also machst du aus dem Nenner eine gewöhnliche Zahl. Das geht mit seinem Spiegelbild, der **konjugierten Zahl**: Du drehst nur das Vorzeichen vor dem i.`),
      steps('Nenner mal Spiegelbild', [r`(1+i)(1-i)`, r`1-i^2 # dritte binomische Formel`, r`2 # kein i mehr`]),
      steps(r`\(\frac{4+2i}{1+i}\)`, [r`\frac{4+2i}{1+i}`, r`\frac{(4+2i)(1-i)}{(1+i)(1-i)} # oben und unten dasselbe`, r`\frac{4-2i-2i^2}{1-i^2} # ausmultipliziert`, r`\frac{6-2i}{2} # i² = −1`, r`3-i # beide Teile einzeln geteilt`]),
      show(r`\frac{1}{a+bi}=\frac{a-bi}{a^2+b^2}`, L('conjugate')),
      tip(r`**Probe ohne Rechner:** Der fx-87DE X rechnet nicht mit i. Nimm dein Ergebnis mal den Nenner: \((3-i)(1+i)=3+3i-i-i^2=4+2i\). Kommt der Zähler heraus, stimmt alles.`),
    ], S('divide')),
    sec('plane', 'Länge und Winkel', [
      p(r`Du kannst denselben Zeiger auch anders beschreiben: wie **lang** er ist und in welche **Richtung** er zeigt. Die Länge heißt Betrag. Rechts, oben und Zeiger bilden ein rechtwinkliges Dreieck, also hilft der Pythagoras.`),
      steps(r`Betrag von \(3+4i\)`, [r`|3+4i|`, r`\sqrt{3^2+4^2} # ohne i, es sind einfach Längen`, r`5`]),
      show(r`|a+bi|=\sqrt{a^2+b^2},\quad\tan\varphi=\frac{b}{a}`, L('modulus')),
      p(r`Den Winkel misst du von rechts aus gegen den Uhrzeigersinn. Beim Taschenrechner hilft \(\tan^{-1}\) von „oben durch rechts“. Aber Vorsicht: Der Rechner sieht nur den Bruch. Für \(1+i\) und \(-1-i\) ist der Bruch beide Male 1.`),
      table(['Zahl', 'Rechner', 'zeigt nach', 'Winkel'], [r`\(1+i\)`, '45°', 'rechts oben', '45°'], [r`\(-1+i\)`, '−45°', 'links oben', '135°'], [r`\(-1-i\)`, '45°', 'links unten', '225°'], [r`\(1-i\)`, '−45°', 'rechts unten', '315°']),
      warn(r`Zeigt der Zeiger nach **links**, zähl 180° dazu. Darum immer zuerst eine kleine Skizze machen.`),
    ], S('plane')),
    sec('mistakes', 'Typische Fehler', [
      wrong(r`(a+bi)^2=a^2+b^2`, r`(2+3i)^2=2^2+3^2`, r`Hier fehlen gleich zwei Dinge: der mittlere Teil 12i und das Minus aus i². Richtig sind −5 und 12i.`, r`(2+3i)^2=2^2-3^2+12i`, undefined, r`(a+bi)^2=a^2-b^2+2abi`),
      ul(r`\(i^2\) als +1 rechnen. Mal i ist eine Vierteldrehung, zweimal zeigt nach hinten.`, r`Beim Betrag das i mitquadrieren. Eine Länge hat kein i.`, r`Beim Teilen nur unten mit dem Spiegelbild malnehmen.`),
    ]),
  ],
  everyday: [
    life({ icon: '🏴‍☠️', title: 'Die Schatzkarte', situation: r`Auf einer alten Karte steht: „Geh vom Brunnen 5 Schritte nach Osten und 12 nach Norden. Dreh dich dann nach links und geh dieselbe Strecke noch einmal auf dieselbe Art.“ Du willst nicht zweimal laufen, sondern gleich wissen, wo der Schatz liegt und wie weit das vom Brunnen aus ist.`, model: r`Osten ist rechts, Norden ist oben: Der erste Weg ist \(5+12i\). Nach links drehen heißt mal i. Beide Wege zusammenzählen.`, calc: { 'Wo liegt er?': [r`5+12i+i\cdot(5+12i)`, r`5+12i+5i-12`, r`-7+17i`], 'Wie weit ist es?': [r`\sqrt{7^2+17^2}`, r`\sqrt{338} # # 18.38`] }, result: r`7 Schritte nach **Westen** und 17 nach Norden, quer hinüber gut 18 Schritte.`, insight: r`Ohne komplexe Zahlen müsstest du beim Drehen überlegen, welche Zahl wohin wandert und welches Vorzeichen sie bekommt. „Mal i“ erledigt das von selbst.` }),
    life({ icon: '📱', title: 'Warum dreht sich das Foto richtig herum?', situation: r`Du hältst das Handy quer und machst ein Foto. Auf dem Bildschirm erscheint es trotzdem richtig herum. Das Handy muss dafür jeden Bildpunkt um eine Vierteldrehung verschieben. Ein Punkt liegt 300 Bildpunkte rechts und 200 über der Mitte. Wohin kommt er?`, model: r`Der Punkt ist \(300+200i\). Eine Vierteldrehung nach links ist mal i.`, calc: [r`i\cdot(300+200i)`, r`300i+200i^2`, r`-200+300i`], result: r`Er landet 200 Punkte **links** und 300 über der Mitte.`, insight: r`Bei einer Drehung um 30 Grad nimmst du statt i eine andere Zahl der Länge 1. Das Verfahren bleibt gleich: einmal malnehmen je Bildpunkt. Genau das macht jede Bildbearbeitung.` }),
    life({ icon: '⛵', title: 'Gegen die Strömung über den Fluss', situation: r`Du ruderst mit 4 km/h genau quer über einen Fluss, also nach Norden. Die Strömung schiebt dich gleichzeitig mit 3 km/h nach Osten. Wie schnell bist du über Grund wirklich, und in welche Richtung fährst du?`, model: r`Strömung nach rechts, Rudern nach oben: zusammen \(3+4i\). Tempo ist die Länge, Richtung ist der Winkel.`, calc: { 'Tempo': [r`|3+4i|`, r`5`], 'Winkel in Grad': [r`\frac{180}{\pi}\cdot\arctan(\frac{4}{3}) # # 53.1`] }, result: r`Du fährst **5 km/h** schnell, aber schräg: rund 53° gegen Osten gemessen, nicht 90°.`, insight: r`Du bist schneller, als du ruderst, kommst aber woanders an. Willst du genau gegenüber landen, musst du gegen die Strömung zielen. Piloten machen das bei Seitenwind genauso.` }),
  ],
  engineering: [
    life({ icon: '🏗️', title: 'Zwei Seile ziehen an einem Haken', situation: r`An einem Kranhaken ziehen zwei Seile. Das eine zieht mit 6 kN nach rechts und 2 kN nach oben, das andere mit 1 kN nach links und 10 kN nach oben. Welche Kraft muss der Haken aushalten?`, model: r`Als Zeiger: \(6+2i\) und \(-1+10i\). Zusammenzählen, dann die Länge ausrechnen.`, calc: { 'Summe': [r`6+2i+(-1+10i)`, r`5+12i`], 'Länge': [r`\sqrt{5^2+12^2}`, r`13`] }, result: r`Der Haken trägt **13 kN**, das ist ungefähr das Gewicht eines Kleinwagens.`, insight: r`Würdest du die Längen der beiden Seilkräfte einfach addieren, kämst du auf gut 16 kN. Kräfte heben sich aber zum Teil auf, wenn sie in verschiedene Richtungen ziehen.` }),
    life({ icon: '🤖', title: 'Der Roboterarm schwenkt', situation: r`Die Greifhand eines Roboters steht 0,5 m rechts und 0,2 m über dem Drehpunkt. Der Arm schwenkt um eine Vierteldrehung nach links und fährt danach 0,1 m nach rechts. Wo steht die Hand?`, model: r`Schwenken ist mal i, Fahren ist dazuzählen.`, calc: [r`i\cdot(0{,}5+0{,}2i)+0{,}1`, r`0{,}5i-0{,}2+0{,}1`, r`-0{,}1+0{,}5i`], result: r`10 cm **links** vom Drehpunkt und 50 cm darüber.`, insight: r`Die Reihenfolge zählt. Erst fahren und dann schwenken führt an einen anderen Ort. Eine Steuerung rechnet deshalb jeden Schritt streng der Reihe nach.` }),
    life({ icon: '⚡', title: 'Strom durch eine Spule', situation: r`An einer Spule liegen 10 Volt Wechselspannung. Ihr Widerstand ist als Zeiger \(2+i\) Ohm. Die Elektrikerin braucht den Strom, ebenfalls als Zeiger, damit sie ihn mit anderen Strömen zusammenzählen kann.`, model: r`Strom ist Spannung durch Widerstand, wie immer. Nur steht jetzt ein i im Nenner.`, calc: [r`\frac{10}{2+i}`, r`\frac{10\cdot(2-i)}{(2+i)(2-i)}`, r`\frac{20-10i}{5}`, r`4-2i`], result: r`Der Strom ist \(4-2i\) Ampere, seine Stärke \(\sqrt{20}\), rund **4,5 A**.`, insight: r`Das Minus vor dem i hat eine Bedeutung: Der Strom kommt **später** als die Spannung. Spulen machen Strom träge. Mehr dazu auf der Karte [[cx/quadratic|Wo es schwingt]].` }),
  ],
  practice: [
    faded('Eine Zeile fehlt', r`Rechne \((4-i)(2+3i)\) aus.`, 1, [r`(4-i)(2+3i)`, r`8+12i-2i-3i^2`, r`11+10i`]),
    faded('Zwei Zeilen fehlen', r`Schreib \(\frac{7+i}{2-i}\) ohne i im Nenner.`, 2, [r`\frac{7+i}{2-i}`, r`\frac{(7+i)(2+i)}{(2-i)(2+i)}`, r`\frac{13+9i}{5}`, r`\frac{13}{5}+\frac{9}{5}i`]),
    faded('Drei Zeilen fehlen', r`Rechne \((1+2i)^3\) aus.`, 3, [r`(1+2i)^3`, r`(1+2i)^2\cdot(1+2i)`, r`(-3+4i)(1+2i)`, r`-3-6i+4i+8i^2`, r`-11-2i`]),
  ],
  quiz: quiz(
    [r`\((3i)^2\) ist …`, r`-9`, r`(3i)^2=-9`, r`-9`],
    [r`\(i^{10}\) ist …`, r`-1`, r`i^{10}=-1`, r`-1`],
    [r`\((1+i)(1-i)\) ist …`, r`2`, r`(1+i)(1-i)=2`, r`2`],
    [r`Wie lang ist der Zeiger zu \(-6+8i\)?`, r`10`, r`|-6+8i|=10`, r`10`],
    [r`In welches Viertel zeigt \(-2-5i\)?`, r`\text{links unten}`, '', r`? links unten / links oben / rechts unten`],
    [r`Rechne \((2+i)(3+i)\) aus.`, r`5+5i`, r`(2+i)(3+i)=5+5i`, r`5+5i`],
  ),
  summary: [
    box(r`i^2=-1`, r`|a+bi|=\sqrt{a^2+b^2}`, r`(a+bi)(a-bi)=a^2+b^2`),
    ol('Malnehmen: ausmultiplizieren, i² durch −1 ersetzen.', 'Teilen: oben und unten mit dem Spiegelbild des Nenners malnehmen.', 'Winkel: erst skizzieren. Zeigt der Zeiger nach links, plus 180°.'),
  ],
});

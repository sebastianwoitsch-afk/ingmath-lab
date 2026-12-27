/** Themenkarte Folgen: direkt, rekursiv, arithmetisch, geometrisch. */
import { analogy, box, faded, h, life, ol, p, quiz, sec, sheet, show, steps, table, tip, ul, warn, wrong } from '@core/knowledge/sheet-build';
import { SQ, sqLaw as L, sqSkill as S } from '../ids';

const r = String.raw;

export const SEQUENCES_SHEET = sheet({
  id: 'sq/sequences',
  moduleId: SQ,
  title: 'Folgen: Schritt für Schritt',
  icon: '🏀',
  minutes: 13,
  skills: [S('terms'), S('arith-geo')],
  lead: r`Ein Ball fällt aus 4 Metern Höhe und springt jedes Mal nur noch halb so hoch: 4, 2, 1, ½ … Solche Zahlen, die in fester Reihenfolge kommen, heißen Folge. Hier lernst du, wie man sie beschreibt und jedes Glied findet, ohne alle davor aufzuschreiben.`,
  sections: [
    sec('idea', 'Worum geht es?', [
      analogy(
        'Eine Straße mit Hausnummern',
        r`Stell dir eine Straße vor. Die Häuser haben Nummern: 1, 2, 3 und immer weiter. In jedem Haus wohnt genau eine Zahl. Beim springenden Ball wohnt in Haus 1 die 4, in Haus 2 die 2, in Haus 3 die 1. Fragt jemand „Wer wohnt in Haus 7?“, will er die Zahl wissen und nicht die Hausnummer. Diese zwei Dinge auseinanderzuhalten, ist schon das Wichtigste.`,
        [
          ['die Straße', 'die Folge'],
          ['Hausnummer', r`die Platznummer \(n\)`],
          ['wer dort wohnt', r`das Glied \(a_n\)`],
          ['Haus 3', r`\(a_3\), gesprochen „a drei“`],
        ],
        r`Eine Straße hört irgendwann auf. Eine Folge geht immer weiter.`,
      ),
      p(r`**Das musst du schon können:** Zahlen in einen Term einsetzen und Potenzen ausrechnen, siehe [[pr/powers|Potenzen]].`),
    ]),
    sec('two-ways', 'Zwei Arten, eine Folge zu beschreiben', [
      p(r`**Direkt:** Du bekommst eine Formel mit \(n\) und setzt die Platznummer ein. Willst du Platz 50, setzt du 50 ein. Fertig.`),
      steps(r`Platz 5 von \(a_n=3n+2\)`, [r`3\cdot 5+2`, r`17`]),
      p(r`**Rekursiv:** Du bekommst einen Anfang und eine Regel, wie es weitergeht. Das ist wie ein Kochrezept: „Nimm, was du gerade hast, mal 3, und zieh 1 ab.“`),
      show(r`a_1=2,\quad a_{n+1}=3a_n-1`, L('recursive')),
      p(r`Das sieht wilder aus, als es ist. \(a_n\) heißt „das Glied, das du gerade hast“, \(a_{n+1}\) heißt „das nächste“.`),
      table(['Platz', 'Rechnung', 'Glied'], ['1', 'gegeben', '2'], ['2', '3 · 2 − 1', '5'], ['3', '3 · 5 − 1', '14'], ['4', '3 · 14 − 1', '41']),
      warn(r`Eingesetzt wird immer das **Ergebnis** von eben, nie die Platznummer. In der letzten Zeile steht 3 · 14 und nicht 3 · 3.`),
      h('Wenn das Vorzeichen springt'),
      p(r`Der Faktor \((-1)^n\) macht nichts anderes, als das Vorzeichen umzudrehen: bei geraden Plätzen plus, bei ungeraden minus.`),
      table(['n', '1', '2', '3', '4'], [r`\((-1)^n\)`, '−1', '1', '−1', '1'], [r`\((-1)^n\cdot 5\)`, '−5', '5', '−5', '5']),
    ], S('terms')),
    sec('arithmetic', 'Immer gleich viel dazu', [
      p(r`5, 8, 11, 14: Von Glied zu Glied kommen immer **3 dazu**. So eine Folge heißt **arithmetisch**, der feste Abstand heißt \(d\). Welche Zahl steht auf Platz 20?`),
      p(r`Du könntest neunzehnmal 3 dazuzählen. Oder du überlegst: Von Platz 1 bis Platz 20 sind es **19 Schritte**.`),
      steps('Platz 20', [r`5+19\cdot 3`, r`5+57`, r`62`]),
      show(r`a_n=a_1+(n-1)\cdot d`, L('arithmetic')),
      tip(r`Warum minus 1? Denk an einen Zaun: Zehn Pfosten haben nur neun Lücken. Beim ersten Pfosten stehst du schon, da musst du nicht hingehen.`),
    ], S('arith-geo')),
    sec('geometric', 'Immer mal dieselbe Zahl', [
      p(r`3, 6, 12, 24: Hier bleibt nicht der Abstand gleich, sondern der **Faktor**. Es geht immer mal 2. So eine Folge heißt **geometrisch**, der feste Faktor heißt \(q\).`),
      steps('Platz 5', [r`3\cdot 2^4`, r`3\cdot 16`, r`48`]),
      show(r`a_n=a_1\cdot q^{n-1}`, L('geometric-sequence')),
      p(r`Auch der Ball gehört hierher: 4, 2, 1, ½. Der Faktor ist \(\frac12\). Liegt der Faktor zwischen 0 und 1, werden die Zahlen immer kleiner.`),
      h('Woran erkennst du die Art?'),
      ol('Zieh Nachbarn voneinander ab. Immer dasselbe? Dann arithmetisch.', 'Sonst teile Nachbarn durcheinander. Immer dasselbe? Dann geometrisch.', 'Sonst ist es keins von beiden, zum Beispiel 1, 4, 9, 16.'),
    ], S('arith-geo')),
    sec('mistakes', 'Typische Fehler', [
      wrong(r`5+20\cdot 3=62`, r`5+20\cdot 3=62`, r`Bis Platz 20 sind es nur 19 Schritte. Beim ersten Glied stehst du schon.`, r`5+19\cdot 3=62`),
      wrong(r`3\cdot 3-1=14`, r`3\cdot 3-1=14`, r`Hier wurde die Platznummer 3 eingesetzt. Gebraucht wird das Glied davor, die 5.`, r`3\cdot 5-1=14`),
      ul(r`3, 6, 12 mit 18 fortsetzen. Der Abstand war erst 3, dann 6, er bleibt also nicht gleich.`, r`Bei \((-1)^n\) das Vorzeichen raten. Setz einfach n = 1 ein.`),
    ]),
  ],
  everyday: [
    life({ icon: '🪜', title: 'Die Treppe im Neubau', situation: r`In einem Haus soll eine Treppe gebaut werden. Der Boden der ersten Stufe liegt 18 cm über dem Estrich, und jede weitere Stufe ist noch einmal 18 cm höher. Du willst wissen, wie hoch du auf der zwölften Stufe stehst, weil dort ein Fenster beginnen soll. Alle Stufen einzeln zusammenzählen dauert, und dabei verzählt man sich leicht.`, model: r`Die Höhen sind eine arithmetische Folge: 18, 36, 54 und so weiter. Der Anfang ist 18, der Abstand auch. Bis Stufe 12 sind es 11 Schritte.`, calc: [r`18+11\cdot 18`, r`18+198`, r`216`], result: r`Auf Stufe 12 stehst du **216 cm** hoch, also 2,16 m.`, insight: r`Weil Anfang und Abstand hier gleich sind, geht es auch als 12 · 18. Das klappt aber nur in diesem Sonderfall. Wäre die erste Stufe nur 15 cm hoch, müsstest du mit 15 + 11 · 18 rechnen.` }),
    life({ icon: '📄', title: 'Papier falten', situation: r`Ein Blatt Papier ist ungefähr 0,1 mm dick. Du faltest es einmal in der Mitte, dann liegen zwei Schichten übereinander. Du faltest noch einmal: vier Schichten. Jemand wettet mit dir, dass ein Blatt nach zehnmal Falten dicker wäre als dein Handy. Praktisch schafft man meist nur sieben Mal, aber ausrechnen kann man es ja.`, model: r`Bei jedem Falten verdoppelt sich die Dicke. Das ist eine geometrische Folge mit dem Faktor 2, zehnmal hintereinander.`, calc: [r`0{,}1\cdot 2^{10}`, r`0{,}1\cdot 1024`, r`102{,}4`], result: r`Der Stapel wäre rund **10 cm** dick, die Wette geht also verloren.`, insight: r`Beim Verdoppeln passiert am Anfang fast nichts und am Ende sehr viel. Noch zehnmal falten, und der Stapel wäre über 100 Meter hoch.` }),
    life({ icon: '🏃', title: 'Trainingsplan', situation: r`Du fängst mit dem Laufen an. In der ersten Woche läufst du 4 km am Stück, und jede Woche soll es ein halber Kilometer mehr werden. In drei Monaten, also in Woche 13, ist ein Volkslauf über 10 km. Passt dein Plan dazu, oder musst du schneller steigern?`, model: r`Anfang 4, Abstand 0,5. Bis Woche 13 sind es 12 Schritte.`, calc: [r`4+12\cdot 0{,}5`, r`4+6`, r`10`], result: r`In Woche 13 läufst du genau **10 km**. Der Plan geht auf.`, insight: r`Wer mit 13 statt 12 Schritten rechnet, glaubt, er habe einen halben Kilometer Reserve. Die gibt es nicht.` }),
  ],
  engineering: [
    life({ icon: '🧵', title: 'Kabel auf der Trommel', situation: r`Auf einer Kabeltrommel liegen die Lagen übereinander. In der innersten Lage ist eine Windung 50 cm lang. Weil das Kabel selbst dick ist, wird jede weitere Lage außen etwas größer: Eine Windung ist dort immer 6 cm länger als in der Lage darunter. Für die Berechnung der Zugkraft brauchst du die Länge einer Windung in der neunten Lage.`, model: r`Eine arithmetische Folge mit dem Anfang 50 und dem Abstand 6. Bis Lage 9 sind es 8 Schritte.`, calc: [r`50+8\cdot 6`, r`50+48`, r`98`], result: r`In der neunten Lage ist eine Windung **98 cm** lang.`, insight: r`Außen wickelt die Trommel bei jeder Umdrehung also fast doppelt so viel Kabel ab wie innen. Deshalb läuft das Kabel bei gleicher Drehzahl außen schneller.` }),
    life({ icon: '⚙️', title: 'Drehzahlen an der Drehmaschine', situation: r`An einer älteren Drehmaschine stellst du die Drehzahl mit einem Hebel in Stufen ein. Die Stufen sind nicht gleich weit auseinander. Der Hersteller hat sie so gewählt, dass jede Stufe doppelt so schnell ist wie die davor. Dadurch ist der Sprung überall gleich gut zu spüren, bei langsamen wie bei schnellen Drehzahlen. Die kleinste Stufe hat 45 Umdrehungen pro Minute. Wie schnell dreht die sechste?`, model: r`Eine geometrische Folge mit dem Faktor 2. Bis Stufe 6 sind es 5 Schritte.`, calc: [r`45\cdot 2^5`, r`45\cdot 32`, r`1440`], result: r`Die sechste Stufe dreht mit **1440 Umdrehungen pro Minute**.`, insight: r`Mit gleichen Abständen wäre unten jede Stufe ein riesiger Sprung und oben kaum einer. Deshalb sind auch Normzahlen für Durchmesser und Drehzahlen geometrisch gestuft.` }),
    life({ icon: '🌡️', title: 'Ein Regler rechnet in Schritten', situation: r`Ein Mikrocontroller regelt eine kleine Heizplatte. Jede Sekunde misst er neu und rechnet: Neue Temperatur ist die Hälfte der alten plus 40 Grad. Am Anfang hat die Platte 20 °C. Du willst wissen, wie warm sie nach den ersten drei Schritten ist, um das Programm am Messwert zu prüfen.`, model: r`Eine rekursive Folge: \(a_1=20\), \(a_{n+1}=0{,}5\,a_n+40\). Jedes Ergebnis wird im nächsten Schritt wieder eingesetzt.`, calc: { 'nach 1 s': [r`0{,}5\cdot 20+40`, r`50`], 'nach 2 s': [r`0{,}5\cdot 50+40`, r`65`], 'nach 3 s': [r`0{,}5\cdot 65+40`, r`72{,}5`] }, result: r`Die Platte hat dann **50, 65 und 72,5 °C**.`, insight: r`Die Zunahme wird immer kleiner: 30, 15, 7,5. Die Temperatur nähert sich 80 °C. Bei 80 käme beim nächsten Schritt wieder 80 heraus.` }),
  ],
  practice: [
    faded('Eine Zeile fehlt', r`Die Folge beginnt mit 7, 11, 15. Wie heißt das zehnte Glied?`, 1, [r`7+9\cdot 4`, r`7+36`, r`43`]),
    faded('Zwei Zeilen fehlen', r`Die Folge beginnt mit 2, 6, 18. Wie heißt das fünfte Glied?`, 2, [r`2\cdot 3^4`, r`2\cdot 81`, r`162`]),
    faded('Drei Zeilen fehlen', r`Auf welchem Platz steht die 50 in der Folge 5, 8, 11?`, 3, [r`5+(n-1)\cdot 3=50`, r`(n-1)\cdot 3=45`, r`n-1=15`, r`n=16`]),
  ],
  quiz: quiz(
    [r`\(a_n=4n-1\): Wie heißt das Glied auf Platz 6?`, r`23`, r`4\cdot 6-1=23`, r`23`],
    [r`\(a_1=3\) und \(a_{n+1}=2a_n+1\): Wie heißt das zweite Glied?`, r`7`, r`2\cdot 3+1=7`, r`7`],
    [r`Und das dritte?`, r`15`, r`2\cdot 7+1=15`, r`15`],
    [r`10, 14, 18: Wie viele Schritte sind es bis Platz 8?`, r`7`, r`8-1=7`, r`7`],
    [r`80, 40, 20: Mit welchem Faktor geht es weiter?`, r`\frac{1}{2}`, r`\frac{40}{80}=\frac{1}{2}`, r`\frac{1}{2}`],
    [r`4, 8, 16, 32: Welche Art ist das?`, r`\text{geometrisch}`, '', r`? geometrisch / arithmetisch / keins von beiden`],
  ),
  summary: [
    box(r`\text{gleicher Abstand: } a_n=a_1+(n-1)\cdot d`, r`\text{gleicher Faktor: } a_n=a_1\cdot q^{n-1}`),
    p(r`**Merksatz:** Zähl die Schritte, nicht die Plätze. Und bei rekursiven Folgen setzt du das letzte Ergebnis ein.`),
  ],
});

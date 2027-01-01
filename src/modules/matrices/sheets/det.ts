/** Themenkarte: Determinante und ihre Rechenregeln. */
import { analogy, box, faded, life, ol, p, quiz, sec, sheet, show, steps, table, ul, warn, wrong } from '@core/knowledge/sheet-build';
import { MX, mxLaw as L, mxSkill as S } from '../ids';

const r = String.raw;

export const DET_SHEET = sheet({
  id: 'mx/det', moduleId: MX, title: 'Der Flächenfaktor', icon: '🔳', minutes: 15,
  skills: [S('det'), S('det-rules')],
  lead: r`Eine Matrix verzerrt ein Quadrat zu einem schiefen Viereck. Wird es dabei größer oder kleiner? Eine einzige Zahl verrät es dir, die **Determinante**. Und wenn sie 0 ist, weißt du sofort: Hier wurde etwas plattgedrückt, und es gibt kein Zurück.`,
  sections: [
    sec('idea', 'Worum geht es?', [
      analogy('Der Kopierer mit Macke', r`Ein kaputter Kopierer zieht jedes Bild schief und verändert die Größe. Legst du ein Quadrat von 1 cm² auf, kommt ein Parallelogramm mit 6 cm² heraus. Dann wird **jede** Figur sechsmal so groß, ob Kreis, Stern oder Unterschrift. Diese 6 ist die Determinante.`, [['Kopierer', 'Matrix'], ['6-mal so viel Fläche', 'Determinante 6'], ['seitenverkehrt', 'Determinante negativ'], ['nur noch ein Strich', 'Determinante 0']], r`Ein Kopierer kann nicht ins Negative vergrößern. Das Minus sagt nur, dass das Bild gespiegelt herauskommt.`),
      p(r`**Das musst du schon können:** Einträge einer Matrix finden, siehe [[mx/table|Die Stückliste]].`),
    ]),
    sec('two', '2×2: über Kreuz', [
      show(r`\det\begin{pmatrix}a&b\\c&d\end{pmatrix}=ad-bc`, L('det')),
      p(r`**Diagonale minus Gegendiagonale.** Für \(\begin{pmatrix}3&1\\0&2\end{pmatrix}\):`),
      steps('Flächenfaktor', [r`3\cdot 2-1\cdot 0`, r`6`]),
      warn(r`Bei negativen Zahlen wird das Minus leicht verschluckt. Setz Klammern: \(2\cdot 5-(-3)\cdot 4=10+12=22\).`),
    ], S('det')),
    sec('three', '3×3: die Regel von Sarrus', [
      p(r`Schreib die ersten zwei Spalten noch einmal rechts daneben. Dann gibt es drei Diagonalen nach **rechts unten** mit Plus und drei nach **links unten** mit Minus.`),
      show(r`\begin{pmatrix}1&2&0\\3&1&4\\2&0&1\end{pmatrix}\;\begin{matrix}1&2\\3&1\\2&0\end{matrix}`),
      steps('drei mit Plus', [r`1\cdot 1\cdot 1+2\cdot 4\cdot 2+0\cdot 3\cdot 0`, r`17`]),
      steps('drei mit Minus', [r`0\cdot 1\cdot 2+1\cdot 4\cdot 0+2\cdot 3\cdot 1`, r`6`]),
      steps('Determinante', [r`17-6`, r`11`]),
      p(r`Bei 3×3 ist die Determinante der **Volumenfaktor**. Aus einem Würfel mit 1 cm³ wird ein schiefer Kasten mit 11 cm³.`),
      warn(r`Sarrus gilt **nur** bei 3×3. Bei 4×4 musst du entwickeln oder umformen.`),
    ], S('det')),
    sec('rules', 'Regeln, die Arbeit sparen', [
      table(['Was du tust', 'Determinante'], ['Zeilen tauschen', 'mal −1'], ['eine Zeile mal k', 'mal k'], ['Vielfaches einer Zeile dazu', 'bleibt gleich'], ['zwei gleiche Zeilen', 'ist 0'], ['Dreiecksform', 'Diagonale malnehmen']),
      show(r`\det(A\cdot B)=\det A\cdot\det B`, L('det-rules')),
      p(r`**Verdoppelst du alle Einträge** einer 3×3-Matrix, wird jede der drei Zeilen verdoppelt. Die Determinante wächst also auf das Achtfache:`),
      steps('Faktor', [r`2^3`, r`8`]),
      p(r`**Entwickeln:** Such die Zeile mit den meisten Nullen. Zu jeder Zahl darin streichst du ihre Zeile und Spalte und nimmst die kleine Determinante, die übrig bleibt. Die Vorzeichen wechseln wie auf einem Schachbrett, oben links beginnt Plus. Für das Beispiel von oben, erste Zeile (1 | 2 | 0):`),
      steps('entwickelt', [r`1\cdot(1\cdot 1-4\cdot 0)-2\cdot(3\cdot 1-4\cdot 2)+0`, r`1+10`, r`11`]),
      p(r`Dieselbe 11 wie mit Sarrus.`),
    ], S('det-rules')),
    sec('mistakes', 'Typische Fehler', [
      wrong(r`\det(2A)=2\cdot\det A`, r`2\cdot 3\cdot 2\cdot 2-0=2\cdot 6`, r`Bei \(\begin{pmatrix}3&1\\0&2\end{pmatrix}\) ist die Determinante 6. Verdoppelst du alles, wird sie 24, denn beide Seiten des Quadrats werden doppelt so lang.`, r`2\cdot 3\cdot 2\cdot 2-0=2^2\cdot 6`, undefined, r`\det(2A)=2^2\cdot\det A\quad\text{bei 2×2}`),
      ul('Plus statt Minus zwischen den beiden Produkten.', 'Die Determinanten zweier Matrizen addieren. Für A + B gibt es keine Regel.', 'Nach einem Zeilentausch das Vorzeichen nicht umdrehen.'),
    ]),
  ],
  everyday: [
    life({ icon: '🖼️', title: 'Das Foto breiter ziehen', situation: r`Du ziehst ein Foto am Rand auf das 1,5-Fache der Breite und machst es 0,8-mal so hoch. Braucht es jetzt mehr Platz im Album?`, model: r`Matrix mit 1,5 und 0,8 auf der Diagonale, sonst Nullen.`, calc: [r`1{,}5\cdot 0{,}8-0\cdot 0`, r`1{,}2`], result: r`**Ja**, 1,2-mal so viel Fläche, also 20 % mehr.`, insight: r`Steht nur auf der Diagonale etwas, malst du einfach die Streckfaktoren mal. Die Determinante ist die Verallgemeinerung davon für schiefe Fälle.` }),
    life({ icon: '🌾', title: 'Ein Acker auf der Karte', situation: r`Ein Feld hat die Form eines Parallelogramms. Von einer Ecke aus gehen die Kanten (80 | 10) m und (20 | 60) m. Wie groß ist es?`, model: r`Die Kanten sind die Zeilen der Matrix, das Einheitsquadrat wird zum Feld.`, calc: [r`80\cdot 60-10\cdot 20`, r`4600`], result: r`**4600 m²**, knapp ein halber Hektar.`, insight: r`Für ein Dreieck nimmst du die Hälfte. So berechnen Vermesser auch krumme Grundstücke: in Dreiecke zerlegen, lauter kleine Determinanten, addieren.` }),
    life({ icon: '🧩', title: 'Liegen drei Punkte auf einer Linie?', situation: r`Drei Zaunpfähle stehen bei (0 | 0), (4 | 3) und (12 | 9). Stehen sie in einer Reihe?`, model: r`Zwei Pfeile vom ersten Pfahl aus. Spannen sie keine Fläche auf, liegen alle auf einer Linie.`, calc: [r`4\cdot 9-3\cdot 12`, r`0`], result: r`**Ja**, genau in einer Reihe.`, insight: r`Kommt fast 0 heraus, stehen sie fast gerade. Teilst du durch die Länge des längeren Pfeils, bekommst du sogar den Abstand des mittleren Pfahls von der Linie.` }),
  ],
  engineering: [
    life({ icon: '🏭', title: 'Walzen ohne Materialverlust', situation: r`Ein Stahlblock wird gewalzt: Die Länge wächst auf das 4-Fache, die Breite bleibt. Auf welchen Anteil muss die Höhe schrumpfen?`, model: r`Stahl lässt sich nicht zusammendrücken. Die Determinante aus drei Streckfaktoren muss 1 sein.`, calc: [r`1:(4\cdot 1)`, r`0{,}25`], result: r`Auf **ein Viertel**.`, insight: r`Die Bedingung „Determinante gleich 1“ steht in jedem Programm, das Umformen simuliert. Läuft sie davon, hat das Programm Material erfunden.` }),
    life({ icon: '🤖', title: 'Wann bleibt der Arm stecken?', situation: r`Ein Roboter mit zwei Armen von 0,5 m und 0,4 m hat als Determinante seiner Bewegungsmatrix 0,5 · 0,4 · sin β. β ist der Winkel im Ellbogen. Was passiert bei gestrecktem Arm, β = 0°?`, model: r`Sinus von 0° einsetzen, zum Vergleich 90°.`, calc: { 'gestreckt': [r`0{,}5\cdot 0{,}4\cdot\sin 0^{\circ}`, r`0`], 'rechtwinklig': [r`0{,}5\cdot 0{,}4\cdot\sin 90^{\circ}`, r`0{,}2`] }, result: r`Determinante **0**: Er kann in eine Richtung nicht mehr fahren.`, insight: r`Streck deinen eigenen Arm ganz aus. Du kannst die Hand drehen und schwenken, aber nicht weiter nach außen schieben. Am beweglichsten bist du mit 90° im Ellbogen, denn dort ist die Determinante am größten.` }),
    life({ icon: '📐', title: 'Koordinaten wechseln', situation: r`Ein Programm rechnet in verdrehten, gestreckten Koordinaten mit den Zeilen (2 | 1) und (0 | 3). Eine Platte hat dort 5 Flächeneinheiten. Wie groß ist sie in Wirklichkeit, in cm²?`, model: r`Fläche mal Betrag der Determinante.`, calc: [r`(2\cdot 3-1\cdot 0)\cdot 5`, r`30`], result: r`**30 cm²**.`, insight: r`Diese Determinante heißt in der Analysis Funktionaldeterminante. Sie ist auch der Grund, warum beim Integrieren in Kreiskoordinaten plötzlich ein r dazukommt.` }),
  ],
  practice: [
    faded('Eine Zeile fehlt', r`Determinante von \(\begin{pmatrix}4&-1\\2&3\end{pmatrix}\).`, 1, [r`4\cdot 3-(-1)\cdot 2`, r`12+2`, r`14`]),
    faded('Zwei Zeilen fehlen', r`Dreiecksform mit der Diagonale 2, −1, 5. Und vorher wurden zwei Zeilen getauscht.`, 2, [r`(-1)\cdot 2\cdot(-1)\cdot 5`, r`(-2)\cdot(-5)`, r`10`]),
    faded('Zwei Zeilen fehlen', r`Eine 3×3-Matrix hat die Determinante 4. Was hat \(3A\)?`, 2, [r`3^3\cdot 4`, r`27\cdot 4`, r`108`]),
  ],
  quiz: quiz(
    [r`\(\det\begin{pmatrix}5&2\\3&4\end{pmatrix}\)?`, r`14`, r`5\cdot 4-2\cdot 3=14`, r`14`],
    [r`Zwei Zeilen sind gleich. Wie groß ist die Determinante?`, r`0`, '', r`0`],
    [r`Die Determinante ist −3. Was heißt das Minus?`, r`\text{gespiegelt}`, '', r`? gespiegelt / kleiner geworden / plattgedrückt`],
    [r`\(\det A=2\), \(\det B=5\). Wie groß ist \(\det(A\cdot B)\)?`, r`10`, r`2\cdot 5=10`, r`10`],
    [r`Gilt Sarrus für 4×4?`, r`\text{nein}`, '', r`? nein / ja / nur mit Nullen`],
  ),
  summary: [
    box(r`\det\begin{pmatrix}a&b\\c&d\end{pmatrix}=ad-bc`, r`\det(k\cdot A)=k^n\cdot\det A`),
    ol('2×2: Diagonale minus Gegendiagonale.', '3×3: Sarrus oder entwickeln.', 'Betrag ist der Flächen- oder Volumenfaktor.', 'Minus heißt gespiegelt, 0 heißt plattgedrückt.', 'Zeilentausch dreht das Vorzeichen.'),
  ],
});

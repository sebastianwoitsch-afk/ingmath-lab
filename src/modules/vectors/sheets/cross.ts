/** Themenkarte: Kreuzprodukt und Spatprodukt. */
import { analogy, box, faded, life, ol, p, quiz, sec, sheet, show, steps, table, tip, ul, warn, wrong } from '@core/knowledge/sheet-build';
import { VG, vgLaw as L, vgSkill as S } from '../ids';

const r = String.raw;

export const CROSS_SHEET = sheet({
  id: 'vg/cross', moduleId: VG, title: 'Kreuzprodukt, Fläche, Volumen', icon: '🔩', minutes: 14,
  skills: [S('cross'), S('triple')],
  lead: r`Du drehst eine Schraube. Der Schlüssel liegt waagerecht, du drückst waagerecht, und trotzdem bewegt sich die Schraube **nach oben oder unten**. Aus zwei Richtungen entsteht eine dritte, die auf beiden senkrecht steht. Genau das rechnet das Kreuzprodukt aus, und die Fläche dazwischen gleich mit.`,
  sections: [
    sec('idea', 'Worum geht es?', [
      analogy('Der Schraubenschlüssel', r`Leg den Schlüssel an eine Schraube und drück am Ende. Zwei Pfeile sind im Spiel: der **Hebel** von der Schraube zu deiner Hand und die **Kraft**, mit der du drückst. Das Ergebnis, das Drehmoment, zeigt entlang der Schraube. Drückst du andersherum, dreht sie sich andersherum. Ziehst du in Richtung des Schlüssels, passiert gar nichts. Am meisten bewirkst du, wenn du genau senkrecht zum Schlüssel drückst und weit außen anfasst.`, [['Hebel', 'erster Vektor'], ['Kraft', 'zweiter Vektor'], ['Achse der Schraube', 'Richtung des Kreuzprodukts'], ['wie fest es dreht', 'Länge des Kreuzprodukts'], ['andersherum drücken', 'Vorzeichen wechselt']], r`Ob die Schraube fest wird oder aufgeht, hängt vom Gewinde ab. Die Rechnung sagt dir nur, in welche Richtung es dreht.`),
      p(r`**Das musst du schon können:** das Skalarprodukt, siehe [[vg/products|Wie viel zeigt in meine Richtung?]]. Damit machst du die Probe.`),
    ]),
    sec('cross', 'So rechnest du es aus', [
      p(r`Beispiel: (1 | 0 | 2) mal (0 | 3 | 1). Schreib beide Vektoren **zweimal untereinander** und streich die erste und die letzte Zeile. In den vier Zeilen dazwischen rechnest du dreimal über Kreuz: links oben mal rechts unten minus links unten mal rechts oben.`),
      table(['a', 'b', 'über Kreuz', 'Ergebnis'], ['0', '3', r`\(0\cdot 1-2\cdot 3\)`, '**−6**'], ['2', '1', r`\(2\cdot 0-1\cdot 1\)`, '**−1**'], ['1', '0', r`\(1\cdot 3-0\cdot 0\)`, '**3**'], ['0', '3', '', '']),
      show(r`\vec{a}\times\vec{b}=\begin{pmatrix}a_2b_3-a_3b_2\\a_3b_1-a_1b_3\\a_1b_2-a_2b_1\end{pmatrix}`, L('cross')),
      steps('Probe mit dem ersten Vektor', [r`(-6)\cdot 1+(-1)\cdot 0+3\cdot 2`, r`-6+6`, r`0`]),
      steps('Probe mit dem zweiten Vektor', [r`(-6)\cdot 0+(-1)\cdot 3+3\cdot 1`, r`-3+3`, r`0`]),
      tip(r`Die Probe dauert zehn Sekunden und findet fast jeden Rechenfehler. Mach sie **immer**.`),
      warn(r`Die Reihenfolge zählt: \(\vec{b}\times\vec{a}\) hat überall das andere Vorzeichen.`),
    ], S('cross')),
    sec('area', 'Die Länge ist eine Fläche', [
      p(r`Zwei Kanten aus derselben Ecke spannen ein Parallelogramm auf. Seine Fläche ist genau die Länge des Kreuzprodukts. Ein Dreieck ist die Hälfte davon.`),
      show(r`A_{\text{Dreieck}}=\frac{1}{2}|\vec{a}\times\vec{b}|`, L('area')),
      steps('Dreieck mit Kreuzprodukt (2 | 3 | 6)', [r`\frac{1}{2}\cdot\sqrt{2^2+3^2+6^2}`, r`3{,}5`]),
      p(r`Das klappt für jedes schräg im Raum liegende Dreieck, ohne dass du eine Höhe suchen musst.`),
    ], S('cross')),
    sec('triple', 'Mit der dritten Kante: das Volumen', [
      p(r`Nimm das Kreuzprodukt von zwei Kanten und dann das Skalarprodukt mit der dritten. Das ist Grundfläche mal Höhe, auch wenn der Kasten schief ist. So ein schiefer Kasten heißt **Spat**.`),
      show(r`V_{\text{Spat}}=|(\vec{a}\times\vec{b})\cdot\vec{c}|`, L('triple')),
      steps('a × b = (−6 | −1 | 3), dritte Kante (1 | 2 | 5)', [r`(-6)\cdot 1+(-1)\cdot 2+3\cdot 5`, r`-6-2+15`, r`7`]),
      ul(r`Kommt eine **negative** Zahl heraus, nimm den Betrag.`, r`Kommt **0** heraus, liegen alle drei Kanten flach in einer Ebene.`, r`Eine **Dreieckspyramide** hat nur ein Sechstel davon: halber Boden, und wegen der Spitze noch ein Drittel.`),
    ], S('triple')),
    sec('mistakes', 'Typische Fehler', [
      wrong(r`\begin{pmatrix}1\\0\\2\end{pmatrix}\times\begin{pmatrix}0\\3\\1\end{pmatrix}=\begin{pmatrix}-6\\1\\3\end{pmatrix}`, r`(-6)\cdot 0+1\cdot 3+3\cdot 1=0`, r`Die Probe mit dem zweiten Vektor ergibt 6 statt 0. In der mittleren Zeile ist das Vorzeichen falsch.`, r`(-6)\cdot 0+(-1)\cdot 3+3\cdot 1=0`, undefined, r`\begin{pmatrix}1\\0\\2\end{pmatrix}\times\begin{pmatrix}0\\3\\1\end{pmatrix}=\begin{pmatrix}-6\\-1\\3\end{pmatrix}`),
      ul('Beim Dreieck das Halbieren vergessen.', 'Gleiche Zeilen malnehmen. Das gehört zum Skalarprodukt.', 'Bei der Dreieckspyramide durch 3 statt durch 6 teilen.'),
    ]),
  ],
  everyday: [
    life({ icon: '🚪', title: 'Warum die Klinke außen sitzt', situation: r`Du drückst eine Tür mit 20 N auf. Einmal 80 cm von der Angel entfernt, einmal nur 10 cm. Wie unterschiedlich stark dreht sich die Tür?`, model: r`Hebel (0,8 | 0 | 0) und Kraft (0 | 20 | 0). Vom Kreuzprodukt bleibt nur die dritte Zeile übrig.`, calc: { 'außen in Nm': [r`0{,}8\cdot 20-0\cdot 0`, r`16`], 'innen in Nm': [r`0{,}1\cdot 20-0\cdot 0`, r`2`] }, result: r`Außen dreht es **achtmal** so stark.`, insight: r`Das Ergebnis zeigt nach oben, entlang der Türangel. Um diese Achse dreht sich die Tür.` }),
    life({ icon: '⛺', title: 'Stoff für das Sonnensegel', situation: r`Du spannst ein dreieckiges Sonnensegel zwischen Hauswand und zwei Pfosten. Von der Ecke an der Wand aus gehen die Kanten 4 m zur Seite und 1 m hinunter, und 3 m nach vorn und 1 m hinunter. Wie viel Stoff brauchst du?`, model: r`Kanten (4 | 0 | −1) und (0 | 3 | −1). Kreuzprodukt: (3 | 4 | 12).`, calc: [r`\frac{1}{2}\cdot\sqrt{3^2+4^2+12^2}`, r`\frac{13}{2}`, r`6{,}5`], result: r`**6,5 m²** Stoff, ohne Saum.`, insight: r`Von oben gesehen deckt das Segel nur 6 m² Boden ab. Weil es schräg hängt, brauchst du etwas mehr Stoff als Schatten.` }),
    life({ icon: '📦', title: 'Der schiefe Karton', situation: r`Ein Umzugskarton ist 40 cm breit, 30 cm tief und 50 cm hoch. Beim Tragen verzieht er sich: Oben rutscht er 10 cm zur Seite, die Höhe bleibt 50 cm. Passt jetzt weniger hinein?`, model: r`Kanten in dm: (4 | 0 | 0), (0 | 3 | 0), (1 | 0 | 5). Das Kreuzprodukt der ersten beiden ist (0 | 0 | 12).`, calc: [r`0\cdot 1+0\cdot 0+12\cdot 5`, r`60`], result: r`Immer noch **60 Liter**.`, insight: r`Solange Boden und Höhe gleich bleiben, ändert Schieben nichts am Volumen. Denk an einen schief geschobenen Papierstapel.` }),
  ],
  engineering: [
    life({ icon: '⚙️', title: 'Drehmoment an der Kurbel', situation: r`An einer Kurbel greift im Punkt (0,2 | 0,1 | 0) m eine Kraft von (−50 | 120 | 0) N an. Die Welle verläuft entlang der z-Achse. Welches Drehmoment kommt an?`, model: r`Hebel kreuz Kraft. Beide haben unten 0, also zählt nur die dritte Zeile.`, calc: [r`0{,}2\cdot 120-0{,}1\cdot(-50)`, r`24+5`, r`29`], result: r`**29 Nm**.`, insight: r`Beide Teile der Kraft helfen hier mit. Mit „Kraft mal Hebelarm“ hättest du erst den senkrechten Abstand suchen müssen, das Kreuzprodukt erledigt das nebenbei.` }),
    life({ icon: '🔩', title: 'Gewicht eines Knotenblechs', situation: r`Ein dreieckiges Knotenblech aus 10 mm Stahl hat die Kanten (6 | 0 | 8) dm und (0 | 5 | 0) dm. Stahl wiegt 7,85 kg je dm³. Wie schwer ist es?`, model: r`Kreuzprodukt: (−40 | 0 | 30). Halbe Länge mal Dicke 0,1 dm mal Dichte.`, calc: { 'Fläche in dm²': [r`\frac{1}{2}\cdot\sqrt{(-40)^2+0^2+30^2}`, r`25`], 'Masse in kg': [r`25\cdot 0{,}1\cdot 7{,}85 # # 19.63`] }, result: r`Knapp **20 kg**.`, insight: r`Genauso rechnet ein CAD-Programm, nur mit Tausenden kleiner Dreiecke.` }),
    life({ icon: '🖨️', title: 'Wie ein 3D-Drucker Volumen misst', situation: r`Ein Druckprogramm kennt von deinem Bauteil nur die Oberfläche, zerlegt in Dreiecke. Für jedes bildet es mit dem Ursprung eine Dreieckspyramide. Eine davon hat die Kanten (3 | 0 | 0), (0 | 2 | 0) und (1 | 1 | 4) cm. Welches Volumen steuert sie bei?`, model: r`Kreuzprodukt der ersten beiden: (0 | 0 | 6). Mal dritte Kante, durch 6.`, calc: [r`\frac{1}{6}\cdot(0\cdot 1+0\cdot 1+6\cdot 4)`, r`4`], result: r`**4 cm³**.`, insight: r`Dreiecke auf der abgewandten Seite liefern negative Werte und ziehen ab, was zu viel gezählt wurde. Darum nimmt das Programm den Betrag erst ganz am Schluss.` }),
  ],
  practice: [
    faded('Eine Zeile fehlt', r`Kreuzprodukt von (2 | 1 | 0) und (1 | 3 | 4): Wie heißt die mittlere Zeile?`, 1, [r`0\cdot 1-2\cdot 4`, r`0-8`, r`-8`]),
    faded('Zwei Zeilen fehlen', r`Das Kreuzprodukt zweier Kanten ist (1 | 4 | 8). Wie groß ist das Dreieck dazwischen?`, 2, [r`\frac{1}{2}\cdot\sqrt{1^2+4^2+8^2}`, r`\frac{1}{2}\cdot 9`, r`4{,}5`]),
    faded('Zwei Zeilen fehlen', r`Kreuzprodukt (2 | −3 | 6), dritte Kante (3 | 2 | 2). Welches Volumen hat die Dreieckspyramide?`, 2, [r`\frac{1}{6}\cdot(2\cdot 3+(-3)\cdot 2+6\cdot 2)`, r`\frac{12}{6}`, r`2`]),
  ],
  quiz: quiz(
    [r`Obere Zeile von (1 | 2 | 3) × (4 | 5 | 6)?`, r`-3`, r`2\cdot 6-3\cdot 5=-3`, r`-3`],
    [r`\(\vec{a}\times\vec{b}\) hat unten 7. Was steht unten bei \(\vec{b}\times\vec{a}\)?`, r`-7`, '', r`-7`],
    [r`Das Kreuzprodukt ist 10 lang. Wie groß ist das Dreieck?`, r`5`, r`\frac{10}{2}=5`, r`5`],
    [r`Das Spatprodukt ist 0. Was heißt das?`, r`\text{alle drei liegen flach}`, '', r`? alle drei liegen flach / alle sind gleich lang / verrechnet`],
    [r`Spatprodukt 30. Wie groß ist die Dreieckspyramide?`, r`5`, r`\frac{30}{6}=5`, r`5`],
  ),
  summary: [
    box(r`\vec{a}\times\vec{b}\text{ steht senkrecht auf beiden}`, r`A_{\text{Dreieck}}=\frac{1}{2}|\vec{a}\times\vec{b}|`, r`V_{\text{Spat}}=|(\vec{a}\times\vec{b})\cdot\vec{c}|`),
    ol('Zweimal untereinander schreiben, außen streichen, dreimal über Kreuz.', 'Probe: Skalarprodukt mit beiden muss 0 sein.', 'Länge ist Fläche, beim Dreieck halbieren.', 'Mal dritte Kante ist Volumen, bei der Dreieckspyramide ein Sechstel.'),
  ],
});

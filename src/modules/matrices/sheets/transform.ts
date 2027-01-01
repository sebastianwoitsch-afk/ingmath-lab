/** Themenkarte: Drehen, spiegeln, verschieben. */
import { analogy, box, faded, life, ol, p, quiz, sec, sheet, show, steps, table, tip, ul, wrong } from '@core/knowledge/sheet-build';
import { MX, mxLaw as L, mxSkill as S } from '../ids';

const r = String.raw;

export const TRANSFORM_SHEET = sheet({
  id: 'mx/transform', moduleId: MX, title: 'Matrizen, die etwas bewegen', icon: '🔄', minutes: 14,
  skills: [S('transform')],
  lead: r`Jedes Mal, wenn du im Handyspiel eine Figur drehst, rechnet das Gerät Matrix mal Vektor, für jeden Punkt der Figur. Du brauchst dafür keine Formelsammlung: Schau nur, **wohin zwei einfache Punkte wandern**.`,
  sections: [
    sec('idea', 'Worum geht es?', [
      analogy('Das Gitter auf dem Gummituch', r`Zeichne ein Gitter auf ein Gummituch und steck einen Nagel in die Mitte. Jetzt dreh, zieh oder klapp das Tuch. Der Nagel bleibt, wo er ist. Alle geraden Linien bleiben gerade. Wenn du weißt, wohin die Pfeile (1 | 0) und (0 | 1) gewandert sind, kennst du das ganze Tuch.`, [['Nagel', 'Nullpunkt, er bleibt immer stehen'], ['Ziel von (1 | 0)', 'erste Spalte'], ['Ziel von (0 | 1)', 'zweite Spalte'], ['Gitterlinien bleiben gerade', 'lineare Abbildung']], r`Ein echtes Gummituch kann man auch verbeulen. Dann sind die Linien krumm, und keine Matrix beschreibt es mehr.`),
      p(r`**Das musst du schon können:** Matrix mal Vektor, siehe [[mx/table|Die Stückliste]], und Sinus und Kosinus, siehe [[vg/triangles|Dreiecke]].`),
    ]),
    sec('columns', 'Die Matrix selbst bauen', [
      p(r`**Die Spalten sind die Ziele.** Dreh um 90° gegen den Uhrzeigersinn: (1 | 0) kommt nach (0 | 1), und (0 | 1) kommt nach (−1 | 0). Schreib die Ziele als Spalten hin, fertig.`),
      show(r`\begin{pmatrix}0&-1\\1&0\end{pmatrix}\cdot\begin{pmatrix}3\\1\end{pmatrix}=\begin{pmatrix}-1\\3\end{pmatrix}`),
      steps('Oben nachgerechnet', [r`0\cdot 3+(-1)\cdot 1`, r`-1`]),
      table(['Bewegung', '(1 | 0) nach', '(0 | 1) nach'], ['an der x-Achse spiegeln', '(1 | 0)', '(0 | −1)'], ['an der y-Achse spiegeln', '(−1 | 0)', '(0 | 1)'], ['um 180° drehen', '(−1 | 0)', '(0 | −1)']),
    ], S('transform')),
    sec('angle', 'Um jeden Winkel drehen', [
      show(r`R=\begin{pmatrix}\cos\varphi&-\sin\varphi\\\sin\varphi&\cos\varphi\end{pmatrix}`, L('transform')),
      p(r`Der Punkt (10 | 0) um 30° gedreht:`),
      steps('x', [r`10\cdot\cos 30^{\circ} # # 8.66`]),
      steps('y', [r`10\cdot\sin 30^{\circ}`, r`5`]),
      tip(r`**Wo steht das Minus?** Dreh in Gedanken um 90°. Der Pfeil nach oben klappt nach links, also ins Negative. Das Minus gehört nach **oben rechts**.`),
      p(r`Im Uhrzeigersinn drehst du mit dem negativen Winkel. Dann wandert das Minus nach unten links.`),
    ], S('transform')),
    sec('chain', 'Mehrere Bewegungen hintereinander', [
      p(r`\(B\cdot A\cdot\vec{x}\) heißt: **erst A, dann B**. Was dem Punkt am nächsten steht, packt ihn zuerst. Das liest sich rückwärts und ist der häufigste Fehler.`),
      p(r`**Verschieben** kann eine 2×2-Matrix nicht, denn der Nullpunkt bleibt bei ihr immer stehen. Der Trick: Häng an jeden Punkt eine 1 an und nimm eine 3×3-Matrix.`),
      show(r`\begin{pmatrix}1&0&4\\0&1&2\\0&0&1\end{pmatrix}\cdot\begin{pmatrix}3\\1\\1\end{pmatrix}=\begin{pmatrix}7\\3\\1\end{pmatrix}`),
      steps('Die 1 schaltet die Verschiebung ein', [r`1\cdot 3+0\cdot 1+4\cdot 1`, r`7`]),
      p(r`**Was bringt das?** Drehen und Verschieben lassen sich so zu **einer** Matrix malnehmen. Die Grafikkarte wendet sie dann auf alle Punkte an.`),
    ], S('transform')),
    sec('mistakes', 'Typische Fehler', [
      wrong(r`(3\,|\,1)\text{ um }90^{\circ}\rightarrow(1\,|\,-3)`, r`0\cdot 3+1\cdot 1=-1`, r`Das war im Uhrzeigersinn. Positiv dreht man gegen den Uhrzeigersinn, das Minus steht oben rechts.`, r`0\cdot 3+(-1)\cdot 1=-1`, undefined, r`(3\,|\,1)\text{ um }90^{\circ}\rightarrow(-1\,|\,3)`),
      ul('Die Matrizen in Leserichtung anwenden statt von rechts.', 'Um einen Punkt drehen, ohne ihn vorher in den Nullpunkt zu schieben.', 'Den Taschenrechner im Bogenmaß stehen lassen.'),
    ]),
  ],
  everyday: [
    life({ icon: '🪞', title: 'Das Selfie', situation: r`Die Frontkamera zeigt dich gespiegelt. Ein Leberfleck liegt im richtigen Bild bei (3 | 5), gemessen von der Bildmitte. Wo zeigt ihn die Vorschau?`, model: r`Spiegeln an der y-Achse: Zeilen (−1 | 0) und (0 | 1).`, calc: { 'x': [r`(-1)\cdot 3+0\cdot 5`, r`-3`], 'y': [r`0\cdot 3+1\cdot 5`, r`5`] }, result: r`Bei **(−3 | 5)**.`, insight: r`Spiegelst du zweimal, ist alles wieder wie vorher. Die Matrix ist ihre eigene Inverse. Darum reicht für „Vorschau wie Foto“ in den Einstellungen ein einziger Schalter.` }),
    life({ icon: '🎮', title: 'Die Figur schaut nach links', situation: r`Eine Spielfigur schaut nach oben, also in Richtung (0 | 1), und dreht sich um 90° gegen den Uhrzeigersinn. Wohin schaut sie?`, model: r`Die zweite Spalte der Drehmatrix ist das Ziel von (0 | 1).`, calc: { 'x': [r`0\cdot 0+(-1)\cdot 1`, r`-1`], 'y': [r`1\cdot 0+0\cdot 1`, r`0`] }, result: r`Nach **links**, Richtung (−1 | 0).`, insight: r`Auf Bildschirmen zeigt die y-Achse oft nach unten. Dann sieht dieselbe Matrix wie eine Drehung im Uhrzeigersinn aus. Wenn sich in deinem Programm alles falsch herum dreht, liegt es meistens daran.` }),
    life({ icon: '🛋️', title: 'Das Sofa um die Ecke drehen', situation: r`Im Zimmerplan steht ein Sofa mit der Ecke bei (2 | 1). Du drehst es um 90° um die Zimmerecke (1 | 1). Wo landet die Ecke des Sofas?`, model: r`Hinschieben, drehen, zurückschieben. Relativ zur Zimmerecke liegt der Punkt bei (1 | 0), gedreht bei (0 | 1).`, calc: { 'x': [r`1+0`, r`1`], 'y': [r`1+1`, r`2`] }, result: r`Bei **(1 | 2)**.`, insight: r`Ohne das Hinschieben käme (−1 | 2) heraus, mitten in der Wand. In jedem Zeichenprogramm heißt der Punkt, um den gedreht wird, Ankerpunkt.` }),
  ],
  engineering: [
    life({ icon: '🦾', title: 'Greifer am Roboterarm', situation: r`Ein Arm ist 400 mm lang und steht 60° über der Waagerechten. Wo ist seine Spitze?`, model: r`Der Punkt (400 | 0) wird um 60° gedreht.`, calc: { 'x in mm': [r`400\cdot\cos 60^{\circ}`, r`200`], 'y in mm': [r`400\cdot\sin 60^{\circ} # # 346.41`] }, result: r`Bei **(200 | 346) mm**.`, insight: r`Ein Roboter mit sechs Gelenken rechnet sechs solche Matrizen malgenommen aus, viele hundert Mal je Sekunde. In der Robotik sind sie 4×4 groß, weil noch z und die angehängte 1 dazukommen.` }),
    life({ icon: '🔧', title: 'Der schräg eingespannte Rohling', situation: r`Auf der Fräsmaschine liegt das Werkstück um 2° verdreht. Ein Loch soll bei (100 | 0) mm sein. Wie weit liegt es in y-Richtung daneben, wenn man die Verdrehung nicht beachtet?`, model: r`y nach der Drehung ist 100-mal der Sinus von 2°.`, calc: [r`100\cdot\sin 2^{\circ} # # 3.49`], result: r`Rund **3,5 mm** daneben.`, insight: r`Moderne Maschinen tasten zwei Punkte an der Kante ab, rechnen den Winkel aus und drehen das ganze Programm mit einer Matrix. Ausrichten mit dem Gummihammer ist dann nicht mehr nötig.` }),
    life({ icon: '🏎️', title: 'Die Scherung beim Blech', situation: r`Ein Blechquadrat wird beim Stanzen verschoben: Jeder Punkt rutscht um 0,2-mal seine Höhe nach rechts. Wohin kommt die Ecke (50 | 50) mm?`, model: r`Zeilen (1 | 0,2) und (0 | 1).`, calc: { 'x in mm': [r`1\cdot 50+0{,}2\cdot 50`, r`60`], 'Flächenfaktor': [r`1\cdot 1-0{,}2\cdot 0`, r`1`] }, result: r`Nach **(60 | 50) mm**.`, insight: r`Die Fläche bleibt gleich, obwohl das Quadrat schief wird. Das ist wie bei einem Kartenstapel, den du schräg schiebst: Keine Karte kommt dazu.` }),
  ],
  practice: [
    faded('Eine Zeile fehlt', r`Zeilen (0 | −1) und (1 | 0) auf (5 | 2). Was steht oben?`, 1, [r`0\cdot 5+(-1)\cdot 2`, r`0-2`, r`-2`]),
    faded('Zwei Zeilen fehlen', r`Der Punkt (8 | 0) wird um 60° gedreht. Wie groß ist x?`, 2, [r`8\cdot\cos 60^{\circ}`, r`8\cdot 0{,}5`, r`4`]),
    faded('Zwei Zeilen fehlen', r`Dreh (4 | 3) um 90° um den Punkt (1 | 1). Relativ dazu ist es (3 | 2), gedreht (−2 | 3). Wie groß ist das neue y?`, 2, [r`1\cdot 3+0\cdot 2+1`, r`3+1`, r`4`]),
  ],
  quiz: quiz(
    [r`Was steht in der ersten Spalte einer Abbildungsmatrix?`, r`\text{das Ziel von (1 | 0)}`, '', r`? das Ziel von (1 | 0) / der Drehwinkel / die Fläche`],
    [r`Bei \(B\cdot A\cdot\vec{x}\) wirkt zuerst …`, r`A`, '', r`? A / B / beide gleichzeitig`],
    [r`(2 | 0) um 90° gedreht: Wie groß ist y?`, r`2`, r`1\cdot 2+0\cdot 0=2`, r`2`],
    [r`Kann eine 2×2-Matrix den Nullpunkt verschieben?`, r`\text{nein}`, '', r`? nein / ja / nur nach rechts`],
    [r`An der x-Achse gespiegelt: Aus (3 | 4) wird y = ?`, r`-4`, r`0\cdot 3+(-1)\cdot 4=-4`, r`-4`],
  ),
  summary: [
    box(r`R=\begin{pmatrix}\cos\varphi&-\sin\varphi\\\sin\varphi&\cos\varphi\end{pmatrix}`, r`B\cdot A\cdot\vec{x}:\;\text{erst }A\text{, dann }B`),
    ol('Ziele von (1 | 0) und (0 | 1) sind die Spalten.', 'Positiv dreht gegen den Uhrzeigersinn.', 'Was neben dem Punkt steht, wirkt zuerst.', 'Verschieben: eine 1 anhängen, 3×3-Matrix.', 'Um einen Punkt: hinschieben, drehen, zurückschieben.'),
  ],
});

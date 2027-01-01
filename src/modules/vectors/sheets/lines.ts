/** Themenkarte: Geraden und Ebenen in Parameterform, Lage zweier Geraden. */
import { analogy, box, faded, h, life, ol, p, quiz, sec, sheet, show, steps, table, tip, ul, warn, wrong } from '@core/knowledge/sheet-build';
import { VG, vgLaw as L, vgSkill as S } from '../ids';

const r = String.raw;

export const LINES_SHEET = sheet({
  id: 'vg/lines', moduleId: VG, title: 'Geraden und Ebenen aufstellen', icon: '🛤️', minutes: 15,
  skills: [S('line-param'), S('line-line'), S('plane-param')],
  lead: r`Ein Roboterarm soll schräg durch ein Bauteil bohren. Die Steuerung will wissen: **Wo fängst du an, und in welche Richtung geht es?** Mehr braucht man für eine Gerade nicht. Nimmst du noch eine zweite Richtung dazu, hast du eine ganze Fläche.`,
  sections: [
    sec('idea', 'Worum geht es?', [
      analogy('Der Zug auf der Strecke', r`Ein Zug steht um null Uhr im Bahnhof A. Jede Stunde fährt er dasselbe Stück weiter, immer geradeaus. Willst du wissen, wo er um drei Uhr ist, gehst du vom Bahnhof aus dreimal dieses Stück. Um minus eine Stunde, also eine Stunde vorher, war er ein Stück vor dem Bahnhof. Mehr Angaben brauchst du nicht: **Bahnhof, Stück pro Stunde, Uhrzeit.**`, [['Bahnhof A', 'Startpunkt'], ['Stück pro Stunde', 'Richtungsvektor'], ['Uhrzeit', 'Parameter t'], ['zwei Strecken kreuzen sich', 'Schnittpunkt'], ['zwei Züge sind gleichzeitig dort', 'gleicher Parameter']], r`Eine Gerade hat keinen festen Fahrplan. Du darfst einen anderen Bahnhof auf der Strecke wählen oder das Stück verdoppeln, es bleibt dieselbe Strecke. Darum zählen hier viele verschiedene Antworten als richtig.`),
      p(r`**Das musst du schon können:** den Weg von A nach B, siehe [[vg/arrows|Pfeile mit Länge und Richtung]].`),
    ]),
    sec('line', 'Eine Gerade durch zwei Punkte', [
      p(r`Die Bohrung geht von A(1 | 0 | 2) durch B(3 | 4 | 2). **Startpunkt** ist A. Die **Richtung** ist der Weg von A nach B:`),
      show(r`\vec{x}=\begin{pmatrix}1\\0\\2\end{pmatrix}+t\cdot\begin{pmatrix}2\\4\\0\end{pmatrix}`, L('line')),
      table(['t', 'Punkt', 'wo ist das?'], ['0', '(1 | 0 | 2)', 'A'], ['0,5', '(2 | 2 | 2)', 'genau in der Mitte'], ['1', '(3 | 4 | 2)', 'B'], ['2', '(5 | 8 | 2)', 'noch einmal so weit']),
      p(r`**Liegt P(4 | 6 | 2) auf der Geraden?** Jede Zeile muss dasselbe t ergeben.`),
      steps('obere Zeile', [r`\frac{4-1}{2}`, r`1{,}5`]),
      steps('mittlere Zeile', [r`\frac{6-0}{4}`, r`1{,}5`]),
      p(r`Unten steht 2 gleich 2, das passt immer. Alle Zeilen sind sich einig, also liegt P darauf.`),
      warn(r`Nimm nie den Punkt B selbst als Richtung. Ein Ort ist kein Weg.`),
    ], S('line-param')),
    sec('two', 'Wie liegen zwei Geraden zueinander?', [
      p(r`Im Raum gibt es vier Möglichkeiten. Zwei Fragen reichen, um sie auseinanderzuhalten.`),
      table(['Richtungen', 'Punkt?', 'Lage'], ['Vielfache', 'ja', 'dieselbe Gerade'], ['Vielfache', 'nein', 'parallel'], ['keine Vielfachen', 'ja', 'Schnittpunkt'], ['keine Vielfachen', 'nein', '**windschief**']),
      p(r`**Schnittpunkt ausrechnen:** Setz beide gleich, jede mit ihrem eigenen Buchstaben. Beispiel: erste Gerade (1 | 0 | 2) + r · (2 | 4 | 0), zweite (0 | 5 | 0) + s · (3 | 1 | 2).`),
      show(r`\begin{pmatrix}1\\0\\2\end{pmatrix}+r\cdot\begin{pmatrix}2\\4\\0\end{pmatrix}=\begin{pmatrix}0\\5\\0\end{pmatrix}+s\cdot\begin{pmatrix}3\\1\\2\end{pmatrix}`, L('two-lines')),
      ol(r`Die unterste Zeile ist am leichtesten: \(2=2s\), also \(s=1\).`, r`Obere Zeile: \(1+2r=3\), also \(r=1\).`, r`**Probe mit der mittleren Zeile:** \(4\cdot 1=5+1\)? Links 4, rechts 6. Das passt nicht.`),
      p(r`Die dritte Zeile macht nicht mit. Es gibt keinen Schnittpunkt, und die Richtungen sind keine Vielfachen. Also sind die beiden **windschief**, wie eine Brücke über einer Straße.`),
      tip(r`Nimm für r und s die zwei leichtesten Zeilen. Die übrige ist immer die Probe.`),
    ], S('line-line')),
    sec('plane', 'Eine Ebene braucht zwei Richtungen', [
      p(r`Stell dich auf eine schräge Platte. Mit einer Richtung kommst du nur auf einer Linie voran. Mit **zwei verschiedenen** Richtungen erreichst du jede Stelle. Drei Punkte A(1 | 0 | 0), B(3 | 1 | 0), C(0 | 2 | 4) geben dir einen Start und zwei Wege:`),
      show(r`\vec{x}=\begin{pmatrix}1\\0\\0\end{pmatrix}+r\cdot\begin{pmatrix}2\\1\\0\end{pmatrix}+s\cdot\begin{pmatrix}-1\\2\\4\end{pmatrix}`, L('plane-param')),
      ul('Startpunkt: einer der drei Punkte.', 'Richtungen: die Wege von dort zu den anderen beiden.', 'Liegen alle drei Punkte auf einer Geraden, klappt es nicht. Dann sind die Richtungen Vielfache.'),
      p(r`Ein Tisch mit drei Beinen wackelt deshalb nie: Drei Punkte legen immer genau eine Ebene fest. Beim vierten Bein kommt es darauf an.`),
    ], S('plane-param')),
    sec('mistakes', 'Typische Fehler', [
      wrong(r`\vec{x}=\vec{a}+t\cdot\vec{b}`, r`1+1\cdot 3=3`, r`Obere Zeile mit A bei 1 und B bei 3: Nach t gleich 1 musst du in B sein. Hier landest du aber bei 4.`, r`1+1\cdot(3-1)=3`, undefined, r`\vec{x}=\vec{a}+t\cdot(\vec{b}-\vec{a})`),
      ul('Für zwei Geraden denselben Buchstaben nehmen. Dann findest du nur Treffen zur gleichen Zeit.', 'Gleiche Richtung für dieselbe Gerade halten. Erst die Punktprobe entscheidet.', 'Im Raum „kein Schnittpunkt“ für parallel halten.'),
    ]),
  ],
  everyday: [
    life({ icon: '✈️', title: 'Kondensstreifen am Himmel', situation: r`Zwei Flugzeuge ziehen Streifen, die sich von unten gesehen kreuzen. Das eine fliegt auf 10 km Höhe, das andere auf 11 km. Haben sie sich wirklich fast getroffen?`, model: r`Beide Flugbahnen sind waagerechte Geraden. In der dritten Zeile steht einmal immer 10, einmal immer 11.`, calc: { 'Höhenunterschied in km': [r`11-10`, r`1`] }, result: r`Nein. Die Bahnen sind **windschief** und bleiben immer mindestens 1 km auseinander.`, insight: r`Von unten siehst du nur zwei der drei Koordinaten. Darum legt die Flugsicherung Flugzeuge, die sich kreuzen, in verschiedene Höhen.` }),
    life({ icon: '🚦', title: 'Treffen an der Kreuzung', situation: r`Lena fährt mit dem Rad von (0 | 0) los, jede Minute 200 m nach Osten und 100 m nach Norden. Tom startet gleichzeitig bei (1200 | 0) und fährt jede Minute 200 m nach Norden. Kreuzen sich ihre Wege, und treffen sie sich?`, model: r`Obere Zeile: \(200r=1200\). Untere Zeile: \(100r=200s\).`, calc: { 'Lena ist dort nach Minuten': [r`\frac{1200}{200}`, r`6`], 'Tom ist dort nach Minuten': [r`\frac{100\cdot 6}{200}`, r`3`] }, result: r`Die Wege kreuzen sich bei (1200 | 600), aber Tom ist **3 Minuten** früher da.`, insight: r`Genau deshalb braucht jede Gerade ihren eigenen Buchstaben. Mit demselben t für beide hättest du behauptet, dass es gar keine Kreuzung gibt.` }),
    life({ icon: '🪑', title: 'Der wackelnde Tisch', situation: r`Die Enden von drei Tischbeinen stehen bei (0 | 0 | 0), (80 | 0 | 0) und (0 | 60 | 1), in cm. Das vierte steht bei (80 | 60 | 0). Wackelt der Tisch?`, model: r`Die Ebene durch die ersten drei hat die Richtungen (80 | 0 | 0) und (0 | 60 | 1). Bei (80 | 60) braucht man beide genau einmal.`, calc: { 'nötige Höhe in cm': [r`0+1\cdot 0+1\cdot 1`, r`1`] }, result: r`Das vierte Bein müsste bei 1 cm stehen, es steht bei 0. Er **wackelt**.`, insight: r`Ein Bierdeckel von 1 cm Dicke würde helfen. Oder du drehst den Tisch, bis der unebene Boden passt.` }),
  ],
  engineering: [
    life({ icon: '🤖', title: 'Bohrung durch eine Welle', situation: r`Ein Ölkanal soll von P(10 | 0 | 40) nach Q(50 | 30 | 40) gebohrt werden, in mm. Bei x = 30 kreuzt er eine Nut, die von y = 12 bis y = 18 reicht. Trifft der Bohrer sie?`, model: r`Gerade mit Richtung (40 | 30 | 0). Erst t für x = 30, dann y.`, calc: { 't': [r`\frac{30-10}{40}`, r`0{,}5`], 'y an dieser Stelle': [r`0+0{,}5\cdot 30`, r`15`] }, result: r`Ja, genau in der Mitte bei **y = 15**.`, insight: r`Mit t = 0,5 weißt du nebenbei: Nach der halben Bohrtiefe ist die Nut erreicht. Ab da muss langsamer gebohrt werden.` }),
    life({ icon: '🚇', title: 'Zwei Tunnel unter der Stadt', situation: r`Ein Abwasserrohr verläuft entlang (0 | 0 | −5) + r · (4 | 2 | 0), ein U-Bahn-Tunnel entlang (0 | 9 | −12) + s · (2 | −1 | 1), alles in Metern. Stoßen sie zusammen?`, model: r`Untere Zeile: \(-5=-12+s\), also \(s=7\). Obere Zeile: \(4r=2s\). Die mittlere ist die Probe.`, calc: { 'r': [r`\frac{2\cdot 7}{4}`, r`3{,}5`], 'links in der Mitte': [r`2\cdot 3{,}5`, r`7`], 'rechts in der Mitte': [r`9-7`, r`2`] }, result: r`7 ist nicht 2. Die Mittellinien treffen sich **nicht**.`, insight: r`Ob es wirklich passt, sagt erst der Abstand, denn beide sind dick. Wie das geht, steht in [[vg/space|Winkel und Abstände im Raum]].` }),
    life({ icon: '🏠', title: 'Solarmodul auf dem Dach', situation: r`Eine Dachfläche hat die Ecke (0 | 0 | 3) m. Entlang der Traufe geht es (1 | 0 | 0), die Schräge hinauf (0 | 0,8 | 0,6). Ein Modul soll 2 m entlang der Traufe und 5 m die Schräge hinauf sitzen. In welcher Höhe ist das?`, model: r`Ebene mit Startpunkt und zwei Richtungen der Länge 1. Setz \(r=2\) und \(s=5\) ein.`, calc: { 'Höhe in m': [r`3+2\cdot 0+5\cdot 0{,}6`, r`6`], 'nach hinten in m': [r`0+2\cdot 0+5\cdot 0{,}8`, r`4`] }, result: r`Bei **(2 | 4 | 6)**, also in 6 m Höhe.`, insight: r`Weil beide Richtungen die Länge 1 haben, sind r und s echte Meter auf dem Dach. So werden Maße vom Plan auf die schräge Fläche übertragen.` }),
  ],
  practice: [
    faded('Eine Zeile fehlt', r`Gerade (2 | 1) + t · (3 | −2). Wie heißt die obere Koordinate bei \(t=4\)?`, 1, [r`2+4\cdot 3`, r`2+12`, r`14`]),
    faded('Zwei Zeilen fehlen', r`Gerade durch A(1 | 5 | 2) und B(4 | 5 | 8). Wie heißt die untere Koordinate genau in der Mitte?`, 2, [r`2+\frac{1}{2}\cdot(8-2)`, r`2+3`, r`5`]),
    faded('Zwei Zeilen fehlen', r`Ebene mit Start 1 und Richtungen 2 und −3 in der oberen Zeile. Was steht dort für \(r=3\), \(s=2\)?`, 2, [r`1+3\cdot 2+2\cdot(-3)`, r`1+6-6`, r`1`]),
  ],
  quiz: quiz(
    [r`Gerade durch A(2 | 7) und B(5 | 3). Wie heißt der untere Eintrag der Richtung?`, r`-4`, r`3-7=-4`, r`-4`],
    [r`Gerade (1 | 2) + t · (3 | 4). Bei welchem t liegt (10 | 14)?`, r`3`, r`\frac{10-1}{3}=3`, r`3`],
    [r`Richtungen (1 | 2 | 3) und (2 | 4 | 6), kein gemeinsamer Punkt. Lage?`, r`\text{parallel}`, '', r`? parallel / windschief / dieselbe Gerade`],
    [r`Wie viele Richtungen braucht eine Ebene?`, r`2`, '', r`2`],
    [r`Zwei Zeilen ergeben r und s, die dritte passt nicht. Was heißt das?`, r`\text{windschief}`, '', r`? windschief / Schnittpunkt / parallel`],
  ),
  summary: [
    box(r`\vec{x}=\vec{a}+t\cdot(\vec{b}-\vec{a})`, r`\vec{x}=\vec{a}+r\cdot\vec{u}+s\cdot\vec{v}`),
    h('Zwei Geraden, zwei Fragen'),
    ol('Sind die Richtungen Vielfache?', 'Gibt es einen gemeinsamen Punkt? Jede Gerade mit eigenem Buchstaben, dritte Zeile als Probe.'),
  ],
});

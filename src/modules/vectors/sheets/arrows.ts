/** Themenkarte: Punkte, Pfeile, Länge. */
import { analogy, box, faded, life, ol, p, quiz, sec, sheet, show, steps, table, tip, ul, warn, wrong } from '@core/knowledge/sheet-build';
import { VG, vgLaw as L, vgSkill as S } from '../ids';

const r = String.raw;

export const ARROWS_SHEET = sheet({
  id: 'vg/arrows', moduleId: VG, title: 'Pfeile mit Länge und Richtung', icon: '🏹', minutes: 14,
  skills: [S('points'), S('combine'), S('length')],
  lead: r`Wie stark zieht ein Seil? **„100 Newton“** ist nur die halbe Antwort. Es fehlt noch: wohin? Ein Vektor sagt beides auf einmal. Er ist ein Pfeil, aufgeschrieben als zwei oder drei Zahlen. Rechnen kannst du damit fast wie mit gewöhnlichen Zahlen.`,
  sections: [
    sec('idea', 'Worum geht es?', [
      analogy('Die Schatzkarte', r`Auf einer Schatzkarte steht: „Geh vom alten Baum 3 Schritte nach Osten und 4 nach Norden.“ Das ist ein Vektor. Er sagt nicht, **wo** der Schatz liegt, sondern **wie du hinkommst**. Fängst du an einem anderen Baum an, landest du woanders, aber der Weg bleibt derselbe. Ein Punkt ist ein Ort, ein Vektor ist ein Weg.`, [['alter Baum', 'Startpunkt'], ['3 nach Osten, 4 nach Norden', 'Einträge des Vektors'], ['Luftlinie zum Schatz', 'Betrag, die Länge des Pfeils'], ['zwei Anweisungen nacheinander', 'Vektoren addieren']], r`Auf der Karte gibt es nur zwei Richtungen. Im Raum kommt die Höhe als dritte Zahl dazu, gerechnet wird genauso.`),
      p(r`**Das musst du schon können:** Rechnen mit negativen Zahlen und den Satz des Pythagoras, siehe [[vg/triangles|Dreiecke berechnen]].`),
    ]),
    sec('points', 'Der Weg von A nach B', [
      p(r`Der Haken eines Krans hängt bei A(1 | 2 | 3) und soll nach B(4 | 0 | 8). Die Zahlen bedeuten: so weit rechts, so weit hinten, so hoch. Wie weit muss er in jede Richtung fahren? **Ende minus Anfang**, jede Richtung für sich:`),
      table(['Richtung', 'Ende', 'Anfang', 'Weg'], ['rechts', '4', '1', '**3**'], ['hinten', '0', '2', '**−2**'], ['hoch', '8', '3', '**5**']),
      show(r`\overrightarrow{AB}=\begin{pmatrix}4-1\\0-2\\8-3\end{pmatrix}=\begin{pmatrix}3\\-2\\5\end{pmatrix}`, L('connect')),
      p(r`Das Minus heißt: Er fährt nach vorn statt nach hinten. Punkte schreibst du nebeneinander mit Strichen, Vektoren untereinander in Klammern.`),
      tip(r`**Probe:** Anfang plus Weg muss das Ende ergeben. Hier \(1+3=4\), \(2-2=0\), \(3+5=8\).`),
    ], S('points')),
    sec('combine', 'Addieren und strecken', [
      p(r`**Addieren** heißt: einen Weg nach dem anderen gehen. Du zählst einfach die Einträge zusammen. Ziehen zwei Seile an einem Haken, ist die Summe die eine Kraft, die dasselbe bewirkt.`),
      p(r`**Strecken** heißt: mit einer Zahl malnehmen. 2 macht den Pfeil doppelt so lang, \(\frac{1}{2}\) halb so lang, ein Minus dreht ihn um.`),
      show(r`2\cdot\begin{pmatrix}1\\3\end{pmatrix}-\begin{pmatrix}4\\1\end{pmatrix}=\begin{pmatrix}-2\\5\end{pmatrix}`, L('combine')),
      steps('Die obere Zeile', [r`2\cdot 1-4`, r`-2`]),
      steps('Die untere Zeile', [r`2\cdot 3-1`, r`5`]),
      warn(r`Die Zahl davor gilt für **jeden** Eintrag. Streckst du nur einen, zeigt der Pfeil plötzlich woandershin.`),
    ], S('combine')),
    sec('length', 'Wie lang ist der Pfeil?', [
      p(r`Die Einträge stehen im rechten Winkel zueinander. Also hilft Pythagoras, im Raum einfach mit drei Quadraten:`),
      show(r`|\vec{a}|=\sqrt{a_1^2+a_2^2+a_3^2}`, L('length')),
      steps('Länge von (2 | 3 | 6)', [r`\sqrt{2^2+3^2+6^2}`, r`\sqrt{49}`, r`7`]),
      p(r`Teilst du jeden Eintrag durch die Länge, bekommst du einen Pfeil, der genau **1 lang** ist. Das ist der Einheitsvektor, die reine Richtung. Mal 100 N ergibt er eine Kraft von 100 N in diese Richtung.`),
      show(r`\vec{F}=100\cdot\frac{1}{7}\cdot\begin{pmatrix}2\\3\\6\end{pmatrix}`),
    ], S('length')),
    sec('mistakes', 'Typische Fehler', [
      wrong(r`\left|\begin{pmatrix}a\\b\end{pmatrix}\right|=a+b`, r`\sqrt{6^2+8^2}=6+8`, r`Links steht 10, rechts 14. Addierst du die Einträge, misst du den Umweg am Rand entlang.`, r`\sqrt{6^2+8^2}=10`, undefined, r`\left|\begin{pmatrix}a\\b\end{pmatrix}\right|=\sqrt{a^2+b^2}`),
      ul('Anfang minus Ende rechnen. Der Pfeil zeigt dann zurück.', 'Glauben, lauter Einsen hätten die Länge 1. Der Pfeil (1 | 1 | 1) ist rund 1,73 lang.', 'Punkt und Vektor verwechseln. Ein Punkt hat keine Länge.'),
    ]),
  ],
  everyday: [
    life({ icon: '🛶', title: 'Mit dem Boot über den Fluss', situation: r`Du paddelst mit 4 km/h genau quer über einen Fluss. Die Strömung schiebt dich gleichzeitig mit 3 km/h flussabwärts. Wie schnell bewegst du dich wirklich über Grund, und wohin?`, model: r`Zwei Bewegungen gleichzeitig addieren sich als Pfeile: 3 zur Seite, 4 nach vorn.`, calc: { 'Tempo über Grund': [r`\sqrt{3^2+4^2}`, r`5`] }, result: r`**5 km/h**, schräg flussabwärts.`, insight: r`Schneller drüben bist du durch die Strömung nicht. Nach vorn sind es immer noch 4 km/h. Willst du genau gegenüber ankommen, musst du schräg gegen die Strömung paddeln.` }),
    life({ icon: '🚁', title: 'Die Drohne fliegt heim', situation: r`Deine Drohne ist 60 m nach Osten, 20 m nach Süden und 30 m nach oben geflogen. Der Akku reicht noch für 80 m. Schafft sie den Rückflug auf geradem Weg?`, model: r`Der Rückweg ist derselbe Pfeil umgekehrt. Seine Länge bleibt gleich.`, calc: [r`\sqrt{60^2+(-20)^2+30^2}`, r`70`], result: r`Der Rückweg ist **70 m** lang. Das reicht knapp.`, insight: r`Einzeln nacheinander geflogen wären es 110 m. Darum fliegt die „Nach Hause“-Taste immer den direkten Weg.` }),
    life({ icon: '🛷', title: 'Zu zweit am Schlitten', situation: r`Zwei Kinder ziehen an einem Schlitten. Das eine zieht mit 30 N nach vorn und 10 N nach links, das andere mit 40 N nach vorn und 10 N nach rechts. Wohin bewegt sich der Schlitten, und mit welcher Kraft?`, model: r`Einträge addieren: nach vorn \(30+40\), zur Seite \(10-10\).`, calc: { 'nach vorn in N': [r`30+40`, r`70`], 'zur Seite in N': [r`10-10`, r`0`] }, result: r`**70 N** genau nach vorn.`, insight: r`Die beiden Kräfte zur Seite heben sich auf. Sie machen müde, bringen aber nichts. Darum ist es am besten, wenn beide gerade nach vorn ziehen.` }),
  ],
  engineering: [
    life({ icon: '🏗️', title: 'Das Spannseil am Mast', situation: r`Ein Antennenmast steht im Ursprung, das Seil ist in 6 m Höhe befestigt. Der Anker sitzt 3 m daneben und 2 m dahinter im Boden. Im Seil herrschen 14 kN Zug. Wie stark zieht das Seil nach unten und wie stark zur Seite?`, model: r`Weg vom Mast zum Anker: (3 | 2 | −6). Länge ausrechnen, durch sie teilen, mal 14.`, calc: { 'Länge in m': [r`\sqrt{3^2+2^2+(-6)^2}`, r`7`], 'nach unten in kN': [r`\frac{14}{7}\cdot 6`, r`12`], 'zur Seite in kN': [r`\frac{14}{7}\cdot 3`, r`6`] }, result: r`**12 kN** nach unten, 6 kN zur Seite und 4 kN nach hinten.`, insight: r`Der größte Teil drückt den Mast nur in den Boden. Je weiter der Anker draußen sitzt, desto mehr hilft das Seil gegen Umkippen.` }),
    life({ icon: '⚙️', title: 'Kräfte am Knoten', situation: r`An einem Knoten in einem Fachwerk greifen zwei Stäbe an: einer mit (3 | 4) kN, einer mit (−5 | 1) kN. Der dritte Stab muss alles im Gleichgewicht halten. Welche Kraft muss er liefern?`, model: r`Alle drei zusammen müssen null ergeben. Der dritte ist also die Summe der ersten beiden mit umgedrehtem Vorzeichen.`, calc: { 'waagerecht': [r`-(3+(-5))`, r`2`], 'senkrecht': [r`-(4+1)`, r`-5`], 'Betrag in kN': [r`\sqrt{2^2+(-5)^2} # # 5.39`] }, result: r`**(2 | −5) kN**, zusammen rund 5,4 kN.`, insight: r`Genau so entstehen in der Technischen Mechanik die Gleichgewichtsbedingungen: Summe aller Kräfte gleich null, waagerecht und senkrecht getrennt.` }),
    life({ icon: '🤖', title: 'Der Roboterarm fährt los', situation: r`Ein Roboter soll sein Werkzeug von (100 | 50 | 200) nach (160 | 130 | 200) bringen, in mm, und zwar mit 50 mm pro Sekunde. Wie lange dauert das, und wie schnell muss er sich in x- und in y-Richtung bewegen?`, model: r`Weg (60 | 80 | 0), seine Länge, dann durch die Länge teilen und mal 50.`, calc: { 'Weg in mm': [r`\sqrt{60^2+80^2+0^2}`, r`100`], 'Dauer in s': [r`\frac{100}{50}`, r`2`], 'Tempo in x-Richtung': [r`50\cdot\frac{60}{100}`, r`30`] }, result: r`**2 Sekunden**, mit 30 mm/s in x- und 40 mm/s in y-Richtung.`, insight: r`Jede Achse hat ihren eigenen Motor. Nur wenn beide im Verhältnis 3 zu 4 laufen, fährt das Werkzeug wirklich gerade.` }),
  ],
  practice: [
    faded('Eine Zeile fehlt', r`Wie lang ist der Vektor (4 | 4 | 7)?`, 1, [r`\sqrt{4^2+4^2+7^2}`, r`\sqrt{81}`, r`9`]),
    faded('Zwei Zeilen fehlen', r`Wie weit liegen A(1 | 2 | 0) und B(3 | 5 | 6) auseinander? Der Weg ist (2 | 3 | 6).`, 2, [r`\sqrt{(3-1)^2+(5-2)^2+(6-0)^2}`, r`\sqrt{4+9+36}`, r`7`]),
    faded('Zwei Zeilen fehlen', r`Rechne \(3\cdot\vec{a}-2\cdot\vec{b}\) für die oberen Einträge 4 und −1.`, 2, [r`3\cdot 4-2\cdot(-1)`, r`12+2`, r`14`]),
  ],
  quiz: quiz(
    [r`Von A(2 | 5) nach B(9 | 5): Wie groß ist der obere Eintrag des Wegs?`, r`7`, r`9-2=7`, r`7`],
    [r`Wie lang ist (6 | 8)?`, r`10`, r`\sqrt{6^2+8^2}=10`, r`10`],
    [r`Ein Vektor ist 5 lang. Wie lang ist er, wenn du ihn mit −3 malnimmst?`, r`15`, r`3\cdot 5=15`, r`15`],
    [r`Was ist (1 | 1 | 1)?`, r`\text{rund 1,73 lang}`, '', r`? rund 1,73 lang / 1 lang / 3 lang`],
    [r`Oberer Eintrag von \(2\cdot\vec{a}+\vec{b}\), wenn oben 3 und −4 stehen?`, r`2`, r`2\cdot 3-4=2`, r`2`],
  ),
  summary: [
    box(r`\overrightarrow{AB}=\text{Ende}-\text{Anfang}`, r`|\vec{a}|=\sqrt{a_1^2+a_2^2+a_3^2}`, r`\vec{e}=\frac{1}{|\vec{a}|}\cdot\vec{a}`),
    ol('Weg: Ende minus Anfang.', 'Addieren: Zeile für Zeile.', 'Strecken: jeden Eintrag.', 'Länge: Quadrate addieren, Wurzel ziehen.', 'Kraft: Richtung auf Länge 1 bringen, mal Stärke.'),
  ],
});

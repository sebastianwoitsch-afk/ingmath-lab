/** Themenkarte: Skalarprodukt, Winkel und Kraftzerlegung. */
import { analogy, box, faded, life, ol, p, quiz, sec, sheet, show, steps, table, tip, ul, warn, wrong } from '@core/knowledge/sheet-build';
import { VG, vgLaw as L, vgSkill as S } from '../ids';

const r = String.raw;

export const PRODUCTS_SHEET = sheet({
  id: 'vg/products', moduleId: VG, title: 'Wie viel zeigt in meine Richtung?', icon: '🛷', minutes: 14,
  skills: [S('dot'), S('project')],
  lead: r`Du ziehst einen Schlitten an einer schrägen Schnur. Ein Teil deiner Kraft zieht ihn vorwärts, der Rest hebt ihn nur ein wenig an. **Wie viel kommt vorn an?** Das Skalarprodukt beantwortet diese Frage für beliebige Richtungen. Ganz nebenbei verrät es dir jeden Winkel.`,
  sections: [
    sec('idea', 'Worum geht es?', [
      analogy('Der Schatten auf dem Boden', r`Halte einen Stab schräg über den Boden, die Sonne steht genau senkrecht darüber. Sein **Schatten** ist der Teil des Stabs, der in Bodenrichtung zeigt. Liegt der Stab flach, ist der Schatten so lang wie er selbst. Stellst du ihn auf, wird der Schatten kürzer. Steht er senkrecht, ist der Schatten verschwunden. Neigst du ihn über die Senkrechte hinaus, fällt der Schatten auf die andere Seite.`, [['Stab', 'Kraft oder Vektor a'], ['Boden', 'Richtung b'], ['Schatten', 'Projektion von a auf b'], ['kein Schatten', 'Skalarprodukt 0, rechter Winkel'], ['Schatten auf der anderen Seite', 'Skalarprodukt negativ']], r`Das Skalarprodukt ist nicht der Schatten selbst, sondern Schatten mal Länge von b. Darum musst du für die Projektion noch teilen.`),
      p(r`**Das musst du schon können:** Vektoren und ihre Länge, siehe [[vg/arrows|Pfeile mit Länge und Richtung]].`),
    ]),
    sec('dot', 'So rechnest du es aus', [
      p(r`**Zeile mal Zeile, alles addieren.** Heraus kommt eine einzige Zahl, kein Pfeil.`),
      show(r`\begin{pmatrix}2\\1\\-2\end{pmatrix}\cdot\begin{pmatrix}3\\0\\3\end{pmatrix}=0`, L('dot')),
      steps('Nachgerechnet', [r`2\cdot 3+1\cdot 0+(-2)\cdot 3`, r`6+0-6`, r`0`]),
      table(['Ergebnis', 'Winkel', 'heißt'], ['positiv', 'unter 90°', 'eher zusammen'], ['**0**', 'genau 90°', 'senkrecht'], ['negativ', 'über 90°', 'gegeneinander']),
      p(r`Hier kommt 0 heraus. Die beiden Richtungen stehen senkrecht aufeinander, und du hast das ganz ohne Geodreieck herausgefunden.`),
      p(r`Willst du den **genauen Winkel**, teil durch beide Längen und drück arccos. Für (3 | 4) und (4 | 3):`),
      steps('Kosinus des Winkels', [r`\frac{3\cdot 4+4\cdot 3}{\sqrt{3^2+4^2}\cdot\sqrt{4^2+3^2}}`, r`\frac{24}{25}`, r`0{,}96`]),
      p(r`Der Taschenrechner macht daraus mit arccos rund 16,3°.`),
    ], S('dot')),
    sec('project', 'Eine Kraft zerlegen', [
      p(r`**Mit Winkel** geht es am schnellsten. Die Komponente, die am Winkel anliegt, bekommt den Kosinus, die andere den Sinus. Du ziehst mit 100 N unter 30°:`),
      steps('nach vorn in N', [r`100\cdot\cos 30^{\circ} # # 86.60`]),
      steps('nach oben in N', [r`100\cdot\sin 30^{\circ}`, r`50`]),
      p(r`**Mit Vektoren** brauchst du gar keinen Winkel. Wie viel von (4 | 3) zeigt in Richtung (1 | 1)?`),
      steps('Wie oft passt die Richtung hinein?', [r`\frac{4\cdot 1+3\cdot 1}{1^2+1^2} # Skalarprodukt durch Länge im Quadrat`, r`3{,}5`]),
      show(r`\vec{a}_b=\frac{\vec{a}\cdot\vec{b}}{|\vec{b}|^2}\cdot\vec{b}=3{,}5\cdot\begin{pmatrix}1\\1\end{pmatrix}`, L('project')),
      p(r`Der Rest \((4-3{,}5\;|\;3-3{,}5)\), also (0,5 | −0,5), steht senkrecht dazu. Zusammen ergeben beide wieder die ganze Kraft.`),
      tip(r`**Probe:** Rest mal Richtung muss 0 ergeben. Hier \(0{,}5\cdot 1-0{,}5\cdot 1=0\).`),
      warn(r`Auf einer schiefen Ebene ist der Winkel der Rampe auch der Winkel zwischen Gewicht und **Senkrechter zur Rampe**. Darum gehört zum Hinunterrutschen der Sinus. Denk an eine fast flache Rampe: Da rutscht fast nichts.`),
    ], S('project')),
    sec('mistakes', 'Typische Fehler', [
      wrong(r`\begin{pmatrix}1\\2\end{pmatrix}\cdot\begin{pmatrix}3\\4\end{pmatrix}=\begin{pmatrix}3\\8\end{pmatrix}`, r`1\cdot 3+2\cdot 4=3\cdot 8`, r`Das Skalarprodukt ist 11. Die Teilergebnisse 3 und 8 werden noch addiert, nicht stehen gelassen und nicht malgenommen.`, r`1\cdot 3+2\cdot 4=11`, undefined, r`\begin{pmatrix}1\\2\end{pmatrix}\cdot\begin{pmatrix}3\\4\end{pmatrix}=11`),
      ul('Bei der Projektion nur einmal durch die Länge teilen.', 'Das Vorzeichen verlieren. Dann wird aus einem stumpfen Winkel ein spitzer.', 'Sinus und Kosinus vertauschen. Prüf mit einem ganz kleinen Winkel, was dann fast alles abbekommen müsste.'),
    ]),
  ],
  everyday: [
    life({ icon: '🧳', title: 'Der Rollkoffer', situation: r`Du ziehst deinen Koffer mit 40 N am Griff, die Zugstange steht 50° zum Boden. Ein Freund hat eine längere Stange und zieht mit derselben Kraft unter 30°. Bei wem rollt der Koffer leichter?`, model: r`Nur der waagerechte Teil rollt den Koffer: Kraft mal Kosinus.`, calc: { 'du in N': [r`40\cdot\cos 50^{\circ} # # 25.71`], 'dein Freund in N': [r`40\cdot\cos 30^{\circ} # # 34.64`] }, result: r`Bei deinem Freund. Er bekommt rund **9 N** mehr nach vorn.`, insight: r`Dafür hebst du den Koffer stärker an, und die Rollen werden entlastet. Auf Kies kann das sogar besser sein.` }),
    life({ icon: '🚲', title: 'Wind von schräg vorn', situation: r`Du fährst genau nach Norden. Der Wind weht mit 20 km/h und kommt aus 60° rechts von deiner Fahrtrichtung. Wie viel Gegenwind spürst du wirklich?`, model: r`Gegenwind ist der Teil des Winds, der gegen deine Fahrtrichtung zeigt.`, calc: [r`20\cdot\cos 60^{\circ}`, r`10`], result: r`Nur **10 km/h** Gegenwind.`, insight: r`Der Rest drückt dich zur Seite. Kommt der Wind genau von der Seite, ist der Kosinus 0, und du hast gar keinen Gegenwind, nur einen Grund, dich schief zu legen.` }),
    life({ icon: '🖼️', title: 'Ist die Ecke rechtwinklig?', situation: r`Du zimmerst einen Bilderrahmen und zeichnest die Kanten auf kariertes Papier: Eine geht 12 Kästchen nach rechts und 5 nach oben, die andere 5 nach links und 12 nach oben. Ist die Ecke genau rechtwinklig?`, model: r`Skalarprodukt der beiden Kanten (12 | 5) und (−5 | 12).`, calc: [r`12\cdot(-5)+5\cdot 12`, r`0`], result: r`**Ja**, genau 90°.`, insight: r`So baust du zu jedem Pfeil in der Ebene einen senkrechten: Zahlen vertauschen und eines der Vorzeichen umdrehen.` }),
  ],
  engineering: [
    life({ icon: '🚚', title: 'Hält die Ladung auf der Rampe?', situation: r`Ein Lkw steht an einer 12° steilen Rampe. Auf der Ladefläche liegt eine Kiste mit 5000 N Gewicht. Haftreibung hält sie, solange die Kraft nach unten kleiner ist als 0,3-mal der Druck auf die Fläche.`, model: r`Hangabtrieb mit Sinus, Druck auf die Fläche mit Kosinus.`, calc: { 'zieht hinunter, in N': [r`5000\cdot\sin 12^{\circ} # # 1039.56`], 'hält höchstens, in N': [r`0{,}3\cdot 5000\cdot\cos 12^{\circ} # # 1467.22`] }, result: r`Die Kiste **hält**: 1040 N gegen 1467 N.`, insight: r`Das Gewicht kürzt sich heraus. Es kommt nur auf den Winkel und die Reibung an. Ab etwa 16,7° rutscht jede Kiste, egal wie schwer.` }),
    life({ icon: '⚡', title: 'Arbeit eines Förderbands', situation: r`Ein Förderband zieht ein Paket mit der Kraft (30 | 0 | 40) N und bewegt es um (5 | 2 | 3) m. Wie viel Energie steckt es hinein?`, model: r`Arbeit ist Kraft mal Weg, und zwar nur der Teil in Wegrichtung. Das ist genau das Skalarprodukt.`, calc: [r`30\cdot 5+0\cdot 2+40\cdot 3`, r`270`], result: r`**270 Joule**.`, insight: r`Die 2 m zur Seite kosten nichts, weil in dieser Richtung keine Kraft wirkt. So trennt die Rechnung von selbst, was zählt.` }),
    life({ icon: '🔧', title: 'Stab im Fachwerk', situation: r`An einem Knoten zieht eine Last mit (6 | −8) kN. Ein Stab verläuft in Richtung (3 | 4). Welcher Teil der Last geht in diesen Stab, wenn du sie senkrecht darauf projizierst?`, model: r`Skalarprodukt durch die Länge der Richtung ergibt die Kraft längs des Stabs.`, calc: [r`\frac{6\cdot 3+(-8)\cdot 4}{\sqrt{3^2+4^2}}`, r`-\frac{14}{5}`, r`-2{,}8`], result: r`**2,8 kN Druck**, denn das Minus heißt: gegen die Stabrichtung.`, insight: r`In der Statik heißt Minus Druck und Plus Zug. Druckstäbe müssen dicker sein, weil sie ausknicken können.` }),
  ],
  practice: [
    faded('Eine Zeile fehlt', r`Rechne das Skalarprodukt von (1 | 4 | −2) und (3 | 2 | 5) aus.`, 1, [r`1\cdot 3+4\cdot 2+(-2)\cdot 5`, r`3+8-10`, r`1`]),
    faded('Zwei Zeilen fehlen', r`Welches k macht (2 | 3) und (6 | k) senkrecht? Setz zur Probe \(k=-4\) ein.`, 2, [r`2\cdot 6+3\cdot(-4)`, r`12-12`, r`0`]),
    faded('Zwei Zeilen fehlen', r`Wie oft steckt (2 | 1) in der Projektion von (6 | 3) auf (2 | 1)?`, 2, [r`\frac{6\cdot 2+3\cdot 1}{2^2+1^2}`, r`\frac{15}{5}`, r`3`]),
  ],
  quiz: quiz(
    [r`Skalarprodukt von (5 | 2) und (1 | 3)?`, r`11`, r`5\cdot 1+2\cdot 3=11`, r`11`],
    [r`Das Skalarprodukt ist −7. Was für ein Winkel?`, r`\text{stumpf}`, '', r`? stumpf / spitz / rechter Winkel`],
    [r`Was kommt beim Skalarprodukt heraus?`, r`\text{eine Zahl}`, '', r`? eine Zahl / ein Vektor / ein Winkel`],
    [r`60 N ziehen unter 60° zum Boden. Wie viel davon waagerecht?`, r`30`, r`60\cdot\cos 60^{\circ}=30`, r`30`],
    [r`Auf einer flachen Rampe: Welche Kraft ist größer?`, r`\text{Druck auf die Rampe}`, '', r`? Druck auf die Rampe / Zug nach unten / beide gleich`],
  ),
  summary: [
    box(r`\vec{a}\cdot\vec{b}=a_1b_1+a_2b_2+a_3b_3`, r`\cos\varphi=\frac{\vec{a}\cdot\vec{b}}{|\vec{a}|\cdot|\vec{b}|}`, r`\vec{a}_b=\frac{\vec{a}\cdot\vec{b}}{|\vec{b}|^2}\cdot\vec{b}`),
    ol('Zeile mal Zeile, alles addieren: eine Zahl.', 'Null heißt senkrecht.', 'Winkel: durch beide Längen teilen, dann arccos.', 'Kraft mit Winkel: anliegend Kosinus, gegenüber Sinus.', 'Kraft ohne Winkel: Projektion, durch die Länge im Quadrat.'),
  ],
});

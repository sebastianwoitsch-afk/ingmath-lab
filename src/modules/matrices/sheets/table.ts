/** Themenkarte: Matrizen lesen, malnehmen. */
import { analogy, box, faded, life, ol, p, quiz, sec, sheet, show, steps, table, tip, ul, warn, wrong } from '@core/knowledge/sheet-build';
import { MX, mxLaw as L, mxSkill as S } from '../ids';

const r = String.raw;

export const TABLE_SHEET = sheet({
  id: 'mx/table', moduleId: MX, title: 'Die Stückliste', icon: '📋', minutes: 15,
  skills: [S('read'), S('mat-vec'), S('mat-mul')],
  lead: r`Ein Regal braucht Bretter und Schrauben, ein Tisch auch, nur andere Mengen. Schreibst du das als Tabelle auf, hast du schon eine **Matrix**. Und wenn du ausrechnest, was du für drei Regale und zwei Tische einkaufen musst, hast du sie schon malgenommen.`,
  sections: [
    sec('idea', 'Worum geht es?', [
      analogy('Die Stückliste in der Werkstatt', r`An der Wand hängt ein Blatt. In der ersten Zeile stehen Bretter: 4 je Regal, 5 je Tisch. In der zweiten Schrauben: 16 je Regal, 20 je Tisch. Der Auftrag lautet: 3 Regale, 2 Tische. Du fährst mit dem Finger die Zeile „Bretter“ entlang, nimmst jede Zahl mal der Stückzahl und zählst zusammen. Dann die Zeile „Schrauben“.`, [['Blatt an der Wand', 'Matrix'], ['Zeile', 'ein Teil, zum Beispiel Bretter'], ['Spalte', 'ein Produkt, zum Beispiel Regal'], ['Auftrag', 'Vektor'], ['Einkaufszettel', 'Ergebnis von Matrix mal Vektor']], r`Eine Stückliste hat nur positive Zahlen. In einer Matrix dürfen auch negative stehen, und sie kann auch Bewegungen beschreiben, nicht nur Mengen.`),
      p(r`**Das musst du schon können:** malnehmen und addieren, auch mit negativen Zahlen. Mehr nicht.`),
    ]),
    sec('read', 'Lesen, addieren, transponieren', [
      show(r`A=\begin{pmatrix}4&5\\16&20\end{pmatrix}`, L('read')),
      p(r`**Erst die Zeile, dann die Spalte.** \(a_{21}\) steht in Zeile 2, Spalte 1, also 16. Wie im Kino: erst die Reihe, dann der Platz.`),
      p(r`**Addieren** geht Platz für Platz, wenn beide Tabellen gleich groß sind. Zwei Lager mit je einer Bestandsliste ergeben so eine gemeinsame Liste.`),
      p(r`**Transponieren** heißt: Zeilen werden zu Spalten. Man schreibt ein kleines T oben hin.`),
      show(r`A^T=\begin{pmatrix}4&16\\5&20\end{pmatrix}`),
      tip(r`Die Diagonale von links oben nach rechts unten bleibt beim Transponieren stehen. Alles andere klappt um sie herum.`),
    ], S('read')),
    sec('vector', 'Matrix mal Vektor', [
      p(r`Der Auftrag ist (3 | 2): 3 Regale, 2 Tische.`),
      steps('Bretter, erste Zeile', [r`4\cdot 3+5\cdot 2`, r`12+10`, r`22`]),
      steps('Schrauben, zweite Zeile', [r`16\cdot 3+20\cdot 2`, r`88`]),
      show(r`\begin{pmatrix}4&5\\16&20\end{pmatrix}\cdot\begin{pmatrix}3\\2\end{pmatrix}=\begin{pmatrix}22\\88\end{pmatrix}`, L('mat-vec')),
      p(r`**Zeile legt sich auf den Vektor**, malnehmen, zusammenzählen. Für jede Zeile kommt eine Zahl heraus.`),
      p(r`**Was bringt das?** Ein neuer Auftrag braucht nur einen neuen Vektor. Die Matrix bleibt an der Wand hängen.`),
    ], S('mat-vec')),
    sec('product', 'Matrix mal Matrix', [
      p(r`Zwei Kunden bestellen: der erste (3 | 2), der zweite (1 | 4). Schreib beide Aufträge nebeneinander. Dann rechnest du einfach **zweimal Matrix mal Vektor**.`),
      show(r`\begin{pmatrix}4&5\\16&20\end{pmatrix}\cdot\begin{pmatrix}3&1\\2&4\end{pmatrix}=\begin{pmatrix}22&24\\88&96\end{pmatrix}`, L('mat-mul')),
      steps('Oben rechts: Zeile 1 mal Spalte 2', [r`4\cdot 1+5\cdot 4`, r`24`]),
      table(['links', 'rechts', 'Ergebnis'], ['2 × **3**', '**3** × 4', '2 × 4'], ['2 × **3**', '**2** × 3', 'geht nicht']),
      p(r`**Passt es?** Schreib die Größen nebeneinander. Die inneren Zahlen müssen gleich sein. Die äußeren sagen dir, wie groß das Ergebnis wird.`),
      warn(r`Die Reihenfolge darfst du nicht tauschen. Oben links käme bei vertauschter Reihenfolge \(3\cdot 4+1\cdot 16=28\) heraus statt 22.`),
    ], S('mat-mul')),
    sec('mistakes', 'Typische Fehler', [
      wrong(r`\begin{pmatrix}1&2\\3&4\end{pmatrix}\cdot\begin{pmatrix}5&0\\1&2\end{pmatrix}=\begin{pmatrix}5&0\\3&8\end{pmatrix}`, r`1\cdot 5+2\cdot 1=1\cdot 5`, r`Hier wurde Platz mal Platz gerechnet. Oben links gehört die ganze erste Zeile mal die ganze erste Spalte, also 7.`, r`1\cdot 5+2\cdot 1=7`, undefined, r`\begin{pmatrix}1&2\\3&4\end{pmatrix}\cdot\begin{pmatrix}5&0\\1&2\end{pmatrix}=\begin{pmatrix}7&4\\19&8\end{pmatrix}`),
      ul('Zeile und Spalte vertauschen. Erst die Zeile, dann die Spalte.', 'Die Spalte der Matrix auf den Vektor legen statt der Zeile.', 'Die Reihenfolge beim Malnehmen tauschen.'),
    ]),
  ],
  everyday: [
    life({ icon: '🧁', title: 'Backen fürs Schulfest', situation: r`Ein Blech Muffins braucht 300 g Mehl und 4 Eier, ein Kuchen 400 g Mehl und 5 Eier. Du willst 3 Bleche Muffins und 2 Kuchen machen. Was steht auf dem Einkaufszettel?`, model: r`Zeilen: Mehl und Eier. Spalten: Muffins und Kuchen. Der Vektor ist (3 | 2).`, calc: { 'Mehl in g': [r`300\cdot 3+400\cdot 2`, r`1700`], 'Eier': [r`4\cdot 3+5\cdot 2`, r`22`] }, result: r`**1700 g Mehl und 22 Eier**.`, insight: r`Meldet sich noch jemand und will einen dritten Kuchen, änderst du nur den Vektor. Das Rezeptblatt bleibt gleich.` }),
    life({ icon: '🛒', title: 'Welcher Laden ist billiger?', situation: r`Du brauchst 4 Packungen Nudeln und 3 Gläser Soße. Laden A nimmt 1 € und 3 €, Laden B 2 € und 2 €.`, model: r`Jede Zeile ist ein Laden, jede Spalte eine Ware. Deine Einkaufsliste ist der Vektor (4 | 3).`, calc: { 'Laden A in €': [r`1\cdot 4+3\cdot 3`, r`13`], 'Laden B in €': [r`2\cdot 4+2\cdot 3`, r`14`] }, result: r`**Laden A** ist 1 € billiger.`, insight: r`Mit einer zweiten Einkaufsliste als zweiter Spalte vergleichst du gleich für zwei Haushalte. Das ist dann Matrix mal Matrix.` }),
    life({ icon: '⚽', title: 'Die Tabelle im Verein', situation: r`Eine Mannschaft hat 5 Siege, 3 Unentschieden und 2 Niederlagen. Ein Sieg gibt 3 Punkte, ein Unentschieden 1, eine Niederlage 0.`, model: r`Die Zeile der Mannschaft mal den Punkte-Vektor (3 | 1 | 0).`, calc: [r`5\cdot 3+3\cdot 1+2\cdot 0`, r`18`], result: r`**18 Punkte**.`, insight: r`Legst du alle Mannschaften untereinander, ist die ganze Tabelle eine einzige Matrix mal einen Vektor. Früher gab es für einen Sieg nur 2 Punkte. Dafür müsstest du nur eine Zahl im Vektor ändern.` }),
  ],
  engineering: [
    life({ icon: '🏭', title: 'Von der Baugruppe zum Rohteil', situation: r`Ein Getriebe enthält 2 Wellen und 4 Zahnräder. Eine Welle braucht 3 kg Stahl, ein Zahnrad 1,5 kg. Wie viel Stahl steckt in einem Getriebe?`, model: r`Matrix „Stahl je Teil“ mal Matrix „Teile je Getriebe“. Die Teile in der Mitte fallen dabei heraus.`, calc: [r`3\cdot 2+1{,}5\cdot 4`, r`12`], result: r`**12 kg Stahl** je Getriebe.`, insight: r`So rechnen Planungsprogramme: Material je Teil mal Teile je Baugruppe mal Baugruppen je Maschine. Jedes Malnehmen nimmt eine Stufe heraus.` }),
    life({ icon: '🤖', title: 'Zwei Roboterbewegungen', situation: r`Ein Greifer wird erst um 90° gedreht und dann in x-Richtung auf das Doppelte gestreckt. Wohin kommt der Punkt (3 | 1)?`, model: r`Die Drehung schickt (3 | 1) nach (−1 | 3). Danach verdoppelt die zweite Matrix die x-Koordinate.`, calc: { 'x nach der Drehung': [r`0\cdot 3+(-1)\cdot 1`, r`-1`], 'x nach dem Strecken': [r`2\cdot(-1)+0\cdot 3`, r`-2`] }, result: r`Er landet bei **(−2 | 3)**.`, insight: r`Erst strecken, dann drehen ergäbe (−1 | 6). Darum darf man Matrizen nicht vertauschen: Die Reihenfolge der Bewegungen ist wichtig.` }),
    life({ icon: '🎨', title: 'Aus Farbe wird Grau', situation: r`Ein Bildprogramm macht aus einem Farbpunkt (Rot 200 | Grün 100 | Blau 50) einen Grauwert. Die Gewichte sind 0,3 für Rot, 0,59 für Grün und 0,11 für Blau.`, model: r`Eine Zeile mal einen Vektor.`, calc: [r`0{,}3\cdot 200+0{,}59\cdot 100+0{,}11\cdot 50`, r`124{,}5`], result: r`Grauwert **124,5** von 255.`, insight: r`Grün zählt am meisten, weil das Auge dort am empfindlichsten ist. Jeder Farbfilter auf deinem Handy ist so eine kleine Matrix, angewendet auf Millionen Punkte.` }),
  ],
  practice: [
    faded('Eine Zeile fehlt', r`Zeile (2 | 5) mal den Vektor (3 | 4).`, 1, [r`2\cdot 3+5\cdot 4`, r`6+20`, r`26`]),
    faded('Zwei Zeilen fehlen', r`Zeile (1 | −2 | 3) mal den Vektor (4 | 1 | 2).`, 2, [r`1\cdot 4+(-2)\cdot 1+3\cdot 2`, r`4-2+6`, r`8`]),
    faded('Zwei Zeilen fehlen', r`A hat die Zeilen (1 | 2) und (3 | 4), B die Zeilen (2 | 0) und (1 | 5). Was steht in A · B unten rechts?`, 2, [r`3\cdot 0+4\cdot 5`, r`0+20`, r`20`]),
  ],
  quiz: quiz(
    [r`In \(\begin{pmatrix}7&2\\5&9\end{pmatrix}\): Wie groß ist \(a_{12}\)?`, r`2`, '', r`2`],
    [r`Zeile (3 | 1) mal den Vektor (2 | 4)?`, r`10`, r`3\cdot 2+1\cdot 4=10`, r`10`],
    [r`Wie groß ist das Ergebnis von (4 × 2) mal (2 × 3)?`, r`4\times 3`, '', r`? 4 × 3 / 2 × 2 / geht nicht`],
    [r`Darf man A · B und B · A vertauschen?`, r`\text{im Allgemeinen nicht}`, '', r`? im Allgemeinen nicht / immer / nur bei negativen Zahlen`],
    [r`Was wird beim Transponieren aus der ersten Zeile?`, r`\text{die erste Spalte}`, '', r`? die erste Spalte / die letzte Zeile / sie bleibt`],
  ),
  summary: [
    box(r`(A\cdot B)_{ij}=\text{Zeile }i\cdot\text{Spalte }j`),
    ol('Erst die Zeile, dann die Spalte.', 'Matrix mal Vektor: Zeile auf den Vektor legen, malnehmen, addieren.', 'Matrix mal Matrix: das für jede Spalte einmal.', 'Innere Größen müssen gleich sein.', 'Reihenfolge nie tauschen.'),
  ],
});

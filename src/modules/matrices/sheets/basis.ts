/** Themenkarte: Linearkombination, Basis und Dimension. */
import { analogy, box, faded, life, ol, p, quiz, sec, sheet, show, steps, table, ul, warn, wrong } from '@core/knowledge/sheet-build';
import { MX, mxLaw as L, mxSkill as S } from '../ids';

const r = String.raw;

export const BASIS_SHEET = sheet({
  id: 'mx/basis', moduleId: MX, title: 'Welche Richtung ist überflüssig?', icon: '🧭', minutes: 14,
  skills: [S('independent'), S('basis')],
  lead: r`Mit „nach Osten“ und „nach Norden“ kommst du überall in der Stadt hin. Gibt dir jemand noch „nach Nordosten“ dazu, hilft das nichts: Die Richtung hattest du schon, nur gemischt. Hier geht es darum, **wie viele Richtungen wirklich zählen**.`,
  sections: [
    sec('idea', 'Worum geht es?', [
      analogy('Farben mischen', r`Du hast Gelb und Blau und kannst damit alle Grüntöne mischen. Stellt dir jemand ein fertiges Grün dazu, kannst du keine einzige neue Farbe machen. Es ist **überflüssig**. Bringt er dagegen Rot, geht plötzlich viel mehr.`, [['Farbe', 'Vektor'], ['Mischung', 'Linearkombination'], ['alle mischbaren Farben', 'lineare Hülle'], ['überflüssiges Grün', 'linear abhängig'], ['kleinster Satz, der reicht', 'Basis'], ['Zahl der Farben darin', 'Dimension']], r`Beim Malen kannst du keine Farbe wieder abziehen. Bei Vektoren sind auch negative Anteile erlaubt.`),
      p(r`**Das musst du schon können:** Vektoren addieren, siehe [[vg/arrows|Pfeile mit Länge und Richtung]], und die Treppe aus Nullen, siehe [[mx/gauss|Nullen schaffen]].`),
    ]),
    sec('mix', 'Mischen: die Linearkombination', [
      p(r`Ist (5 | −1) eine Mischung aus (1 | 1) und (2 | −1)? Gesucht sind die Mengen r und s.`),
      show(r`r\cdot\begin{pmatrix}1\\1\end{pmatrix}+s\cdot\begin{pmatrix}2\\-1\end{pmatrix}=\begin{pmatrix}5\\-1\end{pmatrix}`, L('independent')),
      p(r`Das sind zwei Gleichungen: \(r+2s=5\) und \(r-s=-1\). Zieh die zweite von der ersten ab, dann bleibt \(3s=6\).`),
      steps('s', [r`6:3`, r`2`]),
      steps('r aus der zweiten Gleichung', [r`-1+2`, r`1`]),
      p(r`**Ja**, einmal den ersten und zweimal den zweiten.`),
    ], S('independent')),
    sec('independent', 'Unabhängig oder nicht?', [
      p(r`Vektoren sind **linear unabhängig**, wenn sich keiner aus den anderen mischen lässt.`),
      table(['Vektoren', 'prüfen', 'frei, wenn'], ['zwei', 'Vielfache?', 'nein'], ['drei', 'Determinante', 'nicht 0'], ['beliebig', 'Rang', 'gleich Anzahl']),
      p(r`„Frei“ heißt hier unabhängig. Die Zeile mit der Determinante gilt für drei Vektoren im Raum.`),
      warn(r`Bei dreien reicht es nicht, je zwei zu vergleichen. (1 | 0), (0 | 1) und (1 | 1) sind paarweise verschieden gerichtet, und trotzdem ist der dritte die Summe der ersten beiden.`),
    ], S('independent')),
    sec('basis', 'Hülle, Basis, Dimension', [
      p(r`Alles, was du aus deinen Vektoren mischen kannst, heißt **lineare Hülle**. Die **Dimension** sagt, wie groß sie ist.`),
      table(['Dimension', 'Hülle', 'Beispiel'], ['1', 'Gerade', 'Schienen'], ['2', 'Ebene', 'Tischplatte'], ['3', 'ganzer Raum', 'Drohne']),
      show(r`\dim=\text{Rang der Vektoren}`, L('basis')),
      p(r`Eine **Basis** ist ein Satz Vektoren, der alles erreicht und keinen überflüssigen enthält. Jeder Punkt hat dann genau **eine** Mischung, seine Koordinaten.`),
      p(r`**So gehst du vor:** Vektoren als Zeilen schreiben, Treppe herstellen, die übrigen Zeilen zählen. Für (1 | 2 | 0), (2 | 4 | 1) und (3 | 6 | 1) bleibt nach zwei Schritten in der letzten Zeile:`),
      steps('dritte Stelle, III − 3·I, minus die neue II', [r`1-3\cdot 0-1`, r`0`]),
      p(r`Auch die anderen Stellen werden 0. Zwei Zeilen bleiben, die Dimension ist **2**: eine Ebene.`),
    ], S('basis')),
    sec('mistakes', 'Typische Fehler', [
      wrong(r`\text{drei Vektoren}\Rightarrow\dim=3`, r`3-1=3`, r`Es kommt nicht auf die Zahl der Vektoren an, sondern darauf, wie viele davon unabhängig sind. Einer hier war die Summe der anderen beiden.`, r`3-1=2`, undefined, r`\text{drei Vektoren, einer überflüssig}\Rightarrow\dim=2`),
      ul('Nur paarweise vergleichen und daraus auf alle drei schließen.', 'Den Nullvektor in eine Basis nehmen. Er ist immer überflüssig.', 'Glauben, es gäbe nur eine Basis. Es gibt unendlich viele, aber alle sind gleich groß.'),
    ]),
  ],
  everyday: [
    life({ icon: '♞', title: 'Zwei Sprungweiten', situation: r`In einem Spiel darfst du nur zwei Züge machen: (2 | 1) oder (1 | 2), auch rückwärts. Kommst du zum Feld (4 | 5)?`, model: r`Gesucht sind r und s mit 2r + s = 4 und r + 2s = 5.`, calc: { 's': [r`\frac{2\cdot 5-4}{3}`, r`2`], 'r': [r`5-2\cdot 2`, r`1`] }, result: r`**Ja**: einmal den ersten, zweimal den zweiten Zug.`, insight: r`Für das Feld (1 | 0) käme r = 2/3 heraus. Als Vektor ist es erreichbar, mit ganzen Zügen nicht. Ob halbe Schritte erlaubt sind, musst du immer dazusagen.` }),
    life({ icon: '🥣', title: 'Drei Müslisorten', situation: r`Sorte A hat je Portion 4 g Eiweiß und 2 g Fett, Sorte B 2 g und 4 g. Sorte C hat 6 g und 6 g. Brauchst du Sorte C, um beliebige Mischungen zu machen?`, model: r`Prüf, ob C eine Mischung aus A und B ist: einmal A plus einmal B.`, calc: { 'Eiweiß in g': [r`1\cdot 4+1\cdot 2`, r`6`], 'Fett in g': [r`1\cdot 2+1\cdot 4`, r`6`] }, result: r`**Nein**, C ist überflüssig.`, insight: r`Das gilt für die Nährwerte, nicht für den Geschmack. Für den bräuchtest du eine dritte Zahl, und schon könnte C unabhängig sein.` }),
    life({ icon: '🗺️', title: 'Straßen ohne rechten Winkel', situation: r`In einer alten Stadt verlaufen alle Straßen in Richtung (3 | 1) oder (1 | 2), gemessen in Blocks. Der Bahnhof liegt bei (7 | 4). Wie viele Abschnitte gehst du je Straße?`, model: r`3r + s = 7 und r + 2s = 4.`, calc: { 'r': [r`\frac{2\cdot 7-4}{5}`, r`2`], 's': [r`7-3\cdot 2`, r`1`] }, result: r`**2 Abschnitte** der ersten und **1** der zweiten Sorte.`, insight: r`(2 | 1) sind die Koordinaten des Bahnhofs in der Basis der Stadt. Derselbe Ort hat in einer anderen Basis andere Zahlen, aber er bewegt sich nicht.` }),
  ],
  engineering: [
    life({ icon: '🛰️', title: 'Drei Düsen am Satelliten', situation: r`Drei Düsen drücken in die Richtungen (1 | 0 | 2), (0 | 1 | 1) und (1 | 1 | 3). Lässt sich der Satellit damit in jede Richtung schieben?`, model: r`Ist die dritte Richtung eine Mischung der ersten beiden? Probier Summe: einmal plus einmal.`, calc: { 'dritte Zahl': [r`2+1`, r`3`], 'unabhängige Richtungen': [r`3-1`, r`2`] }, result: r`**Nein.** Die dritte Düse ist überflüssig, er bleibt in einer Ebene.`, insight: r`Im Flug fällt das erst auf, wenn man quer dazu muss. Darum prüft man den Rang vor dem Bau. Baut man vier Düsen ein, von denen je drei unabhängig sind, darf sogar eine ausfallen.` }),
    life({ icon: '🎚️', title: 'Farben am Bildschirm', situation: r`Ein Bildpunkt mischt Rot (1 | 0 | 0), Grün (0 | 1 | 0) und Blau (0 | 0 | 1). Ein Hersteller baut als vierte Leuchte Weiß (1 | 1 | 1) ein. Wie viele Dimensionen hat der Farbraum jetzt?`, model: r`Weiß ist die Summe der drei anderen.`, calc: [r`4-1`, r`3`], result: r`Immer noch **3**.`, insight: r`Neue Farben gibt es nicht. Trotzdem wird es gemacht, weil eine weiße Leuchte heller ist und Strom spart. Überflüssig für die Mathematik heißt nicht nutzlos für die Technik.` }),
    life({ icon: '🔩', title: 'Sind die Messungen verschieden genug?', situation: r`Ein Techniker will aus drei Messreihen drei Reibwerte bestimmen. Die Einstellungen waren (1 | 1 | 0), (0 | 1 | 1) und (1 | 2 | 1). Reicht das?`, model: r`Zweite Stelle: Ist die dritte Einstellung die Summe der ersten beiden?`, calc: { 'zweite Zahl': [r`1+1`, r`2`], 'Rang': [r`3-1`, r`2`] }, result: r`**Nein.** Der Rang ist 2, gesucht sind 3 Werte.`, insight: r`Die dritte Messung hätte er sich aus den ersten beiden ausrechnen können. Besser wäre (1 | 0 | 1) gewesen. Gute Versuchsplanung heißt: unabhängige Einstellungen wählen.` }),
  ],
  practice: [
    faded('Eine Zeile fehlt', r`Mische 2-mal (1 | 3) und 3-mal (2 | −1). Was steht oben?`, 1, [r`2\cdot 1+3\cdot 2`, r`2+6`, r`8`]),
    faded('Zwei Zeilen fehlen', r`Sind (2 | 3) und (4 | 6) unabhängig? Rechne die Determinante aus.`, 2, [r`2\cdot 6-4\cdot 3`, r`12-12`, r`0`]),
    faded('Zwei Zeilen fehlen', r`Für welches k ist (k | 10) ein Vielfaches von (3 | 5)?`, 2, [r`(10:5)\cdot 3`, r`2\cdot 3`, r`6`]),
  ],
  quiz: quiz(
    [r`Sind (1 | 2) und (3 | 6) unabhängig?`, r`\text{nein}`, '', r`? nein / ja / das kann man nicht sagen`],
    [r`Welche Dimension hat eine Ebene?`, r`2`, '', r`2`],
    [r`Wie viele Vektoren hat eine Basis des Raums?`, r`3`, '', r`3`],
    [r`Die Determinante dreier Vektoren ist 0. Sie sind …`, r`\text{abhängig}`, '', r`? abhängig / unabhängig / senkrecht`],
    [r`3-mal (2 | 0) plus 1-mal (1 | 4): Was steht oben?`, r`7`, r`3\cdot 2+1\cdot 1=7`, r`7`],
  ),
  summary: [
    box(r`\dim=\operatorname{rg}`, r`\det\ne 0\;\Leftrightarrow\;\text{unabhängig}`),
    ol('Linearkombination heißt mischen.', 'Zwei Vektoren: auf Vielfache prüfen.', 'Drei Vektoren: Determinante oder Rang.', 'Basis: erreicht alles, nichts ist überflüssig.', 'Dimension: Zahl der Vektoren in der Basis.'),
  ],
});

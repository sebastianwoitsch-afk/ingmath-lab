/** Themenkarte: Kern und Bild, Gram-Schmidt. */
import { analogy, box, faded, life, ol, p, quiz, sec, sheet, show, steps, table, tip, ul, wrong } from '@core/knowledge/sheet-build';
import { MX, mxLaw as L, mxSkill as S } from '../ids';

const r = String.raw;

export const KERNEL_SHEET = sheet({
  id: 'mx/kernel', moduleId: MX, title: 'Was verschwindet, was steht gerade?', icon: '🔦', minutes: 15,
  skills: [S('kernel'), S('gram-schmidt')],
  lead: r`Halte eine Hand ins Licht einer Taschenlampe. An der Wand siehst du nur einen flachen Schatten, die Tiefe ist verloren. **Welche Richtung verschwindet?** Das ist der Kern. Und im zweiten Teil nutzt du denselben Schatten, um aus schiefen Pfeilen rechtwinklige zu machen.`,
  sections: [
    sec('idea', 'Worum geht es?', [
      analogy('Der Schatten an der Wand', r`Ein Stab zeigt genau auf die Lampe. Sein Schatten ist nur ein Punkt, er ist **verschwunden**. Ein Stab quer dazu wirft einen Schatten in voller Länge. Und zwei Stäbe, die sich nur in Richtung der Lampe unterscheiden, haben denselben Schatten.`, [['Lampe und Wand', 'Matrix'], ['Stab, der verschwindet', 'Vektor im Kern'], ['alles, was an der Wand landen kann', 'Bild'], ['gleicher Schatten', 'gleiches Ergebnis']], r`Beim Schatten geht genau eine Richtung verloren. Bei einer Matrix können es auch zwei sein, oder gar keine.`),
      p(r`**Das musst du schon können:** Zeilenstufenform und Rang, siehe [[mx/gauss|Nullen schaffen]], und das Skalarprodukt, siehe [[vg/products|Wie viel zeigt in meine Richtung?]].`),
    ]),
    sec('kernel', 'Den Kern finden', [
      p(r`Gesucht sind alle Vektoren, aus denen die Matrix lauter Nullen macht. Also löst du das System mit **0 auf der rechten Seite**.`),
      show(r`\begin{pmatrix}1&3\\2&6\end{pmatrix}\cdot\begin{pmatrix}x\\y\end{pmatrix}=\begin{pmatrix}0\\0\end{pmatrix}`, L('kernel')),
      p(r`Die zweite Zeile ist das Doppelte der ersten, sie fällt weg. Übrig bleibt \(x+3y=0\). Setz die freie Unbekannte **y = 1**, dann ist x = −3.`),
      steps('Probe mit (−3 | 1), unten', [r`2\cdot(-3)+6\cdot 1`, r`0`]),
      p(r`Auch (−6 | 2) und jedes andere Vielfache liegt im Kern. Der Kern ist hier eine **Gerade**.`),
      table(['Spalten', 'Rang', 'Kern'], ['2', '2', 'nur der Nullvektor'], ['2', '1', 'eine Gerade'], ['3', '1', 'eine Ebene']),
      p(r`**Spalten minus Rang** ergibt die Dimension des Kerns. Das **Bild** hat dieselbe Dimension wie der Rang.`),
      tip(r`**Was bringt das?** Ist der Kern mehr als der Nullvektor, hat \(A\cdot\vec{x}=\vec{b}\) nie genau eine Lösung. Zu jeder Lösung kannst du etwas aus dem Kern dazuzählen, und es ändert sich nichts.`),
    ], S('kernel')),
    sec('gs', 'Gram-Schmidt: schiefe Vektoren gerade richten', [
      p(r`Du hast zwei schiefe Vektoren und willst zwei, die **senkrecht** stehen und dieselbe Ebene aufspannen. Der Trick: Zieh vom zweiten seinen Schatten auf den ersten ab.`),
      show(r`\vec{w}=\vec{b}-\frac{\vec{b}\cdot\vec{a}}{\vec{a}\cdot\vec{a}}\cdot\vec{a}`, L('gram-schmidt')),
      p(r`Mit a = (3 | 4) und b = (10 | 5):`),
      steps('Wie oft passt a hinein?', [r`\frac{10\cdot 3+5\cdot 4}{3\cdot 3+4\cdot 4}`, r`2`]),
      steps('w oben', [r`10-2\cdot 3`, r`4`]),
      steps('w unten', [r`5-2\cdot 4`, r`-3`]),
      steps('Probe: w mal a muss 0 sein', [r`4\cdot 3+(-3)\cdot 4`, r`0`]),
      p(r`Zum Schluss jeden Vektor **durch seine Länge** teilen. Beide sind hier 5 lang, also:`),
      show(r`\begin{pmatrix}0{,}6\\0{,}8\end{pmatrix},\;\begin{pmatrix}0{,}8\\-0{,}6\end{pmatrix}`),
      p(r`Das ist eine **Orthonormalbasis**: senkrecht und Länge 1, wie ein eigenes kleines Koordinatensystem. Bei drei Vektoren ziehst du vom dritten zwei Schatten ab.`),
    ], S('gram-schmidt')),
    sec('mistakes', 'Typische Fehler', [
      wrong(r`\vec{w}=\vec{b}-(\vec{b}\cdot\vec{a})\cdot\vec{a}`, r`(10-50\cdot 3)\cdot 3+(5-50\cdot 4)\cdot 4=0`, r`Das Teilen durch a mal a fehlt. Die Probe geht nicht auf: Der Rest steht nicht senkrecht.`, r`(10-2\cdot 3)\cdot 3+(5-2\cdot 4)\cdot 4=0`, undefined, r`\vec{w}=\vec{b}-\frac{\vec{b}\cdot\vec{a}}{\vec{a}\cdot\vec{a}}\cdot\vec{a}`),
      ul('Glauben, im Kern liege immer nur der Nullvektor.', 'Den Nullvektor als Antwort geben, wenn nach einem Vektor ungleich null gefragt ist.', 'Am Ende das Teilen durch die Länge vergessen.'),
    ]),
  ],
  everyday: [
    life({ icon: '🧮', title: 'Verschieden gemischt, gleich teuer', situation: r`Ein Saft kostet 2 €, ein Wasser 1 €. Du tauschst in einer Bestellung Getränke aus, und die Summe soll gleich bleiben. Was ist, wenn ein Saft wegfällt?`, model: r`Gesucht ist der Kern der Zeile (2 | 1): Änderungen, die zusammen 0 € ergeben. Saft ist −1.`, calc: [r`2\cdot(-1)+1\cdot 2`, r`0`], result: r`**Zwei Wasser** kommen dazu. Der Kern enthält (−1 | 2).`, insight: r`Jede Änderung im Kern siehst du an der Kasse nicht. Aus der Summe allein kann niemand zurückrechnen, was bestellt wurde.` }),
    life({ icon: '🎧', title: 'Warum der Gesang verschwindet', situation: r`Ein Karaoke-Trick: Rechter Kanal minus linker Kanal. Der Gesang ist auf beiden gleich laut, sagen wir 5 und 5. Die Gitarre liegt mit 4 rechts und 1 links.`, model: r`Die Matrix ist die Zeile (1 | −1).`, calc: { 'Gesang': [r`1\cdot 5+(-1)\cdot 5`, r`0`], 'Gitarre': [r`1\cdot 4+(-1)\cdot 1`, r`3`] }, result: r`Der **Gesang ist weg**, die Gitarre bleibt.`, insight: r`Alles, was genau in der Mitte klingt, liegt im Kern. Darum verschwindet meistens auch der Bass. Kopfhörer mit Geräuschunterdrückung nutzen dieselbe Idee mit umgedrehtem Vorzeichen.` }),
    life({ icon: '🪵', title: 'Ein Regalbrett ausrichten', situation: r`Die Wand verläuft in Richtung (4 | 3). Ein Brett zeigt in Richtung (5 | 10). Welcher Teil davon steht wirklich senkrecht von der Wand ab?`, model: r`Schatten auf die Wand abziehen.`, calc: { 'Anteil': [r`\frac{5\cdot 4+10\cdot 3}{4\cdot 4+3\cdot 3}`, r`2`], 'oben': [r`5-2\cdot 4`, r`-3`], 'unten': [r`10-2\cdot 3`, r`4`] }, result: r`Der Teil **(−3 | 4)** steht senkrecht, also 5 Einheiten.`, insight: r`So misst du die echte Tiefe: nicht entlang des schiefen Bretts, sondern senkrecht zur Wand. Entlang des Bretts wären es rund 11,2 Einheiten.` }),
  ],
  engineering: [
    life({ icon: '🏗️', title: 'Wackelt das Gestell?', situation: r`Ein Gestell hat 4 mögliche Bewegungen, aber nur 3 Stäbe, die alle etwas Verschiedenes festhalten. Ist es stabil?`, model: r`Die Matrix sagt, wie sich die Stäbe bei einer Bewegung dehnen. Im Kern liegen Bewegungen, bei denen sich kein Stab dehnt.`, calc: [r`4-3`, r`1`], result: r`**Nein.** Eine Bewegung bleibt frei, das Gestell klappt weg.`, insight: r`Darum haben viele Regale hinten ein Kreuz aus Blech. Ein einziger schräger Stab nimmt die letzte Bewegung heraus, der Kern schrumpft auf den Nullvektor.` }),
    life({ icon: '📡', title: 'Kamera im Auto ausrichten', situation: r`Ein Beschleunigungssensor misst im Stand die Schwerkraft (0 | 6 | 8), er hängt also schief. Beim Anfahren misst er zusätzlich (3 | 4 | −3). Steht dieser Vektor schon senkrecht zur Schwerkraft?`, model: r`Skalarprodukt beider Vektoren.`, calc: [r`3\cdot 0+4\cdot 6+(-3)\cdot 8`, r`0`], result: r`**Ja**, er zeigt genau in Fahrtrichtung.`, insight: r`Aus zwei Messungen baut die Software mit Gram-Schmidt ein eigenes Achsenkreuz: unten, vorn und mit dem Kreuzprodukt die Seite. Danach ist egal, wie schief das Gerät eingebaut wurde.` }),
    life({ icon: '📈', title: 'Ausgleichsgerade ohne Ärger', situation: r`Für eine Ausgleichsgerade braucht man die Spalten (1 | 1 | 1) und (1 | 2 | 6) der Messzeiten. Programme machen sie vorher senkrecht. Wie heißt die neue zweite Spalte?`, model: r`Schatten auf die Einser-Spalte abziehen. Das ist genau der Mittelwert.`, calc: { 'Mittelwert': [r`\frac{1+2+6}{3}`, r`3`], 'erste Zahl': [r`1-3`, r`-2`], 'letzte Zahl': [r`6-3`, r`3`] }, result: r`**(−2 | −1 | 3)**.`, insight: r`„Mittelwert abziehen“ ist also Gram-Schmidt in einem Schritt. Danach lassen sich Steigung und Höhe der Geraden unabhängig voneinander ausrechnen, und Rundungsfehler stören viel weniger.` }),
  ],
  practice: [
    faded('Eine Zeile fehlt', r`Im Kern von Zeile (2 | −5): Setz y = 2. Wie groß ist x?`, 1, [r`\frac{5\cdot 2}{2}`, r`\frac{10}{2}`, r`5`]),
    faded('Zwei Zeilen fehlen', r`a = (1 | 2), b = (4 | 3). Wie oft passt a als Schatten in b?`, 2, [r`\frac{4\cdot 1+3\cdot 2}{1\cdot 1+2\cdot 2}`, r`\frac{10}{5}`, r`2`]),
    faded('Zwei Zeilen fehlen', r`Dieselben Vektoren. w = (2 | −1). Mach die Probe.`, 2, [r`2\cdot 1+(-1)\cdot 2`, r`2-2`, r`0`]),
  ],
  quiz: quiz(
    [r`3 Spalten, Rang 2. Welche Dimension hat der Kern?`, r`1`, r`3-2=1`, r`1`],
    [r`Liegt (1 | −1) im Kern der Zeile (4 | 4)?`, r`\text{ja}`, r`4\cdot 1+4\cdot(-1)=0`, r`? ja / nein`],
    [r`Was zieht man bei Gram-Schmidt ab?`, r`\text{den Schatten}`, '', r`? den Schatten / die Länge / den Winkel`],
    [r`Wie lang sind die Vektoren einer Orthonormalbasis?`, r`1`, '', r`1`],
    [r`Der Rang ist so groß wie die Zahl der Spalten. Im Kern liegt …`, r`\text{nur der Nullvektor}`, '', r`? nur der Nullvektor / eine Gerade / gar nichts`],
  ),
  summary: [
    box(r`\dim\text{Kern}=\text{Spalten}-\operatorname{rg}(A)`, r`\vec{w}=\vec{b}-\frac{\vec{b}\cdot\vec{a}}{\vec{a}\cdot\vec{a}}\cdot\vec{a}`),
    ol('Kern: System mit 0 rechts lösen, freie Unbekannte gleich 1.', 'Jedes Vielfache liegt auch im Kern.', 'Bild: was herauskommen kann, so groß wie der Rang.', 'Gram-Schmidt: Schatten abziehen, dann durch die Länge teilen.', 'Probe: Skalarprodukt 0.'),
  ],
});

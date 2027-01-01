/** Themenkarte: Eigenwerte, Eigenvektoren, Diagonalisieren. */
import { analogy, box, faded, life, ol, p, quiz, sec, sheet, show, steps, tip, ul, wrong } from '@core/knowledge/sheet-build';
import { MX, mxLaw as L, mxSkill as S } from '../ids';

const r = String.raw;

export const EIGEN_SHEET = sheet({
  id: 'mx/eigen', moduleId: MX, title: 'Richtungen, die stehen bleiben', icon: '🎯', minutes: 18,
  skills: [S('eigenvalues'), S('eigenvectors'), S('diagonalize')],
  lead: r`Zieh ein Gummituch in die Länge. Fast jeder Pfeil darauf dreht sich ein Stück. **Nur zwei Richtungen nicht:** genau längs und genau quer. Sie werden nur länger oder kürzer. Diese besonderen Richtungen heißen Eigenvektoren, und sie machen komplizierte Matrizen plötzlich ganz einfach.`,
  sections: [
    sec('idea', 'Worum geht es?', [
      analogy('Pfeile auf dem Gummituch', r`Mal viele Pfeile auf ein Gummituch, alle vom selben Punkt aus, wie ein Stern. Jetzt zieh waagerecht. Der waagerechte Pfeil wird doppelt so lang, der senkrechte etwas kürzer, beide zeigen noch in dieselbe Richtung. Die schrägen dagegen kippen alle zur Waagerechten hin.`, [['Ziehen am Tuch', 'Matrix A'], ['Pfeil, der nicht kippt', 'Eigenvektor'], ['wird 2-mal so lang', 'Eigenwert 2'], ['wird kürzer', 'Eigenwert zwischen 0 und 1'], ['klappt um', 'Eigenwert negativ']], r`Drehst du das Tuch nur, kippt jeder Pfeil. Dann gibt es keine reellen Eigenwerte.`),
      show(r`A\cdot\vec{v}=\lambda\cdot\vec{v}`, L('eigenvectors')),
      p(r`**Das musst du schon können:** Determinante, siehe [[mx/det|Der Flächenfaktor]], und quadratische Gleichungen, siehe [[eq/quadratic|Quadratische Gleichungen]]. Das Zeichen λ heißt „Lambda“.`),
    ]),
    sec('values', 'Eigenwerte ausrechnen', [
      p(r`Bei 2×2 reichen zwei Zahlen: die **Spur** (Summe der Diagonale) und die **Determinante**.`),
      show(r`\lambda^2-\operatorname{sp}(A)\cdot\lambda+\det A=0`, L('eigenvalues')),
      p(r`Für \(A=\begin{pmatrix}4&1\\2&3\end{pmatrix}\):`),
      steps('Spur', [r`4+3`, r`7`]),
      steps('Determinante', [r`4\cdot 3-1\cdot 2`, r`10`]),
      p(r`Also \(\lambda^2-7\lambda+10=0\). Welche zwei Zahlen ergeben zusammen 7 und malgenommen 10? **5 und 2.**`),
      tip(r`**Die Probe ist eingebaut:** Summe der Eigenwerte ist die Spur, Produkt ist die Determinante.`),
      p(r`**Abkürzung:** Steht auf einer Seite der Diagonale überall 0, kannst du die Eigenwerte direkt von der Diagonale ablesen.`),
    ], S('eigenvalues')),
    sec('vectors', 'Eigenvektoren finden', [
      p(r`Zum Eigenwert 5: Zieh 5 auf der **Diagonale** ab und such, was im Kern liegt.`),
      show(r`\begin{pmatrix}4-5&1\\2&3-5\end{pmatrix}=\begin{pmatrix}-1&1\\2&-2\end{pmatrix}`),
      p(r`Erste Zeile: \(-x+y=0\), also x = y. Zum Beispiel **(1 | 1)**. Jedes Vielfache ist genauso richtig.`),
      steps('Probe oben: 5 mal 1', [r`4\cdot 1+1\cdot 1`, r`5`]),
      steps('Probe unten: 5 mal 1', [r`2\cdot 1+3\cdot 1`, r`5`]),
      tip(r`**Trick bei 2×2:** Nimm eine Zeile, tausch ihre Zahlen und dreh ein Vorzeichen. Aus (2 | 1) für den Eigenwert 2 wird (1 | −2).`),
    ], S('eigenvectors')),
    sec('diagonal', 'Diagonalisieren: hoch 5 ohne Mühe', [
      p(r`Schreib die Eigenvektoren als Spalten in P und die Eigenwerte auf die Diagonale von D. Dann gilt:`),
      show(r`A=P\cdot D\cdot P^{-1},\quad A^k=P\cdot D^k\cdot P^{-1}`, L('diagonalize')),
      p(r`**Warum hilft das?** Bei D musst du nur die Zahlen auf der Diagonale hoch nehmen. Und noch einfacher: Zerleg deinen Vektor in Eigenvektoren. Jeder Teil wird dann nur gestreckt.`),
      p(r`(3 | 0) ist 2-mal (1 | 1) plus 1-mal (1 | −2). Nach drei Schritten steht oben:`),
      steps('oben', [r`2\cdot 5^3\cdot 1+1\cdot 2^3\cdot 1`, r`250+8`, r`258`]),
      p(r`Der Teil mit dem **größten Eigenwert** gewinnt auf Dauer, das Vorzeichen zählt dabei nicht mit. Nach vielen Schritten zeigt fast alles in seine Richtung.`),
    ], S('diagonalize')),
    sec('mistakes', 'Typische Fehler', [
      wrong(r`\begin{pmatrix}4&1\\2&3\end{pmatrix}:\;\lambda=4\text{ und }3`, r`4^2-7\cdot 4+10=0`, r`Von der Diagonale ablesen geht nur, wenn daneben Nullen stehen. Hier kommt −2 heraus statt 0.`, r`5^2-7\cdot 5+10=0`, undefined, r`\begin{pmatrix}4&1\\2&3\end{pmatrix}:\;\lambda=5\text{ und }2`),
      ul('λ auf der Diagonale dazuzählen statt abziehen.', 'λ von allen Einträgen abziehen statt nur von der Diagonale.', 'Den Nullvektor als Eigenvektor angeben.', 'Bei A hoch k jeden Eintrag einzeln hoch nehmen.'),
    ]),
  ],
  everyday: [
    life({ icon: '🚲', title: 'Leihräder in zwei Stadtteilen', situation: r`Jeden Tag fahren 20 % der Leihräder aus der Altstadt an den See und 30 % vom See in die Altstadt. Es gibt 100 Räder. Wie viele stehen auf Dauer in der Altstadt?`, model: r`Matrix mit den Zeilen (0,8 | 0,3) und (0,2 | 0,7). Gesucht ist der Eigenvektor zum Eigenwert 1: Da ändert sich nichts mehr. Er ist (3 | 2).`, calc: { 'Probe, oben': [r`0{,}8\cdot 3+0{,}3\cdot 2`, r`3`], 'Räder in der Altstadt': [r`100\cdot\frac{3}{3+2}`, r`60`] }, result: r`**60 Räder** in der Altstadt, 40 am See.`, insight: r`Es ist egal, wie die Räder am Anfang verteilt waren. Nach ein paar Tagen stellt sich immer dieselbe Verteilung ein. Der zweite Eigenwert 0,5 sagt, wie schnell: Der Abstand halbiert sich jeden Tag.` }),
    life({ icon: '🔎', title: 'Welche Seite ist wichtig?', situation: r`Zwei Webseiten verlinken aufeinander, eine dritte verlinkt nur auf die erste. Suchmaschinen fragen: Wo landet jemand, der endlos zufällig klickt? Seite 1 und 2 schicken ihn immer zueinander.`, model: r`Auch das ist ein Eigenvektor zum Eigenwert 1. Auf Seite 3 führt kein Link, sie bekommt 0. Die anderen teilen sich den Rest.`, calc: [r`\frac{1-0}{2}`, r`0{,}5`], result: r`Seite 1 und 2 bekommen je **0,5**, Seite 3 bekommt 0.`, insight: r`Mit dieser Idee wurde Google groß, sie heißt PageRank. Die Matrix hat dort so viele Zeilen, wie es Webseiten gibt, und gesucht ist nur ein einziger Eigenvektor.` }),
    life({ icon: '🐇', title: 'Kaninchen wie bei Fibonacci', situation: r`Jedes Paar bekommt ab dem zweiten Monat jeden Monat ein neues Paar. Die Anzahl wächst 1, 1, 2, 3, 5, 8, 13 … Um welchen Faktor wächst sie auf Dauer jeden Monat?`, model: r`Matrix mit den Zeilen (1 | 1) und (1 | 0): Spur 1, Determinante −1.`, calc: [r`\frac{1+\sqrt{5}}{2} # # 1.618`], result: r`Um rund **1,618**.`, insight: r`Das ist der goldene Schnitt. Probier es: 13 durch 8 ist schon 1,625. Der größte Eigenwert verrät das Wachstum, ohne dass du die Folge ausrechnen musst.` }),
  ],
  engineering: [
    life({ icon: '🎸', title: 'Zwei Massen an drei Federn', situation: r`Zwei gleiche Wagen hängen an drei gleichen Federn. Die Matrix hat die Zeilen (2 | −1) und (−1 | 2). Ihre Eigenwerte sind die Quadrate der Eigenfrequenzen, in passenden Einheiten.`, model: r`Spur 4, Determinante 3. Gesucht: zwei Zahlen mit Summe 4 und Produkt 3.`, calc: { 'Determinante': [r`2\cdot 2-(-1)\cdot(-1)`, r`3`], 'schnellere zu langsamerer': [r`\sqrt{3:1} # # 1.73`] }, result: r`Eigenwerte **1 und 3**. Die schnelle Schwingung ist 1,73-mal so schnell.`, insight: r`Die Eigenvektoren zeigen, **wie** es schwingt: bei (1 | 1) laufen beide Wagen gemeinsam hin und her, bei (1 | −1) gegeneinander. Jede andere Bewegung ist eine Mischung davon.` }),
    life({ icon: '🔩', title: 'Wo reißt das Blech zuerst?', situation: r`In einem Blech herrschen 50 und 20 N/mm² Zug in zwei Richtungen, dazu 20 N/mm² Schub. Wie groß ist die größte Zugspannung überhaupt?`, model: r`Spannungsmatrix mit den Zeilen (50 | 20) und (20 | 20): Spur 70, Determinante 600.`, calc: { 'Determinante': [r`50\cdot 20-20\cdot 20`, r`600`], 'größter Eigenwert': [r`\frac{70+\sqrt{70^2-4\cdot 600}}{2}`, r`60`] }, result: r`**60 N/mm²**, mehr als in beiden gemessenen Richtungen.`, insight: r`Die Eigenwerte heißen hier Hauptspannungen, die Eigenvektoren Hauptspannungsrichtungen. Spröde Stoffe wie Kreide oder Gusseisen reißen genau quer zur größten. Dreh ein Stück Kreide zwischen den Fingern ab: Der Bruch läuft in einer Schraube.` }),
    life({ icon: '🚁', title: 'Fliegt die Drohne ruhig?', situation: r`Ein Regler verändert die Schräglage in jedem Takt mit einer Matrix, deren Eigenwerte 0,9 und 0,5 sind. Wie viel von einer Störung ist nach 10 Takten noch übrig, im schlimmsten Fall?`, model: r`Der größte Eigenwert hoch 10.`, calc: [r`0{,}9^{10} # # 0.35`], result: r`Rund **35 %**. Die Drohne beruhigt sich.`, insight: r`Sind alle Eigenwerte kleiner als 1, klingt jede Störung ab. Ein einziger über 1, und sie schaukelt sich auf. Darum rechnet man die Eigenwerte aus, bevor man zum ersten Mal startet.` }),
  ],
  practice: [
    faded('Eine Zeile fehlt', r`\(A=\begin{pmatrix}5&2\\1&4\end{pmatrix}\). Setz λ = 6 in die Gleichung mit Spur 9 und Determinante 18 ein.`, 1, [r`6^2-9\cdot 6+18`, r`36-54+18`, r`0`]),
    faded('Zwei Zeilen fehlen', r`Ein Eigenwert ist 6, die Spur 9. Wie groß ist der andere, und was ist das Produkt?`, 2, [r`6\cdot(9-6)`, r`6\cdot 3`, r`18`]),
    faded('Zwei Zeilen fehlen', r`(2 | 1) ist Eigenvektor zum Eigenwert 3. Was steht nach vier Schritten oben?`, 2, [r`3^4\cdot 2`, r`81\cdot 2`, r`162`]),
  ],
  quiz: quiz(
    [r`Die Eigenwerte sind 4 und −1. Wie groß ist die Spur?`, r`3`, r`4+(-1)=3`, r`3`],
    [r`Und die Determinante?`, r`-4`, r`4\cdot(-1)=-4`, r`-4`],
    [r`\(A\cdot\begin{pmatrix}1\\2\end{pmatrix}=\begin{pmatrix}3\\6\end{pmatrix}\). Welcher Eigenwert?`, r`3`, r`3\cdot 2=6`, r`3`],
    [r`(1 | 2) ist ein Eigenvektor. Ist (−2 | −4) auch einer?`, r`\text{ja, zum selben Eigenwert}`, '', r`? ja, zum selben Eigenwert / ja, zum negativen Eigenwert / nein`],
    [r`Eine Drehung um 30° hat …`, r`\text{keine reellen Eigenwerte}`, '', r`? keine reellen Eigenwerte / den Eigenwert 30 / nur den Eigenwert 0`],
  ),
  summary: [
    box(r`\lambda^2-\operatorname{sp}(A)\cdot\lambda+\det A=0`, r`(A-\lambda E)\cdot\vec{v}=\vec{0}`, r`A^k=P\cdot D^k\cdot P^{-1}`),
    ol('Spur und Determinante ausrechnen, Gleichung lösen.', 'Probe: Summe ist die Spur, Produkt die Determinante.', 'Eigenwert auf der Diagonale abziehen, Kern suchen.', 'Jedes Vielfache ist auch ein Eigenvektor.', 'Der größte Eigenwert bestimmt, wohin es auf Dauer geht.'),
  ],
});

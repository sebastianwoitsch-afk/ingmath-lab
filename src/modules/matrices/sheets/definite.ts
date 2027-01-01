/** Themenkarte: Definitheit, Cholesky und Singulärwerte. */
import { analogy, box, faded, life, ol, p, quiz, sec, sheet, show, steps, table, ul, warn, wrong } from '@core/knowledge/sheet-build';
import { MX, mxLaw as L, mxSkill as S } from '../ids';

const r = String.raw;

export const DEFINITE_SHEET = sheet({
  id: 'mx/definite', moduleId: MX, title: 'Schale, Sattel, Ellipse', icon: '🥣', minutes: 17,
  skills: [S('definite'), S('cholesky'), S('svd')],
  lead: r`Leg eine Murmel in eine Schale, und sie bleibt unten liegen. Leg sie auf einen Sattel, und sie rollt davon. Ob eine Konstruktion eine Schale oder ein Sattel ist, **verrät ihre Matrix**. Dazu lernst du zwei Zerlegungen, mit denen Computer jeden Tag arbeiten.`,
  sections: [
    sec('idea', 'Worum geht es?', [
      analogy('Die Murmel in der Landschaft', r`Stell dir eine Landschaft um einen Punkt herum vor. In einer **Schale** geht es in jede Richtung bergauf, die Murmel bleibt liegen. Auf einer **Kuppe** geht es überall bergab. Auf einem **Sattel** geht es nach vorn bergauf und zur Seite bergab, und die Murmel findet immer einen Weg hinunter.`, [['Landschaft', 'symmetrische Matrix'], ['Schale', 'positiv definit, alle Eigenwerte positiv'], ['Kuppe', 'negativ definit, alle negativ'], ['Sattel', 'indefinit, gemischt'], ['Murmel bleibt liegen', 'stabiles Gleichgewicht']], r`Es gibt auch eine Rinne: In eine Richtung ist es ganz eben. Dann ist ein Eigenwert 0, und die Matrix heißt positiv semidefinit.`),
      p(r`**Das musst du schon können:** Determinanten, siehe [[mx/det|Der Flächenfaktor]], und Eigenwerte, siehe [[mx/eigen|Richtungen, die stehen bleiben]].`),
    ]),
    sec('definite', 'Definitheit prüfen', [
      p(r`Eigenwerte ausrechnen geht, ist aber mühsam. Schneller: Nimm die Ecke **links oben** und lass sie wachsen, 1×1, 2×2, 3×3. Die Determinanten davon heißen **Hauptminoren**.`),
      table(['Hauptminoren', 'Matrix ist', 'Form'], ['+ + +', 'positiv definit', 'Schale'], ['− + −', 'negativ definit', 'Kuppe'], ['anderes Muster', 'indefinit', 'Sattel']),
      p(r`Für \(\begin{pmatrix}4&2\\2&5\end{pmatrix}\): Links oben steht 4, positiv. Und:`),
      steps('zweiter Hauptminor', [r`4\cdot 5-2\cdot 2`, r`16`]),
      show(r`4>0,\;16>0\;\Rightarrow\;\text{positiv definit}`, L('definite')),
      warn(r`Lauter positive **Einträge** reichen nicht. \(\begin{pmatrix}1&3\\3&2\end{pmatrix}\) hat die Determinante \(2-9=-7\) und ist ein Sattel. Ist ein Hauptminor genau 0, hilft das Muster nicht weiter, dann brauchst du die Eigenwerte.`),
    ], S('definite')),
    sec('cholesky', 'Cholesky: die Wurzel aus einer Matrix', [
      p(r`Aus 9 wird 3 mal 3. Aus einer positiv definiten Matrix wird \(L\cdot L^T\), mit einer **Dreiecksmatrix** L.`),
      show(r`\begin{pmatrix}4&2\\2&5\end{pmatrix}=\begin{pmatrix}2&0\\1&2\end{pmatrix}\cdot\begin{pmatrix}2&1\\0&2\end{pmatrix}`, L('cholesky')),
      steps('oben links', [r`\sqrt{4}`, r`2`]),
      steps('darunter: durch die 2 teilen', [r`2:2`, r`1`]),
      steps('unten rechts: erst abziehen, dann Wurzel', [r`\sqrt{5-1^2}`, r`2`]),
      p(r`**Was bringt das?** \(A\cdot\vec{x}=\vec{b}\) zerfällt in zwei Dreieckssysteme, die man nur noch von oben und von unten auflösen muss. Das ist etwa halb so viel Arbeit wie Gauß. Und wenn unterwegs unter einer Wurzel etwas Negatives steht, weißt du: nicht positiv definit.`),
    ], S('cholesky')),
    sec('svd', 'Singulärwerte: aus dem Kreis wird eine Ellipse', [
      p(r`Eigenwerte gibt es nur bei quadratischen Matrizen. **Singulärwerte** gibt es immer. Eine Matrix verzieht einen Kreis zu einer Ellipse, und die Singulärwerte sind deren Halbachsen, wenn der Kreis den Radius 1 hat.`),
      show(r`\sigma_i=\sqrt{\lambda_i(A^T\cdot A)}`, L('svd')),
      p(r`Für \(A=\begin{pmatrix}3&0\\0&-2\end{pmatrix}\) steht in \(A^T\cdot A\) auf der Diagonale 9 und 4:`),
      steps('der größere', [r`\sqrt{3\cdot 3+0\cdot 0}`, r`3`]),
      steps('der kleinere', [r`\sqrt{0\cdot 0+(-2)\cdot(-2)}`, r`2`]),
      p(r`Die Eigenwerte sind 3 und −2, die Singulärwerte 3 und 2. **Negativ werden sie nie**, denn eine Halbachse hat keine negative Länge.`),
      p(r`Größter durch kleinster Singulärwert heißt **Konditionszahl**. Nahe 1 ist gut. Ist sie riesig, verstärkt das Zurückrechnen jeden Messfehler.`),
      p(r`In voller Schreibweise ist \(A=U\cdot\Sigma\cdot V^T\): erst drehen, dann strecken, dann noch einmal drehen. Jede Matrix lässt sich so zerlegen.`),
    ], S('svd')),
    sec('mistakes', 'Typische Fehler', [
      wrong(r`\begin{pmatrix}9&3\\3&5\end{pmatrix}:\;l_{22}=\sqrt{5}`, r`1^2+\sqrt{5}^2=5`, r`Die Wurzel aus jedem Eintrag ist nicht L. Unten rechts geht erst das Quadrat von links weg.`, r`1^2+\sqrt{5-1}^2=5`, undefined, r`l_{22}=\sqrt{5-1^2}=2`),
      ul('Positive Einträge für positiv definit halten.', 'Bei Singulärwerten die Wurzel vergessen.', 'Die Eigenwerte von A nehmen statt die von Aᵀ·A.'),
    ]),
  ],
  everyday: [
    life({ icon: '🪑', title: 'Steht der Hocker stabil?', situation: r`Kippst du einen Hocker etwas, steigt sein Schwerpunkt, und er fällt zurück. Für kleine Auslenkungen nach vorn und zur Seite beschreibt das die Matrix mit den Zeilen (3 | 1) und (1 | 2).`, model: r`Hauptminoren: 3 und die Determinante.`, calc: [r`3\cdot 2-1\cdot 1`, r`5`], result: r`3 und 5, beide positiv: **stabil**.`, insight: r`Stell dasselbe mit einem Stift auf der Spitze vor. In jede Richtung sinkt der Schwerpunkt, das ist eine Kuppe. Negativ definit heißt: Du musst ständig gegensteuern.` }),
    life({ icon: '🖼️', title: 'Ein Bild klein speichern', situation: r`Ein Foto mit 1000 mal 800 Punkten ist auch eine Matrix. Behältst du nur die 50 größten Singulärwerte, musst du für jeden 1000 und 800 Zahlen und den Wert selbst speichern.`, model: r`Zahlen vorher und nachher vergleichen.`, calc: { 'vorher': [r`1000\cdot 800`, r`800000`], 'nachher': [r`50\cdot(1000+800+1)`, r`90050`], 'Anteil': [r`90050:800000 # # 0.113`] }, result: r`Nur noch rund **11 %** der Daten.`, insight: r`Die kleinen Singulärwerte tragen fast nur Rauschen. JPEG arbeitet anders, aber mit derselben Idee: Wichtiges behalten, Unwichtiges wegwerfen.` }),
    life({ icon: '🎬', title: 'Was könnte dir gefallen?', situation: r`Ein Streamingdienst hat eine Tabelle: 1000 Leute mal 200 Filme. Er nimmt an, dass 5 versteckte Vorlieben alles bestimmen, etwa „mag Action“. Wie viele Zahlen beschreibt er je Person?`, model: r`Statt aller Filme nur noch die 5 größten Singulärwerte.`, calc: { 'Zahlen je Person': [r`200:5`, r`40`] }, result: r`5 statt 200, also **40-mal weniger**.`, insight: r`Die Richtungen zu den größten Singulärwerten sind diese Vorlieben. Niemand hat sie dem Programm gesagt. Sie fallen beim Zerlegen aus der Tabelle heraus.` }),
  ],
  engineering: [
    life({ icon: '🌉', title: 'Knickt die Stütze?', situation: r`Unter Druck P wird eine Konstruktion weicher. Ihre Matrix hat die Zeilen (6 − P | 2) und (2 | 3 − P), P in Meganewton. Hält sie noch bei P = 1, und was ist bei P = 2?`, model: r`Hauptminor 2×2 für beide Lasten.`, calc: { 'P = 1': [r`(6-1)\cdot(3-1)-2\cdot 2`, r`6`], 'P = 2': [r`(6-2)\cdot(3-2)-2\cdot 2`, r`0`] }, result: r`Bei 1 MN hält sie, bei **2 MN knickt sie**.`, insight: r`Der kritische Punkt ist genau da, wo aus der Schale eine Rinne wird. Die Konstruktion kann dann ohne Widerstand ausweichen. Die Knicklast ist also eine Eigenwert-Aufgabe.` }),
    life({ icon: '🏢', title: 'Ein Hochhaus im Rechner', situation: r`Ein Statikmodell hat 3000 Unbekannte. Gauß braucht etwa zwei Drittel von n hoch 3 Rechenschritte, Cholesky nur ein Drittel. Wie viele Milliarden spart man?`, model: r`Unterschied ist ein Drittel von 3000³. In Milliarden: 3³ = 27.`, calc: [r`\frac{2}{3}\cdot 27-\frac{1}{3}\cdot 27`, r`9`], result: r`**9 Milliarden** Schritte, also die Hälfte.`, insight: r`Steifigkeitsmatrizen sind symmetrisch und bei standfesten Bauwerken positiv definit. Cholesky passt darum genau. Bricht das Verfahren ab, fehlt im Modell oft ein Auflager.` }),
    life({ icon: '🎯', title: 'Messen mit flachem Winkel', situation: r`Zwei Antennen peilen einen Sender an, fast aus derselben Richtung. Die Singulärwerte ihrer Matrix sind 1,4 und 0,07. Jede Peilung ist um 1 m ungenau. Wie ungenau kann der Ort werden?`, model: r`Beim Zurückrechnen wird durch den kleinsten Singulärwert geteilt.`, calc: { 'Fehler in m': [r`1:0{,}07 # # 14.3`], 'Konditionszahl': [r`1{,}4:0{,}07`, r`20`] }, result: r`Bis zu **14 m** daneben.`, insight: r`Stellt man die Antennen weiter auseinander, sinkt die Konditionszahl. Genau deshalb sucht sich dein GPS Satelliten, die über den ganzen Himmel verteilt sind.` }),
  ],
  practice: [
    faded('Eine Zeile fehlt', r`Hauptminor 2×2 von \(\begin{pmatrix}5&3\\3&2\end{pmatrix}\).`, 1, [r`5\cdot 2-3\cdot 3`, r`10-9`, r`1`]),
    faded('Zwei Zeilen fehlen', r`Cholesky für \(\begin{pmatrix}9&6\\6&20\end{pmatrix}\): oben links 3, darunter 2. Und unten rechts?`, 2, [r`\sqrt{20-2^2}`, r`\sqrt{16}`, r`4`]),
    faded('Zwei Zeilen fehlen', r`A hat die Spalte (6 | 8) und sonst Nullen. Wie groß ist der größte Singulärwert?`, 2, [r`\sqrt{6\cdot 6+8\cdot 8}`, r`\sqrt{100}`, r`10`]),
  ],
  quiz: quiz(
    [r`Die Eigenwerte sind 3 und −1. Die Matrix ist …`, r`\text{indefinit}`, '', r`? indefinit / positiv definit / negativ definit`],
    [r`Für welche Zahl k wird \(\begin{pmatrix}2&4\\4&k\end{pmatrix}\) gerade nicht mehr positiv definit?`, r`8`, r`2\cdot 8-4\cdot 4=0`, r`8`],
    [r`Cholesky, oben links steht 25. Wie groß ist \(l_{11}\)?`, r`5`, r`\sqrt{25}=5`, r`5`],
    [r`Können Singulärwerte negativ sein?`, r`\text{nein, nie}`, '', r`? nein, nie / ja / nur bei Drehungen`],
    [r`\(A^T\cdot A\) hat den Eigenwert 49. Welcher Singulärwert gehört dazu?`, r`7`, r`\sqrt{49}=7`, r`7`],
  ),
  summary: [
    box(r`\text{positiv definit}\;\Leftrightarrow\;\text{alle Hauptminoren}>0`, r`A=L\cdot L^T`, r`\sigma=\sqrt{\lambda(A^T\cdot A)}`),
    ol('Ecke links oben wachsen lassen, Determinanten prüfen.', 'Alle positiv: Schale, stabil.', 'Cholesky: erst abziehen, dann Wurzel.', 'Singulärwerte: Wurzeln der Eigenwerte von Aᵀ·A.', 'Großer Abstand zwischen ihnen heißt: empfindlich gegen Fehler.'),
  ],
});

/** Themenkarte: Spur und Inverse. */
import { analogy, box, faded, life, ol, p, quiz, sec, sheet, show, steps, tip, ul, warn, wrong } from '@core/knowledge/sheet-build';
import { MX, mxLaw as L, mxSkill as S } from '../ids';

const r = String.raw;

export const INVERSE_SHEET = sheet({
  id: 'mx/inverse', moduleId: MX, title: 'Die Rückwärts-Matrix', icon: '↩️', minutes: 15,
  skills: [S('inverse2'), S('inverse3')],
  lead: r`Du weißt, was am Ende herauskam, und willst wissen, womit es angefangen hat. Bei Zahlen teilst du dafür. Durch eine Matrix kann man nicht teilen, aber es gibt fast immer eine zweite Matrix, die **alles rückgängig macht**. Sie heißt Inverse.`,
  sections: [
    sec('idea', 'Worum geht es?', [
      analogy('Strg und Z', r`Du verschiebst ein Bild, drehst es und machst es doppelt so groß. Dann drückst du dreimal auf „Rückgängig“. Zuerst wird das Vergrößern zurückgenommen, dann das Drehen, zuletzt das Verschieben. Genau so arbeitet die Inverse: Sie macht jede Bewegung rückwärts, und die letzte kommt zuerst dran.`, [['Bewegung', 'Matrix A'], ['Rückgängig', 'Inverse von A'], ['hin und zurück', 'Einheitsmatrix E, nichts ist passiert'], ['umgekehrte Reihenfolge', 'bei A · B zuerst B⁻¹ links von A⁻¹']], r`Manches lässt sich nicht rückgängig machen. Hast du ein Bild zu einem Strich zusammengequetscht, weiß niemand mehr, was vorher wo war. Dann ist die Determinante 0.`),
      p(r`**Das musst du schon können:** Matrix mal Matrix, siehe [[mx/table|Die Stückliste]].`),
    ]),
    sec('two', 'Die Formel für 2×2', [
      show(r`\begin{pmatrix}a&b\\c&d\end{pmatrix}^{-1}=\frac{1}{ad-bc}\cdot\begin{pmatrix}d&-b\\-c&a\end{pmatrix}`, L('inverse2')),
      p(r`**Tauschen, drehen, teilen:** Die beiden auf der Diagonale tauschen ihre Plätze. Die anderen beiden drehen ihr Vorzeichen. Dann alles durch die Determinante teilen.`),
      p(r`Zum Beispiel für \(\begin{pmatrix}4&3\\2&2\end{pmatrix}\):`),
      steps('Determinante', [r`4\cdot 2-3\cdot 2`, r`2`]),
      show(r`\frac{1}{2}\cdot\begin{pmatrix}2&-3\\-2&4\end{pmatrix}=\begin{pmatrix}1&-1{,}5\\-1&2\end{pmatrix}`),
      steps('Probe oben links: 1', [r`4\cdot 1+3\cdot(-1)`, r`1`]),
      steps('Probe oben rechts: 0', [r`4\cdot(-1{,}5)+3\cdot 2`, r`0`]),
      p(r`Nebenbei: Die **Spur** ist die Summe der Diagonale, hier \(4+2=6\). Du brauchst sie später bei den [[mx/eigen|Eigenwerten]].`),
    ], S('inverse2')),
    sec('jordan', 'Gauß-Jordan für 3×3', [
      p(r`Schreib links die Matrix hin, rechts daneben die Einheitsmatrix. Dann forme um, bis **links** die Einheitsmatrix steht. Was rechts herausgekommen ist, ist die Inverse.`),
      show(r`\left(\begin{array}{cc|cc}1&2&1&0\\3&7&0&1\end{array}\right)\rightarrow\left(\begin{array}{cc|cc}1&0&7&-2\\0&1&-3&1\end{array}\right)`, L('inverse')),
      ol('Zweite minus 3-mal die erste: (0 | 1 | −3 | 1).', 'Erste minus 2-mal die neue zweite: (1 | 0 | 7 | −2).'),
      steps('Nachgerechnet, dritte Stelle der ersten Zeile', [r`1-2\cdot(-3)`, r`7`]),
      p(r`Bei 3×3 geht es genauso, nur mit mehr Schritten: erst die Nullen **unter** der Diagonale, dann Einsen auf ihr, dann die Nullen **darüber**, von rechts nach links.`),
      tip(r`**Warum klappt das?** Alle Schritte zusammen sind selbst eine Matrix. Sie macht aus A die Einheitsmatrix, also ist sie die Inverse. Und rechts siehst du sie, weil sie dort auf E wirkt.`),
    ], S('inverse3')),
    sec('use', 'Wozu braucht man das?', [
      p(r`Aus \(A\cdot\vec{x}=\vec{b}\) wird \(\vec{x}=A^{-1}\cdot\vec{b}\). Einmal umkehren, dann löst du das System für **jede** rechte Seite mit einer einfachen Multiplikation.`),
      p(r`Für ein einzelnes System ist das Gauß-Verfahren schneller. Die Inverse lohnt sich, wenn viele verschiedene Ergebnisse zurückgerechnet werden sollen.`),
      warn(r`\((A\cdot B)^{-1}=B^{-1}\cdot A^{-1}\). Die Reihenfolge dreht sich um, wie bei Socken und Schuhen.`),
    ]),
    sec('mistakes', 'Typische Fehler', [
      wrong(r`\begin{pmatrix}2&0\\0&4\end{pmatrix}^{-1}=\begin{pmatrix}-2&0\\0&-4\end{pmatrix}`, r`2\cdot(-2)+0\cdot 0=1`, r`Umkehren heißt nicht Vorzeichen drehen. Die Probe ergibt −4 statt 1.`, r`2\cdot 0{,}5+0\cdot 0=1`, undefined, r`\begin{pmatrix}2&0\\0&4\end{pmatrix}^{-1}=\begin{pmatrix}0{,}5&0\\0&0{,}25\end{pmatrix}`),
      ul('Jeden Eintrag einzeln umkehren. Das klappt nur, wenn neben der Diagonale lauter Nullen stehen.', 'Das Teilen durch die Determinante vergessen.', 'Bei zwei Matrizen die Reihenfolge nicht umdrehen.'),
    ]),
  ],
  everyday: [
    life({ icon: '🧾', title: 'Was kostet was?', situation: r`Zwei Kaffee und ein Kuchen kosten 9 €, drei Kaffee und zwei Kuchen 15 €. Was kostet ein Kaffee?`, model: r`Matrix mit den Zeilen (2 | 1) und (3 | 2). Ihre Determinante ist 1, die Inverse hat die Zeilen (2 | −1) und (−3 | 2).`, calc: { 'Kaffee in €': [r`2\cdot 9+(-1)\cdot 15`, r`3`], 'Kuchen in €': [r`(-3)\cdot 9+2\cdot 15`, r`3`] }, result: r`Beides kostet **3 €**.`, insight: r`Im nächsten Café mit denselben Bestellungen, aber anderen Summen, musst du nur die 9 und die 15 austauschen. Die Inverse bleibt.` }),
    life({ icon: '🔐', title: 'Geheimschrift mit Matrix', situation: r`Zwei Buchstaben sind als Zahlen (5 | 8) gemeint. Verschlüsselt wird mit den Zeilen (1 | 2) und (1 | 3). Was kommt an, und wie liest es der Empfänger?`, model: r`Verschlüsseln: mal die Matrix. Lesen: mal die Inverse mit den Zeilen (3 | −2) und (−1 | 1).`, calc: { 'gesendet, oben': [r`1\cdot 5+2\cdot 8`, r`21`], 'gesendet, unten': [r`1\cdot 5+3\cdot 8`, r`29`], 'gelesen, oben': [r`3\cdot 21+(-2)\cdot 29`, r`5`] }, result: r`Gesendet wird (21 | 29), gelesen wieder **(5 | 8)**.`, insight: r`Diese Idee heißt Hill-Chiffre und stammt von 1929. Heute ist sie leicht zu knacken, aber moderne Verfahren benutzen immer noch umkehrbare Matrizen als einen ihrer Bausteine.` }),
    life({ icon: '📷', title: 'Schief fotografiert', situation: r`Beim Abfotografieren wurde ein Plan waagerecht auf das 1,25-Fache gedehnt. Ein Punkt liegt im Foto bei x = 10 cm. Wo liegt er auf dem Plan?`, model: r`Die Dehnung steht allein auf der Diagonale. Dann kehrst du jeden Faktor einzeln um.`, calc: [r`\frac{1}{1{,}25}\cdot 10`, r`8`], result: r`Bei **8 cm**.`, insight: r`Apps zum Scannen von Dokumenten machen das mit dem ganzen Blatt: Sie finden die vier Ecken, bestimmen die Verzerrung und wenden die Inverse an.` }),
  ],
  engineering: [
    life({ icon: '🦾', title: 'Der Roboterarm rechnet rückwärts', situation: r`Ein kleiner Roboter bewegt seine Spitze so: 2-mal Motor 1 plus 1-mal Motor 2 nach rechts, 1-mal Motor 1 plus 1-mal Motor 2 nach oben, in Millimetern. Die Spitze soll 5 mm nach rechts und 3 mm nach oben.`, model: r`Zeilen (2 | 1) und (1 | 1), Determinante 1. Die Inverse hat die Zeilen (1 | −1) und (−1 | 2).`, calc: { 'Motor 1': [r`1\cdot 5+(-1)\cdot 3`, r`2`], 'Motor 2': [r`(-1)\cdot 5+2\cdot 3`, r`1`] }, result: r`Motor 1 um **2**, Motor 2 um **1**.`, insight: r`Ist der Arm ganz ausgestreckt, wird die Determinante 0. Dann lässt sich die gewünschte Bewegung nicht zurückrechnen. Robotiker nennen das eine Singularität und planen Wege, die ihr ausweichen.` }),
    life({ icon: '⚖️', title: 'Zwei Kraftsensoren mit Übersprechen', situation: r`Ein Sensor misst Kräfte in zwei Richtungen. Leider zeigt jeder Kanal auch 10 % der anderen Kraft mit an. Angezeigt werden 52 N und 25 N. Wie groß ist die Kraft in Richtung 1 wirklich?`, model: r`Zeilen (1 | 0,1) und (0,1 | 1).`, calc: { 'Determinante': [r`1\cdot 1-0{,}1\cdot 0{,}1`, r`0{,}99`], 'Kraft 1 in N': [r`\frac{1\cdot 52-0{,}1\cdot 25}{0{,}99}`, r`50`] }, result: r`**50 N**.`, insight: r`Diese Inverse heißt Kalibriermatrix und steht im Datenblatt jedes guten Mehrkomponenten-Sensors. Die Werte hat der Hersteller mit bekannten Gewichten gemessen.` }),
    life({ icon: '🧱', title: 'Steif und nachgiebig', situation: r`Eine Konstruktion hat die Steifigkeitsmatrix mit den Zeilen (3 | −1) und (−1 | 2), in kN je mm. Es drückt eine Kraft von 10 kN auf Punkt 1. Wie weit gibt er nach?`, model: r`Verschiebung ist Inverse mal Kraft. Gebraucht wird nur der Eintrag oben links, also d durch die Determinante.`, calc: { 'Determinante': [r`3\cdot 2-(-1)\cdot(-1)`, r`5`], 'Weg in mm': [r`\frac{2}{5}\cdot 10`, r`4`] }, result: r`**4 mm**.`, insight: r`Die Inverse der Steifigkeit heißt Nachgiebigkeit. Jede ihrer Spalten beantwortet eine Frage: Was bewegt sich wie weit, wenn ich nur an diesem einen Punkt drücke?` }),
  ],
  practice: [
    faded('Eine Zeile fehlt', r`Determinante von \(\begin{pmatrix}5&3\\3&2\end{pmatrix}\).`, 1, [r`5\cdot 2-3\cdot 3`, r`10-9`, r`1`]),
    faded('Zwei Zeilen fehlen', r`Dieselbe Matrix. Die Inverse hat die erste Zeile (2 | −3). Mach die Probe mit der ersten Spalte (5 | 3).`, 2, [r`2\cdot 5+(-3)\cdot 3`, r`10-9`, r`1`]),
    faded('Zwei Zeilen fehlen', r`\(\begin{pmatrix}6&2\\4&3\end{pmatrix}\): Was steht in der Inversen oben links?`, 2, [r`\frac{3}{6\cdot 3-2\cdot 4}`, r`\frac{3}{10}`, r`0{,}3`]),
  ],
  quiz: quiz(
    [r`Spur von \(\begin{pmatrix}5&1\\2&-3\end{pmatrix}\)?`, r`2`, r`5+(-3)=2`, r`2`],
    [r`Die Determinante ist 0. Gibt es eine Inverse?`, r`\text{nein}`, '', r`? nein / ja / nur bei 3×3`],
    [r`Was ergibt A mal seine Inverse?`, r`\text{die Einheitsmatrix}`, '', r`? die Einheitsmatrix / die Nullmatrix / A selbst`],
    [r`Zu \(\begin{pmatrix}3&1\\5&2\end{pmatrix}\): Was steht in der Inversen oben links?`, r`2`, r`\frac{2}{3\cdot 2-1\cdot 5}=2`, r`2`],
    [r`Die Inverse von A · B ist …`, r`B^{-1}\cdot A^{-1}`, '', r`? B⁻¹ · A⁻¹ / A⁻¹ · B⁻¹ / A · B`],
  ),
  summary: [
    box(r`A\cdot A^{-1}=E`, r`\begin{pmatrix}a&b\\c&d\end{pmatrix}^{-1}=\frac{1}{ad-bc}\cdot\begin{pmatrix}d&-b\\-c&a\end{pmatrix}`),
    ol('2×2: tauschen, drehen, teilen.', '3×3: A und E nebeneinander, umformen, bis links E steht.', 'Probe immer: malnehmen muss E ergeben.', 'Determinante 0 heißt: kein Zurück.', 'Bei Produkten dreht sich die Reihenfolge um.'),
  ],
});

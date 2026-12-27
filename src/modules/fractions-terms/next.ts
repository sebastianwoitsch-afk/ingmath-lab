/** „So geht es weiter“ je Aufgabentyp; die Rechenhilfen bringen ihre Texte selbst mit. */
import { quadraticNext, type NextTexts } from '@core/learning/generator/next';

const r = String.raw;

export const FR_NEXT: NextTexts = {
  reduce: r`Mit kleinen Zahlen rechnest du leichter weiter, egal ob du addierst, malnimmst oder vergleichst. Erweitern brauchst du andersherum, wenn zwei Brüche denselben Nenner bekommen sollen.`,
  'reduce-or-stay': r`Steht oben oder unten eine Summe, klammere zuerst aus. Erst wenn ein Faktor vor der ganzen Klammer steht, darfst du kürzen: \(\frac{5x+10}{5}=\frac{5\cdot(x+2)}{5}=x+2\).`,
  multiply: r`„Mal“ heißt bei Brüchen „von“: \(\frac{2}{3}\cdot\frac{3}{4}\) sind zwei Drittel von drei Vierteln. So rechnest du Wirkungsgrade, Übersetzungen und Wahrscheinlichkeiten entlang eines Pfads zusammen.`,
  add: r`So fasst du parallele Widerstände zusammen: \(\frac{1}{R}=\frac{1}{3}+\frac{1}{6}=\frac{1}{2}\). Zum Schluss drehst du um, und R ist 2.`,
  nested: r`Aus dem Doppelbruch ist ein einfacher Bruch geworden, den du kürzen und addieren kannst. Beim Einsetzen von Brüchen in Formeln entstehen solche Doppelbrüche ständig.`,
  distribute: r`Ohne Klammern kannst du x auf eine Seite bringen und die Gleichung lösen. Rückwärts heißt derselbe Schritt Ausklammern, den brauchst du zum Kürzen und für Nullstellen.`,
  'bracket-times-bracket': r`Der ausmultiplizierte Term ist die Fläche für jedes x. Setzt du ihn gleich einer Zahl, bekommst du eine quadratische Gleichung und damit die Seitenlängen.`,
  binomial: r`Erkennst du das Muster auch rückwärts, löst du \(x^2+6x+9=0\) sofort als \((x+3)^2=0\). Darauf baut auch die quadratische Ergänzung auf.`,
  'factor-common': r`Als Produkt siehst du die Nullstellen: \(5x(x+2)=0\) heißt \(x=0\) oder \(x=-2\). In einem Bruch kannst du den ausgeklammerten Faktor jetzt kürzen.`,
  'factor-binomial': r`Setz jede Klammer gleich 0, dann hast du die Nullstellen: \((x-7)^2\) wird nur bei 7 null, \((x-3)(x+3)\) bei 3 und bei −3. In Brüchen kürzt du gleiche Klammern.`,
  vieta: quadraticNext(r`Setz jeden Faktor gleich 0, dann hast du alle Nullstellen. Steht ein x allein vor der Klammer, ist auch 0 dabei. In Brüchen kannst du gleiche Klammern jetzt kürzen.`),
  'rational-reduce': r`Den kurzen Term kannst du leicht ausrechnen, ableiten oder zeichnen. Vergiss nicht: Was den ursprünglichen Nenner null macht, bleibt verboten. Im Graphen ist dort eine Lücke.`,
  'opposite-difference': r`Bleibt nach dem Umdrehen nur eine Zahl übrig, ist der Bruch für alle erlaubten x gleich groß. Achte in längeren Brüchen auf gedrehte Klammern, dort lässt sich oft noch kürzen.`,
  'rational-add': r`Mit einem einzigen Bruch löst du Gleichungen: Er ist genau dann 0, wenn der Zähler 0 ist und der Nenner nicht. Außerdem liest du am Nenner ab, welche x verboten sind.`,
  'subtract-fraction': r`Setz um jeden Zähler nach einem Minus in Gedanken eine Klammer. So bleibt das Ergebnis auch in langen Gleichungen richtig, wenn du mit dem Hauptnenner malnimmst.`,
  'partial-fractions': r`Die einzelnen Brüche kannst du leicht integrieren: Aus \(\frac{A}{x-a}\) wird \(A\cdot\ln|x-a|\). Kontrolle: Setz \(x\) mit einer kleinen Zahl in beide Formen ein.`,
  'partial-fractions-double': r`Jetzt integrierst du jeden Teil für sich: Aus \(\frac{A}{x-a}\) wird \(A\cdot\ln|x-a|\), aus \(\frac{B}{(x-a)^2}\) wird \(-\frac{B}{x-a}\).`,
  'partial-ansatz': r`Mit dem richtigen Ansatz geht es immer gleich weiter: mit dem Hauptnenner malnehmen, Nullstellen einsetzen, Zähler ablesen. Fehlt ein Bruch im Ansatz, geht diese Rechnung nicht auf.`,
  'partial-quadratic': r`Der Teil mit \(Bx\) führt beim Integrieren auf einen Logarithmus, der mit C auf den Arkustangens. In der Regelungstechnik werden daraus Kosinus und Sinus, also eine Schwingung.`,
  'partial-improper': r`Der ganze Teil ist ein Polynom und leicht zu integrieren, der Rest sind einfache Brüche. Nebenbei kennst du die Asymptote: Weit draußen verläuft der Graph wie der ganze Teil.`,
  'partial-special-choice': r`Danach nimmst du mit dem Hauptnenner mal und vergleichst die Zahlen vor x², vor x und ohne x. Daraus werden drei kleine Gleichungen für A, B und C.`,
  'word-fractions': r`Mit dem Ganzen kannst du jetzt jeden anderen Anteil ausrechnen, zum Beispiel, wie viel noch fehlt oder was 10 % davon wären. Kommen mehrere Anteile nacheinander, nimmst du ihre Faktoren mal.`,
  'word-fractions-pick': r`Jetzt löst du nach dem Ganzen auf, also teilst du durch den Anteil. Das Ergebnis muss größer sein als der Teil aus dem Text, wenn der Anteil unter 100 % liegt.`,
  'choose-factor': r`Als Produkt kannst du die Nullstellen ablesen und in Brüchen kürzen. Die Reihenfolge bleibt immer gleich: erst ausklammern, dann binomische Formel prüfen, dann die zwei Zahlen suchen.`,
  'choose-factor-pick': r`Geh bei der nächsten Aufgabe in dieser Reihenfolge vor: Gibt es einen gemeinsamen Faktor? Sind es zwei Quadrate mit Minus? Sonst such zwei Zahlen mit Produkt und Summe.`,
};

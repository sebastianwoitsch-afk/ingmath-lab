/** „So geht es weiter“ je Aufgabentyp. */
import type { NextTexts } from '@core/learning/generator/next';

const r = String.raw;

export const PR_NEXT: NextTexts = {
  'power-value': r`Präg dir die Quadratzahlen bis 15 und die Zweierpotenzen bis \(2^{10}\) ein. Rückwärts gelesen sind das deine Wurzeln und Logarithmen: Aus \(2^5=32\) folgt \(\log_2 32=5\).`,
  'product-same-base': r`Jetzt steht jede Basis nur noch einmal da. So kannst du leicht einsetzen, ableiten oder in einem Bruch weiter kürzen. Bei Zehnerpotenzen ist es genauso: \(10^3\cdot 10^{-6}=10^{-3}\).`,
  'quotient-same-base': r`Der Bruch ist weg oder viel kürzer. Kommt eine negative Hochzahl heraus, gehört die Potenz in den Nenner. Das hilft dir beim Umrechnen von Einheiten wie \(\frac{\text{mm}}{\text{m}}=10^{-3}\).`,
  'power-of-power': r`Eine einzige Potenz lässt sich weiterverarbeiten: malnehmen, teilen oder eine Wurzel ziehen. Flächen rechnest du so um: \((10^{-3}\,\text{m})^2=10^{-6}\,\text{m}^2\).`,
  'same-exponent': r`Such beim Kopfrechnen immer nach Paaren, die 10 oder 100 ergeben: \(4^3\cdot 25^3=100^3\). Rückwärts zerlegst du damit Wurzeln: \(\sqrt{36\cdot 2}=6\cdot\sqrt{2}\).`,
  'negative-exponent': r`Du kannst jetzt frei wechseln: als Bruch siehst du die Größe, mit negativer Hochzahl rechnest du leichter weiter. Beim Ableiten schreibst du \(\frac{1}{x^2}\) zuerst als \(x^{-2}\).`,
  'root-value': r`Mach die Probe durch Quadrieren. Suchst du dagegen die Lösungen von \(x^2=121\), kommt die negative dazu: \(x=11\) oder \(x=-11\).`,
  'root-of-sum': r`Genau so rechnest du die lange Seite im rechtwinkligen Dreieck, den Betrag eines Vektors und die Gesamtkraft aus: erst quadrieren und zusammenzählen, dann die Wurzel.`,
  'rational-power-value': r`Ab jetzt rechnest du auch krumme Hochzahlen in zwei kleinen Schritten: erst die Wurzel, dann die Potenz. So bleiben die Zahlen klein, etwa \(8^{\frac{2}{3}}=2^2=4\).`,
  'root-to-power': r`Als Potenz gelten alle Potenzgesetze. Du kannst Wurzeln also malnehmen, teilen und ableiten: Aus \(\sqrt{x}\) wird \(x^{\frac{1}{2}}\), und die Ableitung ist \(\frac{1}{2}x^{-\frac{1}{2}}\).`,
  'power-to-root': r`In der Wurzelform siehst du sofort, was x sein darf: Bei einer geraden Wurzel muss innen etwas stehen, das nicht negativ ist. Sie ist auch die übliche Form für ein Endergebnis.`,
  'partial-root': r`Jetzt erkennst du gleiche Wurzeln und kannst zusammenfassen: \(\sqrt{50}-\sqrt{8}=5\sqrt{2}-2\sqrt{2}=3\sqrt{2}\). Zum Schätzen reicht dann \(\sqrt{2}\approx 1{,}41\).`,
  rationalize: r`Mit einer ganzen Zahl im Nenner kannst du schätzen und Brüche addieren. Beispiel: \(\frac{1}{\sqrt{2}}=\frac{\sqrt{2}}{2}\) ist die Hälfte von 1,41, also etwa 0,71. Das ist auch der Sinus von 45°.`,
  mixed: r`In dieser kurzen Form setzt du Zahlen ein oder kürzt weiter. Mach zur Kontrolle eine Probe mit \(x=1\) und \(y=2\): Beide Terme müssen denselben Wert haben.`,
  'log-value': r`Die Probe ist eine Potenz: Basis hoch Ergebnis. Mit dem Logarithmus löst du Gleichungen, in denen x oben steht, zum Beispiel \(2^x=64\), also \(x=\log_2 64=6\).`,
  'log-meaning': r`Schreib jeden Logarithmus, der dir unklar ist, erst als Potenz auf. Meistens siehst du dann das Ergebnis schon. In der Gegenrichtung löst du damit Gleichungen wie \(10^x=1000\).`,
  'log-combine': r`Aus mehreren Logarithmen ist einer geworden. So löst du Gleichungen: Steht links nur noch \(\lg(\ldots)=3\), dann ist das Innere \(10^3\).`,
  'log-split': r`Aus der Hochzahl ist ein Faktor geworden, und das x steht frei. So löst du nach x auf, zum Beispiel \(\ln(x^2)=6\), also \(2\ln x=6\) und \(x=e^3\) für positives x.`,
  'log-base-change': r`Auf dem Rechner tippst du es genauso: \(\log_5 20=\frac{\ln 20}{\ln 5}\). Damit bekommst du jeden Logarithmus, auch wenn es für die Basis keine eigene Taste gibt.`,
  'root-or-stay': r`Lass eine Summe unter der Wurzel zuerst zusammenrechnen. Danach ziehst du die Wurzel oder holst eine Quadratzahl heraus. So gehst du auch bei der pq-Formel mit dem Teil unter der Wurzel um.`,
  'split-exponent': r`Damit löst du Gleichungen: Aus \(2^{x+3}=40\) wird \(2^x\cdot 8=40\), also \(2^x=5\). Der feste Faktor lässt sich einfach wegteilen.`,
  'log-or-stay': r`Geht eine Zerlegung nicht, hilft der andere Weg: Bei \(\ln(x+2)=1\) nimmst du beide Seiten als Hochzahl von e und hast \(x+2=e\). Der ln muss nicht zerlegt werden.`,
  'root-exists': r`Diese Frage stellst du vor jeder Wurzelgleichung und bei jedem Definitionsbereich: Was innen steht, darf bei geraden Wurzeln nicht negativ sein. Daraus wird eine kleine Ungleichung für x.`,
  'power-or-stay': r`Bei einer Summe nimmst du die binomische Formel oder rechnest erst die Klammer aus. Bei einem Produkt darfst du die Hochzahl verteilen und danach kürzen.`,
  'zero-exponent': r`Damit kannst du jede Potenzreihe nach unten fortsetzen. Bei Wachstum heißt \(a\cdot q^0=a\): Zum Zeitpunkt null steht genau der Startwert da.`,
  'rationalize-factor': r`Jetzt nimmst du Zähler und Nenner mit demselben Term mal. Unten entsteht \(a^2-b^2\), die Wurzel ist weg, und du kannst kürzen. Genauso teilst du später durch komplexe Zahlen.`,
  'word-growth': r`Das Muster erkennst du wieder: Steht das Gesuchte unten, ziehst du die Wurzel. Steht es oben in der Hochzahl, nimmst du den Logarithmus. Mit derselben Gleichung rechnest du auch andere Zeiten oder Größen aus.`,
  'word-growth-pick': r`Mit dieser Gleichung rechnest du weiter: erst den Startwert wegteilen, dann die Wurzel ziehen, wenn der Faktor gesucht ist, oder den Logarithmus nehmen, wenn die Zeit gesucht ist.`,
  'choose-power': r`Der kurze Term lässt sich gut weiterverwenden, zum Einsetzen, Ableiten oder Kürzen. Merk dir vor allem die Frage davor: Gleiche Basis, gleiche Hochzahl oder Potenz einer Potenz?`,
  'choose-power-pick': r`Schau bei der nächsten Aufgabe zuerst auf Basis und Hochzahl, bevor du rechnest. Das Merkmal, das du gerade erkannt hast, sagt dir schon, welches Gesetz du nimmst.`,
};

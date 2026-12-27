/** „So geht es weiter“ je Aufgabentyp: was das Ergebnis bringt und wie man damit weiterrechnet. */
import type { NextTexts } from '@core/learning/generator/next';

const r = String.raw;

export const GR_NEXT: NextTexts = {
  'signed-add': r`Dasselbe passiert später beim Umstellen: In \(x-5=-8\) rechnest du auf beiden Seiten plus 5, also \(-8+5=-3\). Sitzt das Vorzeichen, sitzt die halbe Gleichung.`,
  'signed-mul': r`Das brauchst du bei jeder Klammer mit Minus davor: \(-2\cdot(x-3)=-2x+6\). Das letzte Pluszeichen kommt genau von „minus mal minus“.`,
  'signed-life': r`Mit dem Vorzeichen weißt du auch die Richtung: Minus heißt kälter, tiefer oder im Soll. In der Technik liest du so ab, ob eine Kraft nach links oder nach rechts zieht.`,
  order: r`In derselben Reihenfolge setzt du Zahlen in Formeln ein. Bei \(s=\frac{1}{2}\cdot a\cdot t^2\) kommt zuerst das Quadrat, dann erst das Malnehmen. Rückwärts beim Umstellen gehst du genau andersherum vor.`,
  'order-build': r`Aus so einer Rechnung wird eine Formel, sobald eine Zahl offen bleibt. Statt 7 Kartons schreibst du x und kannst dann fragen: Wie viele Kartons brauche ich für 200 Fliesen?`,
  'gcd-lcm': r`Mit dem ggT kürzt du einen Bruch in einem Schritt: \(\frac{24}{36}\) geteilt durch 12 ist \(\frac{2}{3}\). Das kgV ist der kleinste gemeinsame Nenner, wenn du Brüche addierst.`,
  'prime-factors': r`Aus den Primfaktoren liest du viel ab: gemeinsame Faktoren geben den ggT, und Paare ziehst du aus der Wurzel. \(72=2^3\cdot 3^2\), also ist \(\sqrt{72}=6\sqrt{2}\).`,
  'decimal-calc': r`Mach zum Schluss einen Überschlag mit runden Zahlen. Liegt er ungefähr beim Ergebnis, sitzt das Komma richtig, und du kannst mit der Zahl weiterrechnen.`,
  'decimal-compare': r`So prüfst du Toleranzen: Liegt das Maß zwischen dem kleinsten und dem größten erlaubten Wert, ist das Teil gut. Dafür vergleichst du zweimal.`,
  'round-value': r`Gerundet wird erst am Ende. Rechnest du weiter, nimm den ungerundeten Wert. Und du weißt jetzt auch rückwärts, zwischen welchen Grenzen ein gerundeter Wert wirklich liegen kann.`,
  estimate: r`Vergleiche den Überschlag mit dem genauen Ergebnis. Liegen sie um den Faktor 10 auseinander, ist fast immer das Komma verrutscht. So findest du Fehler, ohne neu zu rechnen.`,
  'convert-share': r`Nimm die Form, mit der du am leichtesten weiterrechnest: die Dezimalzahl zum Malnehmen, den Bruch zum Kürzen, Prozent zum Vergleichen. 75 % von 48 sind \(\frac{3}{4}\cdot 48=36\).`,
  'percent-match': r`Zum Rechnen nimmst du immer die Dezimalzahl. 7 % von 300 sind \(0{,}07\cdot 300=21\). Werte über 1 sind mehr als das Ganze.`,
  'percent-calc': r`Prüf das Ergebnis über den anderen Weg: Nimm den Prozentsatz vom Ganzen, dann muss der Teil herauskommen. Für den neuen Preis rechnest du gleich mit dem Faktor, bei 20 % Rabatt also mal 0,8.`,
  'percent-chain': r`Willst du die gesamte Änderung wissen, nimm die Faktoren mal und vergleiche mit 1. Ein Faktor 1,12 heißt 12 % mehr, 0,96 heißt 4 % weniger. Genauso rechnest du Zinsen über viele Jahre.`,
  'rule-of-three': r`Der Wert für 1 ist der Schlüssel: Kennst du ihn, bekommst du jede andere Menge mit einem Malnehmen oder Teilen. Daraus wird später die Funktion \(y=m\cdot x\).`,
  relation: r`Jetzt weißt du, wie du weiterrechnest: Bei „je mehr, desto mehr“ bleibt der Quotient gleich, bei „je mehr, desto weniger“ das Produkt. Damit findest du jeden fehlenden Wert.`,
  scientific: r`In dieser Form rechnest du große und kleine Zahlen getrennt: vorn die Ziffern malnehmen, hinten die Hochzahlen zusammenzählen. \(2\cdot 10^3\cdot 4\cdot 10^{-5}=8\cdot 10^{-2}\).`,
  prefixes: r`Rechne vor dem Einsetzen in eine Formel immer in die Grundeinheit um. Dann stimmt auch die Einheit am Ende: Volt durch Ohm ergibt Ampere, nicht Milliampere.`,
  'unit-convert': r`Jetzt haben alle Größen dieselbe Einheit, und du darfst sie zusammenrechnen. Schreib die Einheit bei jedem Schritt mit, sie zeigt dir, ob die Formel passt.`,
  speed: r`Mit m/s rechnest du in allen Formeln der Physik weiter. Aus Geschwindigkeit mal Zeit wird der Weg: Bei 20 m/s fährst du in einer Schrecksekunde schon 20 Meter.`,
};

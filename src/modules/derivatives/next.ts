/** „So geht es weiter“: wozu das Ergebnis gut ist und wie man damit weiterrechnet. */
import type { NextTexts } from '@core/learning/generator/next';

import { CURVE_NEXT } from './curves/texts';
const r = String.raw;

export const DF_NEXT: NextTexts = {
  'rate-average': r`Das ist nur ein Mittelwert: Dazwischen kann es mal steiler und mal flacher sein. Rückst du die beiden Punkte immer näher zusammen, bekommst du die Steigung genau an einer Stelle, die Ableitung.`,
  'rate-limit': r`Diese Rechnung musst du nur einmal verstehen. Ab jetzt liefert die Potenzregel dieselbe Zahl in einer Zeile. Mit der Steigung kannst du sofort die Tangente aufstellen.`,
  'rate-meaning': r`Lies bei jeder Aufgabe zuerst, ob nach dem Wert oder nach seinem Tempo gefragt ist. Die Einheit verrät es: Liter gehört zu f, Liter je Minute zu f′.`,
  'power-term': r`Setz eine Stelle ein, dann weißt du, wie steil die Kurve dort ist. Setzt du die Ableitung gleich 0, findest du die Stellen mit waagerechter Tangente, also mögliche Gipfel und Täler.`,
  'power-value': r`Mit dieser Steigung und der Höhe an der Stelle hast du alles für die Tangente. Ein Minus heißt: Dort geht es bergab.`,
  'poly-derive': r`Jetzt kannst du die Ableitung gleich 0 setzen und nach x auflösen. So findest du die höchste oder tiefste Stelle, zum Beispiel den besten Preis oder den größten Durchhang.`,
  'poly-ask': r`Tempo, Durchfluss, Neigung eines Trägers: Immer ist es dieselbe Rechnung. Kommt 0 heraus, ist gerade Stillstand oder ein Umkehrpunkt.`,
  'elementary-derive': r`Diese vier Ableitungen stecken in fast jeder Schwingung und jedem Abklingvorgang. Kontrolle: Setz eine Zahl ein und vergleiche mit der Steigung zwischen zwei sehr nahen Punkten.`,
  'elementary-value': r`Bei 0 rechnen sich e-Funktion, Sinus und Kosinus im Kopf. Deshalb legt man in der Technik den Startzeitpunkt gern auf 0 und liest dort Höhe und Tempo ab.`,
  'elementary-choice': r`Sag dir die Kette laut vor: sin, cos, minus sin, minus cos, und wieder sin. Rückwärts gelesen hast du später schon die Stammfunktionen.`,
  'product-derive': r`Klammere den gemeinsamen Faktor aus, bevor du weiterrechnest. Dann siehst du sofort, wo die Ableitung 0 ist: Die e-Funktion wird nie 0, also zählt nur die Klammer.`,
  'product-values': r`So rechnest du, wenn zwei Messwerte sich gleichzeitig ändern, etwa Spannung und Strom. Die beiden Summanden zeigen dir, welcher von beiden mehr ausmacht.`,
  'quotient-derive': r`Lass den Nenner als Quadrat stehen. Er ist immer positiv, deshalb entscheidet allein der Zähler, ob es bergauf oder bergab geht und wo die Steigung 0 ist.`,
  'quotient-values': r`Ist das Ergebnis positiv, wächst der Bruch gerade. Bei Kosten pro Stück wäre das ein schlechtes Zeichen, beim Wirkungsgrad ein gutes.`,
  'chain-derive': r`Kontrolle: Multiplizier bei kleiner Hochzahl die Klammer aus und leite dann ab, es muss dasselbe herauskommen. Danach setzt du ein oder suchst die Stellen mit Ableitung 0.`,
  'chain-parts': r`Kannst du innen und außen benennen, ist die Kettenregel schon fast fertig. Bei mehreren Schichten gehst du einfach Schicht für Schicht nach innen.`,
  'chain-value': r`Der innere Faktor ist oft das Interessante: Bei \(\sin(3x)\) sagt er, dass die Schwingung dreimal so schnell läuft und deshalb auch dreimal so steil ist.`,
  'combined-derive': r`Entscheide immer zuerst, was ganz außen steht: ein Produkt, ein Bruch oder eine Klammer mit etwas darum. Diese Regel kommt zuerst, die anderen erst in den Teilen.`,
  'second-derive': r`Das Vorzeichen der zweiten Ableitung sagt dir, wie die Kurve gekrümmt ist: plus wie eine Schale, minus wie eine Kuppe. Damit unterscheidest du Tal und Gipfel.`,
  'higher-value': r`Kraft ist Masse mal Beschleunigung, also Masse mal zweite Ableitung des Wegs. Aus einer Wegformel bekommst du so die Belastung eines Bauteils.`,
  'tangent-line': r`Nah am Berührpunkt darfst du mit dieser Geraden statt mit der Kurve rechnen. Ihre Nullstelle ist zum Beispiel der nächste Schritt im Newton-Verfahren.`,
  'normal-line': r`Kräfte zwischen zwei Körpern wirken ohne Reibung genau in Richtung der Normalen. Auch Lichtstrahlen misst man von ihr aus. Probe: Beide Steigungen malgenommen ergeben −1.`,
  'tangent-approx': r`So schätzt man in der Technik Messfehler ab: Abweichung mal Steigung. Ist das Ergebnis klein genug, brauchst du keine genauere Rechnung.`,
  'hospital-limit': r`Kontrolle: Setz eine Zahl ganz nah an der Stelle ein, bei 0 zum Beispiel 0,01 und bei ∞ eine Million. Der Bruch muss fast dein Ergebnis zeigen. In einer Formel darfst du die Lücke jetzt mit diesem Wert schließen.`,
  'hospital-check': r`Mach das Einsetzen zur Gewohnheit. Oft bist du damit schon fertig, und bei 0/0 weißt du, dass sich das Ableiten lohnt.`,
  ...CURVE_NEXT,
};

/** „So geht es weiter“: wozu das Ergebnis gut ist und wie man damit weiterrechnet. */
import type { NextTexts } from '@core/learning/generator/next';

const r = String.raw;
export const DG_NEXT: NextTexts = {
  'classify-order': r`Die Ordnung sagt, wie viele Startwerte du brauchst: bei Ordnung 1 einen (die Temperatur am Anfang), bei Ordnung 2 zwei (Ort und Tempo).`,
  'classify-kind': r`Mit dieser Einordnung wählst du das Verfahren: trennbar heißt trennen, linear mit Störglied heißt Variation der Konstanten oder Störansatz.`,
  'check-number': r`Diese Probe geht bei jeder Differenzialgleichung und dauert keine Minute. Rechne sie in der Klausur immer, auch wenn du die Lösung gar nicht selbst gefunden hättest.`,
  'check-choice': r`Oft reicht schon ein Blick auf die Art der Funktion: Ist die Steigung ein Vielfaches der Höhe, muss eine e-Funktion dabei sein.`,
  'separate-lines': r`Das C ist noch offen, du hast also eine ganze Familie von Kurven. Mit einem Startwert suchst du dir die eine heraus, die zu deinem Kaffee gehört. Der Rechner fx-87DE X löst keine Differenzialgleichungen, aber die Probe an einer Stelle kannst du damit tippen.`,
  'separate-choice': r`Links nur y, rechts nur x: Ab hier sind es zwei gewöhnliche Integrale. Das + C schreibst du sofort beim Integrieren hin.`,
  'initial-lines': r`Jetzt kannst du für jedes x den Wert ausrechnen, also in die Zukunft schauen. Und du kannst rückwärts fragen: Wann ist ein bestimmter Wert erreicht? Dafür brauchst du den Logarithmus.`,
  'initial-constant': r`Setz C in die allgemeine Lösung ein und prüf den Startpunkt noch einmal. Geht die Kurve wirklich hindurch, ist alles richtig.`,
  'homogeneous-lines': r`Merk dir das Ergebnis als Abkürzung: Zu \(y'+a\cdot y=0\) gehört immer \(y=C\cdot e^{-ax}\). Damit fangen auch die Variation der Konstanten und der Störansatz an.`,
  'homogeneous-value': r`Bei e-Funktionen zählt der Faktor je Schritt. So rechnest du mit Halbwertszeiten, ohne die Hochzahl je auszurechnen.`,
  'variation-lines': r`Schau dir die zwei Teile an: Der mit C klingt meist ab, der andere bleibt. Was bleibt, ist das Verhalten auf Dauer, zum Beispiel der Strom lange nach dem Einschalten.`,
  'variation-steps': r`Vergiss am Ende nicht, C(x) wieder in \(y=C(x)\cdot y_h\) einzusetzen. Gesucht war y.`,
  'ansatz-lines': r`Der Störansatz spart dir das Integral. Er klappt bei Zahlen, Polynomen, e-Funktionen, sin und cos. Bei allem anderen nimmst du die Variation der Konstanten.`,
  'ansatz-values': r`Zähl jetzt die homogene Lösung dazu: \(y=y_h+y_p\). Erst danach setzt du den Startwert ein, nicht vorher.`,
  'ansatz-choice': r`Setz den Ansatz mit seiner Ableitung ein und vergleiche die Zahlen vor gleichen Termen. Jede Vergleichszeile gibt dir eine der gesuchten Zahlen.`,
  'apply-cool': r`Mit zwei Messwerten findest du die Halbwertszeit und damit jede spätere Temperatur. Genau so schätzt man in der Technik ab, wann ein Motor abgekühlt oder ein Akku voll ist.`,
  'apply-setup': r`Setz zur Kontrolle \(y'=0\): Dann bekommst du den Wert, bei dem sich nichts mehr ändert. Passt er zu dem, was du erwartest, stimmt wahrscheinlich auch die Gleichung.`,
};

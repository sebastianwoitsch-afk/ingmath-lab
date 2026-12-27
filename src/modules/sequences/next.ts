/** „So geht es weiter“: wozu das Ergebnis gut ist und wie man damit weiterrechnet. */
import type { NextTexts } from '@core/learning/generator/next';

const r = String.raw;

export const SQ_NEXT: NextTexts = {
  'terms-explicit': r`Rechne immer zuerst drei oder vier Glieder aus. Dann siehst du, ob die Folge steigt, fällt oder springt, und du ahnst schon ihren Grenzwert.`,
  'terms-recursive': r`So arbeitet jede Simulation: Aus dem Zustand jetzt entsteht der Zustand einen Schritt später. Bleiben die Glieder irgendwann fast gleich, hast du den Endwert gefunden.`,
  'terms-rule': r`Mit der Vorschrift springst du direkt zu jedem Platz, auch zum tausendsten. Probe: Setz n = 1 und n = 2 ein, beide Glieder müssen stimmen.`,
  arith: r`Dieselbe Folge kannst du jetzt auch zusammenzählen: Anzahl der Glieder mal Mittelwert aus erstem und letztem. So kommst du von der Reihe im Hörsaal zur Zahl aller Plätze.`,
  geo: r`Der Faktor verrät dir die Zukunft: Über 1 wächst die Folge immer schneller, unter 1 läuft sie gegen 0. Im zweiten Fall kannst du sogar unendlich viele Glieder zusammenzählen.`,
  kind: r`Jetzt weißt du, welche Formel passt: Bei gleichem Abstand nimmst du Anfang plus Schritte mal Abstand, bei gleichem Faktor Anfang mal Faktor hoch Schritte.`,
  'limit-fraction': r`Der Grenzwert ist der Endwert, auf den sich ein Vorgang einpendelt. Gezeichnet ist er eine waagerechte Linie, an die sich die Punkte anschmiegen. Kontrolle: Setz n = 1000 ein.`,
  'limit-kind': r`Hat die Folge einen Grenzwert, darfst du für große n mit ihm statt mit der Folge rechnen. Springt oder wächst sie, geht das nicht, dann musst du jedes Glied einzeln ansehen.`,
  'monotone-check': r`Weißt du, dass eine Folge steigt und eine Schranke hat, ist ein Grenzwert sicher, auch wenn du ihn noch nicht kennst. So begründet man, dass ein Näherungsverfahren ankommt.`,
  bounds: r`Mit einer Schranke planst du auf der sicheren Seite: Größer wird es nie. Und das „ab wann“ sagt dir, nach wie vielen Schritten du aufhören darfst, weil es genau genug ist.`,
  'sigma-value': r`Das Summenzeichen ist nur eine Kurzschrift. Triffst du es in einer Formel, etwa beim Schwerpunkt, schreib zuerst zwei oder drei Summanden aus, dann ist klar, was gemeint ist.`,
  'sigma-formula': r`Mit der Formel rechnest du große Summen in einer Zeile, auch ohne die Glieder zu kennen. Kontrolle: Der Mittelwert der Glieder mal ihre Anzahl muss dasselbe ergeben.`,
  'sigma-read': r`In der kurzen Form lassen sich Summen umformen: Faktoren nach vorn ziehen, in Teile zerlegen, bekannte Formeln einsetzen. Danach erst rechnest du Zahlen aus.`,
  'geo-infinite': r`Der Wert ist eine Obergrenze: So weit kommst du höchstens, egal wie viele Summanden du nimmst. Kontrolle: Rechne die ersten vier Summanden zusammen, sie müssen knapp darunter liegen (bei wechselndem Vorzeichen knapp daneben).`,
  'geo-finite': r`Damit rechnest du Sparpläne und Kreditraten aus: Der Faktor ist 1 plus Zinssatz, die Anzahl die Zahl der Raten. Liegt der Faktor unter 1, vergleich mit dem Wert der unendlichen Reihe.`,
  'geo-story': r`Der Wert sagt dir, worauf sich der Vorgang einpendelt. Damit prüfst du Grenzen: Bleibt ein Mittel im Körper unter dem erlaubten Höchstwert? Reicht der Platz für den ganzen Ausschlag?`,
  'null-test': r`Hat die Summe einen festen Wert, darfst du nach genug Summanden aufhören und bekommst eine gute Näherung. Hat sie keinen, wird jedes weitere Glied das Ergebnis immer weiter verschieben.`,
  ratio: r`Der Quotient ist auch ein Maß für das Tempo: Bei \(\frac{1}{10}\) bringt jeder Summand etwa eine richtige Stelle mehr, bei \(\frac{9}{10}\) brauchst du sehr viele Summanden.`,
  'leibniz-error': r`So legst du die Genauigkeit vorher fest: Erst entscheiden, wie groß der Fehler sein darf, dann abzählen, wie viele Summanden dafür nötig sind. Genau das macht ein Rechner beim Sinus.`,
  'compare-series': r`Merk dir zwei Vergleichsreihen: Mit \(\frac{1}{n}\) zeigst du, dass es keinen festen Wert gibt, mit \(\frac{1}{n^2}\) oder einer geometrischen Reihe, dass es einen gibt.`,
  'induction-step': r`Kommt am Ende dieselbe Formel mit n + 1 heraus, gilt sie für jedes n. Du darfst sie ab jetzt einfach einsetzen, ohne je wieder nachzuzählen.`,
  'induction-logic': r`Prüf bei jeder Formel, die dir jemand zeigt, zuerst den kleinsten Fall. Das dauert Sekunden und entlarvt viele falsche Formeln sofort.`,
  radius: r`Innerhalb des Radius darfst du mit der Potenzreihe rechnen wie mit einem langen Polynom. Je näher x an der Mitte liegt, desto weniger Summanden brauchst du.`,
  'radius-edge': r`Liegt dein x außen, ist die Reihe unbrauchbar. Dann entwickelst du die Funktion um eine andere Mitte, die näher an deinem x liegt.`,
};

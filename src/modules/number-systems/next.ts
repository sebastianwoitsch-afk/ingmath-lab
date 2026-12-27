/** „So geht es weiter“ je Aufgabentyp. */
import type { NextTexts } from '@core/learning/generator/next';

const r = String.raw;

export const NS_NEXT: NextTexts = {
  'place-value': r`Mit den Stellenwerten liest du jedes Zahlensystem, egal ob Basis 2, 8 oder 16. Rückwärts fragst du, wie oft der größte Stellenwert hineinpasst, so kommst du von Dezimal wieder zurück.`,
  'bin-to-dec': r`Den Dezimalwert kannst du jetzt mit dem Datenblatt vergleichen oder in eine Formel einsetzen. Kontrolle: Steht rechts eine 1, muss die Dezimalzahl ungerade sein.`,
  'dec-to-bin': r`An den Bits siehst du, welche Schalter oder Meldungen in einem Register gesetzt sind. Die Anzahl der Stellen sagt dir, wie viel Speicher du brauchst: Bis 255 reichen 8 Bit.`,
  hex: r`Eine Hexziffer steht für genau vier Bits. Von hier kommst du also ohne Rechnen zur Dualzahl: \(\mathrm{B8}_{16}\) ist 1011 1000. So liest du Speicheradressen und Farbwerte.`,
  octal: r`Eine Oktalziffer steht für genau drei Bits. Dateirechte unter Linux nutzen das: Die 6 ist 110, also lesen ja, schreiben ja, ausführen nein.`,
  groups: r`So wechselst du zwischen Hex, Oktal und Dual, ohne je dezimal zu rechnen. Fehlen vorn Stellen, füllst du mit Nullen auf. Der Weg von Hex nach Oktal geht immer über die Dualzahl.`,
  'twos-complement': r`Mit dieser Darstellung zieht ein Rechner ab, indem er addiert: \(5-3\) wird zu 5 plus das Bitmuster von −3. Das oberste Bit verrät dir sofort, ob die Zahl negativ ist.`,
  'binary-add': r`Rechne zur Kontrolle beide Zahlen und die Summe ins Dezimalsystem um. Hat die Summe eine Stelle mehr als das Register, läuft es über. Dann fehlt im Ergebnis genau diese 1.`,
  'binary-carry-table': r`Genau so arbeitet ein Addierer im Prozessor, Spalte für Spalte mit Übertrag. Der letzte Übertrag ganz links ist entscheidend: Passt er nicht mehr ins Register, geht er verloren.`,
  'binary-fraction': r`Zahlen, die sich aus Halben, Vierteln und Achteln zusammensetzen, speichert ein Rechner genau. Alle anderen, zum Beispiel 0,1, nur gerundet. Deshalb prüft man Kommazahlen im Programm nie auf „genau gleich“.`,
  'binary-doubling': r`Wiederholt sich der Rest, hört die Dualzahl nie auf, und der Rechner muss abschneiden. Daher kommen kleine Rundungsfehler: Viele Programme melden für 0,1 + 0,2 den Wert 0,30000000000000004.`,
  'binary-fraction-choice': r`Die Stellen hinter dem Komma sind Halbe, Viertel, Achtel. Willst du zurück ins Dualsystem, prüfst du der Reihe nach, welche davon in die Zahl hineinpassen.`,
};

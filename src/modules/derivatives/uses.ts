/** „Wofür brauchst du das?“ je Skill. */
import { CURVE_USES } from './curves/texts';

export const DF_USES: Readonly<Record<string, string>> = {
  'df.rate': 'Geschwindigkeit, Durchfluss, Aufheizrate: Fast alles, was „pro Sekunde“ heißt, ist eine Änderungsrate.',
  'df.power': 'Die Grundregel für alle Polynome, Flächen und Volumen.',
  'df.sum': 'Biegelinien von Trägern sind Polynome. Ihre Ableitung ist der Neigungswinkel.',
  'df.elementary': 'Schwingungen, Abkühlen und Entladen bestehen aus sin, cos und e-Funktionen.',
  'df.product': 'Leistung ist Kraft mal Geschwindigkeit. Ändern sich beide, brauchst du die Produktregel.',
  'df.quotient': 'Wirkungsgrade und Kosten pro Stück sind Brüche. Ihr bestes Verhältnis findest du damit.',
  'df.chain': 'Hängt eine Größe über eine andere von der Zeit ab, etwa Druck von Temperatur und Temperatur von der Zeit.',
  'df.combined': 'Beschleunigung ist die zweite Ableitung des Wegs. Gedämpfte Schwingungen brauchen alle Regeln zugleich.',
  'df.tangent': 'Kurven durch Geraden ersetzen: Fehlerrechnung, Sensorkennlinien, Newton-Verfahren.',
  'df.hospital': 'Klärt Ausdrücke wie 0/0, die beim Einsetzen in Formeln auftauchen, etwa im Grenzfall ohne Dämpfung.',
  ...CURVE_USES,
};

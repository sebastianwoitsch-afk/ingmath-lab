/** Museum: 24 Fundstücke in 8 Sets, 8 Figuren und die Stadtchronik. */
import type { CityState } from './types';

export interface MuseumSet {
  readonly id: string;
  readonly title: string;
  /** Figur, die nach dem vollen Set in der Stadt steht. */
  readonly figure: string;
  readonly coat: string;
}
export interface Find {
  readonly id: string;
  readonly set: string;
  readonly icon: string;
  readonly title: string;
  readonly text: string;
}

export const SETS: readonly MuseumSet[] = [
  { id: 'ancient', title: 'Rechenkunst der Antike', figure: 'Die Schreiberin mit der Tontafel', coat: '#c98a4b' },
  { id: 'proof', title: 'Griechische Beweise', figure: 'Der Geometer mit dem Zirkel', coat: '#5b86b8' },
  { id: 'travel', title: 'Zahlen auf Reisen', figure: 'Die Karawanenführerin', coat: '#2f9c95' },
  { id: 'tools', title: 'Werkzeuge des Rechnens', figure: 'Der Rechenmeister', coat: '#8a5a9c' },
  { id: 'equations', title: 'Die Kunst der Gleichung', figure: 'Die Waagemeisterin', coat: '#b8506a' },
  { id: 'chance', title: 'Zufall und Ordnung', figure: 'Der Losverkäufer', coat: '#d99a1c' },
  { id: 'logs', title: 'Logarithmen und die Zahl e', figure: 'Die Navigatorin', coat: '#3f6f9c' },
  { id: 'machines', title: 'Denkende Maschinen', figure: 'Der Maschinist', coat: '#5d5a5c' },
];

const f = (set: string, id: string, icon: string, title: string, text: string): Find => ({ id, set, icon, title, text });
export const FINDS: readonly Find[] = [
  f('ancient', 'ybc7289', '🔺', 'Tontafel zu √2', 'Ein Quadrat mit Diagonale, dazu √2 zur Basis 60. Umgerechnet stimmen fünf Nachkommastellen: 1,41421.'),
  f('ancient', 'plimpton', '📐', 'Tafel der Zahlentripel', 'Rund 3800 Jahre alt. In den Spalten stehen Zahlen, die zu a² + b² = c² passen, lange vor Pythagoras.'),
  f('ancient', 'rhind', '📜', 'Papyrus des Ahmes', 'Etwa 1550 v. Chr. abgeschrieben. Brüche zerlegte man darin in Stammbrüche, zum Beispiel 2/5 = 1/3 + 1/15.'),
  f('proof', 'elements', '📘', 'Euklids Elemente', 'Um 300 v. Chr. entstanden. Darin steht der Beweis, dass es unendlich viele Primzahlen gibt.'),
  f('proof', 'sieve', '🕳️', 'Sieb des Eratosthenes', 'Alle Vielfachen streichen, übrig bleiben die Primzahlen. Bis 100 genügen dafür die Vielfachen von 2, 3, 5 und 7.'),
  f('proof', 'polygon', '⭕', 'Das 96-Eck des Archimedes', 'Archimedes klemmte den Kreis zwischen zwei Vielecke und bekam 3 + 10/71 < π < 3 + 1/7.'),
  f('travel', 'zero', '0️⃣', 'Regeln für die Null', 'Brahmagupta schrieb 628 in Indien auf, wie man mit Null und mit Schulden, also negativen Zahlen, rechnet.'),
  f('travel', 'algebra', '📗', 'Das Buch der Algebra', 'Al-Chwarizmi löste um 820 in Bagdad quadratische Gleichungen durch Ergänzen, noch ganz in Worten.'),
  f('travel', 'liber', '🐇', 'Fibonaccis Rechenbuch', 'Das Liber abaci von 1202 warb in Europa für die Ziffern 0 bis 9. Auch die Kaninchenaufgabe steht darin.'),
  f('tools', 'abacus', '🧮', 'Handabakus', 'Schon in Rom rechnete man mit Kugeln in Rillen. Eine volle Rille bedeutet: Übertrag.'),
  f('tools', 'bones', '🦴', 'Napiers Rechenstäbchen', 'Von 1617. Man legt Stäbchen nebeneinander, liest Teilprodukte ab und muss nur noch addieren.'),
  f('tools', 'sliderule', '📏', 'Rechenschieber', 'Er addiert Strecken und multipliziert damit Zahlen. Ingenieure nutzten ihn bis in die 1970er-Jahre.'),
  f('equations', 'equals', '🟰', 'Das erste Gleichheitszeichen', 'Robert Recorde führte es 1557 ein. Nichts sei gleicher als zwei parallele Striche, fand er.'),
  f('equations', 'cubic', '🧊', 'Cardanos Ars magna', 'Das Buch von 1545 zeigt, wie man kubische Gleichungen löst. Vorher war das ein gut gehütetes Geheimnis.'),
  f('equations', 'descartes', '✖️', 'Das x des Descartes', 'Seit seiner Geometrie von 1637 heißen Unbekannte meist x, y und z, und Potenzen schreibt man als x³.'),
  f('chance', 'letters', '✉️', 'Briefe von Pascal und Fermat', '1654 fragten sie, wie man den Einsatz eines abgebrochenen Spiels gerecht teilt. So begann die Wahrscheinlichkeitsrechnung.'),
  f('chance', 'bayes', '⛪', 'Der Aufsatz von Bayes', 'Erst 1763 veröffentlicht, nach seinem Tod. Er zeigt, wie eine Beobachtung eine Wahrscheinlichkeit verändert.'),
  f('chance', 'galton', '🔻', 'Galtonbrett', 'Kugeln fallen zufällig nach links oder rechts. Unten entsteht trotzdem fast immer dieselbe Glocke.'),
  f('logs', 'napier', '📕', 'Napiers Logarithmentafel', '1614 erschienen. Aus Malnehmen wurde Addieren, das sparte Astronomen monatelange Arbeit.'),
  f('logs', 'briggs', '🔟', 'Briggs’ Zehnerlogarithmen', 'Henry Briggs wählte die Basis 10 und berechnete 1624 Tausende Werte auf 14 Stellen, von Hand.'),
  f('logs', 'euler', '📈', 'Eulers Zahl e', 'Euler machte den Buchstaben e für 2,71828… bekannt. Die Zahl taucht überall auf, wo etwas stetig wächst.'),
  f('machines', 'binary', '☯️', 'Leibniz und die Zweierzahlen', 'Leibniz beschrieb 1703, wie man allein mit 0 und 1 rechnet. Eine Maschine dafür konnte er noch nicht bauen.'),
  f('machines', 'lovelace', '🎴', 'Ada Lovelaces Rechenplan', '1843 beschrieb sie Schritt für Schritt, wie eine Maschine Bernoulli-Zahlen berechnen könnte.'),
  f('machines', 'turing', '🧻', 'Turings Papiermaschine', '1936 dachte sich Alan Turing eine Maschine aus Band, Lesekopf und Regeln. Sie zeigt, was Computer grundsätzlich können.'),
];
export const findById = (id: string): Find | undefined => FINDS.find((x) => x.id === id);
export const setOf = (findId: string): MuseumSet | undefined => SETS.find((s) => s.id === findById(findId)?.set);

/** Die Fundstücke kommen in fester Reihenfolge, doppelte gibt es nicht. */
export const nextFind = (city: CityState): Find | undefined => FINDS.find((x) => city.finds?.[x.id] === undefined);
export const setDone = (city: CityState, set: string): boolean => FINDS.filter((x) => x.set === set).every((x) => city.finds?.[x.id] !== undefined);

/** Stadtchronik: je Seite ein Stück Geschichte, `{stadt}` wird ersetzt. */
export const PAGES: readonly string[] = [
  'Aus dem Tagebuch der ersten Baumeisterin: „Heute haben wir {stadt} gegründet. Wir hatten zwei Schnüre, einen Stock und eine Meinung zu rechten Winkeln.“',
  '„Der Kornspeicher ist fertig. Leider hat niemand notiert, wie viel hineinpasst. Ab morgen wird gezählt.“',
  '„Zum ersten Mal Nebel am Fluss. Der Fährmann lacht darüber. Er meint, Nebel gehe von allein wieder weg.“',
  '„Der Fährmann lacht nicht mehr. Er hat vergessen, wie man eine Strömung einrechnet, und landet jeden Tag woanders.“',
  '„Es trifft nur, was lange niemand geübt hat. Die Bäckerin rechnet täglich und steht in der Sonne.“',
  '„Die Alten beschlossen, alles in Ton zu ritzen. Ton vergisst nicht. Er zerbricht nur, wenn man ihn fallen lässt.“',
  'Randnotiz in anderer Schrift: „Wer war das mit dem Fallenlassen? Gezeichnet: das Archiv.“',
  '„Ein Reisender behauptet, man könne beweisen, dass etwas immer gilt. Wir gaben ihm Suppe und baten um ein Beispiel.“',
  '„Er sagte: Genau das sei der Unterschied. Ein Beispiel sei kein Beweis. Die Suppe hat er trotzdem gegessen.“',
  '„Die neue Brücke trägt. Der Polier hüpfte darauf auf und ab, bis die Prüferin sagte, eine Rechnung sei leiser.“',
  '„Im Nebel leben Wesen. Eines spaltete vor meinen Augen eine Wurzel in zwei Teile und war sehr zufrieden mit sich.“',
  '„Sie sind nicht böse. Sie machen nur immer denselben Fehler, weil ihnen nie jemand gezeigt hat, wo er steckt.“',
  '„Die Karawane bringt Papier und eine Ziffer für nichts. Der Händler verlangte dafür trotzdem Geld.“',
  '„Seit es die Null gibt, schreiben wir Zahlen halb so lang. Frau Null aus der Prüfstelle nimmt den Dank stellvertretend an.“',
  '„Ich habe die Türme der alten Stadt gesehen, mitten im Nebel. An jedem Tor steht eine Aufgabe.“',
  '„Wir lösten drei davon. Hinter jedem Tor wurde die Luft ein Stück klarer.“',
  '„Heute kam ein Buch voller Zahlen an. Wer darin nachschlägt, muss nicht mehr malnehmen, nur noch zusammenzählen.“',
  '„Der Uhrmacher sagt, Genauigkeit sei keine Frage des Talents. Man müsse nur öfter nachstellen als die anderen.“',
  '„Auf dem Jahrmarkt gewann ein Mann dreimal hintereinander. Alle hielten ihn für ein Genie. Beim vierten Mal nicht mehr.“',
  '„Dampf in allen Gassen. Diesmal ist es kein Nebel, sondern die neue Pumpe. Wir haben sicherheitshalber trotzdem geübt.“',
  '„Meine Enkelin baut Maschinen, die rechnen. Ich fragte, wozu sie es dann noch lernt. Damit sie merkt, wenn die Maschine sich irrt, sagte sie.“',
  '„Der Nebel war nie ein Feind. Er zeigt uns nur, was wir zu lange liegen ließen.“',
  '„Wer das hier liest, ist weiter gekommen als ich. Bitte schreib weiter. Und schreib leserlich.“',
  'Letzte Seite, noch leer. Nur oben steht in frischer Tinte: „{stadt}, heute.“',
];

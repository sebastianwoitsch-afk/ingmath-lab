/**
 * Inhalt der Einführung: ein Rundgang durch alle Bereiche der App, ein Bildschirm je Thema.
 * Reiner Text, Mathematik in \( … \). Ausführlich steht alles in der Dokumentation (docId).
 */

export type TourDemo =
  | { readonly kind: 'lines'; readonly lines: readonly (readonly [mark: '' | '✓' | '⚠' | '✗', latex: string])[]; readonly note?: string }
  | { readonly kind: 'chips'; readonly chips: readonly string[] }
  | { readonly kind: 'modules' }
  /** Eine Zeichnung aus einer Themenkarte. */
  | { readonly kind: 'picture'; readonly sheet: string; readonly title: string };

export interface TourSlide {
  readonly id: string;
  readonly icon: string;
  readonly title: string;
  readonly text: string;
  readonly points: readonly string[];
  /** Wo man das in der App findet. */
  readonly where?: string;
  readonly demo?: TourDemo;
  /** Passendes Kapitel der Dokumentation. */
  readonly docId?: string;
}

export const TOUR: readonly TourSlide[] = [
  {
    id: 'welcome',
    icon: '👋',
    title: 'Willkommen bei IngMath Lab',
    text: 'Ein Trainer für Mathematik ohne Taschenrechner – vom Grundrechnen bis zu Grenzwerten und Stochastik, zugeschnitten auf den Einstieg ins Maschinenbau-Studium.',
    points: [
      'Du rechnest wie auf Papier, die App prüft jede Zeile.',
      'Läuft offline, alle Daten bleiben auf deinem Gerät.',
      'Dieser Rundgang dauert etwa drei Minuten. Du musst dir nichts merken, alles steht auch in der Dokumentation.',
    ],
    demo: { kind: 'chips', chips: ['Training', 'Stadt', 'Dashboard', 'Wissen', 'Labs', 'Mehr'] },
    docId: 'overview',
  },
  {
    id: 'plan',
    icon: '📅',
    title: 'Dein Tagesplan',
    text: 'Du entscheidest, was du lernst. Die App merkt sich, wann es wieder dran ist. Ein Tipp auf „Sitzung starten“ genügt.',
    points: [
      'Die Startseite schlägt neue Skills vor. Erst mit „Aufnehmen“ kommen sie in deine tägliche Übung.',
      'Ein neuer Skill kommt an Tag 1, 2 und 5 dran und wird dabei langsam schwerer. Danach siehst du ihn immer seltener.',
      'Ist dir etwas noch zu schwer, tippst du auf „Später“ oder nimmst es wieder heraus. Dein Lernstand bleibt.',
      'Eine angefangene Sitzung kannst du später fortsetzen.',
    ],
    where: 'Training → Sitzung starten',
    docId: 'start',
  },
  {
    id: 'sheets',
    icon: '📄',
    title: 'Erst verstehen: Themenkarten',
    text: 'Vor jedem neuen Thema bekommst du eine Karte, die es von Grund auf erklärt: mit einem Bild aus dem Alltag, kleinen Schritten und Zeichnungen wie dieser.',
    points: [
      'Am Ende probierst du es in einer Mini-Übung selbst aus. Sie zählt nicht für den Lernstand.',
      'Kennst du das Thema schon, überspringst du die Karte.',
      'Über ⋮ oben rechts holst du sie jederzeit zurück, auch mitten in einer Aufgabe.',
    ],
    demo: { kind: 'picture', sheet: 'fr/fractions', title: 'Dreimal dieselbe Menge' },
    docId: 'sheets',
  },
  {
    id: 'scratchpad',
    icon: '✏️',
    title: 'Rechnen auf dem Schmierblatt',
    text: 'Du schreibst Zeile für Zeile und tippst „Prüfen“. Die App vergleicht jede Zeile mit der vorigen.',
    points: [
      '✓ korrekt umgeformt · ⚠ korrekt, aber nur unter einer Bedingung · ✗ hier ging etwas schief.',
      'Der Ziel-Chip oben sagt, wann die Aufgabe fertig ist.',
      'Nach dem Lösen: der Graph oder Zahlenstrahl zur Aufgabe.',
    ],
    demo: { kind: 'lines', lines: [['', '3(x-2)+4=2x+5'], ['✓', '3x-2=2x+5'], ['✓', 'x=7']] },
    docId: 'scratchpad',
  },
  {
    id: 'input',
    icon: '⌨️',
    title: 'Eingabe und Tastatur',
    text: 'Die Mathe-Tastatur passt sich dem Bereich an: Brüche, Potenzen, Wurzeln, \\(\\pm\\), \\(\\ln\\), \\(\\infty\\) und mehr. Steht etwas klein in der Ecke einer Taste, bekommst du es durch langes Drücken.',
    points: [
      'Platzhalter in Bruch und Potenz füllst du der Reihe nach, Pfeiltasten bewegen den Cursor.',
      'Dezimalzahlen mit Komma; mehrere Lösungen mit „oder“ oder als Lösungsmenge.',
      '⧉ Zeile übernimmt die letzte Zeile, damit du nur noch änderst.',
    ],
    demo: { kind: 'lines', lines: [['', 'x^2=9'], ['✓', 'x=-3\\lor x=3']] },
    docId: 'keypad',
  },
  {
    id: 'aids',
    icon: '💡',
    title: 'Tipps, Probe und „Warum?“',
    text: 'Hängst du fest, hilft 💡 Tipp in drei Stufen: erst die Idee, dann die Stelle, zuletzt der nächste Schritt.',
    points: [
      '„Warum?“ erklärt zu jedem Schritt, weshalb er jetzt dran ist.',
      '✓ Probe setzt deine Lösungen ein – wichtig nach Quadrieren.',
      'Gepunktet unterstrichene Fachbegriffe öffnen die Erklärung im Lexikon.',
      '„Lösung zeigen“ blendet einen ganzen Lösungsweg mit Gesetzen ein.',
    ],
    demo: { kind: 'lines', lines: [['', 'a^m\\cdot a^n=a^{m+n}']], note: 'Gesetze sind antippbar – mit Herleitung und Merkhilfe.' },
    docId: 'aids',
  },
  {
    id: 'errors',
    icon: '🐞',
    title: 'Aus Fehlern lernen',
    text: 'Die App kennt typische Fehlermuster. Passiert dir einer, siehst du die falsche Regel mit Gegenbeispiel und die richtige Regel.',
    points: [
      'Fehler-Check: auf Wunsch sofort eine ähnliche Aufgabe.',
      'Misslingt eine Aufgabe, kommt am Ende der Sitzung eine ähnliche. Im Fehlerheft bleibt sie stehen, bis du es geschafft hast.',
      'Kommt derselbe Fehler öfter vor, gibt es eine Mini-Lektion mit Kontrastaufgaben.',
      '„So geht’s schneller“ zeigt nach passenden Aufgaben den kurzen Weg.',
    ],
    demo: { kind: 'lines', lines: [['', '(a+b)^2'], ['✗', 'a^2+b^2']], note: 'Gegenbeispiel \\(a=b=1\\): \\(4\\neq 2\\)' },
    docId: 'aids',
  },
  {
    id: 'applied',
    icon: '🧭',
    title: 'Vom Text zur Rechnung',
    text: 'Im Beruf und in der Klausur steht selten eine fertige Gleichung da. Hier übst du den Weg dorthin. Ein Taxi kostet 4 € Grundgebühr und 2 € je Kilometer, die Uhr zeigt 18 €. Wie weit bist du gefahren?',
    points: [
      'Sachaufgaben löst du in vier Schritten: Gesucht, Ansatz, Rechnen, Antwort.',
      'Den Ansatz schreibst du selbst, und jede gleichwertige Gleichung zählt.',
      '„Welches Verfahren passt?“ übt das Erkennen: erst entscheiden, dann rechnen.',
    ],
    demo: { kind: 'lines', lines: [['', '4+2x=18'], ['✓', '2x=14'], ['✓', 'x=7']], note: 'Antwort: Du bist 7 km gefahren.' },
    docId: 'applied',
  },
  {
    id: 'modes',
    icon: '🎮',
    title: 'Fünf Trainingsmodi',
    text: 'Neben dem Schmierblatt gibt es Modi, die gezielt das Erkennen, Benennen und Begründen trainieren.',
    points: [
      'Bug-Hunt: falsche Zeile in einem Lösungsweg finden.',
      'Blitz-Diagnose: welches Gesetz, stimmt der Schritt – auf Zeit.',
      'Zielform: einen Term in eine vorgegebene Form bringen.',
      'Lückentext: fehlende Zeilen eines Lösungswegs ergänzen.',
    ],
    where: 'Training → Trainingsmodus wählen, oder ein einzelner Skill aus der Skill-Liste',
    demo: { kind: 'chips', chips: ['✏️ Schmierblatt', '🐞 Bug-Hunt', '⚡ Blitz', '🎯 Zielform', '🧩 Lückentext'] },
    docId: 'modes',
  },
  {
    id: 'exam',
    icon: '📝',
    title: 'Klausur-Simulation',
    text: 'Probe unter echten Bedingungen: Bereiche und Dauer wählen, Aufgaben gemischt, keine Tipps, Restzeit läuft.',
    points: [
      '30, 60 oder 90 Minuten mit 6, 10 oder 14 Aufgaben.',
      'Welches Verfahren passt, entscheidest du selbst, wie in der echten Klausur.',
      'Auswertung mit Punkten, Orientierungsnote und Ergebnis je Bereich.',
      '„Das solltest du als Nächstes üben“ – mit direktem Übungs-Knopf.',
    ],
    where: 'Training → Klausur-Simulation',
    docId: 'exam',
  },
  {
    id: 'solver',
    icon: '🔍',
    title: 'Eigene Aufgabe lösen',
    text: 'Gib einen Term, eine Gleichung, Ungleichung oder ein Gleichungssystem ein – etwa aus deiner Hausaufgabe.',
    points: [
      'Die App bietet passende Ziele an: vereinfachen, faktorisieren, lösen, umstellen, Definitionsmenge.',
      'Ein oder mehrere Lösungswege, jeder Schritt mit Gesetz und „Warum?“.',
      'Bei Funktionen einer Variablen auch der Graph.',
    ],
    where: 'Training → Eigene Aufgabe lösen',
    docId: 'solver',
  },
  {
    id: 'city',
    icon: '🏙️',
    title: 'Die Rechenstadt',
    text: 'Ein freiwilliges Aufbauspiel: Jeder Skill ist ein Haus, und wer übt, verdient Münzen.',
    points: [
      'Wird ein Skill fällig, zieht Nebel auf. Eine Aufgabe vertreibt ihn.',
      'Schnuppern: Neues ausprobieren, ohne dass es in die tägliche Übung kommt.',
      'Nebelwesen: Hinter jedem steckt ein typischer Rechenfehler. Du fängst es, wenn dir der Fehler nicht mehr passiert.',
      'Aufträge in kurzen Etappen mit je 3 Aufgaben, sechs Zeitalter von Babylon bis zur Computerzeit.',
      'Riskieren kannst du nur Hausstufen und Münzen, nie deinen Lernstand.',
    ],
    where: 'Reiter Stadt',
    docId: 'city',
  },
  {
    id: 'dashboard',
    icon: '📊',
    title: 'Dashboard und Lernlandkarte',
    text: 'Hier siehst du deinen Stand: heute fällig, gelernte Skills, eigene Fehler und sichere Gesetze.',
    points: [
      'Lernlandkarte: was worauf aufbaut, eingefärbt nach deinem Stand.',
      'Wackelige Fundamente und fällige Skills mit Start-Knopf.',
      'Fehlerheft und deine häufigsten Fehlermuster mit Erklärung.',
    ],
    where: 'Reiter Dashboard',
    docId: 'dashboard',
  },
  {
    id: 'knowledge',
    icon: '📚',
    title: 'Wissen zum Nachschlagen',
    text: 'Deine Formelsammlung – jede Karte mit Bedingungen, Herleitung, Merkhilfe und typischen Fehlern.',
    points: [
      '⚡ Abkürzungskarten zeigen den kurzen und den langen Weg.',
      'Hier stehen auch alle Themenkarten, geordnet nach Bereichen.',
      'Gesetze-Training fragt die Karten ab, die gerade wackeln.',
      'Tafeln: Einheiten, Quadratzahlen, Primzahlen, Binomial, Φ, Einheitskreis, Steckbriefe der Funktionen.',
      'Lexikon: alle Begriffe, Symbole und eine Seite je Skill.',
    ],
    where: 'Reiter Wissen',
    docId: 'knowledge',
  },
  {
    id: 'labs',
    icon: '🧪',
    title: 'Labs zum Ausprobieren',
    text: 'Experimente mit Reglern: Parameter ändern und sofort sehen, was mit Term, Bild oder Graph passiert.',
    points: [
      'Waage für Gleichungen, Parabel, Galtonbrett, Glockenkurve, Sinus am Einheitskreis, Wachstum und mehr.',
      'Umgekehrt: Term eingeben, und das Lab stellt die Regler passend ein.',
    ],
    where: 'Reiter Labs',
    docId: 'labs',
  },
  {
    id: 'content',
    icon: '🗂',
    title: 'Was du lernen kannst',
    text: 'Die Inhalte sind in Bereiche gegliedert, jeder Bereich in kleine Skills, die aufeinander aufbauen.',
    points: [
      'Unter Mehr → Lerninhalte legst du je Skill fest: Lernen, Test oder Aus.',
      '„Grundrechnen“ ist der sanfteste Einstieg. Du kannst aber in jedem Bereich anfangen.',
    ],
    demo: { kind: 'modules' },
    docId: 'content',
  },
  {
    id: 'more',
    icon: '⚙️',
    title: 'Mehr: Einstellungen und Daten',
    text: 'Im Reiter Mehr stellst du die App auf dich ein.',
    points: [
      'Einstufungstest: prüft, was du schon kannst. Du wählst aus, was davon täglich geübt wird.',
      'Zahl der Vorschläge für neue Skills, Hilfen einzeln an- und abschalten, Schreibweisen.',
      'Rechnerweg für den zugelassenen Casio fx-87DE X.',
      'Automatische Sicherung in eine Datei deiner Wahl (Chrome, Edge) – oder Export und Import als JSON-Datei.',
      'Die Dokumentation mit einem Beispiel für die ersten Tage, allen Details und Suche.',
    ],
    where: 'Reiter Mehr',
    docId: 'settings',
  },
  {
    id: 'go',
    icon: '🚀',
    title: 'Bereit?',
    text: 'Die Zurück-Geste schließt immer nur die oberste Ebene. Über „Zum Startbildschirm hinzufügen“ läuft die App im Vollbild und ohne Internet.',
    points: [
      'Empfehlung: Sicherungsdatei festlegen, den Einstufungstest machen, dann täglich eine kurze Sitzung.',
      'Lieber jeden Tag 15 Minuten als einmal pro Woche zwei Stunden.',
      'Diesen Rundgang findest du wieder unter Mehr → Einführung ansehen.',
    ],
    docId: 'install',
  },
];

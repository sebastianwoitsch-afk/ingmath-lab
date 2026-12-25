/**
 * Inhalt der Einführung: ein Rundgang durch alle Bereiche der App, ein Bildschirm je Thema.
 * Reiner Text, Mathematik in \( … \). Ausführlich steht alles in der Dokumentation (docId).
 */

export type TourDemo =
  | { readonly kind: 'lines'; readonly lines: readonly (readonly [mark: '' | '✓' | '⚠' | '✗', latex: string])[]; readonly note?: string }
  | { readonly kind: 'chips'; readonly chips: readonly string[] }
  | { readonly kind: 'modules' };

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
    text: 'Ein Trainer für Mathematik ohne Taschenrechner – vom Bruchrechnen bis zu Grenzwerten und Stochastik, zugeschnitten auf den Einstieg ins Maschinenbau-Studium.',
    points: [
      'Du rechnest wie auf Papier, die App prüft jede Zeile.',
      'Läuft offline, alle Daten bleiben auf deinem Gerät.',
      'Dieser Rundgang zeigt dir alle Bereiche in etwa zwei Minuten.',
    ],
    demo: { kind: 'chips', chips: ['Training', 'Stadt', 'Dashboard', 'Wissen', 'Labs', 'Mehr'] },
    docId: 'overview',
  },
  {
    id: 'plan',
    icon: '📅',
    title: 'Training und Tagesplan',
    text: 'Ein Tipp auf „Sitzung starten“ genügt: Die App stellt aus fälligen Wiederholungen und deinen neu aufgenommenen Skills den Tagesplan zusammen.',
    points: [
      'Was du sicher kannst, kommt seltener wieder, Wackeliges öfter (Wiederholungsplanung FSRS).',
      'Täglich geübt wird nur, was du selbst aufnimmst. Die App schlägt neue Skills vor, wenn ihre Voraussetzungen sitzen. Ein neuer Skill kommt an Tag 1, 2 und 5 dran, danach immer seltener.',
      'Zwischendurch Gesetzeskarten, damit die Formelsammlung im Kopf bleibt.',
      'Eine angefangene Sitzung kannst du später fortsetzen.',
    ],
    where: 'Training → Sitzung starten',
    docId: 'session',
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
    text: 'Die Mathe-Tastatur passt sich dem Bereich an: Brüche, Potenzen, Wurzeln, \\(\\pm\\), \\(\\ln\\), \\(\\infty\\) und mehr.',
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
      'Kommt derselbe Fehler öfter vor, gibt es eine Mini-Lektion mit Kontrastaufgaben.',
      '„So geht’s schneller“ zeigt nach passenden Aufgaben den kurzen Weg.',
    ],
    demo: { kind: 'lines', lines: [['', '(a+b)^2'], ['✗', 'a^2+b^2']], note: 'Gegenbeispiel \\(a=b=1\\): \\(4\\neq 2\\)' },
    docId: 'aids',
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
      'Aufträge in kurzen Etappen mit je 3 Aufgaben, sechs Zeitalter von Babylon bis zur Computerzeit.',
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
      'Deine häufigsten Fehlermuster mit Erklärung.',
    ],
    where: 'Reiter Dashboard',
    docId: 'dashboard',
  },
  {
    id: 'knowledge',
    icon: '📚',
    title: 'Wissen: Karten, Tafeln, Lexikon',
    text: 'Deine Formelsammlung zum Nachschlagen – jede Karte mit Bedingungen, Herleitung, Merkhilfe und typischen Fehlern.',
    points: [
      '⚡ Abkürzungskarten zeigen den kurzen und den langen Weg.',
      'Themenkarten erklären ein neues Thema vollständig, bevor du übst – jederzeit über ⋮ oben rechts.',
      'Gesetze-Training fragt die Karten ab, die gerade wackeln.',
      'Tafeln: Binomial, Φ, Einheitskreis, Steckbriefe der Funktionen.',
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
    points: ['Unter Mehr → Lerninhalte legst du je Skill fest: Lernen, Test oder Aus.'],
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
      'Die Dokumentation mit allen Details und Suche.',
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

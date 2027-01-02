/**
 * Inhalt der eingebauten Dokumentation (Reiter „Mehr“ → Dokumentation). Reiner Text in Blöcken;
 * Mathematik in \( … \). Zahlen zu Inhalten kommen zur Laufzeit aus dem Register (siehe DocsScreen).
 */

export type DocBlock =
  | { readonly p: string }
  | { readonly h: string }
  | { readonly list: readonly string[] }
  | { readonly steps: readonly string[] }
  | { readonly tip: string }
  | { readonly table: readonly (readonly [string, string])[] }
  | { readonly modules: true };

export interface DocSection {
  readonly id: string;
  readonly icon: string;
  readonly title: string;
  readonly blocks: readonly DocBlock[];
}

export const DOC_SECTIONS: readonly DocSection[] = [
  {
    id: 'overview',
    icon: '🧭',
    title: 'Überblick',
    blocks: [
      { p: 'IngMath Lab ist ein Trainer für Mathematik ohne Taschenrechner, vom Grundrechnen bis zu Integralen, Differenzialgleichungen, komplexen Zahlen, Stochastik, Numerik, Laplace und Fourier, Vektoren, Geometrie und Matrizen. Zugeschnitten ist er auf den Einstieg ins Ingenieurstudium (Maschinenbau, IU). Du rechnest Zeile für Zeile wie auf einem Schmierblatt, und die App prüft jede Zeile, erkennt typische Fehler und gibt gestufte Hinweise.' },
      {
        list: [
          'Funktioniert offline: als installierte App (PWA) oder als einzelne HTML-Datei.',
          'Alle Daten bleiben auf deinem Gerät. Eine Sicherung als JSON-Datei kannst du jederzeit erstellen und wieder einlesen.',
          'Die App plant Wiederholungen selbst (Verfahren FSRS): Was du sicher kannst, kommt seltener, Wackeliges öfter.',
          'Alle Aufgaben werden aus Bausteinen erzeugt – mit der Kopfrechen-Garantie: Zwischenergebnisse bleiben so, dass du sie ohne Rechner schaffst. Nur Werkstattaufgaben sind für den Rechner gedacht, und das steht dann dabei.',
        ],
      },
      { p: 'Unten in der App findest du sechs Reiter:' },
      {
        table: [
          ['Training', 'Tagesplan, Trainingsmodi, Skill-Liste, Klausur-Simulation, eigene Aufgabe lösen'],
          ['Stadt', 'Die Rechenstadt: ein freiwilliges Aufbauspiel, das von deinem Üben lebt'],
          ['Dashboard', 'Dein Stand, Lernlandkarte, fällige Skills, wackelige Fundamente, Fehlerheft, häufige Fehler'],
          ['Wissen', 'Themenkarten mit Bildern, Wissenskarten (Formelsammlung), Gesetze-Training, Tafeln, Rechenschemata, Lexikon'],
          ['Labs', 'Interaktive Experimente mit Reglern'],
          ['Mehr', 'Einstellungen, Lerninhalte, Einstufung, Datensicherung, diese Dokumentation'],
        ],
      },
      { p: 'Oben rechts öffnen drei Punkte ⋮ von überall die Themenkarten, auch mitten in einer Aufgabe.' },
    ],
  },
  {
    id: 'new',
    icon: '✨',
    title: 'Neu in den letzten Versionen',
    blocks: [
      {
        table: [
          ['p51 · Lernfeld und große Zahlen', 'Das Grundrechnen hat jetzt eine eigene Lernfeld-Seite mit drei Ringen, einem nächsten Schritt und der Feldrunde. Sitzt ein Skill, kommen große Zahlen dazu, später krumme Werte aus der Werkstatt. Vorher schätzt du mit einem Tipp, und wer sich nur verrechnet, bekommt einen zweiten Versuch. Dazu 29 neue Jagdaufgaben, fünf Riesen, sieben Schemata, Große Aufträge und das erste Wappen in der Rechenstadt.'],
          ['p50 · Matrizen', 'Neuer Bereich mit 20 Skills: rechnen mit Matrizen, Gleichungssysteme als Matrix, Rang, Inverse, Unabhängigkeit, Drehen und Spiegeln, Determinante, Kern, Gram-Schmidt, Eigenwerte und Eigenvektoren, Diagonalisieren, Definitheit, Cholesky und Singulärwerte. Auf dem Gauß-Blatt formst du Zeile für Zeile um, und die App sagt dir, welcher Schritt das war oder in welcher Spalte es nicht passt. Dazu 9 Themenkarten, 26 Nebelwesen, 18 Schemata, das Weberviertel in der Stadt und das Labor „Ein Quadrat mit einer Matrix verformen“.'],
          ['p49 · Vektoren und Geometrie', 'Neuer Bereich mit 19 Skills: Dreiecke, Vektoren, Skalar- und Kreuzprodukt, Kräfte zerlegen, Geraden und Ebenen im Raum, Schnitte, Winkel und Abstände. Vektoren gibst du Eintrag für Eintrag in einer Klammer ein. Bei Geraden, Ebenen und Normalenvektoren zählt jede gleichwertige Schreibweise. Dazu 7 Themenkarten, 26 Nebelwesen, 17 Schemata, das Kranviertel in der Stadt und die Labore „Kräfte am Haken“ und „Gerade und Ebene im Raum“.'],
          ['p48 · Laplace und Fourier', 'Neun neue Skills im Bereich Numerik, Laplace und Fourier: mit der Laplace-Tafel übersetzen und zurückübersetzen, Differenzialgleichungen ohne Integral lösen, Übertragungsfunktion und Regelkreis, Fourier-Reihe, Symmetrie, Spektrum, einzelne Impulse und die DFT mit vier Messwerten. Beim Übersetzen prüft die App jede Zeile, die Tafel lässt sich aufklappen. Dazu 5 Themenkarten, 20 Nebelwesen, 11 Schemata und das Labor „Einen Ton aus Sinuswellen bauen“, das du auch anhören kannst.'],
          ['p47 · Numerik', 'Neuer Bereich mit 10 Skills: Zahlen im Computer und Rundungsfehler, absoluter und relativer Fehler, Newton-Schema, Splines, Ausgleichsgerade und Ausgleichskurven, numerisch ableiten, Trapez- und Simpsonregel, Euler, Heun und Runge-Kutta. Dazu 5 Themenkarten, 21 Nebelwesen, 11 Schemata, das Klangviertel in der Stadt und das Labor „Die beste Gerade“.'],
          ['p46 · Komplexe Zahlen und Schwingungen', 'Neuer Bereich mit 12 Skills: Rechnen mit i, Teilen, Betrag und Winkel, Eulerform, Potenzen und Wurzeln, Gleichungen mit Minus unter der Wurzel, Wechselstrom, Schwingungen mit und ohne Dämpfung, Resonanz und Systeme. Dazu fünf Themenkarten, das Lab „Der drehende Zeiger“ und das Funkviertel in der Rechenstadt. Alle Skills beginnen als Test.'],
          ['p45 · Kontrollen und eigene Merksätze', 'Acht neue Häuser: Einheitenprobe, Kann das stimmen?, Neunerprobe, Vorzahlen ergeben 0, Wurzel-Leiter, Ungerades fällt weg und zweimal der Trick-Blick. Dazu eine Vorwarnung vor deinem letzten Fehler, eigene Eselsbrücken, der Merkzettel und „In die Aufgabe“ auf dem freien Schmierblatt. Die neuen Skills beginnen als Test.'],
          ['p44 · Freies Schmierblatt', 'Über 📝 oben neben ⋮ öffnest du zu jeder Aufgabe ein freies Blatt, auch zu Tabellen, Auswahlfragen und Rechenschemata. Die Aufgabe steht oben, darunter schreibst du eigene Zeilen. Nichts davon zählt. Auf Wunsch sagt dir eine Prüfung, was nicht stimmt.'],
          ['p43 · Differenzialgleichungen', 'Neuer Bereich mit 8 Skills: einordnen, Probe, Trennung der Variablen, Anfangswert, homogene Gleichung, Variation der Konstanten, Störansatz und Abkühlen, Bremsen, Laden. Du löst Zeile für Zeile, mit dy und dx, C(x), \\(y_h\\) und \\(y_p\\). Jede Zeile wird daran geprüft, welche Steigung sie an jedem Punkt verlangt. Dazu vier Themenkarten, das Lab „Richtungsfeld“, 14 Denkfehler, sieben Rechenschemata und das Gartenviertel.'],
          ['p42 · Hilfe am Jahrmarkt', 'Der Jahrmarkt erklärt jetzt, wie du eine Bude beurteilst: mit einem Beispiel, einer Rechnung Schritt für Schritt samt Tipps und einer Begründung nach dem Auflösen.'],
          ['p41 · Rechner', 'Ein Taschenrechner, der sich wie der fx-87DE X bedient: gleiche Tastenplätze, SHIFT und ALPHA, exakte Brüche, Wurzeln und π, S⇔D, STO, CALC und SETUP. Du öffnest ihn über ⋮ oben rechts, nach einer gelösten Aufgabe beim Rechnerweg und in der Klausur-Simulation.'],
          ['p40 · Integrieren', 'Neuer Bereich Integralrechnung mit 13 Skills: Stammfunktion, Hauptsatz, Flächen, Substitution, partielle Integration, Partialbrüche, Mittelwert, Rotationskörper, Kurvenlänge und Flächen bis ins Unendliche. Du integrierst Zeile für Zeile, auch halb fertig, mit u und du. Die Probe unter der Zeile leitet dein Ergebnis zurück ab. Dazu sieben Themenkarten, das Lab mit den schmalen Streifen und das Wasserviertel.'],
          ['p39 · Kurven untersuchen', 'Neun neue Skills im Bergviertel: Hoch- und Tiefpunkte, Wendepunkte, Graphen zuordnen, Kurvendiskussion, Extremwert- und Steckbriefaufgaben, Taylorpolynom mit Restfehler und knickfreie Übergänge. Dazu fünf Themenkarten, das Lab „Näher heran mit Taylor“, sechs Rechenschemata und 11 Nebelwesen. Alle neuen Skills beginnen als Test.'],
          ['p38 · Ableiten', 'Neuer Bereich Differenzialrechnung mit 10 Skills: von der mittleren Steigung über alle Ableitungsregeln bis zu Tangente und de l’Hospital. Du leitest Zeile für Zeile ab, \\((x^2)\'\\) heißt „Ableitung von“, und halb fertige Zwischenschritte zählen. Dazu vier Themenkarten, ein Lab, fünf Rechenschemata, 16 Nebelwesen und das Bergviertel. Alle neuen Skills beginnen als Test.'],
          ['p37 · Folgen und Reihen', 'Ein neuer Bereich mit 10 Skills: Folgen, Grenzwerte, Summen, auch unendlich lange, Induktion und Potenzreihen. Dazu vier Themenkarten, das Lab „Der springende Ball“, fünf Rechenschemata, 12 Nebelwesen und in der Rechenstadt das Terrassenviertel. Alle neuen Skills beginnen als Test, du schaltest sie unter Lerninhalte selbst frei.'],
          ['p36 · So geht es weiter, überall', 'Der Kasten „So geht es weiter“ steht jetzt nach jeder Aufgabe im Schmierblatt, in allen Bereichen. Bei quadratischen Termen und Gleichungen rechnet er mit deinen Zahlen weiter. In Prüfungen bleibt er weg.'],
          ['p35 · So geht es weiter', 'Nach jeder Aufgabe zu einer Rechenhilfe steht jetzt, was dir das Ergebnis bringt und wie du damit weiterrechnest. Dasselbe findest du bei den passenden Rechenschemata und unten auf den Wissenskarten.'],
          ['p34 · Schild für Rechenhilfen', 'Häuser der Rechenhilfen stehen auf goldenem Boden und haben ein Schild mit Glühbirne, vom freien Grundstück bis zur höchsten Stufe.'],
          ['p33 · Rechenhilfen zum Üben', 'Sechs neue Häuser in der Rechenstadt: Brüche vergleichen, Mitte und Abstand, Faktorisieren mit Zahl vor x², Pythagoras-Zahlen, Schnell malnehmen und Mittelwert im Kopf. Dazu drei Rechenschemata, sechs Wissenskarten (A10 bis A15) und neue Abschnitte auf fünf Themenkarten. Bei „Wahr oder falsch?“ steht jetzt die Situation dabei, wenn die Aussage davon abhängt.'],
          ['p32 · Mitte und Abstand', 'Die zwei Zahlen bei \\(x^2+px+q\\) kannst du jetzt ausrechnen statt raten: als Rechenschema, als Wissenskarte A9, auf der Themenkarte Faktorisieren und im zweiten Hinweis.'],
          ['p31 · Schemata', 'Unter Wissen gibt es den Reiter „Rechenschemata“: alle 45 frei mit deinen eigenen Zahlen. Zwölf sind neu, zum Beispiel Dreisatz-Tafel, Einheiten-Treppe, Formel schälen und Definitionsbereich-Check. Manche Fragen beantwortest du jetzt durch Antippen.'],
          ['p30 · Gleichungen', '14 neue Denkfehler bei Gleichungen und Funktionen, zum Beispiel \\(|x|=-3\\), also \\(x=3\\), oder \\(\\sin(2x)=2\\sin x\\). Auch bei \\(L=\\ldots\\) und \\(D=\\ldots\\) wird der Fehler jetzt benannt. Dazu 30 neue Auswahlaufgaben: „Welche Zeile folgt?“'],
          ['p29 · Denkfehler', '21 neue Denkfehler bekommen einen Namen, eine Erklärung und ein Nebelwesen, zum Beispiel \\(\\frac12+\\frac13=\\frac16+\\frac16\\) oder 1,5 h = 1 h 50 min. Dazu drei neue Tafeln: Einheiten, Quadratzahlen und Primzahlen.'],
          ['p28 · Tastatur', 'Die n-te Wurzel gibt es jetzt auch bei Gleichungen, dazu zweite Belegungen durch langes Drücken. Die Tipps helfen auch dann weiter, wenn x rechts steht, zum Beispiel bei \\(1000 = x^3\\).'],
          ['p27 · Gesamtprüfung', 'Beim Tippen auf „Prüfen“ wird keine Antwort mehr versehentlich mit angetippt. Dazu kommen genauere Rückmeldungen, zum Beispiel wenn ein Ergebnis nur gerundet ist, durch 0 geteilt wird oder eine Scheinlösung wegfällt.'],
          ['p26 · Doku', 'Überarbeitete Einführung und Dokumentation, mit einem Beispiel für deine ersten fünf Tage.'],
          ['p25 · Bilder', 'Auf jeder Themenkarte sind ein bis drei Zeichnungen, zum Beispiel Bruchstreifen, eine Waage oder ein Graph mit Markierungen.'],
          ['p24 · Anwenden', 'Sachaufgaben in vier Schritten und die Frage „Welches Verfahren passt?“. Ab Stufe 4 steht das Verfahren nicht mehr in der Aufgabe.'],
          ['p23 · Grundrechnen', 'Ein neuer Bereich ganz am Anfang: Vorzeichen, Rechenreihenfolge, Dezimalzahlen, Prozent, Dreisatz und Einheiten.'],
          ['p22 · Echte Stufen', 'Jede Stufe ist wirklich schwerer als die davor. Auf Stufe 5 denkst du oft rückwärts.'],
          ['p21 · Übungsplan', 'Ein neuer Skill hat drei feste Termine. Misslungene Aufgaben kommen wieder, und im Dashboard gibt es ein Fehlerheft.'],
          ['p20 · Mini-Übungen', 'Am Ende jeder Themenkarte tippst du Antworten ein, und die App prüft sie.'],
        ],
      },
      { p: 'Neue Skills stehen immer zuerst auf „Test“. In deine tägliche Übung kommt nur, was du selbst aufnimmst.' },
    ],
  },
  {
    id: 'start',
    icon: '🚀',
    title: 'Erste Schritte',
    blocks: [
      {
        steps: [
          'Einführung durchblättern: ein Rundgang mit je einem Bildschirm pro Thema (beim ersten Start, später unter Mehr → „Einführung ansehen“). Über ☰ springst du direkt zu einem Thema.',
          'Optional: Einstufungstest machen (Mehr → „Einstufungstest starten“). Er prüft ohne Hinweise, was du schon kannst, und zeigt dir am Ende eine Liste. Du hakst ab, was davon in die tägliche Übung kommt. Etwa 10–15 Minuten.',
          'Lerninhalte festlegen (Mehr → Lerninhalte): Je Skill „Lernen“, „Test“ oder „Aus“. Ingenieur-Ergänzungen kannst du hier abschalten.',
          'Skills aufnehmen: Der Reiter Training schlägt neue Skills vor. Mit „Aufnehmen“ kommen sie in deine tägliche Übung, mit „Später“ verschwindet der Vorschlag für eine Woche. „Kann ich schon“ prüft dich mit zwei Aufgaben auf Stufe 3 (oder der nächstgelegenen) und nimmt den Skill ohne Einstieg auf, wenn beide klappen.',
          'Im Reiter Training „Sitzung starten“ tippen – die App stellt aus fälligen Wiederholungen und neu aufgenommenen Skills einen Tagesplan zusammen.',
        ],
      },
      { tip: 'Lieber jeden Tag 15 Minuten als einmal pro Woche zwei Stunden: Die Wiederholungsplanung wirkt am besten bei kurzen, regelmäßigen Sitzungen.' },
      { h: 'Ein Beispiel: So lernst du ein neues Thema' },
      { p: 'Nehmen wir an, du willst „Lineare Gleichungen“ lernen. So läuft das in den ersten Tagen ab:' },
      {
        table: [
          ['Vorher', 'Im Reiter Training steht der Skill unter den Vorschlägen. Fehlt er dort, stellst du ihn unter Mehr → Lerninhalte auf „Lernen“. Du tippst auf „Aufnehmen“.'],
          ['Tag 1', 'Du startest eine Sitzung. Ist das Thema neu für dich, kommt zuerst seine Themenkarte: eine Waage als Bild im Kopf, dann Schritt für Schritt die Regeln. Danach rechnest du drei Aufgaben auf Stufe 1, etwa \\(5x-3=17\\).'],
          ['Tag 2', 'Zwei Aufgaben auf Stufe 2. Hier steht x schon auf beiden Seiten. Hängst du fest, hilft 💡 Tipp erst mit der Idee und dann mit der Stelle.'],
          ['Tag 5', 'Zwei Aufgaben auf Stufe 3, dem Normalfall einer Klausur. Sitzen sie, ist der Einstieg geschafft.'],
          ['Danach', 'Die App holt den Skill immer seltener hervor. Geht etwas schief, kommt er früher wieder.'],
        ],
      },
      { p: 'Klappt ein Termin nicht, ist das kein Problem: Er kommt am nächsten Tag noch einmal. Und wenn dir ein Thema gerade zu schwer ist, nimmst du es unter Mehr → Lerninhalte wieder heraus. Dein Lernstand bleibt gespeichert.' },
    ],
  },
  {
    id: 'field',
    icon: '🎯',
    title: 'Lernfeld und große Zahlen',
    blocks: [
      { p: 'Ein Lernfeld zeigt dir für einen ganzen Bereich, was du schon kannst und was noch fehlt. Zuerst gibt es das für das Grundrechnen. Du öffnest es im Dashboard, im Viertel Altstadt oder unter jeder Themenkarte des Bereichs.' },
      {
        list: [
          'Drei Ringe: Rechnungen, Hilfen und Denkfehler. Gezählt wird nur, was du täglich übst. Was du früher schon geschafft hast, zählt mit.',
          'Als Nächstes: genau ein Vorschlag mit Startknopf. Zuerst kommen kleine Zahlen, dann die Hilfe, dann große Zahlen, danach die Denkfehler und zuletzt die Werkstatt.',
          'Feldrunde: 3, 5 oder 10 gemischte Aufgaben, die Lücken füllen. Sie zählt als freies Üben, deine tägliche Übung wird dadurch nicht länger.',
          'Alle ansehen: die ganze Liste nach Skill. Ein Tipp auf eine Zeile startet die passenden Aufgaben oder öffnet die Hilfe.',
        ],
      },
      { h: 'Drei Zahlengrößen' },
      {
        table: [
          ['Klein', 'Damit du den Weg verstehst. Jeder neue Skill beginnt so.'],
          ['Groß', 'Zahlen ab 100, zum Beispiel \\(1200\\cdot 340\\). Alles geht glatt auf und klappt ohne Rechner. Sobald Stufe 3 sitzt, ist etwa jede vierte Aufgabe groß.'],
          ['Werkstatt', 'Krumme Werte mit Einheit, etwa 62,36 Liter zu 1,873 €. Erst überschlagen, dann mit dem Rechner der App. Sie kommt dazu, wenn große Zahlen dreimal geklappt haben.'],
        ],
      },
      { h: 'So läuft eine große Aufgabe ab' },
      {
        steps: [
          'Schätzen: Du tippst auf eine von drei Größen. Eine falsche Schätzung hat keine Folgen, und du kannst sie überspringen. Nach fünf Treffern hintereinander fragt die App nur noch ab und zu.',
          'Rechnen wie immer. Die passende Hilfe steht als Knopf daneben.',
          '„Weg richtig, verrechnet“: Stimmt nur eine Ziffer oder eine Null nicht, bekommst du einen zweiten Versuch. Dein Lernstand bleibt.',
          'Nach dem Lösen kannst du die Probe aufklappen, zum Beispiel die Neunerprobe.',
        ],
      },
      { p: 'Gehen zwei große Aufgaben hintereinander schief, kommen für eine Weile nur kleine Zahlen. Auf der Seite eines Skills stellst du unter „Anpassen“ selbst ein, welche Zahlen kommen. Unter Mehr schaltest du große Zahlen ganz ab.' },
      { h: 'Wappen' },
      { p: 'Haben große Zahlen bei fünf Skills der Altstadt geklappt, hängt am Wahrzeichen ein Banner in Bronze. Silber gibt es, wenn du bei jedem geübten Skill einmal eine Hilfe benutzt hast, mindestens fünf müssen es sein. Ausprobieren mit Beispielzahlen reicht. Ein Wappen bleibt für immer.' },
    ],
  },
  {
    id: 'session',
    icon: '📅',
    title: 'Training und Tagesplan',
    blocks: [
      { p: 'Eine Sitzung besteht aus mehreren Aufgaben. Oben siehst du, welcher Skill dran ist, in welchem Modus und auf welcher Stufe. Eine angefangene Sitzung kannst du später fortsetzen.' },
      {
        list: [
          'Eine Sitzung hat 6 Aufgaben. Aufgaben zu neuen Skills kommen obendrauf, zusammen höchstens 12. Was nicht hineinpasst, bleibt für die nächste Sitzung stehen.',
          'Einstieg: Ein neuer Skill kommt an Tag 1 mit drei Aufgaben auf Stufe 1, an Tag 2 mit zwei auf Stufe 2 und an Tag 5 mit zwei auf Stufe 3. Ein Termin ist geschafft, wenn die letzten zwei Aufgaben klappen, ohne dass du dir die nächste Zeile verraten lässt. Sonst kommt er am nächsten Tag noch einmal. Danach plant die App die Wiederholungen. Ein Lerntag beginnt um 4 Uhr früh.',
          'Stufen: Nach einer guten Wiederholung steigt die Aufgabenstufe um höchstens eins, nach einer misslungenen sinkt sie um eins.',
          'Zweiter Versuch: Misslingt eine Aufgabe, kommt am Ende der Sitzung eine ähnliche, ab Stufe 3 eine Stufe leichter. Mehr als drei sind es nie.',
          'Rückblick: Am Ende siehst du zu jeder misslungenen Aufgabe deine Zeile, die richtige und das Gesetz dazu. Von dort startest du gleich eine ähnliche Aufgabe.',
          'Täglich geübt wird nur, was du selbst aufnimmst. Probierst du etwas anderes aus, wird nichts gewertet und nichts fällig; am Ende fragt die App, ob du es aufnehmen willst. Herausnehmen geht jederzeit unter Mehr → Lerninhalte oder am Haus in der Stadt, der Lernstand bleibt gespeichert.',
          'Nach jeder Aufgabe bewertet die App, wie sicher du warst (z. B. „Nochmal üben“, „Gut“), und plant danach die nächste Wiederholung.',
          'Zwischendurch erscheinen Gesetzeskarten: Du ordnest ein Gesetz zu oder vervollständigst es – so bleibt die Formelsammlung im Kopf.',
          'Wird ein Skill neu eingeführt, steht oben „Wofür?“ – ein Satz, wo du das im Maschinenbau brauchst.',
          'Unter „Trainingsmodus wählen“ startest du gezielt einen Modus; in der Skill-Liste darunter (oder auf jeder Skill-Seite mit „Üben“) übst du einen bestimmten Skill – unabhängig vom Plan.',
        ],
      },
      { h: 'Die fünf Stufen' },
      {
        table: [
          ['Stufe 1', 'Kurzer Weg mit kleinen Zahlen'],
          ['Stufe 2', 'Eine zweite Schwierigkeit kommt dazu'],
          ['Stufe 3', 'Der Normalfall einer Klausur'],
          ['Stufe 4', 'Ungünstige Vorzeichen, Brüche oder Sonderfälle; das Verfahren steht nicht mehr dabei'],
          ['Stufe 5', 'Rückwärts denken oder mit Parameter rechnen, etwa: Für welches a hat die Gleichung keine Lösung? Die Werte trägst du in eine kleine Tabelle ein, nach dem Lösen steht der Weg darunter.'],
        ],
      },
      { p: 'Nicht jeder Aufgabentyp hat alle fünf Stufen. Dann nimmt die App die nächstgelegene.' },
    ],
  },
  {
    id: 'modes',
    icon: '🎮',
    title: 'Die Trainingsmodi',
    blocks: [
      {
        table: [
          ['✏️ Schmierblatt', 'Du rechnest selbst Zeile für Zeile. Jede Zeile wird geprüft.'],
          ['🐞 Bug-Hunt', 'Ein vorgegebener Lösungsweg enthält einen Fehler – finde die falsche Zeile und benenne den Fehler.'],
          ['⚡ Blitz-Diagnose', 'Schnelle Fragen mit Zeitziel: Welches Gesetz wurde angewandt? Stimmt der Schritt?'],
          ['🎯 Zielform', 'Bringe einen Term in eine vorgegebene Form, z. B. „vollständig faktorisiert“ oder „Scheitelpunktform“.'],
          ['🧩 Lückentext', 'Ein Lösungsweg mit Lücken – fülle die fehlenden Zeilen aus.'],
        ],
      },
      { p: 'Manche Aufgaben sind Tabellen (z. B. Scheitel und Nullstellen ablesen, Grenzwerte mit \\(\\pm\\infty\\)) oder Auswahlaufgaben (z. B. „Welcher Graph passt?“). Sie erscheinen im Schmierblatt-Modus.' },
    ],
  },
  {
    id: 'applied',
    icon: '🧭',
    title: 'Sachaufgaben und Verfahrenswahl',
    blocks: [
      { h: 'Vom Text zur Gleichung' },
      { p: 'In einer Sachaufgabe steht eine Geschichte, keine Gleichung. Du gehst in vier Schritten vor, und oben siehst du, wo du gerade bist. Zum Beispiel: Ein Taxi kostet 4 € Grundgebühr und 2 € für jeden Kilometer. Am Ziel zeigt die Uhr 18 €. Wie lang war die Fahrt?' },
      {
        table: [
          ['1. Gesucht', 'Wofür steht x? Hier: für die Strecke in Kilometern.'],
          ['2. Ansatz', 'Du schreibst die Gleichung selbst: \\(4+2x=18\\). Jede gleichwertige Gleichung gilt. Tippst du gleich das fertige Ergebnis ein, ist das kein Fehler, die App bittet dich nur um die Gleichung.'],
          ['3. Rechnen', 'Wie gewohnt Zeile für Zeile, mit deinem Ansatz als Start: \\(x=7\\).'],
          ['4. Antwort', 'Welcher Satz passt zur Frage? Hier: Die Fahrt war 7 km lang.'],
        ],
      },
      { list: ['Bei zwei Unbekannten gibst du die zwei Gleichungen einzeln ein.', 'Zu jedem dieser Skills gibt es auch eine Kurzform: Du liest den Text und wählst nur die passende Gleichung aus.'] },
      { tip: 'Eine Lösung der Gleichung muss nicht zur Geschichte passen. Eine negative Länge streichst du im letzten Schritt.' },
      { h: 'Welches Verfahren passt?' },
      { p: 'In diesen Skills entscheidest du zuerst und rechnest dann. Bei \\(x^2=7x\\) wäre das Ausklammern, denn jedes Glied hat ein x. Jeder Weg, der zum Ziel führt, gilt als richtig. Mit der pq-Formel klappt es hier auch, dann sagt dir die App nur, dass es kürzer geht.' },
      { p: 'Beide Themen haben eine eigene Themenkarte: „Vom Text zur Gleichung“ und „Welcher Weg passt?“. Die Skills stehen in den Bereichen, zu denen sie gehören, nicht in einem eigenen.' },
    ],
  },
  {
    id: 'scratchpad',
    icon: '✏️',
    title: 'Schmierblatt im Detail',
    blocks: [
      { p: 'Es gibt zwei Blätter. Im Schmierblatt der Aufgabe wird jede Zeile geprüft, und das Ergebnis zählt. Das freie Schmierblatt (📝 oben neben ⋮) ist für Nebenrechnungen: Zeilen in beliebiger Reihenfolge, dazu Notizen in Worten über „Aa Text“. Ein Tipp auf eine Zeile öffnet sie zum Ändern, Verschieben oder Löschen, ein Tipp auf die Formel der Aufgabe setzt sie ein. Mit „In die Aufgabe“ landet eine geöffnete Zeile direkt im Eingabefeld der Aufgabe, bei Tabellen nur der Wert hinter dem Gleichheitszeichen. Jede Aufgabe hat ihr eigenes Blatt, es bleibt auf diesem Gerät gespeichert.' },
      { p: 'Mit „Prüfung an“ sagt das freie Blatt zu jeder Zeile, was es erkennt: falsch gerechnet, Umformung falsch (mit dem Denkfehler, wenn er bekannt ist), Widerspruch zu einer anderen Zeile, Scheinlösung. Beim Satz des Vieta prüft es Summe, Produkt, dein Zahlenpaar und die Klammern. Grün heißt „stimmt“, Rot „stimmt nicht“. Gelb heißt „schau noch mal hin“, das kann auch eine erlaubte Nebenrechnung sein. In Klausur-Simulation, Einstufung und Abnahmen gibt es das Blatt ohne Prüfung, im Blitz gar nicht.' },
      { p: 'Unter der Startzeile gibst du die nächste Umformung ein und tippst „Prüfen“. Die App vergleicht deine Zeile mit der vorherigen:' },
      {
        table: [
          ['✓ äquivalent', 'Die Zeile ist eine korrekte Umformung.'],
          ['⚠ eingeschränkt', 'Korrekt, aber nur für bestimmte Werte – z. B. nach Kürzen durch \\(x\\). Die Bedingung wird angezeigt.'],
          ['✗ nicht äquivalent', 'Hier ist etwas schiefgegangen. Wenn die App das Fehlermuster kennt, nennt sie es und erklärt es.'],
        ],
      },
      { p: 'Hilfen während des Rechnens:' },
      {
        list: [
          '💡 Tipp – drei Stufen: (1) Welche Idee bzw. welches Gesetz hilft jetzt (mit „Warum?“ und Link zur Karte)? (2) Wo genau ansetzen? (3) Die nächste Zeile zum Übernehmen. Je mehr Hinweise, desto früher kommt der Skill wieder.',
          '✓ Probe – setzt deine Lösungen ein und zeigt, ob sie stimmen (wichtig nach Quadrieren oder bei Bruchgleichungen).',
          '⧉ Zeile – übernimmt die letzte Zeile ins Eingabefeld, damit du nur noch ändern musst.',
          'Lösung zeigen – blendet einen möglichen Lösungsweg ein, jeder Schritt mit Gesetz und „Warum?“.',
          'Ziel-Chip oben (z. B. „Ziel: nach der Variablen aufgelöst“) – sagt, wann die Aufgabe fertig ist.',
        ],
      },
      { p: 'Nach dem Lösen:' },
      {
        list: [
          '📈 Anschauung – bei Gleichungen beide Seiten als Graphen mit den Schnittpunkten, bei Ungleichungen die Lösungsmenge auf dem Zahlenstrahl.',
          '⚡ Es geht kürzer – wenn dein Weg deutlich länger war als nötig, zeigt die App den kürzeren.',
          'Rechnerweg – wie du das Ergebnis mit dem fx-87DE X prüfst (abschaltbar).',
        ],
      },
      { tip: 'Schreibe lieber kleine Schritte. Dann kann die App Fehler genau der Zeile zuordnen, in der sie passieren.' },
    ],
  },
  {
    id: 'keypad',
    icon: '⌨️',
    title: 'Eingabe und Tastatur',
    blocks: [
      { p: 'Die Tastatur passt sich dem Bereich an. Links wählst du die Seite:' },
      {
        table: [
          ['123', 'Ziffern, Bruch, Klammern, Potenz, Wurzel, ±'],
          ['a b', 'Variablen und Parameter'],
          ['ⁿ√ ln · log', 'n-te Wurzel, Logarithmen und e-Funktion'],
          ['f(x)', 'f, g, \\(f^{-1}\\), Betrag, D =, W =, ℝ, ∞, Intervalle, Mengen'],
          ['sin', 'sin, cos, tan, Arkus- und Hyperbelfunktionen, π, Grad'],
          ['P(A) · X · Φ', 'Stochastik: Ereignisse, Zufallsgrößen, Verteilungen'],
          ['L · =', 'Lösungsmengen, Relationen und Ungleichheitszeichen'],
          ['?', 'Danach eine Taste antippen: Sie wird erklärt statt eingesetzt']
        ],
      },
      { p: 'Manche Tasten können zwei Dinge. Das zweite steht klein in der Ecke, du bekommst es durch langes Drücken:' },
      {
        table: [
          ['√', 'lange drücken: n-te Wurzel, z. B. \\(\\sqrt[3]{1000}\\). Erst die 3 tippen, dann ▶, dann die 1000'],
          ['x²', 'lange drücken: \\(x^n\\) oder \\(x^3\\), je nach Bereich'],
          ['0', 'lange drücken: Komma'],
        ],
      },
      {
        list: [
          'Pfeiltasten bewegen den Cursor, ⌫ löscht. Platzhalter im Bruch oder in der Potenz füllst du der Reihe nach.',
          'Dezimalzahlen mit Komma eingeben. Intervalle darfst du als \\((a, b)\\) oder \\(]a; b[\\) schreiben – die Anzeige stellst du unter Mehr ein.',
          'Mehrere Lösungen trennst du mit „oder“ (∨), z. B. \\(x = -1 \\lor x = 4\\), oder schreibst eine Lösungsmenge \\(L = \\{-1; 4\\}\\).',
        ],
      },
    ],
  },
  {
    id: 'aids',
    icon: '🧠',
    title: 'Hilfen beim Lernen',
    blocks: [
      {
        table: [
          ['Fachbegriffe', 'Gepunktet unterstrichene Wörter in Aufgaben und Rückmeldungen öffnen die Erklärung im Lexikon.'],
          ['Warum?', 'In Musterlösung, Lückentext, Löser und beim ersten Tipp steht zu jedem Schritt ein Satz, warum er jetzt dran ist.'],
          ['Fehler-Check', 'Passiert ein typischer Fehler zum ersten Mal in einer Sitzung: falsche Regel mit Gegenbeispiel, richtige Regel – und auf Wunsch sofort eine ähnliche Aufgabe.'],
          ['Zweiter Versuch', 'Eine misslungene Aufgabe kommt am Ende der Sitzung in ähnlicher Form wieder.'],
          ['Vorwarnung', 'Ist dir derselbe Denkfehler bei einem Skill in 14 Tagen zweimal passiert, steht das vor der nächsten passenden Aufgabe. Antippen zeigt die richtige Regel. Nach drei glatten Aufgaben verschwindet der Hinweis, in Prüfungen gibt es ihn nicht.'],
          ['Eigene Eselsbrücke', 'Auf jeder Wissenskarte schreibst du deinen eigenen Merksatz. Er erscheint, sobald du bei einer passenden Aufgabe einen Tipp brauchst.'],
          ['Merkzettel', 'Die Stecknadel 📌 auf Karten und Rechenschemata heftet sie an. Unter Wissen → Merkzettel stehen alle auf einer Seite, zum Sortieren, Abfragen und Drucken.'],
          ['Trick-Blick', 'Zwei Häuser, in denen du nur erkennst, welcher Trick passt. Gerechnet wird nicht. Jeder Trick hat ein Zeichen, das steht auf den Themenkarten.'],
          ['Fehlerheft', 'Im Dashboard steht je Aufgabentyp die letzte misslungene Aufgabe, bis du eine ähnliche geschafft hast.'],
          ['Mini-Lektion', 'Kommt derselbe Fehler in 14 Tagen dreimal vor, gibt es eine kurze Lektion mit drei Kontrastaufgaben.'],
          ['So geht\'s schneller', 'Nach Tabellen- und Auswahlaufgaben: der kurze Weg aus den Abkürzungskarten (z. B. Scheitel über \\(-\\tfrac{b}{2a}\\)).'],
          ['Tafeln', 'In passenden Aufgaben lassen sich Tafeln aufklappen: Einheiten, Quadratzahlen, Primzahlen, Binomial, Φ oder Einheitskreis; Antippen übernimmt den Wert.'],
        ],
      },
      { p: 'Fachbegriffe, „Warum?“, Fehler-Check, Vorwarnung und kürzere Wege schaltest du unter Mehr einzeln ab.' },
    ],
  },
  {
    id: 'city',
    icon: '🏙️',
    title: 'Die Rechenstadt',
    blocks: [
      { p: 'Im Reiter Stadt baust du Numera auf. Jeder Skill ist ein Haus, und jedes Haus verdient stündlich Münzen. Die Stadt ist freiwillig: Training, Karten und Hinweise funktionieren ohne sie genauso. Gründest du sie später, stehen für alles, was du schon übst, gleich Häuser da.' },
      {
        table: [
          ['Freies Grundstück', 'Skill, den du nicht übst. „Schnuppern“ sind 3 leichte Aufgaben mit Lohn, die nicht für den Lernstand zählen und nie fällig werden.'],
          ['Zelt', 'Hier hast du geschnuppert. Verpflichtet zu nichts.'],
          ['Bauplatz', 'In die tägliche Übung aufgenommen. Nach der ersten Übung baust du die Hütte für 50 Münzen.'],
          ['Haus, Stufe 1 bis 5', 'Verdient 1, 2, 4, 7 oder 12 Münzen je Stunde. Für den Ausbau brauchst du Münzen und den passenden Lernstand, ab Stufe 4 auch ausgebaute Voraussetzungen.'],
          ['Ruhendes Haus', 'Aus der täglichen Übung genommen: kein Einkommen, kein Nebel, Stufe und Lernstand bleiben.'],
        ],
      },
      { h: 'Haus und Münzen' },
      {
        list: [
          'Dunst und Nebel: Am Tag der Fälligkeit zieht nur Dunst auf. Ab dem nächsten Tag ist es Nebel, und das Haus verdient die Hälfte. Eine Aufgabe zu diesem Skill vertreibt beides, egal ob im Training oder in der Stadt. Ist der Skill noch im Einstieg, braucht es den ganzen Termin.',
          'Lieferkette: Sind ein Haus und seine Voraussetzungen frei von dichtem Nebel, gibt es 15 % mehr. Das gelbe Zeichen am Haus heißt: Ein Zulieferer liegt im Nebel.',
          'Einsammeln: Das Lager fasst 48 Stunden, mit Tontafelhaus und Forschung mehr. Danach kommt nichts mehr dazu, bis du einsammelst.',
          'Lohn: Jede richtig gelöste Aufgabe zahlt in Stadtstunden, also so viel, wie deine Stadt in dieser Zeit verdient: ¾, 1, 1½, 2 oder 3, je nach Stufe. Im normalen Training und beim Schnuppern gibt es nach „Nächste Zeile“ die Hälfte, ebenso ab der vierten Aufgabe zum selben Skill am selben Tag. Fällige Aufgaben sind davon ausgenommen.',
        ],
      },
      { h: 'Aufträge' },
      {
        list: [
          'Ich habe 2, 5 oder 15 Minuten: öffnet sofort die passenden Etappen.',
          'Kleinauftrag: 3 Aufgaben zu einem Haus. Bauauftrag: 2 bis 3 Etappen mit je 3 Aufgaben, am Ende die Abnahme bei Frau Null (2 von 3 richtig, je zwei Versuche, nur Denkanstoß). Dazu kommt ein Abschlussbonus, und ganz ohne Hilfe 25 % Meisterbonus.',
          'Hinweise in Aufträgen kosten einen Teil des Aufgabenlohns: Denkanstoß 10 %, Stelle 25 %, Nächste Zeile 50 %. Bezahlt wird je Aufgabe nur einmal. Im Training, beim Schnuppern und auf der Baustelle bleiben sie gratis.',
          'Risiko: Vor der Abnahme kannst du ab Hausstufe 2 schwerere Aufgaben wählen. Risiko 1 zahlt das Dreifache und kostet bei Misserfolg eine Stufe, Risiko 2 das Sechsfache und zwei Stufen, dazu gibt es einen Baugutschein. Eine Versicherung erspart genau eine Stufe. Dein Lernstand ist nie im Einsatz.',
          'Baustelle: Je verlorener Stufe folgt eine Etappe mit 4 Aufgaben. 2 richtige geben die Stufe zurück, wenn mindestens eine davon zum Skill selbst gehört. Sie kostet nichts und zahlt nichts.',
          'Einspruch: Hat die App eine richtige Antwort falsch gewertet, nimmst du den Rückschlag einmal am Tag zurück. Aufgabe und Eingabe stehen dann im Fehlerprotokoll im Rathaus und lassen sich kopieren.',
          'Großprojekte: Einmal pro Woche gibt es einen Auftrag mit 4 bis 5 Etappen. Er zahlt den Abschlussbonus nach jeder Etappe und am Ende eine Blaupause.',
          'Große Aufträge: Mit dem Kran 🏗️ bekommst du Aufgaben mit großen Zahlen und 25 % mehr Lohn, mit dem Schraubenschlüssel 🔧 Werkstattaufgaben und 50 % mehr. Sie kommen nur für Häuser, die große Zahlen schon kennen. Eine Abnahme mit Risiko hat ihren eigenen festen Lohn.',
          'Archiv: 154 Rechenschemata führen dich Feld für Feld durch eine Aufgabe, je Viertel ist mindestens eines geschenkt, in der Altstadt sind es acht. Die übrigen kosten 100 bis 4 000 Münzen. In passenden Aufgaben stehen deine Schemata oben. Mit eigenen Zahlen sind alle frei, unter Wissen im Reiter Rechenschemata. Wer eins benutzt, bekommt keinen Meisterbonus.',
        ],
      },
      { h: 'Nebelwesen' },
      {
        list: [
          'Nebelwesen: Jedes der 373 Wesen steht für einen typischen Rechenfehler. Es kommt, wenn dir der Fehler passiert, und zweimal pro Woche von allein. Drei Aufgaben, in denen der Fehler möglich war und dir nicht passiert ist, fangen es, höchstens zwei zählen am selben Tag. Zwei Wesen triffst du nur auf der Jagd, das steht dann auf ihrer Seite. Ein Wesen kostet nie Münzen oder Stufen.',
          'Zweite Jagdstufe: Ist ein Wesen der Altstadt gefangen, kannst du es noch einmal mit großen Zahlen jagen. Ein Überschlag entlarvt dort die falschen Antworten, und der Lohn ist ein Viertel höher.',
          'Riesen: Fünf Fehler passieren erst bei großen Zahlen, zum Beispiel eine verschluckte Null. Sie schauen hinter den Dächern hervor, sobald ein Skill große Zahlen kennt. Sind alle fünf gefangen, bekommt die Altstadt ein Denkmal.',
        ],
      },
      { h: 'Zeitalter und Forschung' },
      {
        list: [
          'Zeitalter: Stehen genug Häuser, tippst du aufs Rathaus und legst eine Prüfung in drei Etappen ab. Durchfallen kostet nichts, bestandene Etappen bleiben.',
          'Wahrzeichen: Jedes Zeitalter hat eines aus 8 Teilen, jedes Teil kostet eine Blaupause und Münzen. Steht es ganz, bringt es einen dauerhaften Vorteil, etwa ein größeres Lager oder 10 % mehr Lohn bei Aufträgen.',
          'Blaupausen gibt es nur fürs Lernen: eine für 10 wiederholte fällige Gesetzeskarten, zwei je bestandener Zeitalter-Prüfung, eine bis drei für die Große Inspektion und eine für Risiko 2 auf einem Haus der Stufe 5. Den Stand siehst du im Rathaus.',
          'Große Inspektion: Das ist die Klausur-Simulation. Hältst du bis zum Ende durch, bekommst du eine Blaupause, ab 50 % zwei und ab 75 % drei, höchstens einmal pro Woche. Münzen gibt es dafür keine.',
          'Universität: In jedem Zeitalter erforschst du einen von drei Wegen. Umlernen geht einmal pro Woche für 6 Stadtstunden. Jedes Lab, das du 30 Sekunden lang mit drei Einstellungen ausprobierst, macht die Forschung 1 % günstiger.',
        ],
      },
      { h: 'Zwischendurch' },
      {
        list: [
          'Expedition: drei Stationen mit je 3 Aufgaben aus deiner täglichen Übung, höchstens zwei Expeditionen pro Woche. Die Ausrüstung bestimmt, was in den Truhen liegt, und das siehst du vorher. Für eine Truhe brauchst du 2 richtige Aufgaben, sonst wiederholst du nur diese Station.',
          'Museum: 24 Fundstücke aus der Geschichte des Rechnens. Ein volles Set bringt eine Figur in die Stadt. Dort steht auch die Stadtchronik mit den Seiten, die du für 3 von 3 richtigen findest.',
          'Rechenhilfen: Ein Schild mit Glühbirne auf goldenem Boden zeigt Häuser, in denen du einen Trick übst, zum Beispiel „Mitte und Abstand“ oder „Rechenvorteile“. Gebaut und geübt wird dort wie überall.',
          'Gestalten: Im Viertel tauschst du Häuser und stellst Schmuck auf, am Haus änderst du unter „Aussehen“ Wand und Dach. Das ist reine Zierde.',
          'Bewohner: 45 Figuren ziehen nach und nach ein, je mehr Häuser in ihrem Viertel stehen. Erfüllst du einen Wunsch, erzählen sie etwas und schenken dir ein Schmuckteil.',
          'Bank: Du legst Münzen für 1 bis 28 Tage an, höchstens so viele, wie deine Stadt in 48 Stunden verdient. Zur Wahl stehen fester Zins und Zinseszins. Kündigen geht jederzeit, dann ohne Zinsen.',
          'Jahrmarkt: Jeden Tag beurteilst du drei Buden: ungünstig, fair oder günstig. Ein richtiges Urteil bringt eine halbe Stadtstunde. Setzen ist freiwillig und auf 2 Stadtstunden am Tag begrenzt, für alle Buden zusammen. Der Rechenweg steht oben auf dem Jahrmarkt unter „So findest du das Urteil“, und bei jeder Bude hilft „Schritt für Schritt rechnen“. Zum Nachlesen: Themenkarte „Erwartungswert und Streuung“ in der Stochastik.',
          'Kontor: Ein Handelsschiff liegt von Montag bis Mittwoch da, das nächste von Donnerstag bis Sonntag. Es bringt drei Angebote: Hinweis-Scheine, Versicherungsscheine und Schmuck. Eines ist besonders günstig, eines zu teuer. Je Sorte passen 5 Scheine ins Lager.',
          'Zwischendurch: „Wahr oder falsch“ und „Paare finden“ zahlen je Runde höchstens den halben Lohn der Stufe 1. Jede falsche Antwort hebt eine richtige auf. Für Lernstand, Nebel und Übungstage zählen die Spiele nicht.',
        ],
      },
      { h: 'Rhythmus und Klausur' },
      {
        list: [
          'Woche: Vier Übungstage bringen einen Wimpel ans Rathaus. Verpasste Tage nehmen nichts weg.',
          'Nach einer Pause: Liegen fünf oder mehr Häuser im Nebel, zeigt Balduin nur die drei, bei denen eine Aufgabe am meisten bringt.',
          'Klausurtermin: Im Rathaus oder bei der Klausur-Simulation trägst du Tag und Bereiche ein. Aufträge kommen dann aus den passenden Vierteln, und passende neue Skills stehen in den Vorschlägen vorn. Aufgenommen wird weiter nur von Hand.',
        ],
      },
      { tip: 'Der Name der Stadt und die Szenen mit Balduin, Mira und Frau Null lassen sich im Rathaus ändern oder abschalten. Der Spielstand steckt in deiner Sicherungsdatei.' },
    ],
  },
  {
    id: 'exam',
    icon: '📝',
    title: 'Klausur-Simulation',
    blocks: [
      { p: 'Im Reiter Training unter „Klausur-Simulation“. Du wählst die Bereiche und die Dauer:' },
      { table: [['30 Minuten', '6 Aufgaben'], ['60 Minuten', '10 Aufgaben'], ['90 Minuten', '14 Aufgaben']] },
      {
        list: [
          'Aufgaben kommen gemischt aus den gewählten Bereichen, bevorzugt aus Skills, die du schon gelernt hast.',
          'Das Verfahren steht nicht dabei, außer es ist selbst der Prüfstoff, etwa die quadratische Ergänzung.',
          'Keine Tipps und keine Musterlösung; der Taschenrechner fx-87DE X ist erlaubt. Eine Aufgabe zählt, wenn du sie ohne Hilfe vollständig löst.',
          'Oben läuft die Restzeit. Du kannst überspringen oder jederzeit abgeben; ist die Zeit um, wird automatisch abgegeben.',
          'Auswertung: Punkte, Prozent, Orientierungsnote (50 % = bestanden), Ergebnis je Bereich und eine Liste „Das solltest du als Nächstes üben“ mit direktem Übungs-Knopf.',
          'Die Simulation verändert deine Wiederholungsplanung nicht.',
        ],
      },
    ],
  },
  {
    id: 'dashboard',
    icon: '📊',
    title: 'Dashboard',
    blocks: [
      {
        list: [
          'Kennzahlen: heute fällig, gelernte Skills, eigene Fehler der letzten 14 Tage, sichere Gesetze der Formelsammlung.',
          'Probe-Quote: wie oft du bei Gleichungen vor der letzten Zeile die Probe machst.',
          '🗺 Lernlandkarte: je Bereich, was worauf aufbaut. Von links nach rechts bauen die Skills aufeinander auf; Farbe = dein Stand (sicher, wird gelernt, im Einstieg, neu). „+1 extern“ heißt: eine Voraussetzung liegt in einem anderen Bereich. Antippen öffnet die Skill-Seite.',
          'Heute fällig und wackelige Fundamente: Skills, die du bald wiederholen solltest – mit Start-Knopf.',
          '📕 Fehlerheft: je Aufgabentyp die letzte misslungene Aufgabe, höchstens 20. Aufklappen zeigt deine Zeile, die richtige und das Gesetz. Der Eintrag verschwindet, sobald du eine ähnliche Aufgabe geschafft hast.',
          'Häufigste eigene Fehlermuster: welche Fehler dir am meisten passieren, mit Erklärung.',
        ],
      },
    ],
  },
  {
    id: 'sheets',
    icon: '📄',
    title: 'Themenkarten',
    blocks: [
      { p: 'Eine Themenkarte erklärt dir ein Thema von Grund auf, bevor du übst. Sie erscheint vor dem ersten Skill eines neuen Themas. „Kenne ich schon“ überspringt sie. Zu jedem Skill gibt es eine Karte, insgesamt 93.' },
      { h: 'So ist jede Karte aufgebaut' },
      {
        steps: [
          'Leitbild: ein Vergleich aus dem Alltag, etwa die Waage für Gleichungen oder die Pizza für Brüche. Darunter steht, wo der Vergleich aufhört.',
          'Erklärung in kleinen Schritten, mit allen Schreibweisen und Gesetzen. Angetippte Formeln öffnen die Wissenskarte mit der Herleitung.',
          'Ein bis drei Zeichnungen an der passenden Stelle. Der Text unter dem Bild sagt, worauf du achten sollst.',
          'Typische Fehler mit Gegenbeispiel und Kopfrechentricks.',
          'Beispiele aus Alltag und Technik zum Aufklappen, vom Leichten zum Schweren.',
          'Schritt für Schritt selbst: drei Aufgaben, bei denen von Mal zu Mal mehr Zeilen fehlen.',
          'Mini-Übung: Du tippst deine Antworten ein, und die App prüft sie sofort. Stimmt der Wert, aber noch nicht die Form (etwa ungekürzt), bekommst du einen Hinweis statt eines Fehlers. Für den Lernstand zählt sie nicht.',
          'Auf einen Blick: die wichtigsten Formeln als Zusammenfassung.',
        ],
      },
      { h: 'So findest du sie wieder' },
      { list: ['Über ⋮ oben rechts, auch mitten in einer Aufgabe.', 'Im Reiter Wissen unter „📄 Themenkarten“.', 'Auf der Seite des Skills im Lexikon.'] },
      { p: 'Oben auf der Karte stehen die Karten mit den Grundlagen, unten die weiterführenden und freie Erklärseiten im Netz. Nur diese Seiten brauchen Internet.' },
      { tip: 'Du musst eine Karte nicht auf einmal lesen. Die Knöpfe unter der Überschrift springen direkt zu einem Abschnitt.' },
    ],
  },
  {
    id: 'knowledge',
    icon: '📚',
    title: 'Wissenskarten, Tafeln, Lexikon',
    blocks: [
      { p: 'Der Reiter Wissen hat drei Ansichten: Karten, Rechenschemata und Lexikon. Ein Rechenschema führt dich mit deinen eigenen Zahlen Feld für Feld durch eine Rechnung, prüft jeden Schritt und nennt am Ende den schnelleren Weg.' },
      { p: 'Wissenskarten bilden deine Formelsammlung. Jede Karte enthält das Gesetz, die Bedingungen, eine Herleitung Schritt für Schritt, Merkhilfen, typische Fehler und die passenden Skills. Karten mit ⚡ sind Abkürzungen: Sie zeigen einen kurzen Weg und den langen Weg, den er ersetzt.' },
      {
        list: [
          'Filter: nach Bereich, nach Art (Gesetz, Definition, Folgerung, ⚡ Abkürzungen) und Suche.',
          'Gesetze-Training: kurze Abfrage der Karten, die gerade wackeln.',
          'Tafeln: Vorsätze und Einheiten, Quadrat- und Kubikzahlen, Primzahlen mit Teilbarkeitsregeln, kumulierte Binomialverteilung (mit Balkendiagramm), Standardnormalverteilung Φ (mit Glockenkurve), Werte am Einheitskreis, Steckbriefe der Grundfunktionen, σ-Regeln und Quantile, Ablauf des Hypothesentests.',
          'Lexikon: alle Begriffe und Symbole mit Bedeutung, Beispiel, typischer Verwechslung und Verweisen; dazu eine Seite je Skill mit „Danach kannst du“, „Wofür brauchst du das?“, Voraussetzungen und Karten.',
        ],
      },
    ],
  },
  {
    id: 'labs',
    icon: '🧪',
    title: 'Labs',
    blocks: [
      { p: 'Labs sind Experimente mit Reglern: Du veränderst Parameter und siehst sofort, was mit Term, Bild oder Graph passiert. Umgekehrt kannst du einen Term eingeben, und das Lab stellt die Regler passend ein.' },
      {
        table: [
          ['Brüche und Terme', 'Flächenmodell, Bruchgitter'],
          ['Potenzen, Wurzeln, Logarithmen', 'Faktor-Kette, Potenztreppe, Wurzel-Quadrat, Logarithmus zählt Faktoren'],
          ['Gleichungen', 'Waage, Zahlenstrahl, Parabel, Newton und Bisektion'],
          ['Stochastik', 'Baumdiagramm, Vierfeldertafel und Bayes, Galtonbrett, Glockenkurve, Hypothesentest'],
          ['Zahlensysteme', 'Bits und Stellenwerte'],
          ['Funktionen', 'Transformationen, Umkehrfunktion, Wachstum, Sinus, Rationale Funktionen, ε-δ'],
          ['Folgen und Reihen', 'Der springende Ball'],
          ['Differenzialrechnung', 'Aus der Sekante wird die Tangente · Näher heran mit Taylor'],
          ['Integralrechnung', 'Fläche aus immer schmaleren Streifen'],
          ['Differenzialgleichungen', 'Richtungsfeld: Folge der Strömung'],
          ['Vektoren und Geometrie', 'Kräfte am Haken: zwei Seile, eine Last, bis alles im Gleichgewicht hängt. Gerade und Ebene im Raum: eine Fläche kippen, schräg hineinbohren, Treffpunkt und Winkel ablesen'],
          ['Matrizen', 'Ein Quadrat mit einer Matrix verformen: vier Regler, und du siehst Flächenfaktor, Spiegelung und die Richtungen, die stehen bleiben'],
          ['Numerik, Laplace und Fourier', 'Die beste Gerade: eine Gerade durch Messpunkte legen und die Summe der Quadrate klein machen. Einen Ton aus Sinuswellen bauen: fünf Wellen mischen, Kurve und Spektrum ansehen und anhören'],
          ['Komplexe Zahlen', 'Der drehende Zeiger: Länge, Winkel und Dämpfung einstellen'],
        ],
      },
    ],
  },
  {
    id: 'solver',
    icon: '🔍',
    title: 'Eigene Aufgabe lösen',
    blocks: [
      { p: 'Im Reiter Training unter „Eigene Aufgabe lösen“ gibst du einen beliebigen Term, eine Gleichung, Ungleichung oder ein Gleichungssystem ein. Die App erkennt, was sinnvoll ist, und bietet passende Ziele an:' },
      { list: ['ausrechnen, vereinfachen, ausmultiplizieren, faktorisieren', 'lösen, nach einer Variablen umstellen, Gleichungssystem lösen', 'umwandeln (z. B. in die Scheitelpunktform), Aussage prüfen', 'Definitionsmenge – bei Termen mit Nenner, Wurzel oder ln'] },
      { p: 'Sie zeigt einen oder mehrere Lösungswege mit Gesetz und „Warum?“ zu jedem Schritt, die Lösungsmenge mit Definitionsmenge und – bei Funktionen einer Variablen – den Graphen.' },
      { tip: 'Ideal, um eine Hausaufgabe oder Klausuraufgabe zu kontrollieren: erst selbst rechnen, dann Schritt für Schritt vergleichen.' },
    ],
  },
  {
    id: 'content',
    icon: '🗂',
    title: 'Bereiche und Inhalte',
    blocks: [
      { p: 'Die Inhalte sind in Bereiche gegliedert, jeder Bereich in Skills (kleine, klar abgegrenzte Fähigkeiten). Skills bauen aufeinander auf – vorgeschlagen werden neue Skills erst, wenn ihre Voraussetzungen sitzen.' },
      { modules: true },
      { p: 'Fängst du ganz von vorn an, ist „Grundrechnen“ der richtige Einstieg. Alle anderen Bereiche kannst du auch ohne ihn beginnen.' },
      { p: 'Unter Mehr → Lerninhalte legst du je Skill fest: Lernen (gehört zu deinem Stoff und wird vorgeschlagen; täglich geübt wird es nach „Aufnehmen“), Test (nur selbst üben, nichts wird gespeichert) oder Aus (überall ausgeblendet). Skills mit dem Zusatz „Ingenieur“ gehen über den Schulstoff hinaus (z. B. Hyperbelfunktionen, ε-δ, Partialbruchzerlegung).' },
    ],
  },
  {
    id: 'calculator',
    icon: '🧮',
    title: 'Taschenrechner fx-87DE X',
    blocks: [
      { p: 'Die App ist für das Rechnen ohne Rechner gebaut. Weil in IU-Präsenzklausuren der Casio fx-87DE X zugelassen ist, zeigt sie nach dem Lösen auf Wunsch, wie du dein Ergebnis damit prüfst – etwa über die Wertetabelle (MENU 6) für Funktionswerte oder durch Einsetzen der Lösung.' },
      { tip: 'Bei Winkelfunktionen den Rechner auf Bogenmaß (RAD) stellen. Den Rechnerweg schaltest du unter Mehr → Taschenrechner fx-87DE X ab.' },
      { p: 'Über ⋮ oben rechts → Rechner öffnest du einen Nachbau zum Üben der Bedienung. Die Tasten liegen wie auf dem Gerät: Orange erreichst du mit SHIFT, Rot mit ALPHA. S⇔D wechselt zwischen Bruch und Dezimalzahl, STO und dann ein roter Buchstabe speichert, CALC setzt Werte in eine Formel ein. SHIFT MENU (SETUP) → Winkeleinheit stellt auf Bogenmaß um.' },
      { tip: 'Der Nachbau rechnet 6 ÷ 2(1 + 2) = 1, genau wie das Gerät: Ein weggelassenes Malzeichen bindet stärker als ÷. Schreib im Zweifel einen Bruch.' },
      { p: 'Noch nicht dabei: Tabellen, Statistik, Verteilungen, Basis-N, Tabellenkalkulation, Berechnungen prüfen sowie die Tasten CONST, CONV, Pol, Rec, Rnd und Ran#. Der Nachbau sagt es dir, wenn du so eine Taste drückst. Seine Speicher bleiben auf diesem Gerät und sind nicht in der Datensicherung.' },
    ],
  },
  {
    id: 'settings',
    icon: '⚙️',
    title: 'Einstellungen',
    blocks: [
      {
        table: [
          ['Darstellung', 'Dunkel, Hell oder wie das System'],
          ['Haptik und Ton', 'Vibration bzw. Ton bei richtig und falsch'],
          ['Fokus-Modus', 'In Sitzungen nur Aufgabe und Tastatur, richtige Zeilen nur mit Haken'],
          ['Fehler direkt nacharbeiten', 'Fehler-Check mit ähnlicher Aufgabe'],
          ['Fachbegriffe antippbar', 'Begriffe in Aufgaben öffnen das Lexikon'],
          ['„Warum?“ zu jedem Schritt', 'Begründung in Musterlösung, Lückentext und Löser'],
          ['Kürzere Wege zeigen', '„Es geht kürzer“ und „So geht\'s schneller“'],
          ['Taschenrechner fx-87DE X', 'Rechnerweg nach dem Lösen'],
          ['Formelgröße', 'Normal, Groß, Sehr groß'],
          ['Intervalle', 'Hochschule \\((a, b)\\) oder Schule \\(]a; b[\\)'],
          ['Ziel-Behaltensquote', '80–95 %; höher heißt häufigere Wiederholungen'],
          ['Neue Skills', '1–6: so viele Vorschläge zeigt die Startseite, und höchstens so viele neu aufgenommene kommen je Sitzung dran'],
        ],
      },
    ],
  },
  {
    id: 'data',
    icon: '💾',
    title: 'Daten und Sicherung',
    blocks: [
      { p: 'Dein Lernstand liegt nur im Speicher dieses Browsers bzw. dieser App. Es gibt kein Konto und keine Übertragung an einen Server.' },
      {
        list: [
          'Mehr → Datensicherung → „⬇ Als JSON exportieren“ speichert eine JSON-Datei mit Lernstand, Versuchen, Fehlern und Einstellungen (mit Prüfsumme).',
          'Ist kein Download möglich (z. B. in eingebetteten Ansichten), kopierst du den angezeigten Text und speicherst ihn als .json-Datei.',
          '„⬆ JSON importieren“ liest eine Sicherung ein; vorher wählst du „Zusammenführen“ (neuere Stände gewinnen) oder „Ersetzen“.',
          'Gerätewechsel: auf dem alten Gerät exportieren, auf dem neuen importieren.',
        ],
      },
      { p: 'Automatische Sicherung (Chrome und Edge): Unter Mehr → Datensicherung legst du einmal eine Sicherungsdatei fest – am besten in einem OneDrive- oder Google-Drive-Ordner. Danach sichert die App selbst hinein.' },
      {
        table: [
          ['Wann', 'Nach jeder Sitzung, Klausur und Einstufung sofort; sonst gesammelt spätestens 30 Sekunden nach einer Änderung und beim Verlassen der App.'],
          ['Wiederherstellen', '„Wiederherstellen“ in der Karte (Zusammenführen oder Ersetzen). Der bisherige Stand bleibt bis zum Schließen der App für „Rückgängig“ erhalten.'],
          ['Beim Start', 'Ist die Datei neuer als der Stand im Browser (z. B. vom anderen Gerät), fragt die App, ob sie ihn übernehmen soll. Ohne festgelegte Datei erinnert eine Leiste im Reiter Training daran („Später“ = 7 Tage Ruhe).'],
          ['Gelöschte Browserdaten', 'Die Einführung bietet „Ich habe eine Sicherung“ an: Datei wählen, und der Stand ist zurück.'],
          ['Schutz', 'Ein leerer Stand überschreibt keine volle Datei; ein zwischenzeitlich vom anderen Gerät geschriebener Stand wird vorher zusammengeführt; beschädigte Dateien werden nicht geladen.'],
          ['Erlaubnis', 'Manchmal fragt der Browser beim Öffnen erneut nach dem Zugriff. Dann steht „Sicherung pausiert“ im Reiter Training – ein Tipp auf „Erlauben“ genügt.'],
          ['Handy', 'Chrome für Android: erst „Als JSON exportieren“, dann diese Datei mit „Vorhandene Datei wählen“ festlegen.'],
        ],
      },
      { tip: 'In Firefox, Safari und auf dem iPhone gibt es keine automatische Sicherung – dort regelmäßig exportieren, besonders vor der Klausurphase.' },
    ],
  },
  {
    id: 'install',
    icon: '📲',
    title: 'Installieren und offline nutzen',
    blocks: [
      {
        list: [
          'Im Browser über „Zum Startbildschirm hinzufügen“ bzw. „App installieren“ – danach startet IngMath Lab wie eine normale App und funktioniert ohne Internet.',
          'Alternativ die Einzeldatei IngMath-Lab.html öffnen: Alles steckt in dieser einen Datei.',
          'Updates: Die App sieht beim Öffnen mit Internet nach. Ist eine neue Version geladen, erscheint oben „Jetzt laden“. Unter Mehr kannst du auch von Hand suchen. Dein Lernstand bleibt erhalten. Die Einzeldatei aktualisiert sich nicht selbst.',
        ],
      },
    ],
  },
  {
    id: 'faq',
    icon: '❓',
    title: 'Häufige Fragen',
    blocks: [
      {
        table: [
          ['Meine Zeile ist richtig, wird aber nicht akzeptiert.', 'Prüfe Klammern und Vorzeichen – oft fehlt eine Klammer um einen negativen Wert oder einen Bruch. Wird sie als „eingeschränkt“ markiert, gilt sie nur unter einer Bedingung (steht darunter).'],
          ['Warum kommt ein Skill so oft wieder?', 'Nach Fehlern oder vielen Hinweisen plant die App ihn früher ein. Mit sicheren Lösungen werden die Abstände länger.'],
          ['Wie werde ich schneller fertig?', 'Kurzwege nutzen (⚡-Karten), „⧉ Zeile“ zum Weiterbearbeiten der letzten Zeile, Fokus-Modus einschalten.'],
          ['Kann ich ein Thema gezielt üben?', 'Ja: im Reiter Training über die Skill-Liste oder „Trainingsmodus wählen“, auf jeder Skill-Seite mit „Üben“ oder aus der Auswertung der Klausur-Simulation.'],
          ['Ein Thema ist mir noch zu schwer.', 'Nimm den Skill unter Mehr → Lerninhalte aus der täglichen Übung oder tippe beim Vorschlag auf „Später“. Lies die Themenkarte mit ihren Grundlagen-Karten, und probier es später noch einmal.'],
          ['Ich finde bei einer Textaufgabe den Anfang nicht.', 'Lies die Themenkarte „Vom Text zur Gleichung“. Rate zuerst eine Zahl und rechne damit durch, ob sie stimmt. Ersetz sie dann durch x, und der Ansatz steht da.'],
          ['Ich verstehe einen Begriff nicht.', 'Antippen, wenn er gepunktet unterstrichen ist – sonst im Lexikon (Wissen) suchen.'],
          ['Wie zähle ich in der Klausur-Simulation?', 'Nur vollständig ohne Hilfe gelöste Aufgaben zählen. Übersprungene oder offene zählen nicht.'],
        ],
      },
    ],
  },
];

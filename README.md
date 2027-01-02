# IngMath Lab 2.0

Offline-fähige Lern-App (PWA) für Ingenieurmathematik ohne Taschenrechner, vom Grundrechnen bis zu Differenzialgleichungen, Schwingungen, Stochastik, Numerik, Laplace, Fourier, Vektoren, Geometrie und Matrizen: 266 Skills in fünfzehn Bereichen.

**App öffnen:** https://sebastianwoitsch-afk.github.io/ingmath-lab/ – am Handy über ⋮ → „App installieren“ auf den Startbildschirm legen.

## Was die App kann

- **Schmierblatt:** Zeile für Zeile rechnen, jede Zeile wird geprüft, mit Tipps in drei Stufen.
- **Kontrollen und Trick-Blick:** Einheitenprobe, „Kann das stimmen?“, Neunerprobe und Erkennen, welcher Trick passt.
- **Lernfeld und große Zahlen:** im Grundrechnen drei Ringe für Rechnungen, Hilfen und Denkfehler, dazu Aufgaben mit großen Zahlen und krummen Werten aus der Werkstatt, mit Schätzfrage davor.
- **Eigenes Wissen:** Eselsbrücken je Karte und ein Merkzettel zum Abfragen und Drucken.
- **Freies Schmierblatt (📝):** eigene Nebenrechnungen zu jeder Aufgabe, zählt nicht, Prüfung auf Wunsch.
- **Übungsplan:** Neue Skills haben drei feste Termine, danach plant FSRS die Wiederholungen. Täglich geübt wird nur, was man selbst aufnimmt.
- **93 Themenkarten:** Erklärung von Grund auf, mit Zeichnungen, Beispielen aus Alltag und Technik und Mini-Übung.
- **Sachaufgaben und Verfahrenswahl:** vom Text zur Gleichung, und erst entscheiden, dann rechnen.
- **Weitere Modi:** Bug-Hunt, Blitz-Diagnose, Zielform, Lückentext, Klausur-Simulation, Löser für eigene Aufgaben.
- **Rechner:** Nachbau der Bedienung des fx-87DE X für Berechnungen, mit exakten Brüchen, Wurzeln und π.
- **Nachschlagen:** Formelsammlung mit Herleitungen, Tafeln, Lexikon, 26 Labs mit Reglern.
- **Rechenstadt:** freiwilliges Aufbauspiel, das vom Üben lebt.
- **Daten:** bleiben auf dem Gerät, mit automatischer Sicherung in eine Datei (Chrome, Edge).

Alles Weitere steht in der App unter Mehr → Dokumentation.

## Entwicklung

```bash
npm ci
npm run dev        # lokaler Server
npm test           # Tests
npm run build      # PWA nach dist/
npm run build:single  # eine einzelne HTML-Datei nach dist-single/
```

Jeder Push auf `main` wird getestet und gebaut. Die veröffentlichte App liegt im Zweig `gh-pages`. Aufbau und Entscheidungen: [ARCHITECTURE.md](ARCHITECTURE.md).

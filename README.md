# IngMath Lab 2.0

Offline-fähige Lern-App (PWA) für Ingenieurmathematik ohne Taschenrechner: Schmierblatt mit Zeilenprüfung, Trainingsmodi, Klausur-Simulation, Wissenskarten, Themenkarten, Labs, automatische Sicherung und die Rechenstadt (freiwilliges Aufbauspiel, das vom Üben lebt).

**App öffnen:** https://sebastianwoitsch-afk.github.io/ingmath-lab/ – am Handy über ⋮ → „App installieren“ auf den Startbildschirm legen.

## Entwicklung

```bash
npm ci
npm run dev        # lokaler Server
npm test           # Tests
npm run build      # PWA nach dist/
npm run build:single  # eine einzelne HTML-Datei nach dist-single/
```

Jeder Push auf `main` wird getestet und gebaut. Die veröffentlichte App liegt im Zweig `gh-pages`. Aufbau und Entscheidungen: [ARCHITECTURE.md](ARCHITECTURE.md).

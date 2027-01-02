# IngMath Lab 2.0 – Architektur (Phase 1)

## 1. Ordnerstruktur

```
ingmath-lab/
├─ index.html                      Einstieg (Vite)
├─ public/
│  ├─ manifest.webmanifest         PWA-Manifest
│  ├─ fonts/                       MathLive-Fonts LOKAL (offline!)
│  └─ icons/
├─ src/
│  ├─ main.tsx
│  ├─ app/                         Composition Root: Registry füllen, Provider, Routing
│  ├─ core/                        ── framework-frei, kein React, kein DOM ──
│  │  ├─ ids.ts                    gebrandete, namespaced IDs
│  │  ├─ math/                     eigener AST, Rational, exakter Evaluator, Domains
│  │  ├─ cas/
│  │  │  ├─ types.ts               Verträge (StepEvaluation, BugPattern, …)
│  │  │  ├─ adapter/               CortexJS ⇄ ExprNode (einziger Engine-Kontakt)
│  │  │  ├─ equivalence/           symbolisch + numerische Stichproben + Domain-Check
│  │  │  ├─ counterexample/        „Mit Zahlen testen“: saubere Werte + Rechenweg
│  │  │  ├─ target-forms/          Zielform-Prüfer (gekürzt, faktorisiert, …)
│  │  │  ├─ bugs/                  Bug-Library-Engine + patterns/ (Core-Bugs)
│  │  │  └─ hints/                 3-Stufen-Hinweise aus RewriteRules
│  │  ├─ learning/
│  │  │  ├─ types.ts               SkillNode, Exercise, FSRSState, …
│  │  │  ├─ fsrs/                  FSRS-5 Scheduler
│  │  │  ├─ skill-graph/           DAG, Topo-Sort, „wackelige Fundamente“
│  │  │  ├─ generator/             Rng (mulberry32), NumberPolicy-Prüfung
│  │  │  ├─ rating/                PerformanceSignal → FSRS-Rating
│  │  │  └─ planner/               Sitzungsplan: fällig / Fundament / Bug-Fokus / neu
│  │  ├─ persistence/              Dexie-Schema, Repositories, JSON-Backup
│  │  └─ plugin/                   ModulePlugin, Registry, Keypad- & Lab-Verträge
│  ├─ modules/
│  │  └─ powers-roots/             Referenzmodul (id: "pr")
│  │     ├─ index.ts  skills.ts
│  │     ├─ generators/  rules/  bugs/  labs/
│  │     └─ keypad.ts  ui.ts       (ui.ts = Lab-Views, lazy)
│  ├─ ui/
│  │  ├─ shell/                    App-Rahmen, Bottom-Nav, Safe-Areas
│  │  ├─ keypad/                   Custom-Keypad (rendert KeypadSpec)
│  │  ├─ scratchpad/               Zeilen-Editor, Klonen, Feedback-Chips
│  │  ├─ modes/                    bug-hunt/ blitz/ target-challenge/
│  │  ├─ labs/                     SVG-Primitives, Farbrollen
│  │  ├─ dashboard/  primitives/  theme/
│  │  └─ plugin-ui.ts              ModuleUiExtension (React-Typen nur hier)
│  ├─ pwa/                         SW-Registrierung, Update-Prompt
│  └─ test/                        Test-Helfer, fake-indexeddb
```

## 2. Abhängigkeitsregeln (per Test erzwungen)

```
ui ──► modules ──► core/plugin ──► core/learning ──► core/cas ──► core/math ──► core/ids
 └──────────────────────────────► core/persistence ─┘
```

* `core/**` importiert **nie** React, DOM, Dexie (Ausnahme: `core/persistence`) oder `modules/`.
* Nur `core/cas/adapter` importiert `@cortex-js/compute-engine`.
* Module referenzieren fremde Inhalte ausschließlich über IDs + `manifest.dependsOn`.
* Ein Architektur-Test (Vitest) scannt Importe und schlägt bei Verstößen fehl.

## 3. Datenfluss einer Schmierblatt-Zeile

```
LaTeX (MathLive) ─► adapter.parse ─► MathTerm
                                      │
   identisch zur Vorzeile? ──ja──► 'unchanged'
                                      │ nein
   Äquivalenz(prev, cur, domain)
     1. symbolisch: provesZero(canonical(prev − cur))
     2. numerisch: 8–12 Stichproben im Domain (Polstellen gemieden)
     3. Domain-Check: Stellen, an denen nur eine Seite definiert ist
          ─► equivalent | equivalent-restricted | not-equivalent | undecided
                                      │
   nicht äquivalent ─► Bug-Library:
       für jedes aktive BugPattern, für jede Mutation m von prev:
           äquivalent(m.result, cur) ?  → BugMatch (confidence)
       ─► „Mit Zahlen testen“: Counterexample mit Rechenweg (exakt rational)
                                      │
   äquivalent ─► RewriteRules erkennen (Feedback „Potenzgesetz ✓“)
              ─► Zielform-Prüfer ─► TargetFormReport
              ─► ProgressSignal (Komplexität näher am Ziel?)
```

Die Bug-Library ist **generativ**: ein Bug-Pattern ist eine absichtlich falsche
Rewrite-Regel. Dieselbe `mutate()`-Funktion liefert
(a) Diagnose im Schmierblatt, (b) den eingebauten Fehler im Bug-Hunt und
(c) plausible Distraktoren in der Blitz-Diagnose. Ein Code-Pfad, drei Modi.

## 4. Plugin-Konzept

Ein Modul exportiert ein `ModulePlugin` (reine Daten + Funktionen) und optional
eine `ModuleUiExtension` (lazy Lab-Views). Beim Start:

1. `app/` registriert alle Module in der `ModuleRegistry`.
2. `registry.validate()` prüft: eindeutige IDs, korrekter Namespace,
   keine hängenden Skill-/Bug-/Regel-Referenzen, azyklischer Skill-Graph,
   jeder Skill hat ≥ 1 Generator, Keypad-Raster 4 × 6.
3. Fehler → im Dev-Build harter Abbruch, in Tests Assertion.

Neues Modul = neuer Ordner unter `modules/` + eine Zeile in `app/modules.ts`.

## 5. Kernentscheidungen

| Entscheidung | Begründung |
|---|---|
| Eigener AST statt MathJSON überall | Bug-Regeln & Generatoren ohne Engine testbar; Engine austauschbar (CortexJS-API ändert sich häufig) |
| Subtraktion = `Add(a, Negate(b))` | Vorzeichen-Bugs strukturell adressierbar |
| FSRS-Karte = **Micro-Skill**, nicht Aufgabe | Aufgaben sind parametrisch und einmalig; gelernt wird die Fähigkeit |
| Rating automatisch aus `PerformanceSignal` | kein „Wie gut war's?“-Dialog auf dem Handy; Fehler/Hinweise/Zeit zählen |
| Rationale Arithmetik für Gegenbeweise | „3 ≠ 5“ statt „2.9999 ≠ 5.0001“ – didaktisch sauber |
| Gegenbeweis-Werte: 2, 3, −1, ½, 4 … (0 und 1 spät) | 0/1 verstecken viele Potenz- und Distributivfehler |
| Seeded Rng + deterministische Exercise-ID | jede Aufgabe aus der Historie reproduzierbar, Bugs nachstellbar |
| Kopfrechen-Garantie als Property-Test | jeder Generator wird mit 1 000 Seeds gegen seine `NumberPolicy` geprüft |
| Keypad als Daten mit festem 4 × 6-Raster | Kontextwechsel ohne Layout-Sprung; Variablen-Slots pro Aufgabe |
| Lab-Logik (`LabModel`) getrennt von der View | Bidirektionale Kopplung (`toTerm`/`fromTerm`) testbar |

## 6. Auslieferung im Browser

* `npm run build` → `dist/` (index.html + Assets + Service Worker). Auf beliebigem
  statischen Hosting (GitHub Pages, Netlify, eigener Webspace) aufrufbar und als
  App installierbar; danach vollständig offline.
* `npm run build:single` → **eine einzige `index.html`** mit allem eingebettet.
  Per Doppelklick im Browser lauffähig. Einschränkung: Service Worker / Installation
  braucht `https://` oder `localhost`; Lernstand bleibt über IndexedDB + JSON-Backup erhalten.
* MathLive-Fonts und Compute Engine werden lokal gebündelt (keine CDN-Abhängigkeit).
  Die Compute Engine wird lazy geladen, damit die App sofort startet.

## 7. Stand nach Phase 2

| Baustein | Datei(en) | Status |
|---|---|---|
| Rationale Arithmetik, AST, Evaluator, LaTeX-Ausgabe, Rechenweg | `core/math/*` | fertig |
| MathJSON ⇄ AST, CortexJS-Adapter (Parse, symbolischer Nullbeweis) | `core/cas/adapter/*` | fertig |
| Termäquivalenz inkl. Definitionslücken | `core/cas/equivalence/expression.ts` | fertig |
| Gleichungsäquivalenz (Lösungsmenge: rationales Raster + Nullstellensuche) | `core/cas/equivalence/equation.ts` | fertig (1 Variable vollständig, mehrere Variablen per Verhältnis-Test) |
| Ungleichungen | – | liefert `undecided`, folgt mit Stufe 2 |
| Zahlen-Gegenbeweis mit Rechenweg | `core/cas/counterexample/*` | fertig |
| 13 Zielform-Prüfer | `core/cas/target-forms/*` | fertig (`fully-factored-z` folgt mit Faktorisieren-Modul) |
| 8 Core-Fehlermuster + Diagnose | `core/cas/bugs/*` | fertig |
| StepEngine (Gesamturteil je Zeile) | `core/cas/engine.ts` | fertig |
| FSRS-5 Formeln + Scheduler | `core/learning/fsrs/*` | fertig, gegen ts-fsrs 4.7 abgeglichen |
| Auto-Rating, Skill-Graph, Rng | `core/learning/*` | fertig |
| Modul-Verzeichnis mit Validierung | `core/plugin/registry.ts` | fertig |
| Hinweis-Leiter (3 Stufen) | `core/cas/hints/` | Phase 3 (braucht die Regeln des Referenzmoduls) |
| Sitzungsplaner, Dexie-Repositories, Backup | `core/learning/planner`, `core/persistence` | Phase 3 |

### Bewusste Entscheidungen in Phase 2
* **Numerik zuerst, Symbolik als Bestätigung.** Exakt rationale Stichproben finden jeden falschen
  Polynom-/Bruchschritt mit Beweis (konkrete Stelle). CortexJS hebt korrekte Schritte auf confidence 1.
* **„-2“ ist eine Zahl.** Der Konverter macht aus `Negate(2)` die Zahl −2, damit Exponenten
  und Koeffizienten einheitlich behandelt werden.
* **Fehlermuster arbeiten auf flachgeklopften Summen/Produkten**, damit `2a^3\cdot a^4` genauso
  erkannt wird wie `2\cdot a^3\cdot a^4`.
* **Lapse senkt die Stabilität nie über den alten Wert** (`min(S_forget, S)`), Lernschritt 10 min.


## 8. Stand nach Phase 3 (vertikaler MVP-Slice)

**Lauffähig:** mobile App mit Schmierblatt, Bug-Hunt, Blitz-Diagnose, Zielform-Challenge,
2 bidirektionalen Labs, Dashboard, FSRS-Planung, IndexedDB + JSON-Backup, Hell/Dunkel.

| Baustein | Datei(en) |
|---|---|
| Regel-Strategie (Referenzweg, nächster Schritt) | `core/cas/rules/*` |
| 3-Stufen-Hinweise aus der *aktuellen* Zeile | `core/cas/hints/hints.ts` |
| Aufgabenbau für alle 4 Modi aus einem TaskCore | `core/learning/generator/build.ts`, `factory.ts` |
| Kopfrechen-Garantie (Property-Test, 1000 Seeds/Generator) | `generator/policy.ts`, `modules/powers-roots/generators/generators.test.ts` |
| Adaptiver Sitzungsplaner + Fehlerprofil | `core/learning/planner/*` |
| Speicher (Dexie / Memory-Fallback) + Backup mit SHA-256 | `core/persistence/*` |
| Schlanker LaTeX-Parser (Parität zu CortexJS getestet) | `core/cas/adapter/latex-parser.ts` |
| Referenzmodul: 11 Skills, 15 Regeln, 4 Modul-Fehlermuster, 13 Generatoren, Keypad, 2 Labs | `modules/powers-roots/*` |
| UI | `ui/*`, `app/*` |

### Entscheidung: Compute Engine nachladen statt bündeln
CortexJS bringt ≈ 6 MB JavaScript mit; genutzt werden nur Parser und symbolischer Nullbeweis.
Deshalb: eigener Parser für MathLive-LaTeX (Paritätstest gegen CortexJS), exakte rationale
Numerik als Prüfkern. Im PWA-Build wird CortexJS im Leerlauf als eigener Chunk nachgeladen und
bestätigt korrekte Schritte symbolisch; die Einzeldatei (≈ 2 MB) verzichtet darauf.
Ergebnis auf 4× gedrosselter CPU: Start ≈ 1 s, Zeilenprüfung inkl. Diagnose ≈ 0,2 s.

### Bekannte Grenzen (Phase 4)
* Ungleichungen: noch `undecided`.
* Skill-Graph-Visualisierung, weitere Module (Brüche & Faktorisieren, Gleichungen …).
* Hinweise folgen der Strategie des Generators; exotische eigene Wege erhalten generische Tipps.

## 9. Stand nach Phase 4 (Wissensschicht + Modul 1 vollständig)

| Baustein | Datei(en) |
|---|---|
| Wissenskarten als Daten (`Law`, `Derivation`, `Mnemonic`) | `core/knowledge/types.ts` |
| Maschinelle Prüfung: Aussage, Notwendigkeit der Bedingung, jeder Herleitungsschritt | `core/knowledge/verify.ts` |
| Registry: `law`, `lawsForRule`, `lawsForBug`, `consequencesOf`, Zirkelschluss-Erkennung | `core/plugin/registry.ts` |
| 21 Karten Potenzen & Wurzeln (D1–D2, P1–P5, F1–F14) | `modules/powers-roots/knowledge/*` |
| Neue Fehlermuster `pr/missing-absolute`, `pr/minus-binding` | `modules/powers-roots/bugs` |
| Lab Potenztreppe | `modules/powers-roots/labs/power-stairs.ts` |
| Tab „Wissen“ (Suche, Filter), Wissenskarte, Herleitungsmodus, Mini-Lektion | `ui/knowledge/*` |
| Warum-Fragen, Eselsbrücke im Hinweis, Regel-Chips → Karte | `ui/scratchpad`, `ui/feedback` |

Qualität: Jede Karte muss alle sechs Teile haben, sonst schlägt der Test fehl. Jede Aussage wird auf ihrem
Gültigkeitsbereich bewiesen bzw. numerisch geprüft; wo eine Bedingung nötig ist, muss außerhalb ein Gegenbeweis
entstehen. Jeder Herleitungsschritt wird geprüft. Ein Test mit absichtlich falscher Aussage stellt sicher, dass
die Prüfung greift.

Gesetze als eigene FSRS-Karten sind auf Phase 6 verschoben (siehe Abschnitt 10).

## 10. Stand nach Phase 5 (Modul 2, Lückentext, Einstufungstest)

| Baustein | Datei(en) |
|---|---|
| Polynom-Werkzeuge (Monome, Ausmultiplizieren, Koeffizienten, Zusammenfassen) | `core/math/polynomial.ts` |
| `a : b` als Division (Lite-Parser und MathJSON-Konverter) | `core/cas/adapter/*` |
| Gemeinsame Regel „alles Numerische ausrechnen“ | `core/cas/rules/common.ts` |
| Bug-Hunt/Blitz: eingebauter Fehler muss nachweisbar falsch sein (nicht nur „unentscheidbar“) | `core/learning/generator/build.ts` |
| Modus Lückentext (`gap-fill`): Lückenzahl wächst mit der Stufe, neue Skills starten im Lückentext | `core/learning/{types,generator,planner}` |
| Einstufungstest: adaptive Auswahl über den Skill-Graphen | `core/learning/placement/placement.ts` |
| Einstufung → FSRS-Startzustand („Gut“, echte Lerngeschichte wird nie überschrieben) | `app/services/placement.ts` |
| Modul 2 „Brüche, Terme & Faktorisieren“: 11 Skills, 14 Regeln, 11 Generatoren, 5 eigene Fehlermuster, 2 Zielformen | `modules/fractions-terms/*` |
| 18 Wissenskarten B1–B7, T1–T4, BI1–BI3, K1, K2, Vieta, Nullprodukt | `modules/fractions-terms/knowledge/*` |
| Labs Bruchgitter und Flächenmodell (erkennt auch `x² + px + q`) | `modules/fractions-terms/labs/*` |
| UI: Lückentext, Einstufungstest (Start, Einstellungen), Rechteck-Beschriftungen in Labs | `ui/modes/gap-fill`, `ui/placement`, `ui/labs` |
| Gemeinsame Generator-Property-Prüfung für alle Module | `test/generator-check.ts` |

Alle Aufgaben in Modul 2 entstehen rückwärts aus „schönen“ Lösungen: ganzzahlige Nullstellen, gekürzte Brüche,
kleine kgV. Für alle Stufen und Modi wird per Property-Test gezeigt, dass jeder Referenzschritt äquivalent ist,
die Zielform erreicht wird und kein Zwischenergebnis die Kopfrechen-Grenze überschreitet.

Phase 6 setzt beides um (Abschnitt 11).

## 11. Stand nach Phase 6 (Gesetzeskarten, Modul 3, Lösungsmengen)

| Baustein | Datei(en) |
|---|---|
| Aussagen im AST: `NotEqual`, `Or`, `And` (Doppelungleichungen), Parser und Ausgabe | `core/math/*`, `core/cas/adapter/*` |
| Lösungsmengen als Intervalle, exakt an rationalen Rändern, numerisch an irrationalen | `core/cas/solve/{intervals,solve}.ts` |
| Mengenschreibweise: beide Intervallschreibweisen, `L = …`, `D = ℝ \ {…}` | `core/cas/solve/notation.ts` |
| Lineare 2×2-Systeme exakt in ℝ² | `core/cas/solve/system.ts` |
| Aussagen-Äquivalenz: äquivalent · nur Folgerung · Lösung verloren · falsch (mit Zahlenstrahl) | `core/cas/equivalence/statement.ts` |
| Mengenzeilen gegen die Ausgangsaussage, Scheinlösung / D missachtet / Lösung vergessen | `core/cas/set-line.ts`, `core/cas/bugs/patterns/set-patterns.ts` |
| Probe-Schritt automatisch im Referenzweg, wenn Folgerungen Scheinlösungen erzeugen | `core/learning/generator/build.ts` |
| Gesetze prüfbar als Identität, Äquivalenz oder Folgerung (`verifyAs` für allgemeine Anzeige) | `core/knowledge/{types,verify}.ts` |
| Gesetzeskarten-Fragen (5 Typen), Rating, Fragetyp nach Lernstand | `core/knowledge/questions.ts` |
| Speicher Version 2: `lawStates`, Dexie-Migration, Backup-Format 2 (liest 1) | `core/persistence/*` |
| Modul 3: 14 Skills, 31 Regeln, 12 + 3 Fehlermuster, 14 Generatoren, 24 Karten, 3 Labs | `modules/equations/*` |
| UI: Pflichtzeile D, Abschluss L, Hinweise dafür, Formelsammlung, Karten in Sitzungen, Intervall-Einstellung | `ui/scratchpad`, `ui/laws`, `ui/feedback/SetLine.tsx` |

Lösungsmengen-Engine: Kritische Punkte sind Nullstellen von „links − rechts“ und Definitionsränder;
rationale Kandidaten werden exakt geprüft, irrationale per Vorzeichenwechsel und Minimumsuche gefunden.
Zwischen zwei kritischen Punkten wird ein „schöner“ rationaler Testpunkt exakt ausgewertet. Bei
Ungleichungen ist eine größere Lösungsmenge ein Fehler, bei Gleichungen eine erlaubte Folgerung mit Probe.

Offen für Phase 7: Modul 4 in Konzept-Reihenfolge (Funktionen), Ausbau des Herleitungsmodus auf Aussagen-Gesetze.

## 12. Phase 6.1: Bedienung

| Baustein | Datei(en) |
|---|---|
| Zurück-Geste: jede Ebene ein Verlaufseintrag, „Zurück“ schließt nur die oberste; Sitzung fragt nach | `ui/nav/backstack.tsx` |
| Sitzung fortsetzen: Plan, Position, aktuelle Aufgabe; Entwurf (Zeilen + halbe Zeile) wird beim Fortsetzen neu geprüft | `app/services/resume.ts`, `ui/session/SessionRunner.tsx`, `ui/scratchpad/Scratchpad.tsx` |
| Wischen: links = Weiter, rechts = Zurück, nur über sichtbare Knöpfe mit `data-swipe`; Ränder bleiben der System-Geste | `ui/nav/swipe.tsx` |
| Haptik und optionaler Ton (richtig, Folgerung, falsch, geschafft) | `ui/feedback/signal.ts` |
| Einführung (3 Bildschirme), Formelgröße, Fokus-Modus, Ziel dauerhaft sichtbar, nummerierte Musterlösung mit D und L | `ui/onboarding`, `ui/settings`, `styles.css` |
| Keypad-Seite „Var“, wenn Variablen auf der Startseite fehlen | `ui/keypad/Keypad.tsx` |

Grenze: In eingebetteten Ansichten (z. B. Artefakt-Vorschau in der Claude-App) kann die Host-App die Zurück-Geste abfangen.
In Chrome oder als installierte App gehört die Geste vollständig der App.

## 13. Phase 7a: Modul 4 Stochastik (Grundlagen, Baumdiagramme, Kombinatorik)

| Baustein | Datei(en) |
|---|---|
| AST: `Factorial`, `Binomial`, `Approx` (≈ ist keine Relation, hat keine Lösungsmenge) | `core/math/types.ts`, `core/math/{evaluate,latex,combinatorics}.ts` |
| Parser: `P(A\cap B)`, `P(\overline{A})`, `P(B\mid A)` als EIN Symbol mit kanonischem Namen; `n!`, `\binom`, `\%`, `\approx` | `core/cas/adapter/latex-parser.ts`, `core/cas/prob/event-expr.ts` |
| Gebundene Größen: `DomainSpec.bindings` (Wert + Modell + Begründung), `approx`, `quantity` | `core/math/types.ts` |
| Wertzeilen statt Umformungen: Ketten mit = und ≈, Rundung erkennen („schreibe ≈“), Plausibilität 0 ≤ P ≤ 1 | `core/cas/value-line.ts`, `core/cas/bugs/patterns/value-patterns.ts` |
| Endlicher W-Raum (exakt), Katalog aller P(…) zweier Ereignisse, Zufallsräume | `core/cas/prob/space.ts` |
| Wissenskarten-Prüfart `probability`: Aussage gilt in 30 zufälligen W-Räumen | `core/knowledge/verify.ts` |
| Modul: 11 Skills (S1–S11), Ansatz- und Rechenregeln, 8 Fehlermuster, 11 Generatoren, 14 Karten (W1–W8, K1–K6), Baum-Lab | `modules/stochastics/*` |
| Einstellung „Nur Abiturstoff“ blendet Skills mit `track: 'engineering'` aus | `app/services/tracks.ts`, `ui/settings`, `ui/home` |

Diagnose-Idee: Die Engine ersetzt P(E) vor der Fehlersuche durch sein Modell (z. B. `\frac{3}{5}\cdot\frac{2}{4}`).
Die Fehlermuster mutieren dieses Modell – so wird „entlang addiert“ schon in der ersten Zeile erkannt.
Ansatz-Regeln entstehen pro Aufgabe (`strategyFor(domain)`), damit Referenzweg und Hinweise den Ansatz kennen.

Kopfrechen-Grenzen: Fakultät und Binomialkoeffizient werden bis 5040 ausgerechnet, Potenzen bis Zähler/Nenner 1000.
Darüber bleibt der Term stehen (Lotto, (5/6)^{10}); die Zielform `st/numbers-only` akzeptiert dann jeden Zahlenterm.

Offen für Phase 7b/7c: Vierfeldertafel und Bayes (Tabelleneingabe), Zufallsgrößen, Binomialtafel, Normalverteilung mit Φ-Tafel,
Hypothesentests; S6-Variante „kleinstes n“ kommt mit der Binomialverteilung.

### 13.1 Nachbesserung nach Fehlersuche

- Wertzeilen prüfen gegen die gesuchte Größe (Startzeile), nicht gegen die Vorzeile – nach einer gerundeten Zeile bleibt der exakte Wert richtig.
- Tastatur-Komma zwischen Ziffern gilt in Wertzeilen als Dezimalkomma (`normalizeDecimalComma`).
- Gebundene Größen: Gegenereignis der gesuchten Wahrscheinlichkeit immer, R₁/R₂/R₃ bei Zuverlässigkeit; `ruleId` je Ansatz für Gesetzes-Chip und Warum-Frage.
- Lückentext in Sachaufgaben: Die Lücke verlangt den Schritt (`shapeKey`), der Ansatz ist immer eine Lücke.
- Bug-Hunt und Fehlererklärung zeigen den falschen Ansatz (`tidyStructure`), Fehler im Ansatz vor Bruchrechenfehlern; Blitz ohne Wahrscheinlichkeiten außerhalb [0; 1].
- „Nur Abiturstoff“ wirkt in Training, Planung, Dashboard, Wissen, Gesetzeskarten und Einstufung (`app/services/tracks.ts`); Einstufung mit 12–20 Fragen je nach Skill-Zahl.

## 14. Phase 7b: Stochastik D/E und Modul 5 Zahlensysteme

| Baustein | Datei(en) |
|---|---|
| Zufallsgrößen: `P(X\le 3)`, `P(2\le X<5)`, `E(X)`, `V(X)` als kanonische Größen; Katalog aller Bereiche einer Verteilung | `core/cas/prob/event-expr.ts`, `core/cas/prob/space.ts`, Parser |
| Nicht rationale Größen (Poisson mit e): `BoundQuantity.term` | `core/math/types.ts`, `core/cas/equivalence/index.ts` |
| Fehlersuche auf jeder Ansatz-Ebene (P(X\ge 2) → 1-P(X\le 1) → Summe …) | `core/cas/value-line.ts` |
| Tabellenaufgaben (`TaskCore.table`): Vierfeldertafel, Verteilungstabelle; Zelle für Zelle geprüft | `core/learning/types.ts`, `generator/build.ts`, `ui/scratchpad/TableTask.tsx` |
| Binomialtafel F(n; p; k) auf 4 Stellen, in der Aufgabe und unter „Wissen“ | `core/cas/prob/tables.ts`, `ui/knowledge/BinomialTable.tsx` |
| Dezimalanzeige für Aufgaben mit Dezimalangaben (`params.decimals`) | `core/math/latex.ts` (`withDecimalDisplay`) |
| Stochastik: S12–S22, 14 neue Generatoren, 7 neue Fehlermuster, Karten B1–B5 und Z1–Z9, Labs Vierfeldertafel und Galtonbrett | `modules/stochastics/*` |
| Zahl mit Basis im AST: `InBase(z, b)`, Eingabe `1011_2`, `2F_{16}`, `\mathrm{2F}_{16}` | Parser, `core/math/{evaluate,latex,normalize}.ts` |
| Modul Zahlensysteme: Z1–Z7, Stellenwert-Strategie mit Ziel-Basis aus `DomainSpec.params`, 5 Fehlermuster, Karten N1–N9, Lab Bits | `modules/number-systems/*` |

Wissenskarten mit Zufallsgrößen werden über zufälligen Verteilungen auf 0 … 5 geprüft (`holdsInRandomSpaces`).
Offen für Phase 7c: Normalverteilung mit Φ-Tafel, Exponentialverteilung, Hypothesentests (σ-Regeln und Tafel), Glocken- und Test-Lab.

## 15. Eigene Aufgabe lösen

| Baustein | Datei(en) |
|---|---|
| Löser-Kern: Ziel erkennen, Rezepte ausführen, jeden Schritt auf Äquivalenz prüfen, Wege sortieren und entdoppeln | `core/cas/solve/custom.ts` |
| Probe nach Folgerungen (gemeinsam für Generatoren und Löser) | `core/cas/solve/probe.ts` |
| Plugin-Vertrag `ModulePlugin.solvers` (Rezept = Regelfolge + Zielform + Bereich, optional Kennregeln und Annahme) | `core/plugin/types.ts`, Namespace-Prüfung in `registry.ts` |
| Rezepte je Modul: Potenzen, Terme, Gleichungen (inkl. Formel umstellen, 2×2-Systeme), Stochastik-Zahlenterme, Zahlensysteme | `modules/*/solvers.ts` |
| Eingabe parsen (Dezimalkomma), Rezepte sammeln | `app/services/solver.ts` |
| Bildschirm mit Ziel-, Variablen- und Basiswahl, Tastatur je Modul, Wege als Reiter, Gesetzes-Chips | `ui/solver/{SolverScreen,SolutionView}.tsx` |

Ziele: Ausrechnen, Vereinfachen, Ausmultiplizieren, Faktorisieren, Lösen, Umstellen, System lösen, Umrechnen, Aussage prüfen.
Ein Weg zählt als vollständig, wenn er die Zielform des Rezepts erreicht und – bei Gleichungen – die Lösungsmenge der exakten
Engine trifft (Gegenprobe). Rezepte mit Kennregeln (z. B. `eq/pq`) zählen nur, wenn ihre Regel wirklich vorkommt. Reihenfolge:
Priorität des Verfahrens (Faktorisieren vor pq-Formel), dann Weglänge; bis zu drei Wege. Schafft kein Rezept das Ziel,
zeigt die App den weitesten Teilweg und das Ergebnis direkt aus der exakten Rechnung (Lösungsmenge, Zahlenwert, Wahrheitswert).

## 16. Phase 7c: Normalverteilung und Tests

- **Φ im Rechenkern:** `core/math/normal.ts` berechnet Φ(z) beim Laden (Reihe, auf 4 Stellen gerundet wie gedruckte Tafeln). Neuer AST-Operator `Phi`: `\Phi(z)` wird nur mit Klammer als Funktion gelesen; exakt ausgewertet wird er bei z mit höchstens zwei Nachkommastellen (Tafelwert), sonst als Gleitkommazahl. Φ(−z) = 1 − Φ(z) gilt exakt.
- **Regeln:** `phi-symmetry` (Φ(−z) → 1 − Φ(z)) und `eval-phi` (Tafelwert) am Ende von `ARITHMETIC`; neue Ansatz-Arten `standardize`, `inflection`, `normal-cdf`, `normal-interval`, `quantile`, `continuity`, `test-error`, `exponential`, `memoryless`.
- **Kopfrechen-Garantie:** `NumberPolicy.decimalPlaces` (Stochastik: 4) lässt Tafelwerte wie 0,9332 als Dezimalzahlen durch, statt sie als Brüche mit Nenner 10 000 abzulehnen.
- **Neue Aufgabentypen:** `TaskCore.choice` (Auswahl mit Rückmeldung je Option und optionalem Fehlerbild, `ui/scratchpad/ChoiceTask.tsx`) und Tabellen mit `mistakes` je Zelle (gezielte Rückmeldung, z. B. falsch gerundeter Annahmebereich), eigenen Hinweisen und Tafel-Panel.
- **Tafeln:** `ui/knowledge/TablePanel.tsx` zeigt Binomial- oder Φ-Tafel in Aufgaben (immer frei, Tippen übernimmt den Wert in die Zeile); Wissen: Φ-Tafel, σ-Regeln und Quantile, Ablauf eines Tests mit Fehler-Vierfeldertafel.
- **Skills S23–S32**, Generatoren in `generators/normal.ts` und `generators/tests.ts`, 11 neue Fehlerbilder, Wissenskarten Z10–Z14 und T1–T3, Labs „Glockenkurve“ und „Hypothesentest“, Galtonbrett bis n = 40 mit Glockenkurve, Tastaturseite „Φ“. Normalverteilung (S23–S26) und Tests (S27–S31) hängen parallel an S19/S20; S32 ist Ingenieur-Track.

## 17. Phase 8a: Logarithmus, Gauß, Polynome, Numerik

- **Logarithmus im Rechenkern:** Operator `Log(x, b)`; Parser liest `\log_b`, `\lg`, `\ln`, „log“ ohne Basis als Basis 10. Exakt ausgewertet, wenn x eine rationale Potenz von b ist (`logExact`); `ln e^r = r`, `e^{ln y} = y` exakt.
- **Lineare Systeme in ℝⁿ:** `systemRows`, `rref`, `solveLinear` (affine Lösung mit Parametern), `affineSubset`; die Äquivalenzprüfung vergleicht Systeme mit 3–4 Variablen exakt.
- **Lösungsmengen-Scan:** Sind beide Seiten winzig, aber ungleich 0 (z. B. 3ˣ und 2ˣ⁺¹ für x → −∞), wird relativ verglichen.
- **Modul 1:** Skills L1, L2; Regeln `log-as-power`, `log-of-base-power`, `log-combine`, `log-power-in/out`, `log-split`, `base-change`; Zielform `pr/log-expanded`; Lab „Logarithmus zählt Faktoren“; Karten LG1–LG4; Tastaturseite „log“.
- **Modul 2:** Partialbrüche (einfach, doppelt) mit `pbz-factor-denominator`, `pbz-split`, Zielform `fr/partial-fractions`, Karte PB.
- **Modul 3:** L3, E15–E20; Regeln in `rules/advanced.ts` (Exponentialgleichungen, `gauss-step`, `factor-by-root` mit Horner, `abs-regions`/`solve-regions`, `solve-linear-symbolic`); Tabellenaufgaben für Horner, Newton (mit `tolerance` je Zelle) und Bisektion; Auswahl für Gauß-Sonderfälle, Rest beim Horner und Mengenschreibweise; Lab „Newton und Bisektion“; Karten X1, G1–G4; Tastaturseite „e ln“.
- **Anzeige:** Systeme mit drei oder mehr Gleichungen werden untereinander mit Klammer gesetzt (`stackSystem` in MathStatic); Lückentext und Bug-Hunt zeigen ⇔ vor Gleichungszeilen statt „=“.
- **Eigene Aufgabe lösen:** dritte Gleichung für 3×3-Systeme; neue Rezepte für Logarithmen, Basiswechsel, Exponentialgleichungen, Polynome, mehrere Beträge, Gauß und Partialbrüche.
- **Bug-Hunt:** Die fehlerhafte Zeile muss unter den gezeigten fünf Zeilen liegen (vorher bei langen Wegen möglicher Absturz).

## 18. Lerninhalte selbst auswählen (2.0.0-p8a.1)

- **Status je Skill** in `Settings.skillStatus` (`learn` | `test` | `off`; fehlender Eintrag = `learn`), abgewählte Aufgabentypen in `Settings.disabledGenerators`, bekannte Skills in `Settings.knownSkills`, Hinweisliste in `Settings.newSkills`. Alles liegt in der Settings-Zeile und damit automatisch im JSON-Backup.
- **Ein Filter für alles:** `app/services/tracks.ts` (`statusOf`, `learnGraph`, `learnStates`, `generatorsFor`, `isLawHidden` / `isLawTest` / `isLawOutOfPlan`). Lernplan, Einstufung, Dashboard und Gesetze-Wiederholung sehen nur „Lernen“; Wissen, Labs und Trainingsliste blenden nur „Aus“ aus.
- **Voraussetzungen:** `learnGraph` entfernt Voraussetzungen, die nicht gelernt werden – sie gelten als erfüllt; die Auswahl zeigt dazu einen Hinweis (`inactivePrerequisites`).
- **Test speichert nichts:** `SessionRunner.done` überspringt `recordAttempt`, Fehlerereignisse, Mini-Lektionen und Gesetzeskarten, wenn keiner der Skills der Aufgabe auf „Lernen“ steht.
- **Migration / Updates:** `reconcileContent` läuft bei jedem Laden. Ohne `knownSkills` (erster Start): alles „Lernen“, `abiturOnly` → Ingenieur-Skills „Aus“. Danach: unbekannte Skills → „Test“ + Hinweis auf der Startseite.
- **UI:** `ui/settings/ContentScreen.tsx` (Module, Umschalter Lernen/Test/Aus, Aufgabentypen, Schnellaktionen); Eintrag in den Einstellungen ersetzt „Nur Abiturstoff“; langer Druck auf einen Skill der Trainingsliste öffnet ihn dort. Generatoren mit Auswahl tragen `title`.

## 19. Lexikon (2.0.0-p8a.2)

- **Daten:** `core/knowledge/glossary.ts` (`GlossaryEntry`: Symbol oder Begriff mit Sprechweise, Bedeutung, Beispiel, Gegenbeispiel, Verwechslung, Skills, Karten-Codes, Labs, verwandten Einträgen). Allgemeine Zeichen in `core/knowledge/glossary-core.ts`, jedes Modul liefert `glossary` im Plugin (`modules/*/glossary.ts`). Definitionskarten ohne eigenen Eintrag werden automatisch als Begriffe übernommen.
- **Symbol-Erkennung:** `core/knowledge/symbols.ts` zerlegt LaTeX (und Unicode aus der Suche) in kanonische Zeichen (`\geq` → `\ge`, `\Leftrightarrow` → `\iff`, `\log_` …); `app/services/lexicon.ts` ordnet sie Einträgen zu und baut Skill- und Bereichsseiten.
- **Oberfläche:** Wissen-Tab „Karten | Lexikon“ (`ui/knowledge/Lexicon.tsx`): Bereiche und Skills, Symbole, Begriffe A–Z mit Buchstabenleiste, Suche, Bereichsfilter. Eintrag, Skill und Bereich öffnen als Overlay (`openEntry`, `openSkillPage`, `openArea` in `KnowledgeNav`). Langer Druck auf eine Formel (`FormulaPressArea`, `MathStatic` trägt `data-latex`) oder „?“ auf der Tastatur öffnet das Symbolblatt (`SymbolSheet`). Blitz hält die Zeit an, solange etwas darüber liegt (`KnowledgeNav.covered`).
- **Vollständigkeit (`lexicon.test.ts`):** jedes Zeichen aus Karten, Kann-Sätzen, Tasten und erzeugten Aufgaben aller Generatoren hat einen Eintrag; jede Definitionskarte steht im Lexikon; jeder Skill verlinkt Begriff und Symbol. Neue Module müssen diese Tests bestehen.
- **Zurück-Stapel:** Öffnet eine Ebene, während ein `history.go()` noch aussteht, wird ihr Verlaufseintrag nachgeholt (vorher konnte „Blatt schließen + Eintrag öffnen“ die App verlassen).

## 20. Gesamtprüfung (2.0.0-p8a.3)

- **Lange Formeln:** `MathStatic` mit `fit` verkleinert eine zu breite Formel bis 80 %, bricht sie dann an den Relationszeichen der obersten Ebene um (`stackRelations`: erst an ⇔/⇒, sonst an =) und verkleinert notfalls bis 60 %. Genutzt für Wissenskarten-Aussagen, Lexikon und Symbolblatt.
- **Herleitungen:** `stepJoin` verbindet Schritte mit „=“ zwischen Termen und „⇔“ zwischen Aussagen; Relationen in P(…) zählen nicht.
- **Klicktests:** `qa/sweep_skills.py` (jeder Skill über die Trainingsliste, alle Aufgabenarten), `qa/screens.py` (Einführung, Tagesplan, Modi, Einstufung, Gesetze-Training, Dashboard, alle Karten, Tafeln, Labs, Einstellungen, Sicherung, Lerninhalte, Löser, Lexikon).

## 21. Lösungsweg-Erleichterungen (2.0.0-p8a.4)

- **Rechenvorteile** (`fr.mental-tricks`): sechs Generatoren in `modules/fractions-terms/generators/mental.ts` mit eigenen Trick-Regeln (`rules/mental.ts`) und eigener Kopfrechen-Grenze (`GeneratorSpec.policy`, an `ExerciseGenerator.policy` durchgereicht). Modi Schmierblatt, Blitz, Lückentext; im Blitz zeigt die Rückmeldung die Trick-Zeit gegen `TRICK_SECONDS`. Vier Fehlermuster in `bugs/mental.ts`.
- **Teilbarkeitsregeln** TB1–TB7 (`knowledge/divisibility.ts`); `app/services/divisibility.ts` liefert den Kürz-Hinweis (Hinweisstufe 1 bei `fr.fraction-reduce`/`fr.rational-reduce`) und `divisibleByRule` für die Gegenprobe bis 100 000.
- **Kartenart Abkürzung**: `LawKind` um `'shortcut'`, Feld `Law.replaces` (`when`, `shortWay`, `longWay`, `lawIds`). Neue Karten A1 Zuhaltemethode, A2 Koeffizientensumme, A3 Symmetrie der Binomialverteilung; Q5 und B3 (Gleichungen) tragen `replaces`. `verifyLaw` prüft, dass beide Wege beim selben Ergebnis enden. Filter-Chip „⚡ Abkürzungen“, Abschnitt in der Karte, Rückverweis auf den Karten des langen Wegs, Lexikon-Eintrag automatisch.
- **Probe-Knopf** (`app/services/probe.ts`, `ui/scratchpad/ProbePanel.tsx`): Kandidaten einsetzen (exakt, sonst ≈), Term-Testwerte ohne Polstellen, Lösungen einer noch ungelösten Gleichung; „Scheinlösung streichen“ schreibt die bereinigte Zeile. `AttemptRow.probeEligible/probeAt`, Probe-Quote im Dashboard (`probeQuota`).
- **Es geht kürzer** (`app/services/shortcut.ts`, `ui/session/ShortcutCard.tsx`): `GeneratorSpec.shortcut` (Regeln, Karte, `longWay`). Gleiche Regel hintereinander zählt als eine Zeile. Mit erkanntem langem Weg genügt eine Zeile mehr, sonst zwei. Hinterlegt: pq → Vieta, reinquadratisch ohne Formel, Faktorisieren mit Vieta. Einstellung `showShortcuts`.
- **fx-87DE X** (`app/services/calculator.ts`, `modules/*/calculator.ts`, `ui/calculator/CalculatorSheet.tsx`): `ModulePlugin.calculator` ordnet jedem Generator eine `CalculatorKind` zu (Test: lückenlos). Rezepte bauen Tastenfolge und erwartete Anzeige aus der Aufgabe; der Test rechnet Eingabe und Anzeige gegeneinander. Einstellung `calculator`.

## 22. ± in Termen, Zeilen und Lösungswegen (2.0.0-p8a.5)

- AST: unäre Operatoren `PlusMinus` (± b) und `MinusPlus` (∓ b); a ± b = Add(a, PlusMinus(b)). Parser (`\pm`, `\mp`, auch am Zeilenanfang), Drucker und MathJSON-Adapter kennen sie.
- `core/math/plusminus.ts`: `branches` (alle ± gleich, ∓ entgegengesetzt), `expandStatement` (x = a ± b → x = a + b ∨ x = a − b).
- Äquivalenz: Aussagen mit ± werden vor der Prüfung zu „oder“-Aussagen; Terme mit ± werden zweigweise verglichen (gerade oder über Kreuz). `solutionSet` expandiert ebenso. Die Zielform „nach der Variablen aufgelöst“ verlangt, dass ± aufgeteilt ist.
- Lösungswege: `sqrtBoth` liefert x = ±√c, `pqFormula` x = −p/2 ± √D; die neue Regel `splitPlusMinus` teilt im nächsten Schritt auf (x = ±s: erst plus; x = m ± s: erst minus). In allen Gleichungsstrategien mit diesen Regeln steht sie vorn; verknüpft mit Q1 und Q3.
- Tastatur: ±-Taste auf der Seite „123“ in Gleichungen, Brüche/Terme und Potenzen (die Variable an ihrer Stelle bleibt auf der Seite „Var“). Lexikon-Eintrag „Plus-minus“.

## 23. Modul 6 „Funktionen“ (2.0.0-p8b)

- **Kern (core):** neue Operatoren `Sinh`, `Cosh`, `Tanh`, `Arcsin`, `Arccos`, `Arctan`; `\sin^{2}x` = (sin x)², `\sin^{-1}` wird abgelehnt; Grad `30^{\circ}` = 30·π/180. `core/math/trig.ts` liefert exakte Werte für Vielfache von π/6 und π/4. Funktionen als Objekte: `Apply`/`ApplyInverse` mit Definitionen in `DomainSpec.functions` (f, g, h). Mengenzeile W, `{x | …}`, ℝ⁺ usw.; `core/math/limits.ts` (einseitig, x → ±∞); Tabellenzellen mit ±∞. `core/cas/plot.ts` (Abtastung mit Polerkennung, `autoPlot` für den Löser) und `ui/math/FunctionPlot.tsx` (SVG); `plot` an Aufgaben, Antwortoptionen und Lab-Szenen. Drucker: negative Zahl als Basis in Klammern (`(-1)^{2}`). „Zahlen ausrechnen“ überspringt Schritte ohne sichtbaren Unterschied.
- **Modul `modules/functions`:** 19 Skills F1–F19 (F13, F14, F15, F18, F19 im Track Ingenieur), 56 Aufgabentypen in `generators/basics|quadratic|growth|trig|analysis.ts`. Regeln: Einsetzen, Scheitelpunktform mit sichtbarem Ausgleich, Zahlen zusammenfassen, nach x auflösen, Werte am Einheitskreis (alle auf einmal), Additionstheorem, sinh/cosh über e-Terme, e^(ln a) = a, Wurzelprodukte und -summen mit rationalem Wert, Polynomdivision, gemeinsamen Faktor kürzen. Gleichungen (e-Gleichungen, Stetigkeits-Parameter, ε-δ) lösen die Strategien aus Modul 3.
- **Fehlermuster:** in der Zeile erkannt: Scheitel-Vorzeichen, Ergänzung ohne Ausgleich (auch direkt aus der allgemeinen Form), Steigung Δx/Δy, sin(α + β) = sin α + sin β. Als Ablenker bzw. Tabellenfehler: Verschiebungsrichtung, Streckung in x, Vielfachheit, Umkehrfunktion als Kehrwert / nicht getauscht, D vergessen, Faktor und k, Halbwertszeit, Grad/Bogenmaß, Periode 2π·b, Verschiebung c statt c/b, cosh² + sinh², hebbare Lücke als Pol, Asymptote aus den Graden, einseitiges Vorzeichen, δ und ε vertauscht.
- **Wissen:** Karten FN1–FN26, Abkürzungen A4–A8 (mit `replaces`). Tafeln im Wissen-Bereich: Einheitskreis (`ui/knowledge/UnitCircleTable.tsx`, auch als Aufgaben-Tafel `panel: { kind: 'unit-circle' }` bzw. `params.table = 'unit-circle'`) und Steckbriefe der Grundfunktionen (`FunctionProfiles.tsx`).
- **Labs:** Transformationen, Umkehrfunktion, Wachstum, Sinus (Einheitskreis neben der Kurve), Rationale Funktionen (Pol, Lücke, Asymptoten), ε-δ (Bänder und Prüfung des gewählten δ).
- **Löser:** Rezepte Scheitelpunktform, Umkehrfunktion, Werte am Einheitskreis, Additionstheorem, sinh/cosh, Polynomdivision; neues Ziel „Definitionsmenge“ für Terme mit Nenner, Wurzel oder ln; Graph unter der Lösung für Terme in einer Variablen.
- **Tastatur:** Seiten „123“, „f(x)“ (f, g, f⁻¹, D, W, Intervalle) und „sin“ (Winkel-, Arkus-, Hyperbelfunktionen, Grad). Rechnerwege fx-87DE X je Aufgabentyp (`calculator.ts`, Art „function“ = MENU 6).
- **Nicht umgesetzt:** „Es geht kürzer“ für F3, F5, F10 und F12 – die betroffenen Aufgaben fragen den Kurzweg nicht zeilenweise ab (Tabellen- bzw. Auswahlaufgaben); die Abkürzungen stehen als Karten A5, A4, A6 und in den Hinweisen.

## 24. Didaktik: verständlich und gut aufbereitet (2.0.0-p9)

- **Fachbegriffe antippbar:** `app/services/term-links.ts` baut aus Namen und Suchwörtern aller Lexikon-Einträge (≥ 5 Buchstaben, ohne Allerweltswörter) einen Wortgrenzen-Ausdruck mit deutschen Endungen; je Text wird jeder Eintrag einmal verlinkt. `RichText terms` (Kontext `ui/math/term-links.tsx`, bereitgestellt in `App`) zeigt Treffer gepunktet unterstrichen; Antippen öffnet den Lexikon-Eintrag. Aktiv in Aufgabentexten, Fragen, Hinweisen, Rückmeldungen und Erklärungen. Einstellung „Fachbegriffe antippbar“ (`termLinks`). Textprüfung aller Aufgabentexte (Satzlänge, Begriffsabdeckung); fehlende Suchwörter ergänzt.
- **„Warum?“ zu jedem Schritt:** jedes Modul liefert `why` (Regel-ID → ein Satz, wozu der Schritt jetzt dient; `modules/*/why.ts`, Kern `core/cas/rules/why.ts`), abgefragt über `app/services/why.ts` (`whyFor`). `ui/knowledge/WhyLine.tsx` zeigt ihn in der Musterlösung, beim Lückentext an der aktiven Lücke, im Löser und beim ersten Hinweis. Ein Test verlangt eine Begründung für jede Regel. Einstellung `showWhy`.
- **Fehler nacharbeiten:** Beim ersten Auftreten eines Fehlermusters in einer Sitzung (nicht im Bug-Hunt) folgt der „Fehler-Check“ (`MiniLesson variant="quick"`: falsche Regel mit Gegenbeispiel, richtige Regel mit Begründung) und auf Wunsch sofort eine ähnliche Aufgabe desselben Generators (`reason: 'bug-focus'`). Ab dem dritten Auftreten in 14 Tagen bleibt die bisherige Mini-Lektion; die Wiederholungsplanung nimmt Fehlermuster wie bisher auf. Einstellung `bugCheck`.
- **Kurzweg bei Tabellen- und Auswahlaufgaben:** Generator-Feld `tip` (Abkürzungskarte mit `replaces`); `ui/session/TipCard.tsx` zeigt nach dem Lösen „So geht's schneller“ mit kurzem Weg und Schrittzahl. Gesetzt für F3/F6 (A5), F10/F11 (A4, A7), F8 (A8), F12/F17 (A6).
- **Anschauung:** `core/cas/visual.ts` – Gleichung in einer Variablen → linke und rechte Seite als Graphen mit Schnittpunkten (Fenster um die Lösungen), Ungleichung → Lösungsmenge auf dem Zahlenstrahl (`ui/math/NumberLine.tsx`). `ui/scratchpad/VisualPanel.tsx` nach dem Lösen bzw. Aufdecken. Stochastik: Balkendiagramm der Binomialverteilung mit μ in der Binomial-Tafel (`ui/math/BinomialBars.tsx`), Glockenkurve in der Φ-Tafel.
- **Rote Fäden:** Lernlandkarte im Dashboard (`app/services/skill-map.ts`, `ui/dashboard/SkillMapView.tsx`): Skills eines Bereichs in Spalten nach Aufbau-Tiefe, Kanten zu Voraussetzungen, Farbe nach Stand, Hinweis auf Voraussetzungen anderer Bereiche; Antippen öffnet die Skill-Seite. „Wofür brauchst du das?“ (`modules/*/uses.ts`, Plugin-Feld `uses`) mit Maschinenbau-Bezug für alle 106 Skills – auf der Skill-Seite und beim Einführen eines neuen Skills in der Sitzung.
- **Klausur-Simulation:** `app/services/exam.ts` (`planExam` reihum aus den gewählten Bereichen, gelernte Skills zuerst, Stufe 3; `examReport` mit Punkten je Bereich, Orientierungsnote und Übungsempfehlung) und `ui/exam/ExamScreen.tsx` (30/60/90 Minuten = 6/10/14 Aufgaben, Restzeit, Überspringen, Abgeben; ohne Hinweise und Musterlösung). Ergebnisse ändern die Wiederholungsplanung nicht; die letzte Simulation steht in `settings.lastExam`.

## 25. Eingebaute Dokumentation (2.0.0-p9.1)

- Reiter „Mehr“ → Abschnitt „Hilfe“ → „Dokumentation“ öffnet `ui/docs/DocsScreen.tsx`: Suchfeld (alle Suchwörter müssen im Kapitel vorkommen, `searchDocs`), Inhaltsverzeichnis als Kacheln, aufklappbare Kapitel. Fachbegriffe im Fließtext sind wie in Aufgaben antippbar.
- Inhalt als Daten in `ui/docs/content.ts` (Blöcke: Absatz, Liste, Schritte, Tipp, Tabelle, Bereichstabelle). Die Bereichstabelle zählt Skills, Karten und Labs live aus dem Register, damit sie bei neuen Inhalten stimmt.
- Kapitel: Überblick, Erste Schritte, Training und Tagesplan, Trainingsmodi, Schmierblatt im Detail, Eingabe und Tastatur, Hilfen beim Lernen, Klausur-Simulation, Dashboard, Wissen, Labs, Eigene Aufgabe lösen, Bereiche und Inhalte, Taschenrechner fx-87DE X, Einstellungen, Daten und Sicherung, Installieren und offline nutzen, Häufige Fragen.
- Begriff-Verlinkung: weitere Allerweltswörter („nicht“, „Prozent“, „Gleichung“ …) werden nicht mehr verlinkt.

## 26. Einführung als Rundgang (2.0.0-p9.2)

- `ui/onboarding/tour.ts`: 15 Themen (Willkommen, Tagesplan, Schmierblatt, Eingabe, Hilfen, Fehler, Modi, Klausur, Löser, Dashboard, Wissen, Labs, Inhalte, Mehr, Start), je Text, Stichpunkte, „Wo?“, optional Demo (Zeilen mit ✓/⚠/✗, Chips, Live-Tabelle der Bereiche) und Verweis auf ein Dokumentationskapitel.
- `ui/onboarding/Onboarding.tsx`: Fortschrittsbalken, Kapitelübersicht (☰), antippbare Punkte, Wischen, „Dokumentation öffnen“ auf dem letzten Bildschirm. `onboardedAt` wird nur beim ersten Durchlauf gesetzt.
- Test `tour.test.ts`: eindeutige Themen, gültige Kapitelverweise, alle Reiter/Modi/Werkzeuge erwähnt.

## 27. Automatische Sicherung in eine Datei (2.0.0-p10)

- `core/persistence/watch.ts`: `watchStore` meldet jeden Schreibvorgang; `backup.ts`: `parseBackup` (Prüfen ohne Schreiben), `backupSize`, Kopf um `deviceId`/`deviceLabel` erweitert.
- `app/services/file-target.ts`: einzige Stelle mit File System Access API (Chrome/Edge); Dateigriff und Merkwerte in eigener IndexedDB `ingmath-meta`; Speicher-Ziel für Tests.
- `app/services/autosave.ts`: Klasse `Autosave` – Bündeln (30 s), Schutzregeln (kein Schrumpfen, fremden neueren Stand vorher zusammenführen, Prüfsumme, Nachlesen), neuerer Stand beim Start, Wiederherstellen mit Rückgängig, Erlaubnis erneuern.
- `app/autosave-context.tsx`: Provider, `visibilitychange`/`pagehide`; App.tsx sichert sofort nach Sitzung, Klausur, Einstufung, Gesetze-Training.
- UI: `ui/backup/` (Karte in Mehr, Leiste im Training, Rückfrage bei Datei mit Inhalt), Knopf „Ich habe eine Sicherung“ in der Einführung.

## 28. Mathematik-Prüfung (2.0.0-p10.1)

- `src/audit/math-audit.test.ts`: alle Wissenskarten (`verifyLaw`), exakte Einheitskreis-Werte, Regel-Fuzzing an echten Aufgaben (jede Regel an jeder Zeile des Referenzwegs muss äquivalent bleiben; Ausnahmen nur die folgernden Schritte Quadrieren, Nenner multiplizieren, Probe, x↔y).
- Korrekturen: `invertFor` liefert aus T² = O jetzt T = ±√O (nur bei positiven Größen T = √O); Ausklammern stürzt bei lauter Nullen nicht mehr ab; Dual-Zusammenfassung nur bei Exponenten ≥ 0; Satz vom Nullprodukt als vollständige, geprüfte Äquivalenz; Regeltext √(a²) = a mit Bedingung a ≥ 0.

## 29. Themenkarten (2.0.0-p11)

- `core/knowledge/sheet.ts`: `TopicSheet` mit Abschnitten aus Bausteinen (Absatz, Tabelle, Formel mit Gesetzesverweis, Rechenweg, falsche Regel, Hinweis, Mini-Übung, Merkkasten); `verify-sheet.ts` rechnet Formeln, Rechenwege, falsche Regeln, Mini-Übungen und Zahlenaussagen nach.
- Plugin-Feld `sheets`; erste Karte `modules/powers-roots/sheets/logarithm.ts` (L1, L2; verwandt L3, F7).
- `app/services/sheets.ts`; `settings.sheetsSeen` (geöffnet = gesehen).
- UI: `ui/sheets/` (SheetScreen, Bausteine, Liste), `ui/nav/ThreeDotMenu.tsx` – ⋮ im App-Kopf und in jeder Aufgabe; Kategorie „📄 Themenkarten“ in Wissen; Knopf auf der Skill-Seite im Lexikon; Einstiegskarte vor dem ersten Üben eines Skills mit ungesehener Karte (auch beim freien Üben).
- Parser: Malpunkt vor \lg und \log darf fehlen (2\lg 5).

## 30. Themenkarten Paket A (2.0.0-p12)

- Neue Bausteine in `core/knowledge/sheet.ts`: `analogy` (Leitbild mit Übersetzung und Grenze), `life` (Situation → Modell → Rechnung → Ergebnis → Erkenntnis, zum Aufklappen), `faded` (Lückenbeispiel, Zeilen einzeln aufdecken); `approx` an Rechenzeilen und `numbers` für gerundete Werte.
- `verify-sheet.ts` prüft zusätzlich gerundete Werte auf alle angegebenen Stellen. Zentraler Test `app/services/sheets.test.ts` für alle Karten (Rechnung, Verweise, Pflichtbausteine, Formelauszeichnung).
- Karten: Potenzen, Wurzeln, Logarithmus (`modules/powers-roots/sheets`), Exponentialgleichungen (`modules/equations/sheets`), Exponentialfunktion und Wachstum (`modules/functions/sheets`); Beispiele jeweils in `*-life.ts`.

## 31. Themenkarten Paket B–D, Löser für große Zahlen (2.0.0-p13)

- 26 neue Karten: Funktionen (7), Stochastik (7), Brüche/Terme (4), Gleichungen (7), Zahlensysteme (1). Zusammen 31; ein Test verlangt für jeden Skill eine Karte.
- `core/knowledge/sheet-build.ts`: Kurzschreibweise (`sheet`, `sec`, `steps`, `life`, `faded` …). Rechenzeile = „LaTeX # Begründung # Rundung“, `⇒` folgernd, `→` ungeprüft; Abschnitte werden automatisch nummeriert.
- Jedes Modul bündelt seine Karten in `sheets/index.ts` in Lernreihenfolge. ⋮-Menü und Wissen gruppieren nach Bereich (`sheetGroups`).
- `cas/solve/solve.ts`: `farPoints` sucht Nullstellen und Ränder auch außerhalb von ±50 (bis 10⁷, Schrittweite 0,4 %). Vorher waren solche Lösungen unsichtbar, und falsche Zeilen wie 1,19x = 238 → x = 201 galten als gleichwertig. Periodische Terme sind ausgenommen, bei x im Exponenten endet die Suche vor dem Über- oder Unterlauf.

## 32. Rechenstadt, Lieferung 1 „Die Stadt lebt“ (2.0.0-p14)

- **Regelkern `core/city/`** ohne UI und ohne Uhr: `prices.ts` (alle Preise, Löhne, Schwellen – einzige Datei zum Nachstellen), `income.ts` (Dunst/Nebel, Lieferkette, Stadtstunde, Einkommen aus Zeitstempeln), `build.ts` (Ausbau, Startstadt, Zeitalter), `work.ts` (Lohn, Etappen, Bauaufträge, Prüfung), `milestones.ts`, `content.ts` (Viertel, Szenen). Lernstand und Inhalte kommen nur über `CityWorld` hinein.
- **Einkommen:** `accrue` bucht bis jetzt ins Lager und muss vor jeder Änderung an Stadt oder Lernstand laufen. Nebel, der unterwegs aufzieht, wird stückweise gerechnet. Grenze: 48 Stunden seit dem Einsammeln.
- **Änderungen** nur über `updateCity` im App-Kontext (arbeitet auf dem neuesten Stand, prüft Meilensteine, speichert). `saveSettings` bucht vorher, wenn sich ändert, was täglich geübt wird.
- **Sitzungen:** `CityJob` an der Sitzung (`small`, `trial`, `build`, `exam`), im Fortsetzen-Speicher enthalten. Lohn wird je Aufgabe vor dem Lernstand gebucht; Abnahme und Prüfung zahlen erst beim Bestehen. `ui/session/limits.tsx` begrenzt dort die Hinweise auf den Denkanstoß. In Etappen gibt es keine eingeschobenen Lektionen oder Gesetzeskarten.
- **Tägliche Übung nur von Hand:** `isDaily` = auf „Lernen“ und (aufgenommen oder schon gewertet geübt). Nur dann schreibt eine Sitzung Lernstand. `planSession` bekommt `newSkills` (aufgenommene, noch nie geübte Skills) statt selbst neue auszuwählen; `suggestSkills` liefert Vorschläge; der Einstufungstest endet mit einer Auswahlliste. `settings.accepted`, `settings.suggestLater`.
- **Speicher:** Datenbank-Version 3 mit Tabelle `city` (eine Zeile), Sicherungsformat 3 (1 und 2 werden gelesen). Beim Zusammenführen gewinnt der jüngere Spielstand als Ganzes.
- **Grafik:** `ui/city/art/iso.ts` ist ein kleiner Baukasten für schräg von oben gezeichnete Körper; Häuser (5 Formen × 6 Stile), 36 Leitgebäude und 6 Rathäuser sind reine Pfade, keine Bilddateien.
- **Prüfung im Browser:** `qa/city.py` (Neuling, Fortgeschritten, Prüfung, Bauauftrag, Einsammeln, Herausnehmen, alle Zeitalter).

## 33. Rechenstadt, Lieferung 2 „Risiko, Archiv und Nebelwesen“ (2.0.0-p15)

- **Risiko (`core/city/risk.ts`):** `riskOption` enthält die Tabelle aus dem Konzept (Aufgabenstufe, nötige richtige, Mischung). `startRisk` schreibt `attempt` an den Auftrag; jede Aufgabe wird dort mit `noteAttempt` festgehalten, damit Verlassen oder Verwerfen der Sitzung nichts ungeschehen macht. `applyFall` senkt das Haus und legt die Baustelle (`sites`) an, `rebuild` gibt je Etappe eine Stufe zurück, `appeal` stellt den Stand vor der Abnahme her. Abnahmen mit Risiko schreiben keinen Lernstand.
- **Löhne (`wage.ts`, `payMode`):** Mit Risiko zählt der Lohn der eigenen Hausstufe mal 3 oder 6. In Aufträgen kosten Hinweise Münzen (`hintsCost`), dafür entfällt der halbe Lohn nach „Nächste Zeile“.
- **Hinweise kaufen:** `ui/session/limits.tsx` stellt Regeln (`TaskRules`) und `useHintGate` bereit; die Aufgabenansichten fragen dort nach, bevor sie einen Hinweis zeigen.
- **Schemata (`schemes.ts`, `archive.ts`):** Rechenwege (anfangs 14, seit p19 32) als Daten mit `next(eingaben, bisher)`. Jeder Schritt kennt seinen Sollwert, Tests rechnen alle durch.
- **Nebelwesen:** `bestiary.ts` (Texte, Kennung = Fehlermuster), `creatures.ts` (auftauchen, treffen, fangen, ausbüxen). Ein Treffer zählt nur, wenn `couldSlip` sagt, dass der Fehler in der Aufgabe möglich war. Bilder entstehen aus der Kennung (`ui/city/art/creature.ts`).
- **Jagdaufgaben:** `ModulePlugin.traps` mit `defineTrap`. Sie sind über `registry.trapFor` und `registry.generator` erreichbar, aber nie im normalen Lernplan. `exerciseForItem` würfelt neu, bis der gesuchte Fehler in der Aufgabe wirklich vorkommt.
- **Neue Fehlermuster:** je Modul in `bugs/extra.ts`, dazu `core/power-product-from-sum`.
- **Prüfung:** `core/city/delivery2.test.ts`, `app/creatures.test.ts`, `app/services/city-jobs.test.ts`, im Browser `qa/city2.py`.

### Nachtrag 2.0.0-p15.1

- Hinweisstufe 2 heißt überall „Stelle“ (Stufe 1 nennt schon das Gesetz).
- `eq/ineq-no-flip` erkennt auch v · ln q ≤ c und qᵛ ≤ c mit 0 < q < 1. Mutationen mit `exact` zählen nur bei genau gleicher Schreibweise.
- Erweiterte Jagdaufgaben: ln 0 und lg 0, n über 0, V(X + b), Newton mit umgedrehtem Bruch (auch in der Newton-Tabelle). `TrapText.also` kann mit `'same'` dasselbe Fehlermuster tragen.

### Nachtrag 2.0.0-p15.2

- Aktualisieren: Der Service Worker übernimmt sofort (`skipWaiting`, `clientsClaim`). Vorher wartete er, bis alle Tabs geschlossen waren, und die alte Version blieb hängen. `pwa/register.ts` meldet die neue Version, `ui/shell/UpdateBanner.tsx` bietet „Jetzt laden“ an (nie mitten in einer Aufgabe). Unter „Mehr“ lässt sich von Hand suchen.
- Geprüft mit `qa/update.py` (alte Version offen, neue liegt auf dem Server).

### Nachtrag 2.0.0-p15.3

- `core/math/polynomial.ts`: `isTidyTerm`/`sumIsOpen` entscheiden unabhängig von der Schreibweise, ob eine Summe fertig zusammengefasst ist (−(10x) wie (−10)x, ba wie ab, x/2 wie ½x). `numeric-value` nimmt auch −a/b, `fn/vertex-form` jede Reihenfolge.
- `src/app/typed-answers.test.ts` tippt die letzte Zeile jedes Lösungswegs samt umgestellter Schreibweisen ein und verlangt „fertig“.
- `core/minus-distribution` erkennt auch −(a + b)² und −(a + b)(c + d) mit vergessener Klammer. Hinweise „a = a“ entfallen, „eher umständlicher“ erscheint nicht mehr, wenn die Zeile der Zielform näher kommt.

### Nachtrag 2.0.0-p16: sechs neue Skills

- **F20 Verkettung, F21 Symmetrie** (`modules/functions/generators/composition.ts`): `makeApplyInner` setzt von innen nach außen ein, Zielform `fn/substituted` verlangt, dass kein f(…) mehr dasteht.
- **Bruchungleichungen** (`modules/equations/rules/rational-ineq.ts`): alles auf eine Seite, ein Bruch, dann Vorzeichen von Zähler und Nenner. Auch im Löser für eigene Ungleichungen mit linearem Zähler und Nenner.
- **Partialbruch-Sonderfälle** (`modules/fractions-terms/rules/partial.ts`): Bx + C über x² + e und Polynomdivision vorab. `fr/partial-fractions` erlaubt dafür einen ganzrationalen Teil und lineare Zähler über Nennern ohne Nullstelle.
- **Z8 Addieren, Z9 Nachkommastellen** (`modules/number-systems`): `InBase` trägt jetzt auch Brüche; Parser und Ausgabe kennen `0{,}101_2`.
- Sechs Fehlermuster und sechs Nebelwesen (Kettenknoter, Spiegelverwechsler, Nennerblinder, Ansatzsparer, Übertragsverlierer, Kommaverleser): zusammen 112 Skills, 128 Wesen.

### Nachtrag 2.0.0-p17: Lieferung 3 der Rechenstadt

- **Vorteile an einer Stelle (`core/city/bonus.ts`):** Alles, was Wahrzeichen und Universität ändern (Lager, Kettenbonus, Rabatte, Lohn, dritter Versuch), wird hier aus dem Zustand berechnet. Preise und Schwellen stehen weiter in `prices.ts`.
- **Blaupausen und Wahrzeichen (`blueprints.ts`):** `creditAges` schreibt je erreichtem Zeitalter zwei gut, auch rückwirkend und nie doppelt (`printedAges`); `updateCity` ruft es bei jeder Änderung auf. `noteLawCard` zählt nur fällige Karten, jede einmal am Tag. `noteInspection` belohnt die Klausur-Simulation einmal je Woche. Eine Aufgabe gilt ab einer Minute als versucht, auch wenn sie ungelöst bleibt.
- **Universität (`university.ts`):** 6 × 3 Wege als Daten. Labs zählt `LabView` nach 30 Sekunden und drei Einstellungen in `settings.labsTried`, die Stadt liest nur die Anzahl (`CityWorld.labs`).
- **Expedition (`trip.ts`):** `chestAt` bestimmt den Inhalt jeder Truhe, dieselbe Funktion speist Anzeige und Auszahlung. Der Münzwert eines Rabatts steht seit dem Fund fest.
- **Museum (`museum.ts`)** und **Gestaltung (`design.ts`):** `arrange` ordnet Häuser den Plätzen zu und verliert nie eines, auch wenn Skills später ausgeblendet werden oder dazukommen.
- **Zeichnungen:** `ui/city/art/monuments.ts` (je Wahrzeichen acht Teile mit eigener Tiefe), `decor.ts`, `ui/city/Figure.tsx`.
- **Prüfung:** `core/city/delivery3.test.ts`, `app/services/city-jobs.test.ts`, im Browser `qa/city3.py`.

### Nachtrag 2.0.0-p17.1

- Baustelle: Von den zwei nötigen richtigen Aufgaben muss mindestens eine zum Skill selbst gehören (`SITE.own`, `SITE.ownPass`; die eigenen Aufgaben stehen am Ende der Etappe).
- Mini-Lektion: Die Schmierblatt-Aufgabe enthält den Fehler jetzt sicher. `slipperyTask` nimmt einen Aufgabentyp, der ihn hervorruft, sonst die Jagdaufgabe dazu.
- `HUNT_ONLY`: neun Wesen, deren Fehler in keiner normalen Aufgabe möglich ist. Ihre Seite weist auf die Jagd hin. `app/creatures.test.ts` sucht alle Aufgabentypen danach ab.

### Nachtrag 2.0.0-p18: Lieferung 4a der Rechenstadt

- **Bank (`bank.ts`):** Eine Anlage als Zustand (`Deposit`), Zinsen werden erst bei der Auszahlung berechnet. Danach wächst nichts weiter.
- **Jahrmarkt (`fair.ts`):** 47 Buden als Daten mit abgezählten Chancen (`num/den`), das Urteil vergleicht ganzzahlig. Drei Buden je Tag über `seeded('fair/…')`. Das Urteil wird sofort gespeichert, die Auflösung ebenfalls, Neuladen ändert also nichts.
- **Handelsschiff (`ship.ts`):** `shipAt` bestimmt Schiff und Abfahrt aus dem Datum, `shipOffers` die Angebote. Scheine (`passes`) sind Listen von Stufen; eingelöst wird der kleinste passende. Ein Einspruch gibt einen Versicherungsschein zurück.
- **Bewohner (`residents.ts`):** `moveIn` läuft bei jeder Änderung mit (`updateCity`). Wer eingezogen ist, bleibt.
- **Großprojekte (`work.ts`):** ein `BuildOrder` mit `big`; zählt nicht zur Grenze von drei offenen Aufträgen, `bigWeek` begrenzt auf eines je Woche.
- **Klausurtermin:** `settings.examPlan`; `examFocus` liefert die Bereiche, solange der Termin bevorsteht. `CityWorld.focus` steuert Aufträge und die ruhigen Häuser der Zeitwahl, `suggestSkills` nur die Reihenfolge.
- **Rückkehr:** `comeback` gewichtet Häuser im Nebel nach verlorenem Einkommen und unterbrochenen Lieferketten.
- **Prüfung:** `core/city/delivery4.test.ts`, `app/services/city-jobs.test.ts`, im Browser `qa/city4.py`.

### Nachtrag 2.0.0-p19: Lieferung 4b der Rechenstadt

- **18 weitere Schemata:** `scheme-kit.ts` enthält Typen und Rechenhelfer, `scheme-algebra.ts`, `scheme-functions.ts` und `scheme-data.ts` die neuen Rechenwege. `schemes.ts` fügt alle 32 zusammen. Ein Schritt kann eine eigene Toleranz (`tol`) und die Φ-Tafel (`table`) mitbringen; Werte unter 0,1 prüft `stepOk` jetzt genauer.
- **Archiv:** Filter nach Viertel, Regal nach Preis sortiert, Angebote nach einem Rückschlag zuerst.
- **Minispiele:** `core/city/minigame.ts` rechnet ab (`payMini`: halber Lohn der Stufe 1 je Runde, richtig minus falsch, je Skill einmal für den Schutz vor Münzenjagd, kein Übungstag). `app/services/minigames.ts` erzeugt die Fragen aus Aufgaben und Gesetzeskarten der täglich geübten Häuser. Bei den Paaren stellt `clash` sicher, dass keine linke Seite auch zu einer fremden rechten passt.
- **Blitzfragen „Stimmt das?“** kennen jetzt das richtige Ergebnis und den Denkfehler (`truth`, `fromBug`) und zeigen beides in der Auflösung.
- **Prüfung:** `core/city/schemes.test.ts`, `core/city/minigame.test.ts`, `app/services/minigames.test.ts`, im Browser `qa/city5.py`.

### Nachtrag 2.0.0-p20: Mini-Übungen mit Prüfung, verlinkte Themenkarten

- **Mini-Übungen:** Jede der 195 Fragen trägt in `ask` die erwartete Eingabe in Kurzschreibweise (`core/knowledge/sheet-answer.ts`): Term mit verlangter Form, mehrere Lösungen, benannte Größen, Zahl zu einer Basis oder Auswahl. `checkAnswer` unterscheidet richtig, falsch, „Wert stimmt, Form fehlt“ und unlesbar; nur falsch zählt als Fehlversuch. Richtig gerundete Kommazahlen gelten.
- **Oberfläche:** `ui/sheets/SheetQuiz.tsx`. Die Tastatur des Moduls hängt über `QuizDock` unten in der Karte (Portal) und ist nur bei offener Frage da. Nichts davon schreibt Lernstand.
- **Verweise:** `[[karte|Text]]` in Kartentexten (`SheetText`). `sheetLinks` leitet Grundlagen und weiterführende Karten aus den Voraussetzungen der Skills ab. `app/services/sheet-web.ts` listet freie Seiten (Serlo, Wikipedia, Wikibooks), geladen wird davon nichts.
- **Prüfung:** `core/knowledge/sheet-answer.test.ts`, `sheets.test.ts`, `keypad-reach.test.ts` (alle Antworten eintippbar), im Browser `qa/sheets2.py`.

### Nachtrag 2.0.0-p21: Einstieg über fünf Tage, Fehler kommen zurück

- **Einstieg** (`core/learning/entry/entry.ts`): Ein neuer Skill hat drei Termine (Tag 1, 2, 5) mit 3, 2 und 2 Aufgaben auf Stufe 1, 2 und 3. `FSRSState.entry` zählt den laufenden Termin. Bestanden = alle Aufgaben gemacht und die letzten zwei geschafft (gelöst, ohne Hinweis 3); sonst noch einmal am nächsten Lerntag (beginnt um 4 Uhr Ortszeit). Fürs Gedächtnismodell zählt ein Termin als eine Wiederholung mit höchstens „Gut“, gerechnet ab dem Stand vor dem Termin (`before`). Aufgaben zwischen zwei Terminen ändern nichts. Einziger Eingang: `reviewSkill` (statt `scheduler.review`).
- **Aufgabenstufe** (`core/learning/level.ts`): `FSRSState.level` steigt je Wiederholung höchstens um eins (nur mit mindestens einem Tag Abstand, nie über `stabilityLevel`) und sinkt nach einem Misserfolg um eins. Lernstände ohne `level` steigen höchstens auf Stufe 3 ein. Die Hausstufe der Rechenstadt folgt weiter der Stabilität, im Einstieg dem Termin.
- **Sitzungsplan** (`core/learning/planner`): Einstiegstermine kommen als Ganzes obendrauf, zusammen höchstens 12 Aufgaben. `spread` verteilt sie, sodass zu einem Skill möglichst nie zwei Aufgaben direkt aufeinander folgen. Skills im Einstieg gelten nicht als Fundament, nicht als Füllaufgabe und schalten noch keine Folgeskills frei. Die Startseite plant schon beim Anzeigen und nennt die wirkliche Zahl.
- **„Kann ich schon“** (`checkItems`, `reason: 'check'`): zwei Aufgaben auf Stufe 3; beide geschafft ⇒ `applyPlacement` und aufgenommen. Angeboten im Vorschlag, nach dem Ausprobieren und bei Skills im Einstieg (`ui/home/EntryCard.tsx`).
- **Nacharbeit** (`core/learning/miss.ts`, `app/services/misses.ts`): Aus jedem misslungenen Versuch entsteht eine `MissNote` (eigene Zeile, richtige nächste Zeile aus der Regel-Strategie, Gesetz, Lösungsweg; bei Auswahl, Tabelle, Bug-Hunt, Blitz und Lücke passend dazu). Zweiter Versuch am Sitzungsende (`reason: 'retry'`, höchstens 3, nicht in Etappen der Stadt), Rückblick (`ui/session/ReviewList.tsx`), Fehlerheft (`ui/dashboard/MistakeBook.tsx`). Die Notiz steht am Versuch (`AttemptRow.miss`) und damit ohne neue Tabelle in jeder Sicherung; `openMisses` leitet das Heft daraus ab.
- **Aufteilung:** `SessionRunner` gibt Kopfzeile, Ende, Themenkarten-Einstieg und Aufgabenansicht an eigene Dateien ab.
- **Prüfung:** `entry.test.ts`, `planner.test.ts`, `entry-flow.test.ts`, `misses.test.ts` (die gezeigte nächste Zeile wird für jeden Aufgabentyp nachgerechnet), im Browser `qa/entry.py`.

### Nachtrag 2.0.0-p22: Fünf Stufen, die wirklich steigen, und mehr Abwechslung

- **Bedeutung der Stufen:** 1 kurzer Weg und kleine Zahlen, 2 eine zweite Schwierigkeit, 3 Normalfall einer Klausur, 4 ungünstige Vorzeichen, Brüche, Sonderfälle, 5 rückwärts denken oder Parameter. Alle Generatoren wurden danach umgebaut. `difficulties` nennt nur Stufen, die sich wirklich unterscheiden. Jeder Skill hat mindestens einen Typ mit Stufe 5 im Schmierblatt, darauf verlässt sich das Risiko in der Rechenstadt.
- **Frage nach einem fehlenden Wert** (`core/learning/generator/ask.ts`): `askCore` baut aus gesuchten Größen, typischen Fehlwerten, zwei Hinweisen und einem Lösungsweg eine Tabellenaufgabe (`TableTask.solution`, `check`). Ein Generator bietet sie über `asks: { 5: … }` an; `factory.ts` nimmt sie im Schmierblatt in 70 % der Fälle, nie bei gezielter Fehlerübung (`focusBug`). `check` ist eine Gleichung, die `verifyAsk` in den Tests mit den Lösungen und mit falschen Werten nachrechnet.
- **Passende Stufe wählen** (`core/learning/level.ts`): `closestLevel` und `pickForLevel` ersetzen sechs Kopien. Zu 75 % kommt ein Typ, der die gewünschte Stufe am besten trifft, sonst irgendeiner des Skills. In der Stadt meldet `CityWorld.offers` die angebotenen Stufen, `riskOption` kündigt nur solche an.
- **Texte** (`core/learning/generator/prose.ts`): Zahlen im Fließtext bekommen in `factory.ts` ein echtes Minus, Klammern nach Rechenzeichen und ein einfaches Komma. Formeln bleiben unberührt.
- **Lösungswege** (`rules/strategy.ts`): Schritte, nach denen die Zeile gleich aussieht, werden nicht mehr angezeigt.
- **Berichtigt:** `clearFractions` lief bei Lösungen wie x = 1/2 im Kreis; `invertFor` und `solveLinearSymbolic` erzeugten Doppelbrüche und negative Nenner; „W = P·t“ und „D = …“ galten als Mengenangabe, obwohl W oder D in der Aufgabe vorkommt (`looksLikeSet` kennt jetzt die Variablen); die Scheitelpunktform mit Brüchen wurde nicht als fertig erkannt; Bruch- und Potenztastatur haben ein Dezimalkomma. Neue Regeln: `eq/isolate-abs`, `eq/factor-squares`, `st/drop-ones`. Neuer Typ: `pr.root-value`.
- **Kurze Wege im Bug-Hunt:** Auf Stufe 1 und 2 genügen drei Zeilen, sonst sind es mindestens vier.
- **Prüfung:** `modules/levels.test.ts` prüft für jeden Typ, dass benachbarte Stufen sich unterscheiden (höchstens 35 % gleich, mindestens 50 % neu), dass es mindestens 20 verschiedene Aufgaben gibt und dass kein LaTeX im Fließtext steht. Das gilt auch für alle künftigen Typen. Im Browser `qa/levels.py`.

### Nachtrag 2.0.0-p23: Grundrechnen

- **Modul `modules/basics-arithmetic` (Kürzel `gr`):** zehn Skills, 21 Aufgabentypen, 12 Wissenskarten R1–R12, vier Themenkarten, 13 Fehlermuster. Steht in der Kursreihenfolge vorn. Kein Skill eines anderen Bereichs setzt einen davon voraus; bei bestehenden Nutzern landen alle über `reconcileContent` auf „Test“.
- **Aufgaben:** Vorzeichen und Rechenreihenfolge laufen Zeile für Zeile über `GR_RULES` (Vorzeichen, Klammer, Hochzahl, Punkt, Strich). Alles andere fragt mit `askCore` nach Werten. Startterme mit „minus minus“ entstehen als Baum, weil der Parser sie sofort zusammenfasst.
- **Kern:** `toLatex` schreibt Zahl mal negative Zahl mit Malpunkt und lässt bei (−3)·(−6) beide Klammern stehen. Im Bug-Hunt des Moduls steht der Fehler als Rechnung da (`tidyStructure`), nicht nur sein Ergebnis.
- **Rechenstadt:** Viertel „Altstadt“ südlich der Karte (Höhe 546 statt 410), sechs Leitgebäude, drei Bewohner, 13 Nebelwesen, geschenktes Schema „Über ein Prozent“.

### Nachtrag 2.0.0-p24: Sachaufgaben und Verfahrenswahl

- **Kein eigenes Modul:** `modules/applied` liefert zehn Skills, 19 Aufgabentypen, acht Wissenskarten V1–V8, zwei Themenkarten (`eq/word`, `eq/choose`) und acht Fehlermuster. `withApplied(plugin)` hängt sie in `app/registry.ts` an die Module `fr`, `eq`, `pr` und `st`. Die Häuser stehen deshalb in deren Vierteln, eine Themenkarte gilt über Bereichsgrenzen hinweg.
- **Geführte Aufgabe** (`GuideTask` in `core/learning/types.ts`): Fragen vor (`before`) und nach (`after`) dem Rechnen, dazu der eigene Ansatz (`setup`). `kit` nennt den Bereich, dessen Tastatur, Regeln und Fehlermuster beim Rechnen gelten. `ChoiceOption.longer` steht für einen Weg, der auch zum Ziel führt.
- **Ansatz prüfen** (`core/learning/guide/setup.ts`): Eine Unbekannte über `checkEquivalence`, zwei Unbekannte über Einsetzen der Lösung, einzeln und in beliebiger Reihenfolge. Falsche Ansätze werden mit den hinterlegten Denkfehlern verglichen. Ein fertiges Ergebnis ist kein Fehler, sondern ein Hinweis.
- **Situationen** (`applied/word/*`): je Skill zehn, zwei je Stufe. `clear` würfelt neu, wenn ein falscher Ansatz mit den Zahlen zufällig stimmt.
- **Verfahren** (`applied/choose/*`): `chooserGenerators` baut aus Familien (Aufgabe, richtiger Weg, längere und falsche Wege) die Wahl samt Rechenweg. `domain.params.way` merkt sich die Regelstrategie.
- **Aufgabentext ohne Verfahren:** `TaskCore.plain` ersetzt `instruction` ab Stufe 4 und in der Klausur-Simulation.
- **Oberfläche:** `GuidedTask`, `ChoiceStep`, `SetupStep`; gerechnet wird in `LinePad` oder `TableTask` mit gemeinsamem `OutcomeTracker`. Der Zwischenstand liegt neben dem Entwurf (`saveGuide`).
- **Kern:** neue Regel `eq/root-odd` (x³ = c); `nextVisible` überspringt Schritte, die man der Zeile nicht ansieht.


### Nachtrag 2.0.0-p25: Bilder auf den Themenkarten

- **97 Bilder auf 38 Karten**, ein bis drei je Karte. Sie stehen als Daten in `modules/*/sheets/pictures.ts` und werden in `app/pictures.ts` (`illustrated`) beim Registrieren in die Karten gesetzt: Abschnitt plus Suchtext, das Bild folgt auf den ersten Baustein, der den Text enthält. Ein Bild ohne Platz bleibt weg, `misplaced` meldet es im Test.
- **13 Bildarten** (`core/knowledge/picture/types.ts`): Streifen, Fläche, Raster, Kästchen, Waage, Zahlenstrahl, Graph, Baum, Mengenkreise, Einheitskreis, Ablauf, Entscheidungsfragen, Kette/Reserve. Kurzschreibweise in `picture/build.ts`.
- **Prüfung** (`picture/verify.ts`, Teil von `verifySheet`): Flächen sind Breite mal Höhe, die Waage ist im Gleichgewicht, Punkte liegen auf dem Graphen, Äste ergeben zusammen 1, Legenden stimmen mit der Zeichnung überein. `pictures.test.ts` vergleicht zusätzlich jede Zahl im Bild mit dem Text des Abschnitts; neue Zahlen brauchen dort ihre Rechnung.
- **Zeichnen** (`ui/pictures/*`): reines SVG mit den Farben des Themas, keine Bilddateien. `FunctionPlot` kann jetzt Flächen, Hilfslinien und Säulen (`PlotSpec.areas`, `lines`, `bars`, `xStep`, `yStep`, `bareY`).
- **Browser:** `qa/pictures.py` fotografiert alle Bilder bei 360 px in hell und dunkel und meldet Text außerhalb der Zeichnung oder übereinander.

### Nachtrag 2.0.0-p26: Doku und Einführung

- **Dokumentation** (`ui/docs/content.ts`): neue Kapitel „Neu in den letzten Versionen“, „Sachaufgaben und Verfahrenswahl“ und „Themenkarten“, dazu ein Beispiel für die ersten fünf Tage. Zwischenüberschriften (`{ h }`) gliedern lange Kapitel, die Rechenstadt hat sechs Abschnitte.
- **Einführung** (`ui/onboarding/tour.ts`): 18 Bildschirme in der Reihenfolge des Lernens. `kind: 'picture'` zeigt eine Zeichnung aus einer Themenkarte.
- **Gegen Veralten:** `docs.test.ts` vergleicht die genannten Zahlen (Karten, Wesen, Figuren, Fundstücke, Schemata) und alle Labs mit den Daten der App. Bei einer neuen Version kommt eine Zeile in das Kapitel „Neu“.

### Nachtrag 2.0.0-p27: Gesamtprüfung

- **Tastatur** (`ui/keypad/tap-guard.ts`): Tasten reagieren schon beim Berühren. Erscheint danach etwas unter dem Finger (die Frage „Warum durftest du das?“), schluckt `guardTap` den Klick beim Loslassen und 350 ms danach. Nur echte Berührungen zählen, `qa/touch.py` prüft das mit CDP-Touches.
- **Nicht definierte Terme** (`equivalence/expression.ts`): Ein Zahlenterm ohne Wert (Nenner 0, Wurzel aus Negativem) ist falsch, nicht „eingeschränkt richtig“. Die Meldung nennt den Grund.
- **Hochzahlen hinter Funktionen** (`latex-parser.ts`): `\sin(x)^2` ist (sin x)², `\sin x^2` bleibt sin(x²), `^\circ` gehört zum Winkel. Gedruckt wird `(\ln(x))^2`.
- **Tipps** (`rules/strategy.ts`): `readFractions` liest getippte gekürzte Brüche in Termen mit Variablen als eine Zahl, wie im Lösungsweg. Reine Zahlenterme bleiben, dort sind die Brüche die Aufgabe.
- **Genaue Mengen** (`solve/notation.ts`): `withExactPoints` übernimmt ln, Wurzel und Bruch aus der letzten Zeile in L. `solve/rounded.ts` erkennt gerundete Lösungen.
- **Scheinlösungen** (`engine.ts`): Mit `origin` darf wegfallen, was die Ausgangsgleichung nicht erfüllt. `StepEvaluation.remark` ist eine Anmerkung zu einer richtigen Zeile.
- **Runden in Sachaufgaben** (`value-line.ts`): Auf eine Stelle gerundet zählt nicht als Rundung, wenn der Wert endlich ist oder ein bekannter Denkfehler dahintersteckt.
- **Karten:** Jedes Kürzel gibt es nur noch einmal (Betrag BT1–BT3, bedingte Wahrscheinlichkeit BW1–BW5, Tests TE1–TE3, dritte Potenzen KU1/KU2), Skillnamen tragen keine Kürzel mehr. `ModulePlugin.bugLaws` ordnet einem Denkfehler seine Karte zu, wenn sie nicht aus den `pitfalls` folgt.
- **Labs:** `ui/labs/lab-text.ts` schreibt Komma, langes Minus und Hochzahlen. `fixedFormula` blendet das Formelfeld aus, wenn die Regler nicht aus der Formel folgen; `decimals` zeigt Dezimalzahlen.
- **Aufgaben:** `noOnes` und `amount` in `generator/ask.ts` (kein 1x, „1 Stunde“). Aufgaben, bei denen der typische Fehler zufällig stimmt, werden neu gewürfelt.
- **Gegen Rückfälle:** `app/review-p27.test.ts` enthält jeden gefundenen Fall und sucht in allen Aufgabentypen nach Anzeigefehlern. `qa/monkey.py` klickt zufällig durch die App.


### Nachtrag 2.0.0-p28: n-te Wurzel und langes Drücken

- **Langes Drücken** (`ui/keypad/long-press.ts`): `KeySpec.longPress` (Aktion und kleine Beschriftung in der Ecke) wirkt jetzt wirklich. Solche Tasten entscheiden beim Loslassen oder nach 380 ms. Kommt vorher eine andere Taste, zählt die erste sofort, damit die Reihenfolge stimmt. Alle anderen Tasten wirken weiter beim Aufsetzen.
- **Belegung:** Jede √-Taste gibt lang gedrückt die n-te Wurzel, bei Gleichungen liegt sie zusätzlich auf der Seite „ⁿ√ ln“ (∩ liegt dafür auf „L =“). `app/review-p28.test.ts` prüft für jede Gleichung, dass das Werkzeug zum Umkehren (n-te Wurzel, ln, log, Arkusfunktion, Betrag) auf der Tastatur liegt.
- **Lexikon:** Das lange Drücken auf Formeln (`FormulaPressArea`) gilt nicht mehr auf der Tastatur. Dort erklärt „?“.
- **Tipps mit x rechts** (`rules/strategy.ts`): Findet keine Regel etwas, sieht `nextVisible` dieselbe Aussage mit vertauschten Seiten an (`unknownLeft`). Vorher blieb der Tipp bei 1000 = x³ auf Stufe 1 stehen.
- `qa/root.py` tippt die Aufgabe mit echten Berührungen durch.

### Nachtrag 2.0.0-p29: Denkfehler der Grundlagen (Lieferung 1)

- **21 neue Fehlermuster:** `basics-arithmetic/bugs` (Kette von Minus oder Geteilt, Einheiten), `fractions-terms/bugs/named.ts`, `powers-roots/bugs/named.ts`. Jedes hat eine Jagdaufgabe (`traps.ts`, neu auch im Modul `gr`), ein Wesen in `core/city/bestiary.ts` und eine Karte (`bugLaws`).
- **24 : 6 : 2:** `nested-fraction-flip` überspringt Ketten ganzer Zahlen, dafür gibt es `gr/right-to-left`.
- **Einheiten:** Fehlwerte in `unitGen`, `prefixGen` und `speedGen` tragen ihr eigenes Muster statt nur einen Text.
- **Fünf Auswahltypen:** `pr.root-or-stay`, `pr.split-exponent`, `pr.log-or-stay`, `pr.root-exists` (`generators/stay.ts`) und `fr.opposite-difference`. Sie machen Fehler möglich, die in den Rechenaufgaben nicht vorkommen.
- **Tafeln:** `ui/knowledge/BasicTables.tsx`. `panelForSkills` klappt sie in Aufgaben passender Skills auf.
- `app/review-p29.test.ts` rechnet die Auswahlzeilen nach.

### Nachtrag 2.0.0-p30: Denkfehler bei Gleichungen und Funktionen (Lieferung 2)

- **14 neue Fehlermuster:** zehn in `equations/bugs/named.ts`, vier in `functions/bugs/extra.ts`. Erweitert wurden `move-without-sign` (auch x-Terme und Formelzeichen, beide Richtungen), `divide-coefficient-wrong` (Formeln), `nested-fraction-flip` und `composition-order`.
- **Aus keiner Lösung wird eine:** Ergibt eine Zeile ohne Lösung plötzlich eine, sucht `engine.ts` erst nach einem Fehlermuster. Findet es keins (Quadrieren), bleibt es bei „nur Folgerung, Probe nötig“.
- **Mengenzeilen:** `bugsInSet` prüft L = … mit denselben Mustern wie eine Zeile (`setAsStatement`). `onlyBrackets` erkennt eine falsche Klammer am Rand, auch bei D. Scheinlösungen bei Logarithmen heißen jetzt so und nicht mehr „Definitionsmenge“.
- **30 Auswahltypen:** `core/learning/generator/which.ts` ist der gemeinsame Baukasten, die Aufgaben stehen je Modul in `generators/steps.ts` oder `stay.ts`. Damit kann jeder Fehler aus `typicalBugs` in mindestens einer Aufgabe des Skills vorkommen. `HUNT_ONLY` enthält nur noch zwei Wesen.
- `app/review-p30.test.ts` rechnet alle Auswahlzeilen nach und prüft, dass jeder typische Fehler im Skill möglich ist.

### Nachtrag 2.0.0-p31: zwölf Rechenschemata und die Seite unter Wissen (Lieferung 3)

- **Neue Dateien:** `scheme-basics.ts` (Dreisatz, Einheiten, Primfaktoren, Rechenbaum), `scheme-formula.ts` (Formel schälen mit eigenem kleinen Leser), `scheme-equations.ts` (Bruch- und Wurzelgleichung), `scheme-graphs.ts` (Umkehrfunktion, Definitionsbereich, Verwandlungen), `scheme-chance.ts` (Erwartungswert, Testrezept). Zusammen sind es 45 Schemata.
- **Auswahlschritte:** `SchemeStep.options` zeigt Antworten zum Antippen, `SchemeInput.options` eine Liste statt eines Eingabefelds. `answerOk` prüft beides. `table` kann jetzt auch die Binomialtafel zu n und p öffnen.
- **Rechenbaum:** Zur Auswahl stehen nur Rechnungen, die das Ergebnis verändern würden. Eine erlaubte andere Reihenfolge wird nie als falsch angeboten.
- **Frei unter Wissen:** `ui/knowledge/SchemesView.tsx` zeigt alle Schemata nach Bereich. Der Kauf im Archiv entscheidet weiterhin nur, ob ein Schema direkt über einer Aufgabe steht. Freies Rechnen unter Wissen ändert den Spielstand nicht.

### Nachtrag 2.0.0-p32: Mitte und Abstand

- Schema `middle`, Wissenskarte `fr/middle-distance` (A9), Abschnitt auf der Themenkarte Faktorisieren.
- `RewriteRule.aid(before)`: eine Regel kann im zweiten Hinweis eine Rechenhilfe mit den Zahlen der Aufgabe mitgeben. Zuerst genutzt von den beiden Vieta-Regeln.

### Nachtrag 2.0.0-p33: Rechenhilfen mit eigenem Haus

- **Sechs Skills, 13 Aufgabentypen:** `fr.fraction-compare`, `fr.factor-middle`, `fr.factor-leading` (`fractions-terms/generators/tricks.ts`), `pr.pythagoras` (`generators/triples.ts`), `gr.quick-times`, `gr.mean` (`basics-arithmetic/generators/tricks.ts`). Sie starten wie alle neuen Skills auf „Test“ und sind in der Stadt sofort baubar.
- **Zahl vor x²:** `rules/leading.ts` mit `fr/split-middle` (samt Rechenhilfe im zweiten Hinweis) und `fr/factor-pairs`. `fr/fully-factored` erkennt jetzt auch einen unzerlegten Faktor mit Zahl vor x².
- **Schemata:** `scheme-tricks.ts` (Kreuzvergleich, Mitte aufteilen, Mittelwert-Wippe), zusammen 49.
- **Karten:** A10 bis A15, alle als Identität geprüft. `app/review-p33.test.ts` rechnet jede Aufgabe unabhängig nach.
- **Wahr oder falsch:** `core/knowledge/claim-context.ts` liefert zu Aussagen, die nur in einer bestimmten Lage gelten, einen Satz dazu (Gesetze-Training, Minispiel, Wissenskarte, Mini-Lektion). Karte und Fehler haben immer beide eine Situation oder keiner.

### Nachtrag 2.0.0-p34: Schild für Rechenhilfen

- `SkillNode.trick` kennzeichnet sieben Rechenhilfen. `PlotArt` zeichnet dafür goldenen Boden und ein Schild (`TrickSign`), unabhängig von Zeitalter, Stufe, Wand und Dach.

### Nachtrag 2.0.0-p35: So geht es weiter

- `TaskCore.next` (oder `GeneratorSpec.next` für einen ganzen Aufgabentyp) sagt nach dem Lösen, was das Ergebnis bringt. `ui/scratchpad/NextUse.tsx` zeigt es in Tabelle, Auswahl und Schmierblatt, `Scheme.useOf` im Rechenschema. Pflicht für alle Skills mit `trick`, geprüft in `review-p33`.

### Nachtrag 2.0.0-p36: „So geht es weiter“ für alle Aufgabentypen

- Texte je Modul in `modules/*/next.ts`, Schlüssel ist der hintere Teil der Aufgabentyp-Kennung. `GeneratorEnv.next` reicht sie an `defineGenerator`; ein Text der Aufgabe (`TaskCore.next`) geht vor.
- Statt Text ist eine Funktion erlaubt. `quadraticNext` (`core/learning/generator/next.ts`) baut aus der Startzeile Produktform, Scheitelstelle und Vieta-Kontrolle, wenn die Nullstellen ganz sind.
- Geführte Aufgaben zeigen den Kasten erst nach der letzten Frage, Einstufung und Prüfungen gar nicht.
- `review-p33.test.ts` verlangt für jeden Schmierblatt-Typ einen Text. Neue Typen brauchen also immer einen Eintrag.

### Nachtrag 2.0.0-p37: Folgen und Reihen (Lieferung 5)

- **Modul `modules/sequences` (Kürzel `sq`):** zehn Skills, 24 Aufgabentypen, 15 Wissenskarten FR1–FR15, vier Themenkarten, 12 Fehlermuster mit je einer Jagdaufgabe, Lab `sq.ball`. Es gibt keine Umformungsregeln: Gerechnet wird mit Werten (`askCore`) und Auswahl (`choiceCore`), die Fehlermuster hängen an typischen Fehlwerten (`wrong`, `bug`), `mutate` liefert nichts.
- Kein alter Skill hängt von `sq` ab. Steht in der Kursreihenfolge hinter den Funktionen.
- **Terrassenviertel:** `DISTRICTS`, `TERRACES` in `landmarks.ts`, drei Bewohner, Schemata in `core/city/scheme-series.ts` (`climb` ist geschenkt). Auf der Karte liegen Viertel mit y ≥ 400 vor der Mauer; Altstadt und Terrassenviertel teilen sich diese Reihe.

### Nachtrag 2.0.0-p38: Ableiten (Lieferung 6)

- **Ableitungsstrich:** `UnaryOp` kennt `Derive(u)` = (u)'. `core/math/derive.ts` rechnet ihn aus. Zum Prüfen ersetzt `expandFunctions` jeden Strich durch die fertige Ableitung, danach vergleicht die App zwei gewöhnliche Terme. So zählt auch eine halb abgeleitete Zeile. `f'(x)=` und `y'=` vor einer Zeile werden überlesen, wenn die Aufgabe einen Strich enthält.
- **Modul `modules/derivatives` (Kürzel `df`):** zehn Skills, 25 Aufgabentypen, 14 Wissenskarten AB1–AB14, vier Themenkarten, 16 Fehlermuster mit je einer Jagdaufgabe, Lab `df.secant`. Lieferung 7 baut in demselben Bereich weiter.
- **Rechenweg:** `rules/index.ts` hat drei Reihenfolgen: `DF_STRATEGY` (Grundregeln einzeln), `DF_ADVANCED` (Polynome in einem Zug), `DF_HIGHER` (räumt vor der zweiten Ableitung auf). Die Aufräumregeln greifen nur bei höchstens einer Variablen.
- **Fehlermuster:** Regel-Fehler sind falsche Ableitungsregeln (`DeriveHook`). Der ganze Strich wird mit genau einer falschen Regel ausgerechnet, so fällt der Fehler auch auf, wenn jemand mehrere Schritte zusammenfasst.
- **Bergviertel:** `PEAKS` in `landmarks.ts`, Schemata in `core/city/scheme-derive.ts` (`slope-table` ist geschenkt). Die Karte ist dafür nach unten gewachsen. Die Viertelansicht hat oben mehr Platz, damit hohe Leitgebäude nicht abgeschnitten werden.

### Nachtrag 2.0.0-p39: Kurven untersuchen (Lieferung 7)

- **Ordner `modules/derivatives/curves`:** neun Skills (`extrema` bis `smooth`), 21 Aufgabentypen in `shape.ts`, `study.ts` und `approx.ts`, Karten AB15–AB25, 11 Fehlermuster mit je einer Jagdaufgabe, Texte und Lexikon. Das Modul `df` hängt sie an seine eigenen Listen an, es bleibt ein Bereich und ein Viertel.
- **Antworten als Werte oder Auswahl:** Gleichungen wie f′ = 0 löst der Bereich Gleichungen schon Zeile für Zeile. Hier geht es darum, was die Lösungen bedeuten. Die Fehlermuster haben deshalb keine Umformungszeilen (`mutate` leer), sie hängen an falschen Werten und Antworten.
- **`curves.test.ts`** rechnet die Antworten unabhängig nach: numerisch ableiten, abtasten, mit den Nachbarn vergleichen.
- **Graphen zuordnen:** `trio` mischt Farben und setzt die Namen als Punkte an Stellen, an denen die Kurve allein liegt. Beschriftungen von Kurven (`label`) zeichnet der Plotter nicht.
- **Lab `df.taylor`** und Schemata in `core/city/scheme-curves.ts`.
- **Jagd:** `exerciseForItem` würfelt bis zu 120-mal, bis der gesuchte Fehler in der Aufgabe möglich ist (seit p38).

### Nachtrag 2.0.0-p40: Integrieren (Lieferung 8)

- **Integrale als Rechenzeichen:** `Integral(w, v)`, `DefInt(w, v, a, b)` und `EvalAt(F, v, a, b)` in `core/math/integrate.ts`, dort auch `antiderivative` (mit Haken für Fehlermuster) und die Quadratur zum Vergleichen. Die Integrationsvariable ist gebunden: `variables` und `substitute` lassen sie bei Grenzen in Ruhe. Lesen (`\\int`, Grenzen, `dx`, `[F]_a^b`) und Schreiben liegen in Parser und `latex.ts`.
- **Gleich bis auf + C:** Aufgaben tragen `domain.upTo: 'x'`. `comparable` ersetzt dann jede Zeile durch ihre Ableitung, aus ∫ w dv wird wieder w · v′. So zählt jede halb fertige Zeile. Bei Substitution steht `domain.sub = { name: 'u', by: g(x) }` dabei, dann gelten auch Zeilen mit u und du. Die Probe im Schmierblatt vergleicht die Ableitungen (`derived`).
- **Modul `modules/integrals` (Kürzel `it`):** 13 Skills, 29 Aufgabentypen, 17 Wissenskarten IR1–IR17, sieben Themenkarten, 20 Fehlermuster mit je einer Jagdaufgabe, Lab `it.strips`. Zielformen `it/antiderivative` (kein ∫, kein u, mit Konstante) und `it/value`.
- **Aufräumen:** `rules/neat.ts` zerlegt einen Summanden in Zahl und Potenzen (`factorsOf`) und baut ihn wieder zusammen. Substitution und Fehlermuster benutzen dieselbe Zerlegung.
- **Themenkarten:** `verify-sheet` prüft Zeilen mit ∫ ohne Grenzen bis auf + C. Zeilen, die zwischen x und u wechseln, tragen `→` und werden nicht geprüft.
- **Plotter:** Säulen dürfen schmal und negativ sein (`w`), Flächen dürfen bis zu einer zweiten Kurve reichen (`against`).
- **Wasserviertel:** `WATERS` in `landmarks.ts`, Schemata in `core/city/scheme-integrate.ts` (`meter-reading` ist geschenkt). Das Bergviertel ist auf der Karte nach links gerückt, rechts daneben liegt das Wasserviertel.
- **`integrals.test.ts`** rechnet alle Antworten mit der Mittelpunktsregel und mit Differenzenquotienten nach.

### Nachtrag 2.0.0-p41: Rechner (Bedienung des fx-87DE X)

- **`core/calculator`** ist eigenständig: `exact.ts` (Dezimalwert plus exakte Form q₁ + q₂√n oder q·π), `evaluate.ts` (Eingabezeile aus MathLive in der Rangfolge des Geräts, weggelassenes Mal vor ÷), `display.ts` (exakt, dezimal mit zehn Stellen, gemischt, ENG, Grad-Minuten-Sekunden, Primfaktoren). Der Parser der Aufgaben wird bewusst nicht benutzt, weil dort andere Regeln gelten.
- **`ui/calculator/keys.ts`** beschreibt die Tasten mit SHIFT- und ALPHA-Belegung, `CalculatorScreen.tsx` den Ablauf. Was fehlt, ist als `later` eingetragen und meldet sich beim Drücken. Das Aussehen ist das der App, nicht das des Geräts.
- Geöffnet wird er als Overlay (`nav.openCalculator`): Hauptmenü, Rechnerweg nach dem Lösen, Klausur-Simulation. Im Schmierblatt vor dem Lösen gibt es ihn nicht.
- Speicher und Einstellungen liegen in `localStorage` (`app/services/calc-memory.ts`). `qa/calc.py` drückt echte Tastenfolgen und vergleicht die Anzeige.

### Nachtrag 2.0.0-p42: Rechenhilfe am Jahrmarkt

- `core/city/fair-help.ts` baut zu jeder Bude die Schritte (`fairSteps`), Zähltipps (`hitTip`), die Zusammenfassung ohne Urteil (`fairSummary`) und die passende Themenkarte. Gerechnet wird mit Häufigkeiten: so viele Runden wie gleich wahrscheinliche Ergebnisse. Neue Gewinnarten brauchen einen Eintrag in `HITS`, ein Test prüft das.

### Nachtrag 2.0.0-p43: Differenzialgleichungen 1. Ordnung (Lieferung 9)

- **Vergleich über das Richtungsfeld (`core/math/ode.ts`):** Aufgaben tragen `domain.ode = { rhs, at?, vary? }`. Jede Zeile legt an jedem Punkt eine Steigung fest: Mit y′ wird danach aufgelöst, sonst wird F(x, y) = 0 entlang der Kurve abgeleitet, C oder der unbestimmte Teil eines Integrals wird vorher passend zum Punkt gewählt. `compareOde` vergleicht die Steigungen, bei einzelnen Kurven auf der Kurve, bei Zeilen nur mit C die Zahl. `checkEquivalence` zweigt am Anfang dorthin ab. Damit funktionieren eigene Wege, Fehlersuche und Fehlerjagd ohne Sonderfälle.
- **Schreibweisen:** `plainDifferentials` im Parser macht aus dy/dx ein y′ und aus „1/y dy = x dx“ die Zeile mit Integralen. `odeText` ersetzt C(x) und C′(x) durch y · Faktor. `y_h` und `y_p` sind eigene Zeilen.
- **Modul `modules/odes` (Kürzel `dg`):** 8 Skills, 17 Aufgabentypen und 14 Jagdaufgaben, 10 Wissenskarten DE1–DE10, vier Themenkarten, 14 Fehlermuster, Lab `dg.field`. Zielformen `dg/general` (mit C) und `dg/particular` (ohne C). Der Lösungsweg entsteht aus echten Regeln, die Strategie kennt über `domain.ode` die allgemeine Lösung für Anfangswert und Störansatz.
- **Probe:** `probe` liefert bei `domain.ode` verlangte und tatsächliche Steigung an zwei Punkten (`field`).
- **Themenkarten:** Kommt in Rechenzeilen y′, T′, v′ … vor, prüft `verify-sheet` sie als Lösungsweg. „→ y(0)=5“ legt den Anfangswert fest.
- **Plotter:** `PlotSpec.field` zeichnet ein Richtungsfeld.
- **Gartenviertel:** `GARDENS` in `landmarks.ts`, Schemata in `core/city/scheme-odes.ts` (`half-the-gap` ist geschenkt). Die Karte ist um eine Reihe länger.
- **`odes.test.ts`** rechnet alle Aufgaben mit Runge-Kutta nach.

### Nachtrag 2.0.0-p44: Freies Schmierblatt

- **`app/services/notes.ts`** speichert je Aufgabe ein Blatt (`localStorage`, die 30 neuesten) und prüft auf Wunsch mit `checkNotes`. Das Ergebnis geht nirgends in die Auswertung ein.
- **Bezug:** `contextOf` nimmt den Ausgangsterm nur, wenn er in der Aufgabe steht (`startShown`). Bei Tabellen, Auswahl und eigenem Ansatz bleiben die Formeln aus dem Aufgabentext, sonst würde das Blatt die Lösung verraten. Rechenschemata: die Form mit den eingetragenen Zahlen (`schemeContext`).
- **Reihenfolge der Prüfung:** Zahlenrechnung, Vieta mit zwei eigenen Buchstaben, Wert eines Buchstabens (Probe, Paar, pq-Formel), bekannte Werte einsetzen, Vergleich mit Aufgabe und früheren Zeilen (`checkEquivalence`, `detectBugs`). Rot nur, was sicher falsch ist, eine fremde Nebenrechnung ist höchstens gelb.
- **`notes.test.ts`** schickt die Lösungswege aller Bereiche hindurch (keine Zeile darf rot sein) und die Fehlersuch-Aufgaben (keine falsche Zeile darf grün sein).
- **Oberfläche:** `ui/notes`, geöffnet als Overlay über `nav.openNotes`. `TaskBox` zeigt nur, was auch in der Aufgabe steht. `qa/notes.py` bedient alles im Browser.

### Nachtrag 2.0.0-p45: Kontrollen, Trick-Blick, eigenes Wissen

- **Acht Skills mit `trick: true`:** `gr.nines`, `gr.plausible`, `gr.unit-check` (`generators/checks.ts`), `eq.sum-zero`, `fn.root-ladder`, `it.odd-zero` und zweimal `trick-spot` (`fr`, `it`). Karten A16–A19, zwei Fehlermuster (`gr/unit-mismatch`, `gr/implausible`).
- **Einheiten:** `QUANTITIES` trägt die Hochzahlen von m, kg und s, `dimOf` rechnet sie für eine Formel aus. Der Test streckt stattdessen die Zahlenwerte und prüft so unabhängig davon.
- **Trick-Blick (`modules/applied/spot.ts`):** Jeder Trick hat Zeichen, Aufgabenwürfel und `clash`. Tricks, die auf dieselbe Aufgabe passen könnten, stehen nie zusammen zur Wahl.
- **Persönliches (`app/services/personal.ts`):** `settings.lawNotes` und `settings.pins`, damit in jeder Sicherung. Beim Zusammenführen werden sie vereinigt. Der Merkzettel druckt über ein eigenes Element am Ende von `body` (`.print-only`).
- **Vorwarnung (`warningFor`):** zwei gleiche Fehlerereignisse in 14 Tagen beim selben Skill, Ende nach drei glatten Aufgaben. Nur bei Aufgaben, die man selbst rechnet.
- **Zeile übernehmen (`ui/notes/target.ts`):** Das sichtbare Eingabefeld der Aufgabe meldet sich an, das Schmierblatt schreibt hinein.
- **`review-p45.test.ts`** rechnet alles unabhängig nach, `qa/personal.py` bedient die Hilfen im Browser.

### Nachtrag 2.0.0-p46: Komplexe Zahlen und Schwingungen (Lieferung 10)

- **Rechnen mit i (`core/math/complex.ts`):** `domain.complex` sagt, dass i die imaginäre Einheit ist. `checkEquivalence` zweigt dann zu `compareComplex` ab: Terme gelten als gleich, wenn ihr Wert gleich ist, Gleichungen, wenn sie dieselben Lösungen haben. Die Lösungen liefert das Durand-Kerner-Verfahren, doppelte zählen einmal. Ohne `domain.complex` bleibt i ein gewöhnlicher Buchstabe.
- **Modul `modules/complex` (Kürzel `cx`):** 12 Skills, 29 Aufgabentypen, 16 Jagdaufgaben, 12 Wissenskarten CX1–CX12, fünf Themenkarten, 16 Fehlermuster, Lab `cx.pointer`. Zeile für Zeile gelöst werden Rechnen, Teilen und quadratische Gleichungen, alles andere sind Werte und Auswahl. Zielformen `cx/cartesian` und `cx/solutions`.
- **Regeln:** Ein Term wird als Polynom in i behandelt, erst ausmultipliziert, dann wird i² ersetzt. Der gewöhnliche Vereinfacher weiß nichts von i² = −1, darum gelten in diesem Bereich nur die eigenen Regeln.
- **Schwingungen:** y″ kommt nur im Aufgabentext vor. `complex.test.ts` setzt jede Lösung mit Differenzenquotienten in die Gleichung ein.
- **Probe und Schmierblatt:** `complexProbe` setzt komplexe Lösungen ein, `complexNote` prüft Zeilen mit i auf dem freien Blatt. Die Zahlengerade neben Gleichungen entfällt.
- **Themenkarten:** Bei Karten von `cx` rechnet `verify-sheet` alle Zeilen komplex. `sheet-answer` versteht Antworten wie 5 + i.
- **Funkviertel:** `SIGNALS` in `landmarks.ts`, Schemata in `core/city/scheme-complex.ts` (`four-little-products` ist geschenkt), drei Bewohner. Das Gartenviertel ist auf der Karte nach links gerückt.

### Nachtrag 2.0.0-p47: Numerik (Lieferung 11)

- **Modul `modules/numerics` (Kürzel `nu`):** 10 Skills, 29 Aufgabentypen, 21 Jagdaufgaben, 13 Wissenskarten NU1–NU13, fünf Themenkarten, 21 Fehlermuster, Lab `nu.best-line`. Alle Aufgaben sind Werte oder Auswahl, darum gibt es keine eigenen Umformungsregeln und keine Zielform.
- **Glatte Zahlen:** `until` in `generators/common.ts` würfelt, bis die Aufgabe gute Zahlen hat. Bei drei gleich weit entfernten x-Werten ist die Steigung der Ausgleichsgeraden immer die der Endpunkte, deshalb liegen sie dort ungleich.
- **`numerics.test.ts`** liest jede Aufgabe aus ihrem Text und rechnet mit anderen Verfahren nach: Lagrange statt Newton, kleinste Quadrate durch Verschieben, Euler, Heun und Runge-Kutta über eine gemeinsame Butcher-Tabelle. Dazu die Ordnungen 1, 2 und 4.
- **Bilder:** Punkte neben der Kurve sind in Plots erlaubt, wenn eine Hilfslinie bei ihnen beginnt oder endet.
- **Klangviertel:** `SOUNDS` in `landmarks.ts`, Schemata in `core/city/scheme-numerics.ts` (`how-far-off` ist geschenkt), drei Bewohner. Die Karte hat eine siebte Reihe. Laplace und Fourier ziehen später ins selbe Viertel.

### Nachtrag 2.0.0-p48: Laplace und Fourier (Lieferung 12)

- **Kein neuer Bereich:** `modules/transforms` liefert 9 Skills, 27 Aufgabentypen, 20 Fehlermuster samt Jagdaufgaben, 13 Wissenskarten NU14–NU26, sechs Regeln und fünf Themenkarten. `modules/numerics/index.ts` legt sie mit der Numerik zusammen, alles trägt das Kürzel `nu`. Der Bereich heißt jetzt „Numerik, Laplace und Fourier“.
- **ℒ als Rechenzeichen (`core/math/laplace.ts`):** `Laplace(u)` ist eine Funktion von s, `InvLaplace(U)` eine von t. `comparable` rechnet beide vor dem Vergleich aus, darum darf jede halbfertige Zeile stehen. Hin geht es mit der Tafel (Zahl, tⁿ, e^(at), sin, cos und Produkte), zurück mit Kürzen und Partialbrüchen über rationalen Zahlen, höchstens ein Schwingungspaar. Der Test vergleicht mit dem Integral ∫ f(t)·e^(−st) dt.
- **Fehler in eigenen Zeilen:** exp-sign, constant-kept, factorial, product-laplace, sine-factor und fraction-split werden erkannt, auch über mehrere Schritte.
- **Tastatur:** Eine Aufgabe kann mit einer anderen Seite beginnen (`startPageOf` → `Keypad.startPage`), bei ℒ mit der Seite „ℒ s t“.
- **Tafel:** `LaplaceTable` klappt bei den drei Laplace-Skills auf.
- **Labor `nu.tone-builder`:** `LabModel.sound` liefert Grundfrequenz und Stärken, `LabSound` spielt sie mit WebAudio. Ohne Datei, ohne Internet, aus beim Verlassen.
- **Schemata:** `core/city/scheme-transforms.ts`, elf Stück im Klangviertel.

### Nachtrag 2.0.0-p49: Vektoren und Geometrie (Lieferung 1 und 2)

- **Modul `modules/vectors` (Kürzel `vg`):** 19 Skills, 37 Aufgabentypen, 26 Fehlermuster samt Jagdaufgaben, 21 Wissenskarten VG1–VG21, sieben Themenkarten, Labs `vg.hook` und `vg.space`. Gefragt sind Werte, Vektoren und Auswahl, darum gibt es keine Umformungsregeln.
- **Vektoren eingeben (`core/learning/generator/grid.ts`):** `gridCore` baut ein Raster aus Spalten, jeder Eintrag wird einzeln geprüft. `frame` zeichnet die runde Klammer, `bar` einen Strich vor einer Spalte. Brauchbar auch für Matrizen.
- **Jede gleichwertige Schreibweise (`core/learning/free-form.ts`):** `TableTask.free` fasst Spalten zu einer Gruppe zusammen (`multiple`, `line`, `plane`). `TableTask.tsx` merkt sich die Einträge und prüft erst, wenn die Gruppe voll ist. `freeMistake` erkennt typische Fehler auch dann, wenn die falsche Antwort selbst nur ein Vielfaches ist.
- **Genaue Ausdrücke:** Wo gerundet werden darf, zählt auch √14 statt 3,74.
- **`vectors.test.ts`** liest jede Aufgabe aus ihrem Text und prüft durch Einsetzen: Punkte auf Geraden, Ebenen über die Determinante, Flächen mit Heron, Abstände durch schrittweises Annähern.
- **Kranviertel:** `LIFTS` in `landmarks.ts`, 17 Schemata in `core/city/scheme-vectors.ts` (`third-side` ist geschenkt), drei Bewohner. Das Klangviertel ist auf der Karte nach links gerückt.

### Nachtrag 2.0.0-p50: Matrizen (Lieferung 3 und 4)

- **Modul `modules/matrices` (Kürzel `mx`):** 20 Skills, 49 Aufgabentypen, 26 Fehlermuster samt Jagdaufgaben, 20 Wissenskarten MX1–MX20, neun Themenkarten, Lab `mx.warp`. Gefragt sind Werte, Matrizen und Auswahl, darum gibt es keine Umformungsregeln.
- **Gauß-Blatt (`core/learning/row-work.ts`, `ui/scratchpad/RowSheet.tsx`):** `TableTask.work` legt eine Matrix über die Antwortfelder. `checkRow` sucht zu einer neuen Zeile die Umformung (Σ k·Zeile mit k ≠ 0 für die eigene Zeile) und nennt sie, oder zeigt auf die eine Spalte, in der es nicht passt. Fehler auf dem Blatt zählen nicht. Abhängige Zeilen dürfen verschwinden, unabhängige nicht.
- **Zahlen:** `core/math/matrix.ts` rechnet ohne Zwischenrunden, erst das Ergebnis wird geglättet. Zwischenrunden hat den Rang verfälscht.
- **Felder ohne Köpfe:** `core/learning/cell-name.ts` benennt Felder einer Matrix („Zeile 2, Spalte 3“) für Fehlerheft und Vorleser.
- **Einheitsvektoren:** `FreeForm.unit` lässt das Vorzeichen frei, verlangt aber die Länge.
- **`matrices.test.ts`** liest jede Aufgabe aus dem Text und prüft mit anderen Verfahren: Determinante über alle Vertauschungen, Rang über Teildeterminanten, Definitheit und Singulärwerte durch Abtasten vieler Richtungen. Ein Test folgt nur den Tipps des Gauß-Blatts und muss immer ankommen.
- **Weberviertel:** `LOOMS` in `landmarks.ts`, 18 Schemata in `core/city/scheme-matrices.ts` (`row-on-vector` ist geschenkt), drei Bewohner. Die Karte hat eine achte Reihe.
- **`qa/matrices.py`** bedient alles im Browser, auch das Gauß-Blatt.

### Nachtrag 2.0.0-p51: Lernfeld Grundrechnen und große Zahlen (Lieferung A)

- **Zahlengrößen:** `NumberSize` = klein, groß, Werkstatt. `GeneratorSpec.sized` liefert je Aufgabentyp eine eigene Aufgabe (`modules/basics-arithmetic/generators/sized/{big,shop}.ts`), `ExerciseGenerator.sizes` sagt, was es gibt. Große Aufgaben sind immer Schmierblatt-Aufgaben. `PlannedItem.size` legt die Größe fest, fehlt sie, entscheidet `growItem` (`app/services/field.ts`).
- **Wann groß (`core/learning/field.ts`):** ab Aufgabenstufe 4 jede vierte Aufgabe, nach drei gelungenen im Wechsel mit der Werkstatt, nach zwei misslungenen acht kleine. Einstieg, Prüfungen, Fehlersuche und zweite Versuche bleiben klein. Von Hand gewählte Größen (`pin`) gehen vor.
- **Stand:** `Settings.field` (`FieldProgress`) merkt sich geschaffte Typen, Hilfen und Denkfehler. Geändert wird er nur über `updateField`, `saveSettings` lässt ihn unberührt. Beim Zusammenführen von Sicherungen geht nichts verloren (`mergeField`). Beim ersten Start zählt der alte Fortschritt mit (`seedField`).
- **Schätzen (`generator/estimate.ts`):** drei Größenordnungen im Abstand 10. Trifft eine davon den genauen Wert, entfällt die Frage.
- **Verrechnet (`nearMiss`):** genau eine Ziffer, eine Null oder ein Übertrag daneben, bei mindestens drei geltenden Ziffern. Der erste solche Fehler je Feld zählt nicht. Steht der Wert als Denkfehler in der Aufgabe, gilt er weiter als Denkfehler.
- **Jagdaufgaben:** `TrapSpec.make(rng, big)`, mit `big: true` gibt es die zweite Jagdstufe. 29 neue, alle 25 Denkfehler im Grundrechnen und alle bereichsübergreifenden haben jetzt eine.
- **Riesen:** `GIANTS` in `bestiary.ts`. Sie erscheinen nur, wenn ein Skill große Zahlen kennt, und zählen nicht für die Statue der Altstadt.
- **Lernfeld-Seite:** `ui/dashboard/FieldPage.tsx` über `fieldView` und `fieldRound`. Weitere Bereiche kommen dazu, sobald sie in `FIELDS` und `FIELD_DISTRICTS` stehen.
- **Stadt:** `BuildOrder.size` mit `SIZE_BONUS`, Wappen in `core/city/crest.ts` als Meilensteine (einmal verdient, bleibt es), Denkmal der Riesen.
- **Schemata:** `core/city/scheme-field.ts`, sieben geschenkte für alle Skills, die noch keines hatten. „Beispielzahlen einsetzen“ gibt es jetzt bei jedem Schema.
- **Tests:** `sized.test.ts` rechnet jede Gleichungskette in Lösung, Tipp und Probe nach und prüft, dass jede Hilfe bei ihrem Skill wirklich gebraucht wird. `app/services/field.test.ts` schließt das ganze Lernfeld Schritt für Schritt und prüft Wappen, Große Aufträge und Riesen.

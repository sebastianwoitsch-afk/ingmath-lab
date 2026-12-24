/** „Wofür brauchst du das?“ je Skill. */
export const FR_USES: Readonly<Record<string, string>> = {
  'fr.fraction-reduce': 'Übersetzungsverhältnisse von Getrieben wie 48/36 = 4/3 vereinfachen.',
  'fr.mental-tricks': 'In der Klausur ohne Rechner Zwischenergebnisse schnell und sicher überschlagen.',
  'fr.fraction-multiply': 'Mehrstufige Getriebe: Gesamtübersetzung als Produkt der Einzelübersetzungen.',
  'fr.fraction-add': 'Reihenschaltung von Federn oder Parallelschaltung von Widerständen: 1/k = 1/k₁ + 1/k₂.',
  'fr.nested-fraction': 'Ersatzsteifigkeiten und Ersatzwiderstände als Doppelbruch auflösen.',
  'fr.distribute': 'Momentengleichungen mit Klammern ausmultiplizieren, bevor man nach der Unbekannten auflöst.',
  'fr.binomial': 'Flächenmomente verschobener Querschnitte: (a + b)² taucht im Satz von Steiner auf.',
  'fr.factor-common': 'Gemeinsame Größen ausklammern macht Formeln übersichtlicher und zeigt Abhängigkeiten.',
  'fr.factor-binomial': 'Ringquerschnitte: R² − r² = (R − r)(R + r) vereinfacht Flächen- und Spannungsformeln.',
  'fr.factor-vieta': 'Nullstellen charakteristischer Gleichungen (z. B. bei Schwingungen) schnell ablesen.',
  'fr.rational-reduce': 'Übertragungsfunktionen in der Regelungstechnik kürzen.',
  'fr.rational-add': 'Mehrere Bruchterme einer Formel auf einen Nenner bringen, um sie gleichzusetzen oder zu integrieren.',
  'fr.partial-fractions': 'Integrale gebrochenrationaler Funktionen und Laplace-Rücktransformation in der Regelungstechnik.',
  'fr.partial-fractions-double': 'Dasselbe bei doppelten Polen – typisch für aperiodische Grenzfälle in der Schwingungslehre.',
  'fr.partial-fractions-special': 'Schwingende Systeme haben Nenner wie s² + ω²: Der Ansatz Bs + C liefert Sinus- und Kosinusanteile.',
};

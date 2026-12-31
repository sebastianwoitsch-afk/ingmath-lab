/** „Wofür brauchst du das?“ je Skill. */
export const NU_USES: Readonly<Record<string, string>> = {
  'nu.digits': 'Jedes Programm rechnet mit gerundeten Zahlen. Wer das weiß, wundert sich nicht über 0,30000000000000004.',
  'nu.error': 'Toleranzen auf der Zeichnung, Messprotokolle, Garantiewerte: Ohne Fehlerangabe ist ein Messwert wertlos.',
  'nu.newton-poly': 'Zwischenwerte aus Tabellen, zum Beispiel Stoffwerte bei einer Temperatur, die nicht drinsteht.',
  'nu.spline': 'Schriften, Autokarosserien, Kurvenscheiben und CAD: überall Bögen, die glatt ineinander übergehen.',
  'nu.line-fit': 'Federhärte, Kennlinien, Kalibrierung: eine verlässliche Zahl aus vielen ungenauen Messungen.',
  'nu.curve-fit': 'Abkühlen, Zerfall, Verschleiß: Gesetze aus Messwerten herausfinden, auch wenn sie nicht gerade sind.',
  'nu.num-diff': 'Tempo und Beschleunigung aus Wegmessungen, ohne eine Formel zu kennen.',
  'nu.quadrature': 'Verbrauch, Volumen oder Arbeit aus einer Messreihe. Bei Simulationen das tägliche Brot.',
  'nu.euler-heun': 'Der Einstieg in jede Simulation: Aus einer Änderungsregel wird Schritt für Schritt ein Verlauf.',
  'nu.runge-kutta': 'Das Standardverfahren hinter Fahrdynamik, Raketenbahnen und Matlab-Simulationen.',
};

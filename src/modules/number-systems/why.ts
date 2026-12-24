/** „Warum dieser Schritt?“ je Regel. */
export const NS_WHY: Readonly<Record<string, string>> = {
  'ns/expand': 'Jede Ziffer zählt mit dem Wert ihrer Stelle – die Stellenwerte machen das sichtbar.',
  'ns/power': 'Die Stellenwerte als Zahlen ausrechnen.',
  'ns/multiply': 'Ziffer mal Stellenwert ergibt den Anteil der Stelle.',
  'ns/add': 'Die Anteile aller Stellen addieren ergibt die Zahl im Zehnersystem.',
  'ns/decompose': 'Die größten passenden Potenzen der Zielbasis abziehen – so entstehen die Ziffern.',
  'ns/fill': 'Jede Stelle braucht eine Ziffer – nicht benutzte Potenzen bekommen eine 0.',
  'ns/collect': 'Die Ziffern vor den Potenzen von links nach rechts lesen.',
  'ns/model': 'Den passenden Ansatz (z. B. Zweierkomplement) einsetzen.',
  'ns/add-based': 'Stelle für Stelle von rechts: Bei 1 + 1 bleibt 0 stehen, die 1 wandert nach links.',
};

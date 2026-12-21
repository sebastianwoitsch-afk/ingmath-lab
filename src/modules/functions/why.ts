/** „Warum dieser Schritt?“ je Regel. */
export const FN_WHY: Readonly<Record<string, string>> = {
  'fn/apply': 'f(a) heißt: überall a statt x einsetzen – mit Klammern, damit Vorzeichen und Potenzen stimmen.',
  'fn/evaluate': 'Nur noch Zahlen: ausrechnen.',
  'fn/vertex-form': 'Ziel ist ein Klammerquadrat: (b/2a)² ergänzen und gleich wieder abziehen, damit der Wert gleich bleibt.',
  'fn/combine': 'Die übrigen Zahlen zusammenfassen – dann steht der Scheitel da.',
  'fn/solve-for-x': 'Für die Umkehrfunktion braucht man x in Abhängigkeit von y.',
  'fn/swap-xy': 'Funktionen schreibt man mit x als Eingabe – deshalb x und y tauschen.',
  'fn/trig-value': 'Tafelwinkel: Den exakten Wert vom Einheitskreis einsetzen statt zu runden.',
  'fn/addition': 'Der Winkel ist kein Tafelwinkel, aber eine Summe von zweien – das Additionstheorem zerlegt ihn.',
  'fn/hyperbolic-def': 'sinh und cosh sind aus e-Funktionen gebaut – so werden sie berechenbar.',
  'fn/exp-ln': 'e und ln sind Umkehrfunktionen – zusammen heben sie sich auf.',
  'fn/fold-products': 'Wurzel mal gleiche Wurzel ergibt eine Zahl – das Produkt wird rational.',
  'fn/fold-sums': 'Die Wurzelterme heben sich gegenseitig auf bzw. fassen sich zu einer Zahl zusammen.',
  'fn/cancel-factor': 'Zähler und Nenner haben den Faktor (x − a) gemeinsam – kürzen zeigt die stetige Fortsetzung.',
  'fn/poly-divide': 'Zählergrad ≥ Nennergrad: Die Division trennt den ganzrationalen Teil ab – er ist die Asymptote.',
};

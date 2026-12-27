/** „Warum dieser Schritt?“ je Regel. */
export const DF_WHY: Readonly<Record<string, string>> = {
  'df/sum': 'Wächst eine Summe, wachsen ihre Teile unabhängig voneinander. Die Steigungen zählst du einfach zusammen.',
  'df/factor': 'Ist alles dreimal so hoch, ist es auch dreimal so steil. Der Faktor geht unverändert mit.',
  'df/as-power': 'Als Potenz geschrieben passt die Potenzregel auch auf Brüche und Wurzeln.',
  'df/power': 'Die Hochzahl kommt als Faktor nach vorn und wird danach um 1 kleiner.',
  'df/elementary': 'Diese Ableitungen stehen fest wie das kleine Einmaleins. Man rechnet sie einmal her und merkt sie sich.',
  'df/product': 'Beide Faktoren ändern sich. Jeder bringt seinen eigenen Zuwachs, während der andere so bleibt.',
  'df/quotient': 'Wird der Zähler größer, wächst der Bruch, wird der Nenner größer, schrumpft er. Daher das Minus.',
  'df/chain': 'Das Innere ändert sich schon um einen Faktor, und das Äußere verstärkt es noch einmal. Faktoren hintereinander werden malgenommen.',
  'df/polynomial': 'Bei einem Teilterm lohnt es sich nicht, jede kleine Regel einzeln aufzuschreiben.',
  'df/numbers': 'Zahlen gehören zusammengerechnet und nach vorn, dann sieht man, was übrig ist.',
  'df/from-power': 'Zurück in die Schreibweise der Aufgabe. Ein Bruch liest sich leichter als eine negative Hochzahl.',
  'df/collect': 'Aufgeräumt siehst du sofort, wo die Ableitung 0 wird.',
  'df/factor-out': 'Ein Produkt ist genau dann 0, wenn ein Faktor 0 ist. Ausgeklammert findest du Nullstellen im Kopf.',
  'df/inside': 'Je einfacher die erste Ableitung dasteht, desto kürzer wird die zweite.',
};

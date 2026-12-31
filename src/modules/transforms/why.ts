/** „Warum dieser Schritt?“ je Regel. */
export const TF_WHY: Readonly<Record<string, string>> = {
  'nu/laplace-sum': 'Zwei Wörter übersetzt du auch einzeln. Bei Plus und Minus stören sie sich nicht. Nur bei einem Produkt geht das nicht.',
  'nu/laplace-look': 'Die Tafel ist ein Wörterbuch: links die Funktion der Zeit, rechts ihr Bild. Zahlen davor wandern einfach mit.',
  'nu/laplace-damp': 'Die e-Funktion verschiebt nur: Überall, wo s stand, steht jetzt s minus a. Bei \\(e^{-2t}\\) also s + 2.',
  'nu/laplace-partial': 'Der große Bruch steht nicht in der Tafel. In kleine Brüche zerlegt steht jeder einzelne drin.',
  'nu/laplace-back': 'Dasselbe Wörterbuch, nur andersherum gelesen. Die Nullstelle des Nenners kommt in die Hochzahl.',
  'nu/laplace-numbers': 'Übersetzt ist schon alles, jetzt werden nur noch die Zahlen zusammengezogen.',
};

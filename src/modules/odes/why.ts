/** „Warum dieser Schritt?“ je Regel. */
export const DG_WHY: Readonly<Record<string, string>> = {
  'dg/isolate': 'Erst wenn y′ allein steht, siehst du, wovon die Steigung abhängt und ob sich trennen lässt.',
  'dg/separate': 'Solange y neben x steht, kannst du nicht integrieren, denn y ändert sich mit x. Getrennt hat jede Seite nur noch ihre eigene Variable.',
  'dg/integrate': 'Links und rechts steht jetzt je ein gewöhnliches Integral. Ein C genügt, zwei Konstanten würdest du sofort zu einer zusammenfassen.',
  'dg/solve': 'Gesucht ist y. Die e-Funktion hebt den ln auf, und aus dem Plus in der Hochzahl wird ein Mal: Deshalb steht C als Faktor davor.',
  'dg/vary': 'Mit dem richtigen Faktor wird die linke Seite zur fertigen Ableitung eines Produkts. Alles mit C ohne Strich hebt sich weg.',
  'dg/undo': 'Integrieren macht das Ableiten rückgängig. Links verschwindet der Strich, rechts kommt das Integral.',
  'dg/integrate-right': 'Rechts steht nur noch x, also ein gewöhnliches Integral. Das + C ist jetzt die echte, feste Konstante.',
  'dg/unwrap': 'Gesucht war y und nicht y mal Faktor. Geteilt wird jeder Summand, auch das C.',
  'dg/insert': 'Alle Kurven der Familie lösen die Gleichung. Der Startpunkt sagt, welche davon deine ist.',
  'dg/constant': 'Jetzt ist C die einzige Unbekannte in einer gewöhnlichen Gleichung.',
  'dg/particular': 'Mit der festen Zahl statt C bleibt genau eine Kurve übrig.',
  'dg/part-homogeneous': 'Ohne Antrieb von außen zeigt sich, was das System von selbst tut. Meist klingt es ab.',
  'dg/part-special': 'Das Störglied zwingt dem System seine eigene Art auf. Deshalb probierst du eine Lösung, die genauso aussieht.',
  'dg/part-sum': 'Weil die Gleichung linear ist, darfst du beide Teile zusammenzählen: Der eine sorgt für die rechte Seite, der andere trägt das C.',
};

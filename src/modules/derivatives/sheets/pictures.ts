/** Bilder zu den Themenkarten Differenzialrechnung. */
import { pic, plot, pt } from '@core/knowledge/picture/build';
import type { PictureMap } from '@core/knowledge/picture/place';

export const DF_PICTURES: PictureMap = {
  'df/rate': [
    pic('average', 'Im Mittel geht es also', 'Die Sekante durch zwei Punkte', plot(['x^2', { f: '4x-3', tone: 'second' }], [-1, 4], [-2, 12], { points: [pt(1, 1, '1 | 1'), pt(3, 9, '3 | 9')] }), 'Die Gerade geht durch beide Punkte. Von 1 bis 3 steigt sie um 8, also 4 je Schritt.'),
    pic('limit', 'Wird', 'Der zweite Punkt rückt heran', plot(['x^2', { f: '4x-3', tone: 'ghost' }, { f: '3x-2', tone: 'third' }, { f: '2x-1', tone: 'second' }], [-1, 4], [-2, 10], { points: [pt(1, 1), pt(3, 9), pt(2, 4)] }), 'Die Gerade kippt um den Punkt bei 1, von Steigung 4 über 3 bis 2. Am Ende berührt sie die Kurve nur noch.'),
  ],
  'df/rules': [
    pic('sum', 'Warum fällt die 7 weg?', 'Gleiche Kurve, nur verschoben', plot(['x^2', { f: 'x^2+7', tone: 'second' }], [-3, 3], [0, 16], { points: [pt(1, 1), pt(1, 8)] }), 'Übereinander liegende Punkte sind gleich steil. Die 7 hebt nur alles an.'),
    pic('table', 'Ein paar Funktionen', 'sin x und seine Ableitung cos x', plot(['\\sin(x)', { f: '\\cos(x)', tone: 'second' }], [0, 6.3], [-1.5, 1.5], { piAxis: true }), 'Wo der Sinus oben oder unten umkehrt, geht der Kosinus gerade durch 0. Wo der Sinus fällt, ist der Kosinus negativ.'),
  ],
  'df/product-chain': [
    pic('idea', 'Das musst du schon können', 'Das Beet wächst um zwei Streifen', { kind: 'area', cols: [['4', 4], ['1', 1]], rows: [['3', 3], ['2', 2]], cells: [[['12', 'off'], ['3', 'a']], [['8', 'b'], ['2', 'gap']]], check: true }, 'Rechts 1 mal 3, unten 4 mal 2. Das Eckstück mit 2 fällt bei winzigen Änderungen nicht mehr ins Gewicht.'),
    pic('chain', 'Außen ableiten', 'Faktoren hintereinander', { kind: 'flow', nodes: ['x', '3x + 1', '(3x + 1)⁵'], go: ['mal 3', 'hoch 5'] }, 'Jede Schicht bringt ihren eigenen Faktor mit. Am Ende werden alle malgenommen.'),
    pic('combined', 'Zwei Striche heißen', 'x · e⁻ˣ mit seiner Ableitung', plot(['x\\cdot e^{-x}', { f: '(1-x)\\cdot e^{-x}', tone: 'second' }], [0, 6], [-0.4, 1.1], { points: [pt(1, 0.3679), pt(1, 0)] }), 'Bei 1 ist die Kurve am höchsten, und genau dort ist ihre Ableitung 0.'),
  ],
  'df/tangent': [
    pic('tangent', 'Für b gehst du', 'Tangente an x² bei 3', plot(['x^2', { f: '6x-9', tone: 'second' }], [-1, 5], [-10, 16], { points: [pt(3, 9, '3 | 9'), pt(0, -9, 'b = −9')] }), 'Sie berührt die Kurve bei 3 und schneidet die y-Achse bei −9.'),
    pic('hospital', 'Nah bei 0', 'sin x und seine Tangente bei 0', plot(['\\sin(x)', { f: 'x', tone: 'second' }], [-2, 2], [-2, 2], { points: [pt(0, 0)] }), 'Ganz nah bei 0 sind beide nicht zu unterscheiden. Darum ist der Bruch dort 1.'),
  ],
  'df/extrema': [
    pic('extrema', 'Aus der Tabelle siehst du', 'Gipfel und Tal von x³ − 3x', plot(['x^3-3x'], [-3, 3], [-4, 4], { points: [pt(-1, 2, '−1 | 2'), pt(1, -2, '1 | −2')], lines: [{ from: [-1.8, 2], to: [-0.2, 2], dashed: true }, { from: [0.2, -2], to: [1.8, -2], dashed: true }] }), 'An beiden Punkten ist die Tangente waagerecht. Links ist die Kurve dort eine Kuppe, rechts eine Schale.'),
    pic('curvature', 'ist 0 bei', 'Der Wendepunkt von x³ − 6x²', plot(['x^3-6x^2'], [-2, 6.5], [-36, 8], { points: [pt(2, -16, '2 | −16')] }), 'Links vom Punkt fährst du eine Rechtskurve, danach eine Linkskurve. Genau dort geht es am steilsten bergab.'),
  ],
  'df/curve': [
    pic('match', 'Was f macht', 'Eine Funktion und ihre Ableitung', plot([{ f: 'x^3-3x', label: 'f' }, { f: '3x^2-3', tone: 'second', label: 'f′' }], [-3, 3], [-4, 4], { points: [pt(-1, 2), pt(1, -2), pt(-1, 0), pt(1, 0)] }), 'Blau ist f, violett ist f′. Unter jedem Gipfel und über jedem Tal von f schneidet f′ die x-Achse.'),
    pic('study', 'Das ist bei ungefähr 0,82', 'So sieht x⁴ − 4x² aus', plot(['x^4-4x^2'], [-3, 3], [-5, 5], { points: [pt(-2, 0), pt(0, 0), pt(2, 0), pt(-1.4142, -4), pt(1.4142, -4)] }), 'Drei Nullstellen, zwei Täler, dazwischen ein kleiner Gipfel. Links und rechts sind Spiegelbilder.'),
  ],
  'df/optimize': [
    pic('optimize', 'Dann ist', 'Die Fläche hängt von x ab', plot(['20x-2x^2'], [0, 10], [0, 60], { points: [pt(5, 50, '5 | 50')] }), 'Zu schmal oder zu breit: Beides bringt wenig. Ganz oben ist die Kurve waagerecht.'),
    pic('fit', 'Die Parabel heißt', 'Die Parabel aus dem Steckbrief', plot(['-x^2+4'], [-3, 3], [-2, 5], { points: [pt(0, 4, '0 | 4'), pt(2, 0, '2')] }), 'Zwei Eigenschaften waren gegeben: der Hochpunkt und die Nullstelle.'),
  ],
  'df/taylor': [
    pic('build', 'Allgemein, für jede', 'cos x und seine Taylorpolynome', plot(['\\cos(x)', { f: '1-\\frac{x^2}{2}', tone: 'second', label: 'Grad 2' }, { f: '1-\\frac{x^2}{2}+\\frac{x^4}{24}', tone: 'third', label: 'Grad 4' }], [-4, 4], [-2, 2], { points: [pt(0, 1)] }), 'Blau ist cos x. Grad 2 (violett) passt bis ungefähr 1, Grad 4 (orange) schon bis ungefähr 2. Danach laufen beide davon.'),
    pic('error', 'Beispiel', 'sin x und die Gerade y = x', plot(['\\sin(x)', { f: 'x', tone: 'second' }], [-2, 2], [-2, 2], { points: [pt(0, 0)] }), 'Blau ist sin x, violett die Gerade. In der Nähe von 0 liegen beide aufeinander. Weiter außen wächst der Abstand mit der dritten Potenz.'),
  ],
  'df/smooth': [
    pic('abs', 'Rechts 1, links', 'Der Betrag von x', plot(['|x|'], [-3, 3], [-1, 3], { points: [pt(0, 0)] }), 'Kein Sprung, aber eine Ecke. An der Ecke gibt es keine Tangente.'),
    pic('join', 'Die Gerade heißt', 'Glatt weiter als Gerade', plot([{ f: 'x^2+1', to: 3 }, { f: '6x-8', tone: 'second', from: 3 }], [0, 5], [0, 20], { points: [pt(3, 10, '3 | 10')] }), 'Bei 3 haben beide Stücke die Höhe 10 und die Steigung 6. Die Gerade ist die Tangente.'),
  ],
};

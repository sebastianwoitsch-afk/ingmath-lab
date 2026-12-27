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
};

/** Bilder zu den Themenkarten Numerik. */
import { pic, plot, pt } from '@core/knowledge/picture/build';
import type { PictureMap } from '@core/knowledge/picture/place';

const FOUR = [pt(1, 2), pt(2, 4), pt(3, 3), pt(4, 5)];
export const NU_PICTURES: PictureMap = {
  'nu/exact': [
    pic('digits', 'Der Rest ist', 'Woraus ein Zehntel besteht', { kind: 'cells', wide: true, rows: [{ label: 'Stelle', cells: ['1/2', '1/4', '1/8', '1/16', '1/32'], plain: true }, { label: '0,1', cells: ['0', '0', '0', '1', '1'], tone: 'a' }] }, 'An den ersten fünf Stellen stehen drei Nullen und zwei Einsen. Dann bleibt ein Rest, und das Muster wiederholt sich immer weiter.'),
    pic('error', 'Ein Bolzen soll', 'Erst abziehen, dann vergleichen', { kind: 'flow', nodes: ['49,8; 50', '0,2 mm', '0,4 %'], go: ['abziehen', 'durch 50'] }, 'Erst der absolute Fehler, dann der relative.'),
  ],
  'nu/through': [
    pic('newton', 'Bei \\(x=1{,}5\\)', 'Eine Parabel durch drei Messpunkte', plot(['x^2+x+1'], [-1, 3], [0, 10], { points: [pt(0, 1, '1'), pt(1, 3, '3'), pt(2, 7, '7')] }), 'Die Kurve trifft jeden Punkt genau. Dazwischen liest du ab.'),
    pic('spline', '**b** ist die Steigung', 'Mit Knick und ohne', plot([{ f: 'x^2', from: 0, to: 1 }, { f: '1+2(x-1)+(x-1)^2', from: 1, to: 2.2, tone: 'second' }, { f: '1-(x-1)', from: 1, to: 2, tone: 'third', dashed: true }], [0, 2.5], [0, 5], { points: [pt(1, 1, 'Naht')] }), 'Die gestrichelte Linie beginnt auf gleicher Höhe, aber mit anderer Steigung. Das ist der Knick.'),
  ],
  'nu/fit': [
    pic('line', 'Die beste Gerade heißt', 'Sie trifft keinen Punkt genau', plot(['0.8x+1.5'], [0, 5], [0, 6], { points: FOUR, lines: [{ from: [1, 2], to: [1, 2.3], dashed: true }, { from: [2, 4], to: [2, 3.1], dashed: true }, { from: [3, 3], to: [3, 3.9], dashed: true }, { from: [4, 5], to: [4, 4.7], dashed: true }] }), 'Die gestrichelten Abstände werden quadriert und zusammengezählt. Keine andere Gerade kommt auf weniger.'),
    pic('curve', 'Danach machst du genau dasselbe', 'So gehst du vor', { kind: 'flow', nodes: ['x und y', 'x und ln y', 'Gerade', 'a und b'], go: ['ln', 'ausgleichen', 'e hoch'] }, 'Der Logarithmus macht den Bogen gerade, am Ende rechnest du zurück.'),
  ],
  'nu/area': [
    pic('diff', 'Wir prüfen es an einer Funktion', 'Von Nachbar zu Nachbar', plot(['x^2', { f: '4x-3', tone: 'second', from: 0.8, to: 3.2 }], [0, 3.5], [0, 10], { points: [pt(1, 1), pt(3, 9), pt(2, 4)] }), 'Hier sind die Nachbarn weit weg, bei 1 und 3. Trotzdem hat die Verbindungslinie genau die Steigung 4 wie die Kurve in der Mitte.'),
    pic('trapez', 'Teil die Fläche in gleich breite Streifen', 'Zwei Streifen mit geradem Dach', plot(['x^2'], [0, 2.4], [0, 5], { points: [pt(1, 1, '1'), pt(2, 4, '4')], lines: [{ from: [0, 0], to: [1, 1] }, { from: [1, 1], to: [2, 4] }, { from: [1, 0], to: [1, 1], dashed: true }, { from: [2, 0], to: [2, 4], dashed: true }] }), 'Das Dach liegt überall etwas über der Kurve. Deshalb kommt 3 heraus und nicht 8/3.'),
  ],
  'nu/steps': [
    pic('euler', 'Genau wären es bei', 'Euler läuft in geraden Stücken', plot(['e^{-x}'], [0, 1.6], [0, 1.2], { points: [pt(0, 1, '1'), pt(0.5, 0.5, '0,5'), pt(1, 0.25, '0,25')], lines: [{ from: [0, 1], to: [0.5, 0.5] }, { from: [0.5, 0.5], to: [1, 0.25] }] }), 'Die Kurve wird flacher, Euler merkt es erst am nächsten Punkt. Darum liegt er zu tief.'),
    pic('rk', 'Bis zur Mitte gehst du', 'Vier Messungen, ein Schritt', { kind: 'flow', nodes: ['k₁ Anfang', 'k₂ Mitte', 'k₃ Mitte', 'k₄ Ende'], go: ['halb', 'halb', 'ganz'] }, 'Danach gehst du vom Anfang aus einmal richtig, mit der gemischten Steigung.'),
  ],
};

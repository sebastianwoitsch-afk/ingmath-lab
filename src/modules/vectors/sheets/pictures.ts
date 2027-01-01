/** Bilder zu den Themenkarten Vektoren und Geometrie. */
import { pic, plot, pt } from '@core/knowledge/picture/build';
import type { PictureMap } from '@core/knowledge/picture/place';

type XY = readonly [number, number];
const arrow = (from: XY, to: XY, label?: string) => ({ from, to, arrow: true, ...(label ? { label } : {}) });
const edge = (from: XY, to: XY, label?: string) => ({ from, to, ...(label ? { label } : {}) });
const dash = (from: XY, to: XY, label?: string) => ({ from, to, dashed: true, ...(label ? { label } : {}) });

export const VG_PICTURES: PictureMap = {
  'vg/triangles': [
    pic('pythagoras', 'Die Quadrate der beiden kurzen Seiten', 'Quer über die Wiese', plot([], [-5, 45], [-5, 45], { points: [pt(0, 0, 'Start'), pt(30, 40, 'Ziel')], lines: [edge([0, 0], [30, 0], '30'), edge([30, 0], [30, 40], '40'), arrow([0, 0], [30, 40], '50')] }), 'Am Rand entlang gehst du 30 m und 40 m, quer nur 50 m.'),
    pic('trig', 'Stell dich in die Ecke', 'Die Rampe mit 30°', plot([], [-0.5, 4.5], [-0.5, 3], { lines: [edge([0, 0], [3.464, 0], 'Ankathete'), edge([3.464, 0], [3.464, 2], 'Höhe 2'), edge([0, 0], [3.464, 2], 'Hypotenuse')], points: [pt(0, 0, 'α')] }), 'Der Winkel α ist links unten. Die Höhe berührt ihn nicht, darum ist sie die Gegenkathete.'),
    pic('oblique', 'Zwei Werkzeuge reichen', 'Welchen Satz nimmst du?', { kind: 'decide', asks: [['Rechter Winkel da?', 'Pythagoras, sin'], ['Seite und Winkel gegenüber?', 'Sinussatz']], last: 'Kosinussatz' }, 'Geh die Fragen von oben nach unten durch.'),
  ],
  'vg/arrows': [
    pic('idea', 'Das musst du schon können', 'Die Schatzkarte', plot([], [-0.5, 4.5], [-0.5, 5], { points: [pt(0, 0, 'Baum'), pt(3, 4, 'Schatz')], lines: [dash([0, 0], [3, 0], '3 Ost'), dash([3, 0], [3, 4], '4 Nord'), arrow([0, 0], [3, 4])] }), 'Der Pfeil ist der Weg. Er hat eine Richtung und eine Länge, hier fünf Schritte.'),
    pic('combine', 'heißt: einen Weg nach dem anderen gehen', 'Spitze an Fuß', plot([], [-0.5, 5.5], [-0.5, 5], { lines: [arrow([0, 0], [1, 3], 'a'), arrow([1, 3], [5, 4], 'b'), arrow([0, 0], [5, 4], 'a + b')] }), 'Erst den Pfeil a entlang, dann von seiner Spitze aus den Pfeil b. Der direkte Weg ist die Summe.'),
  ],
  'vg/products': [
    pic('project', 'Mit Vektoren', 'Der Schatten auf der Richtung', plot([], [-0.5, 5], [-0.5, 4.5], { lines: [arrow([0, 0], [4, 3], 'a'), dash([0, 0], [4.3, 4.3]), arrow([0, 0], [3.5, 3.5], 'Anteil'), dash([4, 3], [3.5, 3.5], 'Rest')] }), 'Die gestrichelte Linie ist die Richtung (1 | 1). Der Anteil ist (3,5 | 3,5), der Rest steht senkrecht darauf.'),
  ],
  'vg/cross': [
    pic('cross', 'Die Probe dauert zehn Sekunden', 'Welches Produkt wofür?', { kind: 'decide', asks: [['Winkel oder Anteil?', 'Skalarprodukt'], ['Fläche oder senkrecht?', 'Kreuzprodukt']], last: 'Spatprodukt' }, 'Beim Skalarprodukt kommt eine Zahl heraus, beim Kreuzprodukt ein Pfeil.'),
    pic('area', 'Zwei Kanten aus derselben Ecke', 'Parallelogramm und Dreieck', plot([], [-0.5, 6.5], [-0.5, 3.5], { lines: [arrow([0, 0], [4, 0], 'a'), arrow([0, 0], [2, 3], 'b'), dash([4, 0], [6, 3]), dash([2, 3], [6, 3]), edge([4, 0], [2, 3], 'Hälfte')] }), 'Die Linie in der Mitte teilt das Parallelogramm in zwei gleiche Dreiecke.'),
  ],
  'vg/lines': [
    pic('line', '**Liegt P(4', 'Von oben gesehen', plot([], [-1, 7], [-1, 10], { points: [pt(1, 0, 'A, t = 0'), pt(3, 4, 'B, t = 1'), pt(5, 8, 't = 2')], lines: [arrow([1, 0], [3, 4]), dash([3, 4], [5.8, 9.6])] }), 'Jedes weitere t bringt dich um denselben Pfeil (2 | 4) weiter.'),
    pic('two', 'Im Raum gibt es vier Möglichkeiten', 'Zwei Fragen, vier Antworten', { kind: 'flow', nodes: ['Richtung', 'Punkt', 'Lage'], go: ['vergleichen', 'einsetzen'] }, 'Erst die Richtungen vergleichen, dann nach einem gemeinsamen Punkt suchen.'),
  ],
  'vg/planes': [
    pic('line-plane', '**Noch nicht fertig!**', 'In drei Schritten zum Treffpunkt', { kind: 'flow', nodes: ['Gerade', 't = 2', '(3 | 1 | 3)'], go: ['in die Ebene', 'in die Gerade'] }, 'Erst macht die Ebene aus der Geraden eine Zahl t, dann macht die Gerade aus t einen Punkt.'),
    pic('two-planes', 'Die Zahlen ohne t', 'Was passiert beim Schneiden?', { kind: 'decide', asks: [['Vielfache, rechts auch?', 'dieselbe Ebene'], ['Vielfache, rechts nicht?', 'parallel']], last: 'Schnittgerade' }, 'Gefragt ist, ob eine Gleichung links ein Vielfaches der anderen ist. Ein einzelner Punkt kommt bei zwei Ebenen nie heraus.'),
  ],
  'vg/space': [
    pic('angle', '**Warum einmal Sinus?**', 'Zum Nagel und zum Brett', plot([], [-3, 5], [-0.5, 4.5], { lines: [edge([-3, 0], [5, 0], 'Fläche'), dash([0, 0], [0, 4], 'Normale'), arrow([2, 3.464], [0, 0], 'Bohrer')] }), 'Zum Nagel sind es 30°, zum Brett 60°. Zusammen immer 90°.'),
    pic('distance', '**Punkt und Gerade:**', 'Das Lot ist der kürzeste Weg', plot([], [-0.5, 7], [-0.5, 5], { points: [pt(2, 4, 'P'), pt(3, 1.5, 'F')], lines: [edge([0, 0.3], [7, 3.1], 'g'), dash([2, 4], [3, 1.5], 'Abstand')] }), 'Jeder andere Weg von P zur Geraden ist länger als der zum Punkt F.'),
  ],
};

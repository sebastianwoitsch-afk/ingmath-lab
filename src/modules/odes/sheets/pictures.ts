/** Bilder zu den Themenkarten Differenzialgleichungen. */
import { pic, plot, pt } from '@core/knowledge/picture/build';
import type { PictureMap } from '@core/knowledge/picture/place';
import { asLatex } from '@core/math/types';

const field = (f: string) => ({ field: asLatex(f) });
export const DG_PICTURES: PictureMap = {
  'dg/idea': [
    pic('read', 'Wo du das Blatt', 'Das Richtungsfeld von y′ = −y', plot(['4e^{-x}', { f: '2e^{-x}', tone: 'second' }, { f: '-3e^{-x}', tone: 'third' }], [0, 5], [-4, 5], { ...field('-y'), points: [pt(0, 4), pt(0, 2), pt(0, -3)] }), 'Jede Kurve folgt den Strichen. Oben geht es steil bergab, nahe der Achse fast waagerecht.'),
    pic('check', 'Und wenn es nicht passt', 'Folgt x² dem Feld von y′ = 2y?', plot(['x^2'], [-1, 3], [-1, 9], field('2y')), 'Nein. Rechts sind die Striche viel steiler als die Kurve, links zeigen sie sogar in die andere Richtung.'),
  ],
  'dg/separate': [
    pic('separate', 'Es sind immer dieselben', 'Der Weg im Überblick', { kind: 'flow', nodes: ['mit y′', 'zwei ∫', 'ln|y|', 'y mit C'], go: ['trennen', 'integrieren', 'e hoch'] }, 'Das C kommt beim Integrieren dazu und wird beim letzten Schritt zum Faktor.'),
    pic('initial', 'Mit C hast du', 'Eine Familie, ein Startpunkt', plot(['5e^{-0.5x}', { f: '3e^{-0.5x}', tone: 'ghost' }, { f: 'e^{-0.5x}', tone: 'ghost' }, { f: '-2e^{-0.5x}', tone: 'ghost' }], [0, 6], [-3, 6], { points: [pt(0, 5, 'Start 5')] }), 'Alle Kurven lösen dieselbe Gleichung. Nur eine geht durch deinen Startpunkt.'),
  ],
  'dg/disturbed': [
    pic('ansatz', 'Wie man in den Wald', 'y′ + 2y = 6: Alles läuft auf 3 zu', plot([{ f: '3+3e^{-2x}' }, { f: '3-3e^{-2x}', tone: 'second' }, { f: '3', tone: 'third', dashed: true }], [0, 3], [-1, 7], { ...field('6-2y'), points: [pt(0, 6), pt(0, 0)] }), 'Gestrichelt ist die spezielle Lösung 3. Der homogene Teil ist der Abstand dazu, und der klingt ab.'),
    pic('variation', 'Du nimmst die homogene', 'y′ + y = x: Alle schmiegen sich an x − 1', plot([{ f: 'x-1+4e^{-x}' }, { f: 'x-1-e^{-x}', tone: 'second' }, { f: 'x-1', tone: 'third', dashed: true }], [0, 5], [-3, 5], { ...field('x-y'), points: [pt(0, 3), pt(0, -2)] }), 'Egal, wo du startest: Nach kurzer Zeit siehst du nur noch die gestrichelte Gerade x − 1.'),
  ],
  'dg/cooling': [
    pic('solve', 'Lies es in Worten', 'Kaffee mit 80 °C bei 20 °C', plot([{ f: '20+60e^{-0.1x}' }, { f: '20', tone: 'third', dashed: true }], [0, 40], [0, 90], { points: [pt(0, 80, '80'), pt(4.0547, 60, '60')] }), 'Gestrichelt ist die Raumtemperatur. Am Anfang fällt die Kurve steil, später kaum noch.'),
    pic('halving', 'In gleichen Zeiten', 'Alle 5 Minuten die Hälfte', plot([], [-2, 17], [0, 90], { bars: [{ x: 0, h: 64, w: 3, on: true, label: '64' }, { x: 5, h: 32, w: 3, on: true, label: '32' }, { x: 10, h: 16, w: 3, on: true, label: '16' }, { x: 15, h: 8, w: 3, on: true, label: '8' }], bareY: true, xStep: 5 }), 'Gezeigt ist der Unterschied zum Raum in Grad. Dazu kommen immer die 20 °C vom Zimmer.'),
  ],
};

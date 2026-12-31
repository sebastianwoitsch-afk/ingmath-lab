/** Bilder zu den Themenkarten Laplace und Fourier. */
import { pic, plot, pt } from '@core/knowledge/picture/build';
import type { PictureMap } from '@core/knowledge/picture/place';

export const TF_PICTURES: PictureMap = {
  'nu/laplace': [
    pic('idea', '**Das musst du schon können', 'Der Umweg, der schneller ist', { kind: 'flow', nodes: ['Zeit', 's-Welt', 'gelöst', 'Zeit'], go: ['Tafel', 'rechnen', 'Tafel'] }, 'Hinüber, dort leicht rechnen, wieder zurück.'),
    pic('back', 'Bei t = 0 ist', 'Die Lösung, die im Bruch steckte', plot(['1-e^{-5x}'], [0, 1], [0, 1.2], { points: [pt(0, 0, '0')], lines: [{ from: [0, 1], to: [1, 1], dashed: true }] }), 'Sie startet bei 0 und läuft auf 1 zu.'),
  ],
  'nu/systems': [
    pic('ode', 'Mach die Probe', 'Die Lösung läuft auf 2 zu', plot(['2-2e^{-2x}'], [0, 3], [0, 2.5], { points: [pt(0, 0, '0')], lines: [{ from: [0, 2], to: [3, 2], dashed: true }] }), 'Am Anfang geht es schnell, dann immer langsamer, wie beim Kellner.'),
    pic('blocks', 'Ein Beispiel: Heizung', 'Der Regelkreis', { kind: 'flow', nodes: ['Sollwert', 'Regler', 'Raum'], go: ['Abstand', 'heizt'], back: ['abziehen', 'messen'] }, 'Unten geht der gemessene Wert zurück an den Anfang und wird dort abgezogen.'),
  ],
  'nu/fourier': [
    pic('series', 'Mit zwei Wellen ist', 'Ein Rechteck aus drei Wellen', plot([{ f: '\\frac{4}{\\pi}\\sin(x)+\\frac{4}{3\\pi}\\sin(3x)+\\frac{4}{5\\pi}\\sin(5x)' }, { f: '\\frac{4}{\\pi}\\sin(x)', tone: 'second', dashed: true }], [0, 6.3], [-1.5, 1.5]), 'Gestrichelt ist die Grundwelle allein. Mit den Wellen 3 und 5 werden die Flanken steiler und die Dächer flacher.'),
    pic('symmetry', 'Schau dir die Schwingung an', 'Gerade und ungerade', plot([{ f: 'x^2' }, { f: 'x', tone: 'second', dashed: true }], [-2, 2], [-2, 4]), 'Die durchgezogene Kurve ist links und rechts gleich, also gerade. Die gestrichelte dreht links nur das Vorzeichen um, sie ist ungerade.'),
  ],
  'nu/spectrum': [
    pic('lines', 'Eine Klarinette spielt', 'Drei Linien, ein Ton', plot([], [0, 900], [0, 8], { bars: [{ x: 150, h: 4, w: 24, label: '4' }, { x: 450, h: 7, w: 24, on: true, label: '7' }, { x: 750, h: 2, w: 24, label: '2' }], bareY: false, xStep: 150 }), 'Die mittlere Linie ist am stärksten. Den Grundton verrät die erste.'),
    pic('pulse', 'Zwei Werte musst du kennen', 'Das Spektrum des Impulses', plot(['6\\cdot\\frac{\\sin(2\\pi x)}{2\\pi x}'], [-2, 2], [-2, 7], { points: [pt(0.5, 0, '0,5')] }), 'In der Mitte steht die Fläche 6, bei 0,5 kHz geht es zum ersten Mal durch 0.'),
  ],
  'nu/dft': [
    pic('four', 'Gemessen wurde 1, 0, −1, 0', 'Vier Punkte und die Welle dazu', plot(['\\cos\\left(\\frac{\\pi}{2}x\\right)'], [0, 4], [-1.5, 1.5], { points: [pt(0, 1, '1'), pt(1, 0, '0'), pt(2, -1, '−1'), pt(3, 0, '0')] }), 'Der Computer kennt nur die Punkte. Die DFT findet die Welle, die hindurchpasst.'),
    pic('hertz', 'Eine Welle hat einen Berg', 'Zu selten gemessen', plot([{ f: '\\sin(1{,}8\\pi x)' }, { f: '-\\sin(0{,}2\\pi x)', tone: 'second', dashed: true }], [0, 5], [-1.5, 1.5], { points: [pt(0, 0), pt(1, -0.5878), pt(2, -0.9511), pt(3, -0.9511), pt(4, -0.5878), pt(5, 0)] }), 'Durch dieselben Messpunkte passt auch eine viel langsamere Welle. Die siehst du dann im Spektrum.'),
  ],
};

/** Bilder zu den Themenkarten Potenzen, Wurzeln, Logarithmus. */
import { line, pic, plot, pt } from '@core/knowledge/picture/build';
import type { PictureMap } from '@core/knowledge/picture/place';

const LADDER = ['1/8', '1/4', '1/2', '1', '2', '4', '8', '16', '32'];
/** Zahlenstrahl der Zweierpotenzen: oben der Wert, unten die Hochzahl. */
const ladder = LADDER.map((label, i) => ({ at: i - 3, label, sub: String(i - 3).replace('-', '−') }));

export const POWER_PICTURES: PictureMap = {
  'pr/powers': [
    pic('idea', 'Zellen, die sich teilen', 'Zellen nach jeder Stunde', plot([], [-0.7, 4.7], [0, 18], { height: 170, bars: [0, 1, 2, 3, 4].map((k) => ({ x: k, h: 2 ** k, on: true, label: String(2 ** k) })) }), 'Unten steht die Hochzahl, also wie oft verdoppelt wurde. Die Säule zeigt, wie viele Zellen es dann sind.'),
    pic('zero-negative', 'Das Muster lässt keine Wahl', 'Die Treppe zur Basis 2', plot([], [-2.7, 3.7], [0, 9], { height: 170, bars: [[3, '8'], [2, '4'], [1, '2'], [0, '1'], [-1, '1/2'], [-2, '1/4']].map(([k, label]) => ({ x: k as number, h: 2 ** (k as number), on: k === 0, label: label as string })) }), 'Jede Stufe nach links ist halb so hoch. Bei der Hochzahl 0 steht deshalb die 1, und unter 0 wird keine Säule negativ.'),
    pic('power-of-power', 'Päckchen zählt man mit Mal', 'Zwei Päckchen mit je drei Faktoren', { kind: 'cells', rows: [{ label: '(a³)²', cells: ['a', 'a', 'a', '|', 'a', 'a', 'a'], tone: 'a' }] }, 'Zähl die Kästchen: 2 mal 3 sind 6. Deshalb werden die Hochzahlen malgenommen.'),
  ],
  'pr/roots': [
    pic('idea', 'vom Teppich zur Seitenlänge', 'Der Teppich mit 9 m²', { kind: 'grid', map: ['aaa', 'aaa', 'aaa'], top: '3 m', side: '3 m' }, 'Die Fläche ist bekannt, gesucht ist die Seite. Sie ist die Wurzel aus 9.'),
    pic('definition', 'Das wird am häufigsten verwechselt', 'Warum x² = 9 zwei Lösungen hat', plot(['x^2', { f: '9', tone: 'third', dashed: true }], [-4.5, 4.5], [-1, 12], { height: 190, points: [{ ...pt(-3, 9, '−3'), place: 'left' }, pt(3, 9, '3')] }), 'Die Parabel ist links und rechts gleich hoch. Das Zeichen √9 meint nur die rechte Stelle.'),
    pic('laws', 'größte Quadratzahl', '√72 als Quadrat', { kind: 'grid', map: Array.from({ length: 6 }, (_, i) => (i ? '......' : 'a.....')), top: '6 · √2', side: '6 · √2', legend: [['a', 'Fläche 2, Seite √2']] }, 'Ein Quadrat mit der Fläche 72 zerfällt in 36 Kästchen mit der Fläche 2. Eine Seite ist deshalb sechs Kästchen lang.'),
  ],
  'pr/logarithm': [
    pic('idea', 'Die Zweierleiter', 'Der Logarithmus zählt Sprossen', line(-3, 5, { ticks: ladder, points: [{ at: 3, tone: 'b' }], jumps: [{ from: 0, to: 1, label: 'mal 2' }, { from: 1, to: 2, label: 'mal 2' }, { from: 2, to: 3, label: 'mal 2' }] }), 'Oben steht die Zahl, darunter ihr Logarithmus zur Basis 2. Von der 1 bis zur 8 sind es drei Sprünge.'),
    pic('laws', 'Beispiel: \\(\\log_2(8\\cdot4)', 'Aus Mal wird Plus', line(-3, 5, { ticks: ladder, jumps: [{ from: 0, to: 3, label: 'mal 8' }, { from: 3, to: 5, label: 'mal 4', tone: 'b' }] }), 'Oben wird malgenommen, unten werden Sprossen gezählt. Drei Sprossen und zwei Sprossen sind fünf.'),
  ],
};

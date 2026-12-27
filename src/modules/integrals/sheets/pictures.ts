/** Bilder zu den Themenkarten Integralrechnung. */
import { pic, plot, pt } from '@core/knowledge/picture/build';
import type { PictureMap } from '@core/knowledge/picture/place';

const strips = (f: (x: number) => number, a: number, b: number, n: number) => Array.from({ length: n }, (_, k) => { const w = (b - a) / n; const x = a + (k + 0.5) * w; return { x, h: f(x), w }; });
export const IT_PICTURES: PictureMap = {
  'it/anti': [
    pic('constant', 'haben alle dieselbe Ableitung', 'Dreimal dieselbe Steigung', plot(['x^2', { f: 'x^2+5', tone: 'second' }, { f: 'x^2-4', tone: 'third' }], [-3, 3], [-5, 12], { points: [pt(1, 1), pt(1, 6), pt(1, -3)] }), 'Bei 1 sind alle drei Kurven gleich steil. Welche gemeint ist, sagt erst ein bekannter Punkt.'),
    pic('constant', 'ist C festgelegt', 'Zufluss und Menge', plot(['2x', { f: 'x^2+5', tone: 'second' }], [0, 5], [0, 30], { points: [pt(4, 21, '4 | 21'), pt(0, 5, '5')] }), 'Blau ist der Zufluss, violett die Menge im Tank. Sie beginnt bei 5 Litern.'),
  ],
  'it/definite': [
    pic('strips', 'liegt eine Fläche', 'Drei Streifen unter x²', plot(['x^2'], [-0.5, 3.5], [0, 10], { bars: strips((x) => x * x, 0, 3, 3), bareY: false, xStep: 1 }), 'Jeder Streifen ist in der Mitte so hoch wie die Kurve. Links ragt eine Ecke heraus, rechts fehlt eine.'),
    pic('strips', 'Es läuft auf', 'Zwölf Streifen', plot(['x^2'], [-0.5, 3.5], [0, 10], { bars: strips((x) => x * x, 0, 3, 12), bareY: false, xStep: 1 }), 'Die Ecken werden winzig. Zusammen sind es schon fast 9.'),
    pic('area', 'ist die Höhe negativ', 'x³ von −1 bis 1', plot(['x^3'], [-1.5, 1.5], [-2, 2], { areas: [{ curve: 0, from: -1, to: 0 }, { curve: 0, from: 0, to: 1 }] }), 'Beide Stücke sind gleich groß, eins liegt unter der Achse. Im Integral heben sie sich auf.'),
  ],
  'it/between': [
    pic('between', 'Welche liegt oben', 'Zwischen x und x²', plot(['x', { f: 'x^2', tone: 'second' }], [-0.4, 1.4], [-0.3, 1.5], { areas: [{ curve: 0, from: 0, to: 1, against: 1 }], points: [pt(0, 0), pt(1, 1)] }), 'Zwischen 0 und 1 liegt die Gerade oben. Danach überholt die Parabel.'),
    pic('mean', 'als Wasser in einem', 'Glattgestrichen auf Höhe 3', plot(['x^2', { f: '3', tone: 'second', from: 0, to: 3 }], [-0.5, 3.5], [0, 10], { areas: [{ curve: 0, from: 0, to: 3 }] }), 'Was rechts über der 3 liegt, füllt links genau die Lücke darunter.'),
  ],
  'it/substitution': [
    pic('linear', 'Vorwärts mal', 'sin x und sin 3x', plot(['\\sin(x)', { f: '\\sin(3x)', tone: 'second' }], [0, 3.2], [-1.3, 1.3], { areas: [{ curve: 0, from: 0, to: 3.1416 }, { curve: 1, from: 0, to: 1.0472 }] }), 'Der Bogen von sin 3x ist auf ein Drittel zusammengeschoben. Also hat er auch nur ein Drittel der Fläche.'),
    pic('sub', 'Nenne', 'Aus dem Integral mit x wird eins mit u', { kind: 'flow', nodes: ['∫ mit x', '∫ eᵘ du', 'eᵘ + C', 'mit x + C'], go: ['u = x²', 'integrieren', 'zurück'] }, 'Hinüber in die Welt von u, dort leicht rechnen, wieder zurück.'),
  ],
  'it/parts': [
    pic('parts', 'Du suchst dir also aus', 'Die Produktregel als Rechteck', { kind: 'area', cols: [['u', 4], ['du', 1]], rows: [['v', 3], ['dv', 1]], cells: [[['u · v', 'off'], ['v · du', 'a']], [['u · dv', 'b'], ['', 'gap']]], check: false }, 'Das Rechteck wächst um zwei Streifen. Kennst du das Ganze und den einen Streifen, bleibt der andere übrig.'),
    pic('partial', 'hilft weder', '1/(x² − 1) für x über 1', plot(['\\frac{1}{x^2-1}', { f: '\\frac{1}{2(x-1)}', tone: 'second' }, { f: '-\\frac{1}{2(x+1)}', tone: 'third' }], [1, 5], [-0.5, 2], { asymptotes: [{ kind: 'v', at: 1 }] }), 'Violett und Orange zusammengezählt ergeben Blau. Beide sind leicht zu integrieren.'),
  ],
  'it/solids': [
    pic('volume', 'Es entsteht eine Schale', '√x kreist um die x-Achse', plot(['\\sqrt{x}', { f: '-\\sqrt{x}', tone: 'ghost' }], [-0.5, 5], [-3, 3], { areas: [{ curve: 0, from: 0, to: 4 }, { curve: 1, from: 0, to: 4 }], lines: [{ from: [2.25, 0], to: [2.25, 1.5], label: 'Radius' }] }), 'Von der Seite siehst du nur den Umriss. Jeder senkrechte Schnitt ist ein Kreis mit dem Radius √x.'),
    pic('arc', 'Leg gedanklich', 'Ein kleines Stück der Kurve', plot(['\\frac{x^2}{4}'], [0, 5], [0, 5], { lines: [{ from: [2, 1], to: [4, 1], label: 'nach rechts' }, { from: [4, 1], to: [4, 4], label: 'nach oben' }, { from: [2, 1], to: [4, 4], dashed: true }], points: [pt(2, 1), pt(4, 4)] }), 'Je kleiner das Dreieck, desto besser passt die gestrichelte Seite auf die Kurve.'),
  ],
  'it/improper': [
    pic('infinite', 'nähert sich der 1', 'Die Fläche unter 1/x² ab 1', plot(['\\frac{1}{x^2}'], [0, 8], [0, 1.6], { areas: [{ curve: 0, from: 1, to: 8 }], points: [pt(1, 1)] }), 'Der Streifen hört rechts nie auf. Trotzdem passt alles in ein Quadrat mit der Fläche 1.'),
    pic('which', 'Bei', '1/x und 1/x² im Vergleich', plot(['\\frac{1}{x}', { f: '\\frac{1}{x^2}', tone: 'second' }], [0, 8], [0, 1.6], { points: [pt(1, 1)] }), 'Beide gehen gegen 0. Aber nur die untere, violette ist schnell genug.'),
  ],
};

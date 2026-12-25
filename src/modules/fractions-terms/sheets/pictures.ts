/** Bilder zu den Themenkarten Brüche, Terme, Faktorisieren, Bruchterme. */
import { pic, plot, pt, share, strip, strips } from '@core/knowledge/picture/build';
import type { PictureMap } from '@core/knowledge/picture/place';

export const FRACTION_PICTURES: PictureMap = {
  'fr/fractions': [
    pic('expand', 'Warum ändert sich der Wert nicht', 'Dreimal dieselbe Menge', strips(share('2/3', 2, 3), share('4/6', 4, 6), share('8/12', 8, 12)), 'Die gefärbte Länge bleibt immer gleich. Kürzen und Erweitern ändert nur, wie fein geteilt ist.'),
    pic('add', 'Drittel und Viertel sind verschiedene Sorten', 'Gleiche Stücke für 2/3 und 1/4', strips(strip('vorher', [2 / 3, 'a', '2/3'], [1 / 4, 'b', '1/4'], [1 / 12, 'off']), { label: 'in Zwölfteln', cells: Array.from({ length: 12 }, (_, i) => ({ w: 1 / 12, tone: i < 8 ? ('a' as const) : i < 11 ? ('b' as const) : ('off' as const) })) }), 'Oben passen die Stücke nicht zusammen. Unten sind alle gleich groß, und du zählst einfach 8 und 3.'),
    pic('multiply', 'heißt „**von**“', 'Die Hälfte von drei Vierteln', { kind: 'grid', map: ['aaa.', 'bbb.'], top: '4 Viertel', side: '2 Hälften', legend: [['a', '3 von 8 Feldern']] }, 'Drei Viertel sind blau und violett. Die Hälfte davon ist nur die obere Reihe, also 3 von 8 Feldern.'),
  ],
  'fr/expand': [
    pic('idea', 'ein Zimmer mit zwei Teppichen', 'Zwei Teppiche, ein Zimmer', { kind: 'area', check: true, cols: [['5', 5], ['2', 2]], rows: [['4', 4]], cells: [[['20', 'a'], ['8', 'b']]] }, 'Die 4 gilt für beide Teppiche. Deshalb wird jeder Teil der Klammer malgenommen.'),
    pic('binomial', 'Zeichne ein Quadrat', '(a + b)² als Fläche', { kind: 'area', check: true, cols: [['a', 5], ['b', 2.4]], rows: [['a', 5], ['b', 2.4]], cells: [[['a²', 'a'], ['a · b', 'b']], [['a · b', 'b'], ['b²', 'c']]] }, 'Achte auf die zwei violetten Streifen. Wer nur a² + b² schreibt, vergisst sie.'),
  ],
  'fr/factoring': [
    pic('idea', 'ein Puzzle zu einem Rechteck', 'Das fertige Puzzle', { kind: 'area', check: true, cols: [['x', 5], ['3', 2.6]], rows: [['x', 5], ['2', 1.8]], cells: [[['x²', 'a'], ['3x', 'b']], [['2x', 'b'], ['6', 'c']]] }, 'Die fünf Streifen teilen sich in 3 und 2 auf. Genau diese zwei Zahlen suchst du beim Faktorisieren.'),
    pic('idea', 'Nullprodukt', 'Die Faktoren zeigen die Nullstellen', plot(['(x+2)(x+3)'], [-5, 0.5], [-1, 6.5], { height: 180, points: [{ ...pt(-3, 0, '−3'), place: 'left' }, pt(-2, 0, '−2')] }), 'Bei −3 und −2 ist je eine Klammer null. Genau dort trifft der Graph die x-Achse.'),
  ],
  'fr/rational-terms': [
    pic('reduce', 'Definitionsmenge:', 'Kürzen lässt ein Loch zurück', plot(['\\frac{x-3}{x}'], [-6, 6], [-5, 7], { height: 200, asymptotes: [{ kind: 'v', at: 0 }], points: [pt(-3, 2, 'Lücke', true)] }), 'Bei −3 fehlt ein einzelner Punkt, obwohl der gekürzte Bruch dort einen Wert hätte. Bei 0 läuft der Graph davon.'),
    pic('partial', 'Probe durch Zusammenfügen', 'Zwei kleine Brüche ergeben den großen', plot(['\\frac{5x-1}{(x-1)(x+1)}', { f: '\\frac{2}{x-1}', tone: 'second', dashed: true }, { f: '\\frac{3}{x+1}', tone: 'third', dashed: true }], [-4, 5], [-8, 8], { height: 210, asymptotes: [{ kind: 'v', at: -1 }, { kind: 'v', at: 1 }] }), 'Bei 1 bestimmt der violette Bruch das Bild, bei −1 der andere gestrichelte. Die blaue Höhe ist überall die Summe von beiden.'),
  ],
};

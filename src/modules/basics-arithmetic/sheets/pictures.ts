/** Bilder zu den Themenkarten Grundrechnen. */
import { fill, line, pic, strip, strips } from '@core/knowledge/picture/build';
import type { PictureMap } from '@core/knowledge/picture/place';

export const GR_PICTURES: PictureMap = {
  'gr/numbers': [
    pic('signed', 'Einfach nach unten', '3 − 8 auf dem Zahlenstrahl', line(-6, 5, { jumps: [{ from: 3, to: -5, label: '−8' }], points: [{ at: 3 }, { at: -5, tone: 'b' }] }), 'Der Sprung geht 8 Schritte nach links und an der Null einfach vorbei.'),
    pic('signed', 'Zwei Minus hintereinander', 'Warum minus minus nach rechts geht', line(-2, 10, { jumps: [{ from: 4, to: -1, label: '−5', tone: 'gap' }, { from: 4, to: 9, label: '+5' }], points: [{ at: 4 }, { at: 9, tone: 'b' }] }), 'Minus 5 springt nach links. Das zweite Minus dreht den Sprung um, also landest du bei 9.'),
    pic(
      'divisors',
      'Mit den Bausteinen',
      '24 und 36 aus Primzahl-Steinen',
      {
        kind: 'cells',
        rows: [
          { label: '24', cells: ['2', '2', '2', '3', ''], tone: 'a' },
          { label: '36', cells: ['2', '2', '', '3', '3'], tone: 'b' },
          { label: 'ggT 12', cells: ['2', '2', '', '3', ''], tone: 'd' },
          { label: 'kgV 72', cells: ['2', '2', '2', '3', '3'], tone: 'c' },
        ],
      },
      'Der ggT nimmt nur Spalten, die oben und unten besetzt sind. Das kgV nimmt jede Spalte einmal.',
    ),
  ],
  'gr/decimals': [
    pic('decimals', 'Welche Zahl ist größer', '0,45 und 0,5 am Zollstock', line(0, 1, { step: 0.1, points: [{ at: 0.45, label: '0,45' }, { at: 0.5, label: '0,5', tone: 'b' }] }), 'Weiter rechts heißt größer. Wie viele Stellen eine Zahl hat, spielt dafür keine Rolle.'),
    pic('rounding', 'Runden heißt', 'Wohin gehört 3,746?', line(3.74, 3.75, { step: 0.005, points: [{ at: 3.746 }], jumps: [{ from: 3.746, to: 3.75, label: '3,746 wird 3,75' }] }), 'In der Mitte liegt 3,745. Alles ab dort gehört zu 3,75, alles davor zu 3,74.'),
  ],
  'gr/percent': [
    pic('idea', 'Die Tafel Schokolade', '25 von 100 Stückchen', { kind: 'grid', map: Array.from({ length: 10 }, (_, i) => (i < 5 ? 'aaaaa.....' : '..........')), legend: [['a', '25 Stückchen, also 25 %']] }, 'Vier solche Blöcke füllen die Tafel. Deshalb sind 25 % genau ein Viertel.'),
    pic('percent', '15 % Rabatt', '240 € mit 15 % Rabatt', strips(strip('Preis', [1, 'b', '240 €']), strip('mit Rabatt', [0.85, 'a', '204 €'], [0.15, 'gap', '36 €'])), 'Du bezahlst das gefüllte Stück. Es ist 85 % lang, also rechnest du gleich mal 0,85.'),
    pic('three', '3 Maschinen brauchen', 'Dieselbe Arbeit, anders verteilt', strips(strip('1 Maschine', [24, 'b', '24 h']), strip('3 Maschinen', [8, 'a', '8 h'], [16, 'off']), strip('4 Maschinen', [6, 'a', '6 h'], [18, 'off'])), 'Je mehr Maschinen, desto kürzer der Balken. Mal genommen kommt immer 24 heraus.'),
  ],
  'gr/units': [
    pic('idea', 'Der Zoom an der Kamera', 'Die Leiter der Vorsätze', line(-9, 9, { ticks: [[-9, 'n'], [-6, 'µ'], [-3, 'm'], [0, '1'], [3, 'k'], [6, 'M'], [9, 'G']].map(([at, label]) => ({ at: at as number, label: label as string, sub: `10${String(at).replace(/./g, (c) => (c === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(c)]!))}` })), jumps: [{ from: 0, to: 3, label: '· 1000' }, { from: 0, to: -3, label: ': 1000', tone: 'b' }] }), 'Von einem Vorsatz zum nächsten sind es immer drei Stellen, also mal 1000 oder durch 1000.'),
    pic('units', 'Mal dir ein Quadrat', 'Ein Quadratzentimeter', { kind: 'grid', map: fill(10, ['a', 10], ['off', 90]), top: '1 cm = 10 mm', side: '1 cm = 10 mm', legend: [['a', '10 Kästchen in einer Reihe']] }, 'Eine Reihe hat 10 Kästchen, und es gibt 10 Reihen. Deshalb ist der Faktor bei Flächen 100.'),
  ],
};

/** Bilder zu den Themenkarten Stochastik. */
import { binomialBars, branch, fill, pic, plot, pt, strip, strips } from '@core/knowledge/picture/build';
import type { PictureMap } from '@core/knowledge/picture/place';

/** Dichte der Normalverteilung als LaTeX. */
const bell = (mu: string, sigma: string) => `\\frac{1}{${sigma}\\cdot\\sqrt{2\\cdot\\pi}}\\cdot e^{-\\frac{\\left(x-${mu}\\right)^2}{2\\cdot ${sigma}^2}}`;

export const STOCHASTICS_PICTURES: PictureMap = {
  'st/laplace': [
    pic('words', '**Beispiel Würfel:**', 'Gerade, größer als 3 oder beides', { kind: 'venn', a: 'A: gerade', b: 'B: über 3', onlyA: '2', both: '4; 6', onlyB: '5', none: '1; 3' }, 'In der Mitte liegt der Schnitt, alles Gefärbte zusammen ist die Vereinigung. Die 1 und die 3 gehören zu keinem.'),
    pic('laplace', 'Augensumme 7', 'Alle 36 Würfe mit zwei Würfeln', { kind: 'grid', heads: true, map: ['.....a', '....a.', '...a..', '..a...', '.a....', 'a.....'], top: '1. Würfel', side: '2. Würfel', legend: [['a', '6 Felder mit Summe 7']] }, 'Jedes Feld ist gleich wahrscheinlich. Sechs von 36 sind günstig, das ist ein Sechstel.'),
    pic('addition', 'Von 30 Leuten', 'Die 4 liegen in beiden Kreisen', { kind: 'venn', a: 'Fußball 12', b: 'Tennis 9', onlyA: '8', both: '4', onlyB: '5', none: '13' }, '8, 4 und 5 sind 17. Wer 12 und 9 addiert, zählt die Mitte zweimal.'),
  ],
  'st/tree': [
    pic('rules', 'genau eine Sechs', 'Zweimal würfeln, genau eine Sechs', { kind: 'tree', root: '', kids: [branch('6', '1/6', [branch('6', '1/6', '1/36'), branch('keine', '5/6', '5/36', true)], true), branch('keine', '5/6', [branch('6', '1/6', '5/36', true), branch('keine', '5/6', '25/36')], true)] }, 'Entlang eines Pfads malnehmen, die zwei gefärbten Enden zusammenzählen: 10/36, also 5/18.'),
    pic('replacement', 'Ohne Zurücklegen: beide rot', 'Zwei Bonbons ohne Zurücklegen', { kind: 'tree', root: '', kids: [branch('rot', '3/5', [branch('rot', '2/4', '3/10', true), branch('grün', '2/4', '3/10')], true), branch('grün', '2/5', [branch('rot', '3/4', '3/10'), branch('grün', '1/4', '1/10')])] }, 'Schau auf die zweite Stufe: Unten steht eine 4 statt einer 5, weil ein Bonbon schon weg ist.'),
    pic('reliability', 'Dieselben Teile parallel', 'Kette oder Reserve', { kind: 'circuit', p: '90 %', series: '81 %', parallel: '99 %' }, 'In der Kette muss jedes Teil halten. Nebeneinander reicht ein einziges, das noch läuft.'),
  ],
  'st/combinatorics': [
    pic('product', '3 Hosen und 4 T-Shirts', '3 Hosen, 4 T-Shirts', { kind: 'grid', map: ['aaaa', 'bbbb', 'cccc'], top: '4 T-Shirts', side: '3 Hosen' }, 'Jede Reihe gehört zu einer Hose. Drei Reihen mit je vier Feldern sind 12 Outfits.'),
    pic('permutation', '8 Läufer, 3 Medaillen', 'Drei Plätze auf dem Podest', { kind: 'cells', wide: true, rows: [{ label: 'Platz', cells: ['Gold', 'Silber', 'Bronze'], plain: true }, { label: 'möglich', cells: ['8', '7', '6'], tone: 'a' }] }, 'Wer Gold hat, kann nicht auch Silber holen. Darum bleibt für jeden Platz einer weniger übrig.'),
    pic('decide', 'Test für die Reihenfolge', 'So findest du die Formel', { kind: 'decide', asks: [['Reihenfolge egal?', 'n über k'], ['Darf sich etwas wiederholen?', 'n hoch k'], ['Werden alle angeordnet?', 'n Fakultät']], last: 'k Faktoren ab n' }, 'Fang oben an. Beim Lottoschein sagst du gleich Ja, beim Zahlenschloss erst bei der zweiten Frage.'),
  ],
  'st/conditional': [
    pic('fourfold', 'So füllst du sie', '100 Leute, jeder ein Kästchen', { kind: 'grid', map: fill(10, ['a', 18], ['b', 22], ['c', 12], ['off', 48]), legend: [['a', '18 Hund und Garten'], ['b', '22 nur Hund'], ['c', '12 nur Garten'], ['off', '48 keines']] }, 'Jeder Mensch steht genau einmal da. Die vier Farben sind die vier Felder der Tafel.'),
    pic('conditional', 'Wie viele Gartenbesitzer haben', 'Dieselben 18, verschiedene Gruppen', strips(strip('40 mit Hund', [18, 'a', '18'], [22, 'b', '22']), strip('30 mit Garten', [18, 'a', '18'], [12, 'c', '12'])), 'Das blaue Stück ist beide Male gleich lang. Nur das Ganze dahinter wechselt, einmal 40, einmal 30.'),
    pic('bayes', 'Eine Krankheit hat 1 %', '10 000 Menschen im Test', { kind: 'tree', counts: true, root: '10 000', kids: [branch('krank', '100', [branch('positiv', '90', '90', true), branch('negativ', '10', '10')], true), branch('gesund', '9900', [branch('positiv', '495', '495', true), branch('negativ', '9405', '9405')], true)] }, 'Positiv getestet sind 90 und 495 Menschen. Nur die 90 davon sind wirklich krank.'),
  ],
  'st/binomial': [
    pic('expectation', 'Im Schnitt 1,40', 'Der Schwerpunkt der Gewinne', plot([], [-1, 11], [0, 0.9], { height: 170, barSum: true, bars: [{ x: 0, h: 0.7, label: '0,7' }, { x: 2, h: 0.2, label: '0,2' }, { x: 10, h: 0.1, label: '0,1' }], points: [{ ...pt(1.4, 0), foot: true }], lines: [{ from: [1.4, 0], to: [1.4, 0.8], label: 'μ = 1,4' }] }), 'Die kleine Säule bei 10 € zieht den Schnitt nach rechts. Auf 1,40 € würde das Brett mit den Säulen im Gleichgewicht liegen.'),
    pic('bernoulli', '5 Versuche mit p = 0,4', 'Alle Trefferzahlen auf einen Blick', plot([], [-0.8, 5.8], [0, 0.42], { height: 180, barSum: true, bars: binomialBars(5, 0.4, 0, 5, (k) => k === 2) }), 'Die gefärbte Säule ist die Rechnung von oben, rund 0,35. Alle sechs Säulen zusammen ergeben 1.'),
    pic('sigma', 'σ für 100 Münzwürfe', '40 bis 60 Köpfe sind normal', plot([bell('50', '5')], [32, 68], [0, 0.09], { height: 170, bareY: true, areas: [{ curve: 0, from: 40, to: 60 }], lines: [{ from: [50, 0], to: [50, 0.0798], dashed: true }] }), 'Die gefärbte Fläche reicht zwei σ nach links und rechts. Darin landen rund 95 von 100 solchen Serien.'),
  ],
  'st/normal': [
    pic('normal', 'Die 50,3 mm liegen', 'Wo liegt die Schraube mit 50,3 mm?', plot([bell('50', '0.2')], [49.3, 50.7], [0, 2.3], { height: 180, bareY: true, xStep: 0.2, points: [{ ...pt(50.3, 0, '50,3'), foot: true }], lines: [{ from: [50, 0], to: [50, 1.995], dashed: true }, { from: [50, 0.65], to: [50.3, 0.65], label: '1,5 σ', arrow: true }] }), 'Ein σ ist hier 0,2 mm breit. Bis 50,3 mm passt es eineinhalbmal hinein, das ist der z-Wert.'),
    pic('phi', 'Fläche links von z', 'Φ(1) ist eine Fläche', plot([bell('0', '1')], [-3.5, 3.5], [0, 0.45], { height: 170, bareY: true, areas: [{ curve: 0, from: -3.5, to: 1 }] }), 'Φ zählt alles links von z, hier von z = 1. Das sind etwa 84 % der ganzen Fläche.'),
    pic('exponential', 'Mittlere Lebensdauer 10 Jahre', 'Wie viele Bauteile noch laufen', plot(['e^{-0.1x}'], [0, 32], [0, 1.1], { height: 170, yStep: 0.5, points: [pt(5, Math.exp(-0.5), 'nach 5 Jahren'), pt(10, Math.exp(-1), 'nach 10 Jahren')] }), 'Nach 5 Jahren laufen noch rund 61 %. Nach der mittleren Lebensdauer sind es nur 37 %, nicht die Hälfte.'),
  ],
  'st/tests': [
    pic('sigma', 'Gerundet wird', 'Ab 60 Köpfen wird verworfen', plot([], [33.4, 66.6], [0, 0.09], { height: 180, bareY: true, bars: binomialBars(100, 0.5, 34, 66, (k) => k >= 60) }), 'Die gefärbten Säulen rechts sind der Ablehnungsbereich. Zusammen sind sie kleiner als 5 %.'),
    pic('errors', '**Cola-Beispiel:**', 'Raten gegen Können', plot([], [2.4, 20.6], [0, 0.23], { height: 190, bareY: true, bars: [...binomialBars(20, 0.5, 3, 17, () => false, 'ghost'), ...binomialBars(20, 0.75, 8, 20, (k) => k <= 14)] }), 'Grau rät jemand, blau erkennt er 75 %. Die kräftig gefärbten Säulen bis 14 sind der Fehler 2. Art: Er kann es, und du glaubst ihm nicht.'),
  ],
};

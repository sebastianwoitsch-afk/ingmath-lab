/** Bilder zu den Themenkarten Folgen und Reihen. */
import { line, pic, plot, pt, strip, strips } from '@core/knowledge/picture/build';
import type { PictureMap } from '@core/knowledge/picture/place';

const bars = (xs: readonly number[], on: (i: number) => boolean = () => true) => xs.map((h, i) => ({ x: i + 1, h, on: on(i) }));

export const SQ_PICTURES: PictureMap = {
  'sq/sequences': [
    pic('two-ways', 'Das sieht wilder aus', 'Aus jedem Glied wird das nächste', { kind: 'flow', nodes: ['2', '5', '14', '41'], go: ['· 3 − 1', '· 3 − 1', '· 3 − 1'], back: ['+ 1, : 3', '+ 1, : 3', '+ 1, : 3'] }, 'Vorwärts mal 3 und minus 1. Willst du zurück, drehst du beides um.'),
    pic('arithmetic', 'neunzehnmal 3', 'Vier Plätze, drei Schritte', line(4, 15, { points: [{ at: 5 }, { at: 8 }, { at: 11 }, { at: 14 }], jumps: [{ from: 5, to: 8, label: '+3' }, { from: 8, to: 11, label: '+3' }, { from: 11, to: 14, label: '+3' }] }), 'Zähl die Bögen: Zum vierten Glied sind es drei. Es ist immer einer weniger als die Platznummer.'),
    pic('geometric', 'Auch der Ball gehört hierher', 'Höhe des Balls vor jedem Aufprall', plot([], [0.4, 6.6], [0, 4.4], { bars: bars([4, 2, 1, 0.5, 0.25, 0.125]), xStep: 1 }), 'Jede Säule ist halb so hoch wie die davor. Die Abstände werden kleiner, der Faktor bleibt gleich.'),
  ],
  'sq/limits': [
    pic('big-n', 'geht gegen 0', 'Die Glieder von 5/n', plot([], [0, 12], [0, 5.5], { points: Array.from({ length: 11 }, (_, i) => pt(i + 1, 5 / (i + 1))), asymptotes: [{ kind: 'h', at: 0 }] }), 'Die Punkte rücken immer näher an die Achse heran, berühren sie aber nie.'),
    pic('monotone', 'Es fehlt immer etwas', 'n/(n + 1) unter der Decke bei 1', plot([], [0, 12], [0, 1.2], { points: Array.from({ length: 11 }, (_, i) => pt(i + 1, (i + 1) / (i + 2))), asymptotes: [{ kind: 'h', at: 1 }] }), 'Nur nach oben, und nie über die gestrichelte Linie. Dann muss sie sich irgendwo einpendeln.'),
    pic('monotone', 'heißt −1, 1, −1, 1', 'Beschränkt, aber ohne Grenzwert', plot([], [0, 9], [-1.5, 1.5], { points: Array.from({ length: 8 }, (_, i) => pt(i + 1, i % 2 ? 1 : -1)), asymptotes: [{ kind: 'h', at: 1 }, { kind: 'h', at: -1 }] }), 'Boden und Decke gibt es, aber die Punkte springen für immer hin und her.'),
  ],
  'sq/series': [
    pic('idea', 'Das musst du schon können', 'Immer die Hälfte vom Rest', strips(strip('Tag 1', [0.5, 'a', '1/2'], [0.5, 'off']), strip('Tag 2', [0.5, 'a', '1/2'], [0.25, 'b', '1/4'], [0.25, 'off']), strip('Tag 3', [0.5, 'a', '1/2'], [0.25, 'b', '1/4'], [0.125, 'c', '1/8'], [0.125, 'off'])), 'Übrig bleibt immer genau so viel, wie du zuletzt gegessen hast. Voll wird der Streifen nie, länger als eine Tafel auch nicht.'),
    pic('sigma', 'Alle Zahlen von 1 bis 100', 'Zwei Treppen ergeben ein Rechteck', { kind: 'grid', map: ['abbbb', 'aabbb', 'aaabb', 'aaaab'], top: '5 breit', side: '4 hoch', legend: [['a', '10 Kästchen'], ['b', '10 Kästchen, umgedreht']] }, 'Im Rechteck liegen 4 · 5 = 20 Kästchen, die Hälfte davon ist 1 + 2 + 3 + 4.'),
    pic('induction', 'Lass den Anfang nie weg', 'Jeder Stein wirft den nächsten um', { kind: 'flow', nodes: ['n = 1 ✓', 'n = 2', 'n = 3', '…'], go: ['Schritt', 'Schritt', 'Schritt'] }, 'Ohne den Haken beim ersten Stein bleibt die ganze Reihe stehen.'),
  ],
  'sq/convergence': [
    pic('null', 'Jeder Block bringt mehr', 'Höhe des Bücherturms', plot([{ f: '\\ln\\left(x+0{,}5\\right)+0{,}5772', label: '1/n' }, { f: '2-\\frac{1}{2^{x-1}}', label: '1/2ⁿ⁻¹', tone: 'second' }], [1, 40], [0, 5], { asymptotes: [{ kind: 'h', at: 2 }] }), 'Violett: Jedes Buch ist halb so dick wie das davor, der Turm bleibt unter 2. Blau: Die Dicken sind 1/n. Er wächst immer langsamer, hört damit aber nie auf.'),
    pic('compare', 'Das Schöne daran', 'Teilsummen von 1 − 1/2 + 1/3 − …', line(0.4, 1.1, { step: 0.1, points: [{ at: 1, label: 's₁' }, { at: 0.5, label: 's₂' }, { at: 0.8333, label: 's₃' }, { at: 0.5833, label: 's₄' }, { at: 0.6931, label: 'Wert', tone: 'd' }] }), 'Mal rechts, mal links vom Wert, und jedes Mal näher dran.'),
    pic('power', 'heißt', 'Hier darf x liegen', line(-5, 5, { ranges: [{ from: -3, to: 3 }], points: [{ at: -3, open: true }, { at: 3, open: true }, { at: 0, label: 'Mitte' }] }), 'Innen immer, außen nie. Die beiden offenen Kreise am Rand prüfst du einzeln.'),
  ],
};

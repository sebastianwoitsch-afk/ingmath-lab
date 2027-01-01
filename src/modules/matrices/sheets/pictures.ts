/** Bilder zu den Themenkarten Matrizen. */
import { pic, plot, pt } from '@core/knowledge/picture/build';
import type { PictureMap } from '@core/knowledge/picture/place';

type XY = readonly [number, number];
const arrow = (from: XY, to: XY, label?: string) => ({ from, to, arrow: true, ...(label ? { label } : {}) });
const edge = (from: XY, to: XY, label?: string) => ({ from, to, ...(label ? { label } : {}) });
const dash = (from: XY, to: XY, label?: string) => ({ from, to, dashed: true, ...(label ? { label } : {}) });

export const MX_PICTURES: PictureMap = {
  'mx/table': [
    pic('vector', '**Zeile legt sich auf den Vektor**', 'Die Zeile „Bretter“ mal den Auftrag', { kind: 'cells', rows: [{ label: 'Bretter', cells: ['4', '5'], tone: 'a' }, { label: 'Auftrag', cells: ['3', '2'], tone: 'b' }, { label: 'mal', cells: ['12', '10'], tone: 'c' }] }, 'Untereinander malnehmen, dann alles zusammenzählen: 22 Bretter.'),
    pic('product', '**Passt es?**', 'Die mittlere Größe fällt heraus', { kind: 'flow', nodes: ['Auftrag', 'Teile', 'Rohstoff'], go: ['Teile je Produkt', 'Stoff je Teil'] }, 'Zwei Matrizen hintereinander: Was bei der ersten herauskommt, muss bei der zweiten hineinpassen.'),
  ],
  'mx/gauss': [
    pic('matrix', 'Der Kaffee kostet 2 €', 'Beide Zettel als Linien', plot([], [-0.5, 5], [-0.5, 6.5], { lines: [edge([0, 4], [2, 3]), edge([2, 3], [5, 1.5], 'Zettel 1'), edge([0.9, 6.3], [2, 3], 'Zettel 2'), edge([2, 3], [3.1, -0.3])], points: [pt(2, 3, '(2 | 3)')] }), 'Auf jeder Linie liegen alle Preise, die zu einem Zettel passen. Nur im Schnittpunkt stimmen beide.'),
    pic('rank', 'Der **Rang** zählt', 'Wie lese ich die letzte Zeile?', { kind: 'decide', asks: [['links noch eine Zahl?', 'genau eine'], ['rechts auch 0?', 'unendlich viele']], last: 'keine' }, 'Das gilt für Systeme mit genauso vielen Gleichungen wie Unbekannten.'),
  ],
  'mx/inverse': [
    pic('use', 'Einmal umkehren', 'Hin und zurück', { kind: 'flow', nodes: ['x', 'b'], go: ['mal A'], back: ['mal A⁻¹'] }, 'Die Inverse bringt dich vom Ergebnis zurück zum Anfang.'),
  ],
  'mx/basis': [
    pic('mix', 'einmal den ersten und zweimal den zweiten', 'Gemischt aus zwei Richtungen', plot([], [-0.5, 5.8], [-1.8, 2], { lines: [arrow([0, 0], [1, 1], '1-mal'), arrow([1, 1], [3, 0], '2-mal'), arrow([3, 0], [5, -1]), dash([0, 0], [5, -1], 'Ziel')] }), 'Erst einmal (1 | 1), dann zweimal (2 | −1). So landest du bei (5 | −1).'),
  ],
  'mx/transform': [
    pic('columns', '**Die Spalten sind die Ziele.**', 'Um 90° gedreht', plot([], [-2, 4], [-0.5, 3.8], { lines: [arrow([0, 0], [3, 1], 'vorher'), arrow([0, 0], [-1, 3], 'nachher')], points: [pt(3, 1, '(3 | 1)'), pt(-1, 3, '(−1 | 3)')] }), 'Gegen den Uhrzeigersinn, um den Nullpunkt.'),
    pic('chain', '**erst A, dann B**', 'Von rechts nach links', { kind: 'flow', nodes: ['x', 'A · x', 'B · A · x'], go: ['zuerst A', 'dann B'] }, 'A steht neben dem Punkt und ist darum zuerst dran.'),
  ],
  'mx/det': [
    pic('two', '**Diagonale minus Gegendiagonale.**', 'Aus 1 Kästchen werden 6', plot([], [-0.5, 4.8], [-0.5, 2.6], { lines: [arrow([0, 0], [3, 0], '1. Spalte'), arrow([0, 0], [1, 2], '2. Spalte'), edge([3, 0], [4, 2]), edge([1, 2], [4, 2]), dash([1, 0], [1, 1]), dash([0, 1], [1, 1])] }), 'Gestrichelt ist das Quadrat von vorher. Das Parallelogramm ist 3 breit und 2 hoch.'),
  ],
  'mx/kernel': [
    pic('kernel', 'Der Kern ist hier eine **Gerade**', 'Alles auf dieser Linie wird null', plot([], [-7, 7], [-2.8, 2.8], { lines: [dash([-6.6, 2.2], [6.6, -2.2], 'Kern'), arrow([0, 0], [-3, 1], '(−3 | 1)')] }), 'Jeder Pfeil auf der gestrichelten Linie landet im Nullpunkt.'),
    pic('gs', 'Zieh vom zweiten seinen Schatten', 'Schatten weg, der Rest steht gerade', plot([], [-0.5, 11], [-3.8, 9], { lines: [arrow([0, 0], [3, 4], 'a'), arrow([0, 0], [10, 5], 'b'), dash([0, 0], [6, 8], 'Schatten'), arrow([0, 0], [4, -3], 'w'), dash([6, 8], [10, 5])] }), 'b ist Schatten plus w. Und w steht senkrecht auf a.'),
  ],
  'mx/eigen': [
    pic('vectors', 'Jedes Vielfache ist genauso richtig', 'Einer bleibt auf seiner Linie, einer kippt', plot([], [-0.5, 5.8], [-0.5, 5.8], { lines: [arrow([0, 0], [5, 5], '5-mal (1 | 1)'), arrow([0, 0], [1, 0], 'vorher'), dash([0, 0], [4, 2], 'nachher')], points: [pt(1, 1, '(1 | 1)')] }), 'Der Pfeil (1 | 1) wird nur länger. Der Pfeil (1 | 0) landet bei (4 | 2) und zeigt danach woandershin.'),
    pic('vectors', 'Nimm eine Zeile, tausch ihre Zahlen', 'Der ganze Weg', { kind: 'flow', nodes: ['sp, det', 'λ', 'v'], go: ['Gleichung lösen', 'Kern suchen'] }, 'Erst die Streckfaktoren, dann zu jedem die Richtung.'),
  ],
  'mx/definite': [
    pic('definite', 'Lauter positive **Einträge** reichen nicht', 'Schale, Kuppe oder Sattel?', { kind: 'decide', asks: [['alle positiv?', 'Schale'], ['erst minus, dann wechselnd?', 'Kuppe']], last: 'Sattel' }, 'Gefragt sind die Hauptminoren. Ist einer genau 0, brauchst du die Eigenwerte.'),
    pic('svd', '**Negativ werden sie nie**', 'Die Halbachsen der Ellipse', plot([], [-3.8, 3.8], [-2.6, 2.6], { lines: [...Array.from({ length: 36 }, (_, i) => { const at = (k: number): XY => [3 * Math.cos((k * Math.PI) / 18), 2 * Math.sin((k * Math.PI) / 18)]; return edge(at(i), at(i + 1)); }), arrow([0, 0], [3, 0], '3'), arrow([0, 0], [0, 2], '2')] }), 'Vorher war es ein Kreis mit dem Radius 1.'),
  ],
};

/** Bilder zu den Themenkarten Gleichungen. */
import { line, pic, plot, pt, strip, strips } from '@core/knowledge/picture/build';
import type { PictureMap } from '@core/knowledge/picture/place';

export const EQUATION_PICTURES: PictureMap = {
  'eq/linear': [
    pic('idea', 'Dasselbe geschrieben', '3x + 2 = 14 auf der Waage', { kind: 'scale', x: 4, steps: [{ left: [3, 2], right: [0, 14], then: 'beide Seiten −2' }, { left: [3, 0], right: [0, 12], then: 'beide Seiten durch 3' }, { left: [1, 0], right: [0, 4] }] }, 'Die Waage bleibt gerade, weil links und rechts immer dasselbe passiert.'),
    pic('formulas', 'nach t', 'Erst hin, dann rückwärts', { kind: 'flow', nodes: ['t', 't²', 's'], go: ['hoch 2', 'mal a/2'], back: ['Wurzel', 'durch a/2'] }, 'Lies oben, was mit t passiert. Unten machst du es rückgängig und fängst dabei rechts an.'),
  ],
  'eq/systems': [
    pic('idea', 'zwei Straßen, die sich kreuzen', '2x + 3y = 12 und x − y = 1', plot(['\\frac{12-2x}{3}', { f: 'x-1', tone: 'second' }], [-1, 7], [-2, 5], { height: 190, points: [{ ...pt(3, 2, '(3 | 2)'), place: 'below' }] }), 'Jede Gerade zeigt alle Lösungen einer Gleichung. Nur im Schnittpunkt stimmen beide.'),
    pic('two', 'Determinante', 'Wenn die Determinante 0 ist', plot(['\\frac{12-2x}{3}', { f: '\\frac{6-2x}{3}', tone: 'second' }], [-1, 7], [-3, 5], { height: 180 }), 'Die Geraden laufen nebeneinander her und treffen sich nie. Das System hat dann keine Lösung.'),
  ],
  'eq/quadratic': [
    pic('square', 'vollständiges Quadrat', 'Das fehlende Eck bei x² + 6x', { kind: 'area', check: true, cols: [['x', 5], ['3', 2.4]], rows: [['x', 5], ['3', 2.4]], cells: [[['x²', 'a'], ['3x', 'b']], [['3x', 'b'], ['9', 'gap']]] }, 'Die zwei Streifen ergeben zusammen 6x. Erst mit dem Eck 9 wird daraus das Quadrat (x + 3)².'),
    pic('pq', 'Diskriminante', 'Zwei Lösungen, eine oder keine', plot(['x^2-8x+12', { f: 'x^2-8x+16', tone: 'second' }, { f: 'x^2-8x+19', tone: 'third' }], [0, 8], [-5, 10], { height: 210, points: [{ ...pt(2, 0, '2'), place: 'left' }, pt(6, 0, '6'), pt(4, 0)] }), 'Dreimal dieselbe Parabel, nur verschieden hoch. Ist D positiv, schneidet sie zweimal, bei D = 0 berührt sie, bei negativem D schwebt sie darüber.'),
  ],
  'eq/rational-radical': [
    pic('rational', 'verboten: \\(x=2\\)', 'Wo 6/(x − 2) den Wert 3 hat', plot(['\\frac{6}{x-2}', { f: '3', tone: 'third', dashed: true }], [-3, 8], [-6, 8], { height: 200, asymptotes: [{ kind: 'v', at: 2 }], points: [pt(4, 3, '(4 | 3)')] }), 'An der roten Linie bei 2 gibt es keinen Wert. Deshalb schreibst du die verbotene Zahl zuerst auf.'),
    pic('radical', 'Die \\(-3\\) war ein Kieselstein', 'Woher die falsche Lösung kommt', plot(['\\sqrt{x+7}-1', { f: 'x', tone: 'second' }, { f: '-\\sqrt{x+7}-1', tone: 'ghost', dashed: true }], [-7, 5], [-5, 4], { height: 210, points: [{ ...pt(2, 2, '2 stimmt'), place: 'left' }, { ...pt(-3, -3, '−3 falsch', true), place: 'below' }] }), 'Quadrieren holt den gestrichelten Ast dazu. Die −3 liegt nur auf ihm, nicht auf der echten Kurve.'),
  ],
  'eq/absolute': [
    pic('equation', '\\left|x-5\\right|=2', 'Zwei Orte mit Abstand 2 von der 5', line(0, 10, { points: [{ at: 5, tone: 'off' }, { at: 3, tone: 'b' }, { at: 7, tone: 'b' }], jumps: [{ from: 5, to: 3, label: '2' }, { from: 5, to: 7, label: '2' }] }), 'Der Betrag fragt nur nach der Entfernung. In beide Richtungen ist sie 2, also gibt es zwei Lösungen.'),
    pic('inequality', '\\left|x-4\\right|<3\\): Mitte', 'Kleiner als 3: nah an der 4', line(-1, 9, { points: [{ at: 4, tone: 'off' }, { at: 1, open: true }, { at: 7, open: true }], ranges: [{ from: 1, to: 7 }] }), 'Ein Stück um die Mitte 4. Die Ränder sind leer, weil der Abstand dort genau 3 ist.'),
    pic('inequality', '\\left|x-4\\right|\\geq3', 'Mindestens 3: weit weg von der 4', line(-1, 9, { points: [{ at: 4, tone: 'off' }, { at: 1 }, { at: 7 }], ranges: [{ to: 1 }, { from: 7 }] }), 'Zwei Stücke außen. Die Ränder sind voll, weil „gleich 3“ hier erlaubt ist.'),
  ],
  'eq/inequalities': [
    pic('idea', 'ein Spiegel am Nullpunkt', 'Mal −1 spiegelt an der Null', line(-5, 5, { points: [{ at: 2, tone: 'a' }, { at: 4, tone: 'b' }, { at: -2, tone: 'a' }, { at: -4, tone: 'b' }], jumps: [{ from: 2, to: -2, label: '' }, { from: 4, to: -4, label: '', tone: 'b' }] }), 'Rechts liegt die 4 weiter rechts als die 2. Nach dem Spiegeln liegt −4 weiter links, also dreht sich das Zeichen.'),
    pic('quadratic', 'Finde die Nullstellen', 'Wo liegt die Parabel unter der Achse?', plot(['x^2-4x+3'], [-1, 5], [-2, 6], { height: 190, areas: [{ curve: 0, from: 1, to: 3 }], points: [{ ...pt(1, 0, '1'), place: 'left' }, pt(3, 0, '3')] }), 'Gefragt ist nur das gefärbte Stück zwischen den Nullstellen 1 und 3.'),
    pic('rational', '\\(\\frac1x<2\\)', 'Wo 1/x kleiner als 2 ist', plot(['\\frac{1}{x}', { f: '2', tone: 'third', dashed: true }], [-3, 3], [-4, 5], { height: 200, asymptotes: [{ kind: 'v', at: 0 }], points: [pt(0.5, 2, '1/2')] }), 'Rechts von 1/2 liegt die Kurve unter 2, und der ganze linke Ast auch. Wer mit x malnimmt, übersieht ihn.'),
  ],
  'eq/polynomial': [
    pic('bisection', 'Regel: Die Mitte', '√2 wird eingekreist', strips(strip('1 bis 2', [8, 'a']), strip('1 bis 1,5', [4, 'a'], [4, 'off']), strip('1,25 bis 1,5', [2, 'off'], [2, 'a'], [4, 'off']), strip('1,375 bis 1,5', [3, 'off'], [1, 'a'], [4, 'off'])), 'Jeder Schritt wirft die Hälfte weg, in der die Nullstelle nicht sein kann. Der Rest halbiert sich immer weiter.'),
    pic('newton', 'ist die Höhe,', 'Ein Newton-Schritt', plot(['x^2-2', { f: '6x-11', tone: 'second', dashed: true }], [0, 3.6], [-3, 9], { height: 210, points: [{ ...pt(3, 7, 'Start 3'), place: 'left' }, pt(11 / 6, 0, 'neu')], lines: [{ from: [3, 0], to: [3, 7], dashed: true }] }), 'Hier startet das Verfahren absichtlich weit weg bei 3. Die gestrichelte Tangente trifft die Achse schon viel näher bei √2.'),
  ],
  'eq/exponential': [
    pic('definition', 'Für \\(b>0\\)', 'Trifft 2ˣ die Zahl 8?', plot(['2^x', { f: '8', tone: 'third', dashed: true }, { f: '-2', tone: 'ghost', dashed: true }], [-4, 4.5], [-3, 11], { height: 200, points: [{ ...pt(3, 8, '(3 | 8)'), place: 'left' }] }), 'Jede positive Höhe wird genau einmal getroffen. Die untere Linie bei −2 trifft der Graph nie.'),
    pic('methods', '\\(5\\cdot1{,}5^x=20\\)', 'Der Film und sein Rückwärtslauf', { kind: 'flow', nodes: ['x', '1,5ˣ', '20'], go: ['1,5 hoch', 'mal 5'], back: ['Logarithmus', 'durch 5'] }, 'Zuletzt wurde mal 5 gerechnet, also teilst du zuerst durch 5. Der Logarithmus kommt danach.'),
  ],
};

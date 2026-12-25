/** Bilder zu den Themenkarten Funktionen. */
import { pic, plot, pt } from '@core/knowledge/picture/build';
import type { PictureMap } from '@core/knowledge/picture/place';

export const FUNCTION_PICTURES: PictureMap = {
  'fn/concept': [
    pic('idea', 'an der Stelle \\(-2\\)', 'Die Maschine x² − 4x', { kind: 'flow', nodes: ['−2', 'x² − 4x', '12'], go: ['einwerfen', 'herausholen'] }, 'Links wirfst du eine Zahl ein, rechts kommt genau eine heraus. Bei −2 ist es immer die 12.'),
    pic('definition', 'senkrechten Lineal', 'Ein Kreis ist kein Funktionsgraph', plot(['\\sqrt{4-x^2}', '-\\sqrt{4-x^2}'], [-4, 4], [-2.8, 2.8], { height: 200, points: [pt(1, Math.sqrt(3)), pt(1, -Math.sqrt(3))], lines: [{ from: [1, -2.7], to: [1, 2.7], dashed: true, label: 'Lineal' }] }), 'Das Lineal trifft zweimal. Zu einem x gäbe es also zwei Ergebnisse, und das ist verboten.'),
    pic('composition', 'gesucht \\(f(g(2))', 'Erst g, dann f', { kind: 'flow', nodes: ['2', '5', '25'], go: ['g: plus 3', 'f: hoch 2'] }, 'Die innere Funktion g kommt zuerst dran, obwohl f weiter links geschrieben steht.'),
  ],
  'fn/linear-quadratic': [
    pic('linear', 'Ergebnis: \\(f(x)=3x+2\\)', 'Steigung 3 zwischen A und B', plot(['3x+2'], [-1, 5], [0, 13], { height: 210, points: [{ ...pt(1, 5, 'A (1 | 5)'), place: 'left' }, { ...pt(3, 11, 'B (3 | 11)'), place: 'left' }], lines: [{ from: [1, 5], to: [3, 5], label: '2 nach rechts' }, { from: [3, 5], to: [3, 11], label: '6 hoch' }] }), 'Teil die Höhe durch die Breite: 6 durch 2 ist 3. Die Gerade steigt also 3 je Schritt.'),
    pic('quadratic', 'Alle drei sind gleich', 'Nullstellen und Scheitel einer Parabel', plot(['(x-1)(x-5)'], [-0.5, 6.5], [-5, 6], { height: 210, points: [{ ...pt(1, 0, '1'), place: 'left' }, pt(5, 0, '5'), { ...pt(3, -4, '(3 | −4)'), place: 'below' }], lines: [{ from: [3, -4], to: [3, 5.5], dashed: true }] }), 'Der Scheitel liegt genau in der Mitte zwischen den Nullstellen. Links und rechts der gestrichelten Linie sieht alles gleich aus.'),
  ],
  'fn/transformations': [
    pic('rules', 'Nimm \\(f(x)=x^2\\)', 'x − 2 schiebt nach rechts', plot(['(x-2)^2', { f: 'x^2', tone: 'ghost' }], [-3, 5], [-1, 6], { height: 190, lines: [{ from: [-2, 4], to: [0, 4], arrow: true, label: '2' }, { from: [0, 0], to: [2, 0], arrow: true }] }), 'Grau ist x², blau ist (x − 2)². Die Klammer wird erst bei 2 null, deshalb wandert jeder Punkt um 2 nach rechts.'),
    pic('symmetry', 'Falte das Blatt', 'Falten oder drehen', plot(['x^4-3x^2', { f: 'x^3-2x', tone: 'second' }], [-2.4, 2.4], [-3, 4], { height: 200 }), 'Blau passt nach dem Falten an der y-Achse genau aufeinander. Violett passt erst nach einer halben Drehung um den Ursprung.'),
    pic('inverse', '\\(x^2=9\\) hat zwei', 'Quadrat und Wurzel gespiegelt', plot([{ f: 'x^2', from: 0 }, { f: '\\sqrt{x}', tone: 'second' }, { f: 'x', tone: 'ghost', dashed: true }], [-0.5, 5], [-0.5, 5], { height: 260, points: [{ ...pt(2, 4, '(2 | 4)'), place: 'left' }, { ...pt(4, 2, '(4 | 2)'), place: 'below' }] }), 'Beim Umkehren tauschen x und y die Plätze. Im Bild ist das eine Spiegelung an der gestrichelten Geraden.'),
  ],
  'fn/polynomials': [
    pic('multiplicity', 'von links unten kommend', 'Durchgehen bei 0, abprallen bei 3', plot(['x\\cdot(x-3)^2'], [-1, 5], [-5, 8], { height: 200, points: [{ ...pt(0, 0, 'durch'), place: 'left' }, { ...pt(3, 0, 'prallt ab'), place: 'below' }] }), 'Bei 0 wechselt der Graph die Seite. Bei 3 berührt er die Achse nur, weil der Faktor doppelt vorkommt.'),
    pic('rational', 'nur eine **Lücke**', 'Eine Gerade mit einem Loch', plot(['x+3'], [-4, 7], [-2, 10], { height: 190, points: [{ ...pt(3, 6, '(3 | 6)', true), place: 'left' }] }), 'Der Kreis ist leer: Genau an dieser einen Stelle gibt es keinen Wert.'),
    pic('asymptotes', 'So siehst du die Hyperbel', 'Zwei Linien geben den Rahmen vor', plot(['\\frac{2x+3}{x-1}'], [-7, 9], [-7, 11], { height: 220, asymptotes: [{ kind: 'v', at: 1 }, { kind: 'h', at: 2 }] }), 'Weit außen schmiegt sich der Graph an die Höhe 2. Bei 1 schießt er links nach unten und rechts nach oben.'),
  ],
  'fn/growth': [
    pic('e-function', 'Beide heben sich gegenseitig auf', 'e-Funktion und ln', plot(['e^x', { f: '\\ln x', tone: 'second' }, { f: 'x', tone: 'ghost', dashed: true }], [-3, 4], [-3, 4], { height: 260, points: [{ ...pt(0, 1, '(0 | 1)'), place: 'left' }, { ...pt(1, 0, '(1 | 0)'), place: 'below' }] }), 'Blau trifft die y-Achse bei 1, violett die x-Achse bei 1. Spiegelst du die eine, bekommst du die andere.'),
    pic('doubling', 'Halbwertszeiten ist', 'Jede Halbwertszeit nimmt die Hälfte', plot(['0.5^x'], [0, 5.2], [0, 1.15], { height: 180, points: [pt(1, 0.5, '1/2'), pt(2, 0.25, '1/4'), pt(3, 0.125, '1/8')] }), 'Unten stehen die Halbwertszeiten. Es fällt immer langsamer, wird aber nie ganz null.'),
    pic('bounded', 'Anfangswert von', 'Die Limo wird warm', plot(['25-20\\cdot e^{-0.05x}'], [0, 100], [0, 30], { height: 180, asymptotes: [{ kind: 'h', at: 25 }], points: [pt(0, 5, 'Start 5')], lines: [{ from: [20, 25 - 20 * Math.exp(-1)], to: [20, 25], label: 'Abstand' }] }), 'Die rote Linie bei 25 ist die Schranke. Nicht die Temperatur schrumpft exponentiell, sondern der Abstand zu ihr.'),
  ],
  'fn/trigonometry': [
    pic('idea', 'Damit ist klar', 'Sinus ist die Höhe, Kosinus die Breite', { kind: 'circle', legs: true, angles: [{ deg: 50, label: 'du' }] }, 'Die Gondel ist 1 m von der Mitte weg. Der Sinus ist die senkrechte Strecke, der Kosinus die waagerechte.'),
    pic('values', 'Gleiche Höhe wie bei 30°', 'Dieselbe Höhe bei 30° und 150°', { kind: 'circle', angles: [{ deg: 30, label: '30°' }, { deg: 150, label: '150°' }, { deg: 210, label: '210°', tone: 'b' }] }, 'Zwei Punkte liegen gleich hoch, dort ist der Sinus 1/2. Bei 210° geht es genauso weit nach unten, also −1/2.'),
    pic('sinusoid', 'Mittellinie:', 'Eine Kurve zwischen 2 und 8', plot(['3\\sin x+5', { f: '5', tone: 'ghost', dashed: true }], [0, 4 * Math.PI], [0, 9.5], { height: 180, piAxis: true, lines: [{ from: [Math.PI / 2, 5], to: [Math.PI / 2, 8], label: 'Ausschlag 3', arrow: true }] }), 'Die gestrichelte Mittellinie liegt bei 5. Von dort geht es 3 nach oben und 3 nach unten.'),
  ],
  'fn/hyperbolic': [
    pic('definition', '**cosh** ist der Mittelwert', 'cosh hängt wie eine Kette', plot(['\\frac{e^x+e^{-x}}{2}', { f: '\\frac{e^x}{2}', tone: 'second', dashed: true }, { f: '\\frac{e^{-x}}{2}', tone: 'third', dashed: true }], [-2.6, 2.6], [0, 5], { height: 200, points: [{ ...pt(0, 1, '(0 | 1)'), place: 'below' }] }), 'Die blaue Kette ist die Summe der zwei gestrichelten Kurven. Weit außen bestimmt nur noch eine davon das Bild.'),
    pic('rules', 'ein **Minus**', 'cosh liegt immer über sinh', plot(['\\frac{e^x+e^{-x}}{2}', { f: '\\frac{e^x-e^{-x}}{2}', tone: 'second' }], [-2.6, 2.6], [-4, 5], { height: 210, points: [pt(0, 0)] }), 'Nach rechts rücken beide Kurven immer enger zusammen, ohne sich zu treffen. Blau ist cosh, violett sinh.'),
  ],
  'fn/limits': [
    pic('idea', 'Von beiden Seiten läuft es', 'Die Brücke mit dem Loch', plot(['x+2'], [-1, 5], [0, 7], { height: 190, points: [{ ...pt(2, 4, '(2 | 4)', true), place: 'left' }] }), 'Auf dem Loch kannst du nicht stehen. Trotzdem siehst du von beiden Seiten, dass es auf Höhe 4 liegt.'),
    pic('one-sided', '**Gegenbeispiel', '1/x läuft bei 0 auseinander', plot(['\\frac{1}{x}'], [-3, 3], [-6, 6], { height: 200, asymptotes: [{ kind: 'v', at: 0 }] }), 'Von links stürzt der Graph ab, von rechts schießt er hoch. Beide Seiten einigen sich nicht.'),
    pic('epsilon', 'Also \\(\\delta=0{,}2\\)', 'ε ist gefordert, δ wird geliefert', plot(['3x+1'], [1.4, 2.6], [5.4, 8.6], { height: 220, xStep: 0.2, yStep: 1, points: [{ ...pt(2, 7, '(2 | 7)'), place: 'below' }], lines: [{ from: [1.4, 7.6], to: [2.2, 7.6], dashed: true, label: 'ε = 0,6' }, { from: [1.4, 6.4], to: [1.8, 6.4], dashed: true }, { from: [2.2, 5.4], to: [2.2, 7.6], dashed: true, label: 'δ = 0,2' }, { from: [1.8, 5.4], to: [1.8, 6.4], dashed: true }] }), 'Bleibt x zwischen 1,8 und 2,2, bleibt das Ergebnis zwischen 6,4 und 7,6. Steiler heißt: δ muss kleiner sein.'),
  ],
};

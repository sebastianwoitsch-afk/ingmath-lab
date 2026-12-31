/** Bilder zu den Themenkarten Komplexe Zahlen und Schwingungen. */
import { pic, plot, pt } from '@core/knowledge/picture/build';
import type { PictureMap } from '@core/knowledge/picture/place';
import type { Drawing } from '@core/knowledge/picture/types';

type P = readonly [number, number];
/** Zeiger vom Nullpunkt, auf Wunsch mit den Wegen nach rechts und oben. */
const arrows = (x: readonly [number, number], y: readonly [number, number], zs: readonly (readonly [P, string])[], legs?: P): Drawing =>
  plot([], x, y, { points: zs.map(([[a, b], label]) => pt(a, b, label)), lines: [...zs.map(([to]) => ({ from: [0, 0] as P, to, arrow: true })), ...(legs ? [{ from: [0, 0] as P, to: [legs[0], 0] as P, dashed: true, label: String(legs[0]) }, { from: [legs[0], 0] as P, to: legs, dashed: true, label: String(legs[1]) }] : [])] });

export const CX_PICTURES: PictureMap = {
  'cx/idea': [
    pic('idea', 'Zweimal eine Vierteldrehung', 'Mal i dreht den Zeiger', arrows([-5, 5], [-1, 5], [[[4, 3], '4 + 3i'], [[-3, 4], 'mal i']]), 'Aus 4 + 3i wird −3 + 4i. Der Zeiger ist gleich lang geblieben und steht jetzt eine Vierteldrehung weiter.'),
    pic('plane', 'Du kannst denselben Zeiger', '3 nach rechts, 4 nach oben, 5 quer hinüber', arrows([-1, 6], [-1, 5], [[[3, 4], '3 + 4i']], [3, 4]), 'Die gestrichelten Wege und der Zeiger bilden ein rechtwinkliges Dreieck. Darum hilft der Pythagoras.'),
    pic('divide', 'Durch 5 kannst du teilen', 'Das Spiegelbild einer Zahl', arrows([-1, 5], [-3, 3], [[[3, 2], '3 + 2i'], [[3, -2], '3 − 2i']]), 'Rechts bleibt rechts. Nur oben und unten sind vertauscht.'),
  ],
  'cx/polar': [
    pic('euler', 'Lies', 'Der Kosinus liegt, der Sinus steht', { kind: 'circle', legs: true, angles: [{ deg: 60, label: '60°' }] }, 'Bei 60° steht der Zeiger steil: weit nach oben, wenig nach rechts.'),
    pic('roots', 'Gesucht sind alle Zahlen mit', 'Drei Lösungen, gleichmäßig verteilt', { kind: 'circle', angles: [{ deg: 0, label: '0°' }, { deg: 120, label: '120°', tone: 'b' }, { deg: 240, label: '240°', tone: 'c' }] }, 'Dreimal um 120° gedreht ist wieder ganz herum. Bei z³ = 8 ist der Kreis 2 groß.'),
  ],
  'cx/quadratic': [
    pic('quadratic', 'Beide Lösungen sind Spiegelbilder', 'Die Parabel berührt die Achse nicht', plot(['x^2+4x+13'], [-7, 3], [0, 30], { points: [pt(-2, 9, 'tiefster Punkt')] }), 'Der tiefste Punkt liegt bei −2, das ist der Teil ohne i. Er schwebt 9 über der Achse, und die Wurzel daraus ist die 3 vor dem i.'),
    pic('phasor', 'Bei Gleichstrom zählst du', 'Widerstände als Zeiger', arrows([-1, 6], [-1, 5], [[[3, 4], 'Z = 5 Ω']], [3, 4]), 'Widerstand 3 Ω nach rechts, Spule 4 Ω nach oben. Zusammen sind das 5 Ω und nicht 7.'),
  ],
  'cx/swing': [
    pic('second', 'Zu jeder Zahl gehört', 'Vom Strich zur Lösung', { kind: 'flow', nodes: ['y″, y′, y', 'λ², λ, 1', 'λ₁ und λ₂', 'Lösung y'], go: ['Striche zählen', 'pq-Formel', 'e hoch'] }, 'Aus der schweren Gleichung wird für einen Moment eine quadratische, und die kannst du längst.'),
    pic('vibration', '**Realteil** in die e-Funktion', 'Es schwingt und wird schwächer', plot(['4e^{-0.3x}\\cdot\\cos(2x)', { f: '4e^{-0.3x}', tone: 'third', dashed: true }, { f: '-4e^{-0.3x}', tone: 'third', dashed: true }], [0, 9], [-5, 5], { points: [pt(0, 4, 'Start')] }), 'Gestrichelt ist die Hülle aus der e-Funktion. Sie gibt vor, wie weit es noch ausschlagen darf.'),
    pic('vibration', 'Du musst nicht einmal', 'Schwingen, Grenzfall, Kriechen', plot([{ f: '4e^{-0.4x}\\cdot\\cos(2x)', tone: 'main' }, { f: '4\\cdot(1+2x)\\cdot e^{-2x}', tone: 'second' }, { f: '4.2e^{-0.4x}-0.2e^{-8.4x}', tone: 'third' }], [0, 7], [-4, 5]), 'Eine Kurve pendelt nach. Eine geht am schnellsten zurück, ohne zu schwingen. Die dritte kriecht.'),
  ],
  'cx/drive': [
    pic('forced', 'Schau auf den Nenner', 'Der Gipfel bei der Resonanz', plot([{ f: '\\frac{3}{|4-x^2|}' }], [0, 5], [0, 8], { asymptotes: [{ kind: 'v', at: 2 }] }), 'Unten steht das Tempo des Antriebs, nach oben der Ausschlag. Bei 2 trifft er den Eigentakt.'),
    pic('forced', 'Bei \\(y\'\'+4y=3\\cos(2x)\\)', 'Genau im Takt: Es wächst und wächst', plot(['0.75x\\cdot\\sin(2x)', { f: '0.75x', tone: 'third', dashed: true }, { f: '-0.75x', tone: 'third', dashed: true }], [0, 12], [-9, 9]), 'Jeder Schubs kommt oben drauf. Die gestrichelten Geraden zeigen den Ausschlag, er wächst gleichmäßig.'),
    pic('system', '**Der Trick:**', 'Zwei Tanks treffen sich in der Mitte', plot([{ f: '50+30e^{-0.2x}' }, { f: '50-30e^{-0.2x}', tone: 'second' }, { f: '50', tone: 'third', dashed: true }], [0, 20], [0, 90], { points: [pt(0, 80, '80'), pt(0, 20, '20')] }), 'Die Mitte bleibt bei 50 cm, nur der Unterschied verschwindet.'),
  ],
};

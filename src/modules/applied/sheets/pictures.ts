/** Bilder zu den Themenkarten „Vom Text zur Gleichung“ und „Welcher Weg passt?“. */
import { pic, plot, pt, strip, strips } from '@core/knowledge/picture/build';
import type { PictureMap } from '@core/knowledge/picture/place';

export const APPLIED_PICTURES: PictureMap = {
  'eq/word': [
    pic('whole', 'Meint die Zahl im Text den', 'Teil oder Rest?', strips(strip('vorher', [4, 'b', '80 cm']), strip('danach', [3, 'a', '60 cm'], [1, 'gap', '20 cm'])), 'Das gestrichelte Viertel ist abgesägt, die 60 cm sind der Rest, also drei Viertel. Ein Viertel ist 20 cm, die ganze Stange war 80 cm lang.'),
    pic(
      'square',
      'Aus einem Blech von 60',
      'Der Boden des Kastens',
      { kind: 'area', check: false, cols: [['x', 1.4], ['60 − 2x', 6], ['x', 1.4]], rows: [['x', 1.4], ['40 − 2x', 3.6], ['x', 1.4]], cells: [[['', 'gap'], ['Rand', 'b'], ['', 'gap']], [['Rand', 'b'], ['Boden', 'a'], ['Rand', 'b']], [['', 'gap'], ['Rand', 'b'], ['', 'gap']]] },
      'Auf jeder Seite fehlt ein x, links und rechts, oben und unten. Darum steht zweimal 2x in der Gleichung.',
    ),
    pic('growth', 'Wann sind es 1600', 'Plus 50 gegen mal 2', plot(['100\\cdot 2^x', { f: '100+50x', tone: 'second' }], [0, 4.6], [0, 1800], { height: 200, points: [{ ...pt(4, 1600, '1600'), place: 'left' }, { ...pt(4, 300, '300'), place: 'below' }] }), 'Am Anfang liegen beide fast gleichauf. Beim Malnehmen wird der Zuwachs selbst immer größer.'),
  ],
  'eq/choose': [
    pic('equation', '\\text{(Wurzel)}', 'x unten oder x oben', plot(['x^3', { f: '2^x', tone: 'second' }, { f: '8', tone: 'third', dashed: true }], [0, 4], [0, 12], { height: 200, points: [{ ...pt(2, 8, 'x³ = 8'), place: 'left' }, { ...pt(3, 8, '2ˣ = 8'), place: 'below' }] }), 'Beide Gleichungen haben rechts die 8, aber verschiedene Lösungen. Deshalb brauchen sie auch verschiedene Werkzeuge.'),
    pic('model', 'Drei Fragen trennen', 'Drei Fragen zum Modell', { kind: 'decide', asks: [['Wird gemessen?', 'Normalverteilung'], ['Ursache gesucht?', 'Vierfeldertafel'], ['Wird zurückgelegt?', 'Bernoulli']], last: 'Auswahlen zählen' }, 'Fang oben an und nimm die erste Frage, bei der du Ja sagst.'),
  ],
};

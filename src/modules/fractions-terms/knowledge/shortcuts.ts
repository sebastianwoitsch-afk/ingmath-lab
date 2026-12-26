/** Abkürzungen A1 Zuhaltemethode (statt Koeffizientenvergleich) und A9 Mitte und Abstand (statt Probieren bei Vieta). */
import type { Law } from '@core/knowledge/types';
import { frBug, frSkill } from '../ids';
import { L, law, tex } from './helpers';

export const SHORTCUT_LAWS: readonly Law[] = [
  law({
    id: L('cover-up'),
    kind: 'shortcut',
    code: 'A1',
    title: 'Zuhaltemethode',
    statement: tex`\frac{p(x)}{(x-a)(x-b)}=\frac{A}{x-a}+\frac{B}{x-b},\quad A=\frac{p(a)}{a-b}`,
    check: 'none',
    conditions: { variables: [] },
    conditionsText: 'Nenner zerfällt in verschiedene Linearfaktoren, Zählergrad kleiner als Nennergrad',
    derivedFrom: [L('partial-fractions')],
    derivation: {
      idea: 'Mit (x − a) multiplizieren und x = a einsetzen: Alle anderen Brüche werden 0, übrig bleibt A. Beispiel (5x − 1)/((x − 1)(x + 1)):',
      kind: 'argument',
      steps: [
        { latex: tex`\frac{5\cdot 1-1}{1+1}`, because: 'A: (x − 1) zuhalten, x = 1 einsetzen' },
        { latex: tex`2`, because: 'A = 2' },
      ],
    },
    howTo: ['Nenner in Linearfaktoren zerlegen.', 'Für A: Faktor (x − a) im Nenner zuhalten, im Rest x = a einsetzen.', 'Genauso für jeden weiteren Faktor.', 'Bei doppelten Nullstellen liefert die Methode nur den Koeffizienten der höchsten Potenz – den Rest per Einsetzen eines weiteren x-Werts.'],
    mnemonics: [{ text: 'Zuhalten, einsetzen, ablesen.', type: 'satz', caveat: 'bei doppelten Nullstellen nur der Koeffizient vor (x − a)²' }],
    pitfalls: [frBug('pbz-missing-square')],
    mistakes: ['Den zugehaltenen Faktor mit einsetzen – dann steht eine Division durch 0 da.'],
    rules: [],
    skills: [frSkill('partial-fractions'), frSkill('partial-fractions-double')],
    replaces: {
      lawIds: [L('partial-fractions')],
      when: 'Der Nenner hat nur einfache Nullstellen (verschiedene Linearfaktoren).',
      shortWay: [tex`A=\frac{5\cdot 1-1}{1+1}`, tex`B=\frac{5\cdot(-1)-1}{-1-1}`, tex`\frac{2}{x-1}+\frac{3}{x+1}`],
      longWay: [
        tex`5x-1=A\cdot(x+1)+B\cdot(x-1)`,
        tex`5x-1=(A+B)\cdot x+(A-B)`,
        tex`A+B=5\ \text{und}\ A-B=-1`,
        tex`A=2,\ B=3`,
        tex`\frac{2}{x-1}+\frac{3}{x+1}`,
      ],
    },
    tags: ['formelsammlung', 'ingenieur'],
  }),
  law({
    id: L('middle-distance'),
    kind: 'shortcut',
    code: 'A9',
    title: 'Mitte und Abstand: zwei Zahlen ohne Raten',
    statement: tex`r,s=m\pm d\quad\text{mit}\quad d^2=m^2-r\cdot s`,
    check: 'none',
    conditions: { variables: [] },
    conditionsText: 'm ist die halbe Summe der beiden Zahlen; bei x² + px + q ist m = −p/2 und r·s = q',
    derivedFrom: [L('binomial-3'), L('vieta')],
    derivation: {
      idea: 'Zwei Zahlen liegen immer gleich weit links und rechts von ihrer Mitte m. Sie heißen also m − d und m + d. Malgenommen ergibt das nach der dritten binomischen Formel m² − d². Beispiel x² − 4x − 12:',
      kind: 'argument',
      steps: [
        { latex: tex`(2+d)(2-d)=-12`, because: 'Die Zahlen ergeben zusammen 4, ihre Mitte ist 2; malgenommen müssen sie −12 ergeben' },
        { latex: tex`4-d^2=-12`, because: 'dritte binomische Formel', lawId: L('binomial-3') },
        { latex: tex`d^2=16`, because: 'umstellen: d² = Mitte² − Produkt, also 4 + 12' },
        { latex: tex`d=4\lor d=-4`, because: 'beide Fälle führen zu 2 + 4 = 6 und 2 − 4 = −2, also x² − 4x − 12 = (x − 6)(x + 2)', lawId: L('vieta') },
      ],
    },
    howTo: ['Vor x² muss eine 1 stehen, sonst erst ausklammern.', 'Mitte: mittlere Zahl halbieren und das Vorzeichen umdrehen.', 'd² = Mitte² − letzte Zahl. Ist die letzte Zahl negativ, wird daraus plus.', 'Wurzel ziehen, dann Mitte + d und Mitte − d. Das sind die Nullstellen.', 'Ist d² keine Quadratzahl, gibt es keine ganzen Zahlen. Ist d² negativ, geht die Zerlegung gar nicht.'],
    mnemonics: [{ text: 'Mitte zum Quadrat, minus die letzte Zahl, daraus die Wurzel.', type: 'satz' }],
    pitfalls: [frBug('vieta-sign')],
    mistakes: ['Die Zahlen 6 und −2 sind die Nullstellen. In den Klammern stehen sie mit umgedrehtem Vorzeichen: (x − 6)(x + 2).'],
    outlook: ['Schreibst du m = −p/2, steht da genau die pq-Formel.'],
    rules: [],
    skills: [frSkill('factor-vieta')],
    replaces: {
      lawIds: [L('vieta')],
      when: 'Du findest die zwei Zahlen nicht auf einen Blick, zum Beispiel bei großen Zahlen.',
      shortWay: [tex`m=5`, tex`d^2=25+119=144`, tex`5+12=17,\quad 5-12=-7`, tex`(x-17)(x+7)`],
      longWay: [tex`x^2-10x-119`, tex`119=1\cdot 119`, tex`\text{nicht durch 2, 3, 5 teilbar}`, tex`119=7\cdot 17`, tex`7-17=-10`, tex`(x+7)(x-17)`],
    },
    tags: ['formelsammlung', 'klausur'],
  }),
];

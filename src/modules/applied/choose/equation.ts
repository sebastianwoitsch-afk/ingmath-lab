/** Welcher Weg? Gleichungen aller Art. Die Aufgaben kommen aus den Aufgabentypen des Bereichs Gleichungen. */
import { parseLatex as P } from '@core/cas/adapter/latex-parser';
import type { DifficultyLevel, Rng, TaskCore } from '@core/learning/types';
import { bugPatternId } from '@core/ids';
import { expEquationGen } from '../../equations/generators/advanced';
import { ISOLATED, nonZero, signed, X } from '../../equations/generators/common';
import { fractionEqGen, linearGen } from '../../equations/generators/linear';
import { absoluteGen, radicalGen, rationalGen } from '../../equations/generators/quadratic';
import { eqBug } from '../../equations/ids';
import { EQ_STRATEGY } from '../../equations/rules';
import type { Spec } from '../story';
import { B, CHOOSE, eqGen } from '../ids';
import { chooserGenerators, type Look, type Method } from './kit';

type K = 'sort' | 'lcd' | 'abs' | 'square' | 'domain' | 'power' | 'log' | 'cube';

const METHODS: Readonly<Record<K, Method>> = {
  sort: { name: 'Klammern auflösen und x auf eine Seite bringen', sign: 'x kommt nur einfach vor: kein Quadrat, keine Wurzel, nichts im Nenner.', needs: 'So einfach ist es erst, wenn x nur noch in erster Potenz und ohne Bruch, Wurzel oder Betrag vorkommt.' },
  lcd: { name: 'Mit dem Hauptnenner malnehmen', sign: 'Es gibt Brüche, aber in den Nennern stehen nur Zahlen. Einmal malnehmen, und sie sind weg.', needs: 'Dafür müssten Brüche mit Zahlen im Nenner dastehen.' },
  abs: { name: 'Zwei Fälle unterscheiden: plus und minus', sign: 'x steht zwischen Betragsstrichen. Der Inhalt darf positiv oder negativ sein.', needs: 'Zwei Fälle brauchst du bei einem Betrag. Hier gibt es keinen.' },
  square: { name: 'Wurzel allein stellen, quadrieren, Probe machen', sign: 'x steht unter einer Wurzel. Quadrieren holt es heraus, aber dabei können falsche Lösungen dazukommen.', needs: 'Quadrieren hilft, wenn x unter einer Wurzel steht. Hier macht es die Gleichung nur schwerer.' },
  domain: { name: 'Erst verbotene Zahlen notieren, dann mit dem Nenner malnehmen', sign: 'x steht im Nenner. Der darf nie null werden.', needs: 'Verbotene Zahlen gibt es, wenn x im Nenner steht. Das ist hier nicht so.' },
  power: { name: 'Beide Seiten als Potenz derselben Basis schreiben', sign: 'x steht in der Hochzahl, und die andere Seite ist eine glatte Potenz derselben Basis. Dann vergleichst du nur die Hochzahlen.', needs: 'Dafür müsste x in der Hochzahl stehen und die andere Seite eine glatte Potenz derselben Basis sein.' },
  log: { name: 'Potenz allein stellen, dann logarithmieren', sign: 'x steht in der Hochzahl, und glatt geht es nicht auf. Der Logarithmus holt x herunter.', needs: 'Logarithmieren holt x aus der Hochzahl. Hier steht x gar nicht dort.' },
  cube: { name: 'Potenz allein stellen, dann die dritte Wurzel ziehen', sign: 'x steht unten in der Potenz, die Hochzahl ist eine Zahl. Die dritte Wurzel macht das rückgängig.', needs: 'Die dritte Wurzel hilft bei x³, also wenn x unten steht.' },
};

const from = (gen: Spec) => (rng: Rng, d: DifficultyLevel): TaskCore => gen.makeCore(rng, d, 'scratchpad');
const POWER_NOT_ROOT = ['Die passende Wurzel ziehen', 'Eine Wurzel hilft, wenn x unten steht wie bei x³. Hier steht x oben in der Hochzahl.', B.rootOrLog] as const;

/** Steht rechts eine glatte Potenz, reicht der Vergleich der Hochzahlen. */
const expo = (rng: Rng, smooth: boolean, d: DifficultyLevel): TaskCore | null => {
  const base = { instruction: '', targetForms: ISOLATED, domain: X, askSolutionSet: true };
  if (smooth) {
    const [b, k] = rng.pick([[2, 3], [2, 4], [2, 5], [2, 6], [3, 2], [3, 3], [3, 4], [5, 2], [5, 3], [10, 2], [10, 3]] as const);
    const a = d <= 1 ? 1 : rng.int(2, 5);
    const s = rng.int(-3, 3);
    return { ...base, start: P(`${a === 1 ? '' : `${a}\\cdot `}${b}^{x${s === 0 ? '' : signed(s)}}=${a * b ** k}`) };
  }
  return expEquationGen.makeCore(rng, 3, 'scratchpad');
};

const looks = (rng: Rng): Look => {
  const [a, b] = [rng.int(1, 9), nonZero(rng, -9, 9)];
  const none = 'Es gibt keine Lösung, das siehst du sofort.';
  return rng.pick<() => Look>([
    () => ({ term: `\\sqrt{x${signed(b)}}=-${a}`, right: none, why: 'Eine Wurzel ist nie negativ, egal was darunter steht.', wrong: [['Quadrieren liefert die Lösung.', 'Quadrieren liefert eine Zahl, aber die Probe geht schief. Es ist eine Scheinlösung.', bugPatternId('core', 'extraneous-kept')], ['Es gibt zwei Lösungen, plus und minus.', 'Das Wurzelzeichen meint immer nur den Wert, der nicht negativ ist.'], ['Man muss logarithmieren.', 'x steht unter einer Wurzel, nicht in einer Hochzahl.', B.rootOrLog]] }),
    () => ({ term: `\\left|x${signed(b)}\\right|=-${a}`, right: none, why: 'Ein Betrag ist ein Abstand. Ein Abstand ist nie negativ.', wrong: [['Zwei Fälle, also zwei Lösungen.', 'Fälle lohnen sich nur, wenn rechts keine negative Zahl steht.'], ['Man lässt die Striche weg und rechnet.', 'Dann bekommst du eine Zahl, aber die Probe geht schief.', eqBug('abs-one-case')], ['Quadrieren hilft weiter.', 'Das Quadrat versteckt das Minus nur. Eine Lösung entsteht dadurch nicht.']] }),
    () => ({ term: `${rng.pick([2, 3, 5, 10])}^{x}=-${a}`, right: none, why: 'Eine Potenz mit positiver Basis ist immer positiv, auch bei negativer Hochzahl.', wrong: [['x ist negativ.', 'Eine negative Hochzahl macht einen kleinen Bruch, aber nichts Negatives.', bugPatternId('core', 'negative-exponent-sign')], ['Logarithmieren hilft weiter.', 'Aus einer negativen Zahl gibt es keinen Logarithmus.'], ['x ist 0.', 'Mit Hochzahl 0 kommt 1 heraus.']] }),
    () => ({ term: `\\frac{${a}}{x${signed(b)}}=0`, right: none, why: 'Ein Bruch ist nur null, wenn der Zähler null ist. Der Zähler ist hier eine feste Zahl.', wrong: [[`x = ${-b} ist die Lösung.`, 'Genau diese Zahl ist verboten, sie macht den Nenner null.', bugPatternId('core', 'domain-ignored')], ['x = 0 ist die Lösung.', 'Setz ein: Der Bruch hat dann einen Wert, aber nicht null.'], ['Mit dem Nenner malnehmen liefert x.', 'Dann steht eine Zahl gleich 0 da, und x ist verschwunden.']] }),
    () => ({ term: `x${signed(b)}=x${signed(b + a)}`, right: none, why: 'Auf beiden Seiten steht dasselbe x. Zieh es ab, dann bleiben zwei verschiedene Zahlen.', wrong: [['x = 0 ist die Lösung.', 'Setz 0 ein: Links und rechts stehen verschiedene Zahlen.'], ['Jede Zahl ist eine Lösung.', 'Das gälte nur, wenn auch die Zahlen gleich wären.'], ['Erst x auf eine Seite bringen, dann durch 2 teilen.', 'Beim Abziehen verschwindet x ganz.', eqBug('move-without-sign')]] }),
  ])();
};

export const CHOOSE_EQUATION = chooserGenerators<K>({
  skill: CHOOSE.equation,
  id: eqGen('choose-equation'),
  pickId: eqGen('choose-equation-pick'),
  title: 'Erst entscheiden, dann rechnen',
  instruction: 'Löse die Gleichung und gib alle Lösungen an.',
  thing: 'Gleichung',
  methods: METHODS,
  bugs: [B.rootOrLog, eqBug('abs-one-case')],
  policy: () => ({ maxAbsCoefficient: 1000, maxAbsIntermediate: 1000, maxDenominator: 60, maxExponent: 10, allowNegative: true }),
  looks,
  families: {
    sort: { right: 'sort', rules: EQ_STRATEGY.linear, core: from(linearGen), wrong: ['square', 'domain', 'abs'] },
    lcd: { right: 'lcd', rules: EQ_STRATEGY.linear, core: from(fractionEqGen), wrong: ['domain', 'square', 'abs'] },
    abs: { right: 'abs', rules: EQ_STRATEGY.absolute, core: from(absoluteGen), wrong: ['square', 'domain'], special: ['Betragsstriche weglassen und auflösen', 'Damit findest du nur eine der beiden Lösungen. Der Inhalt darf auch negativ sein.', eqBug('abs-one-case')] },
    square: { right: 'square', rules: EQ_STRATEGY.radical, core: from(radicalGen), wrong: ['abs', 'sort', 'log'] },
    domain: { right: 'domain', rules: EQ_STRATEGY.rational, core: (rng, d) => ({ ...from(rationalGen)(rng, d), requireDomain: true }), wrong: ['square', 'log'], special: ['Nenner einfach weglassen', 'Ein Nenner verschwindet nur, wenn du beide Seiten damit malnimmst.'] },
    power: { right: 'power', rules: EQ_STRATEGY.exponential, core: (rng, d) => expo(rng, true, d), longer: { log: 'Logarithmieren klappt auch. Rechts steht aber schon eine glatte Potenz.' }, wrong: ['sort'], special: POWER_NOT_ROOT },
    log: { right: 'log', rules: EQ_STRATEGY.exponential, core: (rng, d) => expo(rng, false, d), wrong: ['power', 'sort'], special: POWER_NOT_ROOT },
    cube: {
      right: 'cube',
      rules: EQ_STRATEGY.cubic,
      core: (rng, d) => {
        const [k, a, c] = [rng.int(2, d <= 1 ? 6 : 5) * rng.pick([1, 1, -1]), d <= 1 ? 1 : rng.int(2, 5), d >= 3 ? nonZero(rng, -9, 9) : 0];
        return { instruction: '', targetForms: ISOLATED, domain: X, askSolutionSet: true, start: P(`${a === 1 ? '' : a}x^3${c ? signed(c) : ''}=${a * k ** 3 + c}`) };
      },
      wrong: ['sort'],
      special: ['Logarithmieren', 'Der Logarithmus holt x aus der Hochzahl. Hier steht x unten, und oben steht eine feste 3.', B.rootOrLog],
      longer: {},
    },
  },
  levels: {
    1: [['sort', 1], ['abs', 1], ['cube', 1], ['power', 1]],
    2: [['sort', 3], ['lcd', 2], ['square', 1], ['power', 2], ['domain', 1], ['cube', 2]],
    3: [['lcd', 3], ['square', 2], ['domain', 2], ['log', 3], ['abs', 3], ['cube', 3]],
    4: [['lcd', 4], ['square', 3], ['domain', 3], ['log', 3], ['abs', 4]],
    5: [['square', 4], ['domain', 4], ['log', 3], ['lcd', 4]],
  },
});

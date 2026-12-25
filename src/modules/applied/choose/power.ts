/** Welcher Weg? Potenzen, Wurzeln und Logarithmen. Die Aufgaben kommen aus den Aufgabentypen des Bereichs. */
import { bugPatternId } from '@core/ids';
import type { DifficultyLevel, Rng, TaskCore } from '@core/learning/types';
import { logCombineGen } from '../../powers-roots/generators/logs';
import { sameExponentGen } from '../../powers-roots/generators/numeric';
import { powerOfPowerGen, productSameBaseGen, quotientSameBaseGen } from '../../powers-roots/generators/powers';
import { partialRootGen, rationalizeGen } from '../../powers-roots/generators/roots';
import { prBug } from '../../powers-roots/ids';
import type { Spec } from '../story';
import { CHOOSE, prGen } from '../ids';
import { chooserGenerators, type Look, type Method } from './kit';

type K = 'add' | 'sub' | 'times' | 'bases' | 'pull' | 'clean' | 'logs';

const METHODS: Readonly<Record<K, Method>> = {
  add: { name: 'Gleiche Basis, mal: Hochzahlen addieren', sign: 'Potenzen mit derselben Basis werden malgenommen.', needs: 'Hochzahlen addierst du nur, wenn Potenzen mit derselben Basis malgenommen werden.' },
  sub: { name: 'Gleiche Basis, geteilt: Hochzahlen abziehen', sign: 'Potenzen mit derselben Basis stehen über und unter dem Bruchstrich.', needs: 'Hochzahlen ziehst du ab, wenn durch eine Potenz mit derselben Basis geteilt wird.' },
  times: { name: 'Potenz einer Potenz: Hochzahlen malnehmen', sign: 'Eine ganze Potenz wird noch einmal hochgenommen.', needs: 'Hochzahlen malnehmen darfst du nur bei der Potenz einer Potenz.' },
  bases: { name: 'Gleiche Hochzahl: erst die Basen malnehmen', sign: 'Die Hochzahlen sind gleich, die Basen verschieden, und das Produkt der Basen ist eine bequeme Zahl.', needs: 'Dafür bräuchtest du verschiedene Basen mit derselben Hochzahl.' },
  pull: { name: 'Quadratzahl suchen und aus der Wurzel ziehen', sign: 'Unter der Wurzel steckt eine Quadratzahl als Faktor. Die Wurzel im Nenner ist hier kein Thema.', needs: 'Dafür müsste unter einer Wurzel eine Quadratzahl als Faktor stecken.' },
  clean: { name: 'Mit der Wurzel aus dem Nenner erweitern', sign: 'Im Nenner steht eine Wurzel. Erweitern macht daraus eine ganze Zahl.', needs: 'Erweitern hilft, wenn im Nenner eine Wurzel steht.' },
  logs: { name: 'Logarithmen zu einem zusammenfassen', sign: 'Mehrere Logarithmen mit derselben Basis: Plus wird mal, Minus wird geteilt, eine Zahl davor wird Hochzahl.', needs: 'Dafür müssten Logarithmen dastehen.' },
};

const from = (gen: Spec) => (rng: Rng, d: DifficultyLevel): TaskCore => gen.makeCore(rng, d, 'scratchpad');
const core = (s: string) => bugPatternId('core', s);

const looks = (rng: Rng): Look => {
  const [m, n] = [rng.int(2, 5), rng.int(6, 9)];
  const x = rng.pick(['x', 'a', 'y']);
  const [p, q] = rng.pick([[9, 16], [16, 9], [36, 64], [25, 144], [64, 36]] as const);
  const [u, v] = [rng.int(2, 9), rng.int(2, 9)];
  return rng.pick<() => Look>([
    () => ({ term: `${x}^{${m}}+${x}^{${n}}`, right: 'Zu einer einzigen Potenz lässt sich das nicht zusammenfassen.', why: `Zwischen den Potenzen steht ein Plus. Höchstens ausklammern geht: ${x} hoch ${m} mal eine Klammer.`, wrong: [[`Es ergibt ${x} hoch ${m + n}.`, 'Hochzahlen addierst du bei Mal, nicht bei Plus.', prBug('add-exponents-on-sum')], [`Es ergibt 2${x} hoch ${m + n}.`, 'Zusammenzählen darf man nur gleiche Potenzen.', prBug('add-exponents-on-sum')], [`Es ergibt ${x} hoch ${m * n}.`, 'Hochzahlen malnehmen gilt nur bei der Potenz einer Potenz.', core('product-multiplies-exponents')]] }),
    () => ({ term: `\\sqrt{${p}+${q}}`, right: `Erst zusammenrechnen: Es ist die Wurzel aus ${p + q}.`, why: `Das ergibt ${Math.sqrt(p + q)}. Eine Wurzel darf man nur bei Mal und Geteilt aufteilen.`, wrong: [[`Einzeln ziehen: ${Math.sqrt(p)} + ${Math.sqrt(q)}.`, 'Bei Plus geht das nicht. Vergleich die Ergebnisse.', core('root-of-sum')], ['Man kann nichts vereinfachen.', 'Doch: Unter der Wurzel stehen zwei Zahlen, die du addieren kannst.'], [`Es ist die Hälfte von ${p + q}.`, 'Wurzelziehen ist nicht halbieren.', prBug('rational-exponent-inverted')]] }),
    () => ({ term: `\\lg\\left(${u}+${v}\\right)`, right: 'Hier gilt kein Logarithmengesetz.', why: `Die Gesetze gelten für Mal, Geteilt und Hoch. Bei Plus rechnest du erst ${u} + ${v} aus.`, wrong: [[`Es ist lg ${u} + lg ${v}.`, `Das wäre der Logarithmus von ${u} mal ${v}.`, prBug('log-sum-of-arguments')], [`Es ist lg ${u} mal lg ${v}.`, 'So ein Gesetz gibt es nicht.', prBug('log-sum-of-arguments')], [`Es ist ${u + v}.`, 'Der Logarithmus fragt nach der Hochzahl zur Basis 10, er verschwindet nicht einfach.']] }),
    () => ({ term: `${u}\\cdot ${x}^{${m}}`, right: `Die Hochzahl gehört nur zu ${x}.`, why: `Ohne Klammer gilt eine Hochzahl nur für das, was direkt davor steht.`, wrong: [[`Es ist dasselbe wie (${u}${x}) hoch ${m}.`, `Dann würde auch die ${u} hochgenommen.`, prBug('coefficient-not-powered')], [`Es ist ${u * m}${x}.`, 'Eine Hochzahl ist kein Faktor.', prBug('base-times-exponent')], [`Es ist ${x} hoch ${u * m}.`, 'Die Zahl davor hat mit der Hochzahl nichts zu tun.']] }),
    () => ({ term: `${u}^{${m}}\\cdot ${u + 1}^{${m + 1}}`, right: 'Weder Basen noch Hochzahlen sind gleich: Hier hilft kein Gesetz direkt.', why: `Man könnte einen Faktor ${u + 1} abspalten, dann sind die Hochzahlen gleich.`, wrong: [[`Es ist ${u * (u + 1)} hoch ${2 * m + 1}.`, 'Basen malnehmen und Hochzahlen addieren zugleich gibt es nicht.', core('product-multiplies-exponents')], [`Es ist ${u * (u + 1)} hoch ${m}.`, `Ein Faktor ${u + 1} fehlt noch.`], [`Es ist ${2 * u + 1} hoch ${m}.`, 'Basen werden bei gleicher Hochzahl malgenommen, nicht addiert.']] }),
  ])();
};

export const CHOOSE_POWER = chooserGenerators<K>({
  skill: CHOOSE.power,
  id: prGen('choose-power'),
  pickId: prGen('choose-power-pick'),
  title: 'Erst entscheiden, dann rechnen',
  instruction: 'Vereinfache so weit wie möglich. Alle Variablen sind positiv.',
  thing: 'Aufgabe',
  methods: METHODS,
  bugs: [core('product-multiplies-exponents'), prBug('add-exponents-on-sum'), prBug('log-sum-of-arguments')],
  policy: () => ({ maxAbsCoefficient: 100_000, maxAbsIntermediate: 100_000, maxDenominator: 64, maxExponent: 12, allowNegative: true }),
  looks,
  families: {
    add: { right: 'add', rules: productSameBaseGen.strategy, core: from(productSameBaseGen), wrong: ['times', 'bases', 'sub'] },
    sub: { right: 'sub', rules: quotientSameBaseGen.strategy, core: from(quotientSameBaseGen), wrong: ['add', 'times', 'clean'] },
    times: { right: 'times', rules: powerOfPowerGen.strategy, core: from(powerOfPowerGen), wrong: ['add', 'bases', 'sub'] },
    bases: { right: 'bases', rules: sameExponentGen.strategy, core: from(sameExponentGen), wrong: ['times', 'pull'], special: ['Hochzahlen addieren', 'Das geht nur bei gleicher Basis. Hier sind die Hochzahlen gleich, nicht die Basen.', core('product-multiplies-exponents')] },
    pull: { right: 'pull', rules: partialRootGen.strategy, core: from(partialRootGen), wrong: ['clean', 'add', 'logs'] },
    clean: { right: 'clean', rules: rationalizeGen.strategy, core: from(rationalizeGen), wrong: ['pull', 'sub', 'logs'] },
    logs: { right: 'logs', rules: logCombineGen.strategy, core: from(logCombineGen), wrong: ['add', 'bases'], special: ['Jeden Logarithmus einzeln ausrechnen', 'Einzeln geht hier keiner glatt auf. Zusammen schon.'] },
  },
  levels: {
    1: [['add', 1], ['times', 1], ['sub', 1], ['pull', 1]],
    2: [['add', 2], ['times', 2], ['sub', 2], ['bases', 1], ['logs', 1]],
    3: [['add', 3], ['bases', 2], ['sub', 3], ['pull', 3], ['clean', 1], ['logs', 2]],
    4: [['add', 4], ['bases', 3], ['times', 4], ['clean', 3], ['logs', 3]],
    5: [['sub', 4], ['clean', 4], ['logs', 4], ['pull', 4], ['bases', 4]],
  },
});

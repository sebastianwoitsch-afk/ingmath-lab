/** Welcher Weg? Faktorisieren: ausklammern, Muster erkennen oder zwei Zahlen suchen. */
import { bugPatternId } from '@core/ids';
import type { Rng, TaskCore } from '@core/learning/types';
import { gcd, nonZero, poly, realX } from '../../fractions-terms/generators/common';
import { frBug } from '../../fractions-terms/ids';
import { FR_STRATEGY } from '../../fractions-terms/rules';
import { CHOOSE, frGen } from '../ids';
import { chooserGenerators, type Look, type Method } from './kit';

type K = 'common' | 'diff' | 'square' | 'vieta' | 'first';

const METHODS: Readonly<Record<K, Method>> = {
  common: { name: 'Gemeinsamen Faktor ausklammern, dann ist man fertig', sign: 'Jedes Glied enthält denselben Faktor. In der Klammer bleibt nichts mehr zu zerlegen.', needs: 'Es gibt keinen Faktor, der in jedem Glied steckt.' },
  diff: { name: 'Dritte binomische Formel: Quadrat minus Quadrat', sign: 'Zwei Glieder, beide Quadrate, dazwischen ein Minus. Ein Mittelglied gibt es nicht.', needs: 'Die dritte binomische Formel braucht genau zwei Quadrate mit einem Minus dazwischen.' },
  square: { name: 'Erste oder zweite binomische Formel: ein Quadrat', sign: 'Vorne und hinten stehen Quadrate, und in der Mitte steht genau das doppelte Produkt.', needs: 'Prüf die Mitte: Dort müsste genau das doppelte Produkt der beiden Wurzeln stehen. Das passt hier nicht.' },
  vieta: { name: 'Zwei Zahlen suchen: Produkt und Summe', sign: 'Drei Glieder, vor x² steht nichts, und die Mitte ist nicht das doppelte Produkt.', needs: 'Für zwei Zahlen mit Produkt und Summe brauchst du x², x und eine Zahl. Das ist hier nicht der Fall.' },
  first: { name: 'Zuerst ausklammern, dann die Klammer weiter zerlegen', sign: 'Jedes Glied hat einen gemeinsamen Faktor. Ist er draußen, zeigt sich in der Klammer das nächste Muster.', needs: 'Zum Ausklammern bräuchtest du einen Faktor, der in jedem Glied steckt.' },
};

const task = (cs: readonly number[]): TaskCore => ({ start: poly(cs), instruction: '', targetForms: [{ id: 'fr/fully-factored' as const }], domain: realX });
const factor = FR_STRATEGY.factor;
const CROSS = bugPatternId('core', 'binomial-missing-cross-term');

/** Muster in der Klammer: 0 = x² − b², 1 = (x ± b)², 2 = zwei verschiedene Nullstellen. */
const inner = (rng: Rng): readonly number[] | null => {
  const [r, s] = [nonZero(rng, -7, 7), nonZero(rng, -7, 7)];
  const kind = rng.int(0, 2);
  if (kind === 0) return [-r * r, 0, 1];
  if (kind === 1) return [r * r, -2 * r, 1];
  return r === s || r + s === 0 ? null : [r * s, -(r + s), 1];
};

const looks = (rng: Rng): Look => {
  const [b, k] = [rng.int(2, 9), rng.int(2, 7)];
  return rng.pick<() => Look>([
    () => ({ term: `x^2+${b * b}`, right: 'Der Term lässt sich nicht weiter zerlegen.', why: 'Eine Summe von zwei Quadraten hat keine Nullstelle, also auch keine Faktoren mit reellen Zahlen.', wrong: [[`Er ist gleich (x + ${b})².`, `Ausmultipliziert hätte das noch ${2 * b}x in der Mitte.`, CROSS], [`Er ist gleich (x + ${b})(x − ${b}).`, 'Das ergibt ein Minus vor der Zahl, kein Plus.', frBug('binomial-last-sign')], [`Er ist gleich x(x + ${b * b}).`, 'In der Zahl steckt kein x, also kannst du keins ausklammern.', frBug('factor-missing-one')]] }),
    () => ({ term: `x^2+${b}x+${b * b}`, right: 'Es ist kein Binom, obwohl vorne und hinten Quadrate stehen.', why: `In der Mitte müsste ${2 * b}x stehen, das doppelte Produkt. Es ist nur die Hälfte. Auch andere ganze Zahlen passen nicht.`, wrong: [[`Er ist gleich (x + ${b})².`, `Das ergibt in der Mitte ${2 * b}x.`, CROSS], [`Er ist gleich (x + ${b})(x + 1).`, `Das Produkt am Ende wäre ${b}, nicht ${b * b}.`], [`Man klammert ${b} aus.`, `Vor x² steht keine ${b}.`, frBug('distribute-partial')]] }),
    () => ({ term: `\\left(x+${b}\\right)\\cdot x+\\left(x+${b}\\right)\\cdot ${k}`, right: `Die Klammer (x + ${b}) ist selbst der gemeinsame Faktor.`, why: `Ausgeklammert steht da: (x + ${b})(x + ${k}). Auch eine ganze Klammer darf man ausklammern.`, wrong: [['Man muss erst alles ausmultiplizieren.', 'Das geht, aber danach suchst du mühsam, was hier schon dasteht.'], [`Der Term ist gleich (x + ${b})² · ${k}x.`, 'Zwischen den beiden Teilen steht ein Plus, kein Mal.'], ['Er ist schon faktorisiert.', 'Am Ende muss ein einziges Produkt stehen. Hier werden zwei Produkte addiert.']] }),
    () => ({ term: `${k}x^2-${k * b * b}`, right: `Zuerst ${k} ausklammern, dann die dritte binomische Formel.`, why: `${k}(x² − ${b * b}) = ${k}(x + ${b})(x − ${b}).`, wrong: [['Zwei Glieder, also gleich die dritte binomische Formel.', `${k}x² ist kein glattes Quadrat. Erst muss die ${k} heraus.`], [`Mit ${k} ausklammern ist man fertig.`, `In der Klammer steht noch x² − ${b * b}, das geht weiter.`], ['Der Term lässt sich nicht zerlegen.', `Beide Glieder enthalten die ${k}.`]] }),
    () => ({ term: `x^2-${b * b + 1}`, right: 'Mit ganzen Zahlen lässt er sich nicht zerlegen.', why: `${b * b + 1} ist keine Quadratzahl. Mit der Wurzel daraus ginge es, aber das ist selten gemeint.`, wrong: [[`Er ist gleich (x + ${b})(x − ${b}).`, `Das ergibt x² − ${b * b}, also knapp daneben.`], [`Er ist gleich (x − ${b})² − 1.`, 'Das hat in der Mitte noch ein Glied mit x, und es ist kein Produkt.', CROSS], ['Man klammert x aus.', 'In der Zahl steckt kein x.', frBug('factor-missing-one')]] }),
  ])();
};

export const CHOOSE_FACTOR = chooserGenerators<K>({
  skill: CHOOSE.factor,
  id: frGen('choose-factor'),
  pickId: frGen('choose-factor-pick'),
  title: 'Erst entscheiden, dann rechnen',
  instruction: 'Schreib den Term als Produkt, so weit es geht.',
  thing: 'Aufgabe',
  methods: METHODS,
  bugs: [CROSS, frBug('vieta-sign')],
  policy: () => ({ maxAbsCoefficient: 600, maxAbsIntermediate: 900, maxDenominator: 60, maxExponent: 5, allowNegative: true }),
  looks,
  families: {
    common: {
      right: 'common',
      rules: factor,
      core: (rng, d) => {
        const [g, a, b] = [rng.int(2, d >= 3 ? 9 : 6), rng.int(1, 5), nonZero(rng, -7, 7)];
        if (gcd(a, b) !== 1) return null;
        const k = d <= 1 ? rng.int(0, 1) : rng.int(1, 2);
        return task([...Array.from({ length: k }, () => 0), g * b, g * a]);
      },
      wrong: ['diff', 'square', 'vieta'],
    },
    diff: {
      right: 'diff',
      rules: factor,
      core: (rng, d) => {
        const [a, b] = [d <= 1 ? 1 : rng.int(2, 5), rng.int(2, d <= 1 ? 12 : 9)];
        return gcd(a, b) === 1 ? task([-b * b, 0, a * a]) : null;
      },
      wrong: ['common', 'vieta'],
      special: ['Als Quadrat einer Klammer schreiben: (x − …)²', 'Ein Quadrat einer Klammer hat immer ein mittleres Glied. Hier fehlt es.', CROSS],
    },
    square: {
      right: 'square',
      rules: factor,
      core: (rng, d) => {
        const [a, b] = [d <= 2 ? 1 : rng.int(2, 4), nonZero(rng, -9, 9)];
        return gcd(a, b) === 1 && Math.abs(b) > 1 ? task([b * b, 2 * a * b, a * a]) : null;
      },
      longer: { vieta: 'Zwei gleiche Zahlen findest du auch. Das Muster siehst du aber schneller.' },
      wrong: ['diff', 'common'],
    },
    vieta: {
      right: 'vieta',
      rules: factor,
      core: (rng, d) => {
        // Ab Stufe 3 oft knapp neben dem Binom: Die Zahl am Ende ist eine Quadratzahl oder liegt daneben
        const [r, s] = d >= 3 ? rng.pick([[1, 4], [2, 8], [1, 9], [3, 5], [4, 6], [2, 4], [4, 9], [5, 7], [1, 3], [3, 12]] as const) : [nonZero(rng, -8, 8), nonZero(rng, -8, 8)];
        const sign = d >= 3 ? rng.pick([1, -1]) : 1;
        return r === s || r + s === 0 ? null : task([r * s, -sign * (r + s), 1]);
      },
      wrong: ['square', 'common', 'diff'],
    },
    first: {
      right: 'first',
      rules: factor,
      core: (rng, d) => {
        const [g, cs] = [rng.int(2, 5), inner(rng)];
        if (!cs || Math.abs(g * cs[0]!) > 200) return null;
        return task([...(d >= 4 && rng.chance(0.6) ? [0] : []), ...cs.map((c) => c * g)]);
      },
      wrong: ['square', 'vieta'],
      special: ['Ausklammern, dann ist man fertig', 'Schau in die Klammer: Dort steckt noch ein Muster.'],
    },
  },
  levels: {
    1: [['common', 1], ['diff', 1], ['square', 1]],
    2: [['common', 2], ['diff', 2], ['square', 2], ['vieta', 2]],
    3: [['common', 3], ['square', 3], ['vieta', 3], ['first', 3], ['diff', 3]],
    4: [['first', 4], ['vieta', 4], ['square', 4]],
    5: [['first', 5]],
  },
});

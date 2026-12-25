/** Welcher Weg? Quadratische Gleichungen. */
import { parseLatex as P } from '@core/cas/adapter/latex-parser';
import type { Rng, TaskCore } from '@core/learning/types';
import { eqBug } from '../../equations/ids';
import { EQ_STRATEGY } from '../../equations/rules';
import { coef, ISOLATED, nonZero, plus, signed, X } from '../../equations/generators/common';
import { CHOOSE, eqGen } from '../ids';
import { chooserGenerators, type Look, type Method } from './kit';

type K = 'root' | 'common' | 'zero' | 'vieta' | 'formula' | 'subst' | 'expand';

const METHODS: Readonly<Record<K, Method>> = {
  root: { name: 'Quadrat allein stellen, dann die Wurzel ziehen', sign: 'x steckt nur in einem einzigen Quadrat, ein einzelnes x gibt es nicht.', needs: 'Wurzelziehen geht nur, wenn x allein in einem Quadrat steckt. Hier steht noch ein anderes x daneben.' },
  common: { name: 'Auf null bringen und x ausklammern', sign: 'In jedem Glied steckt ein x, eine Zahl ohne x gibt es nicht.', needs: 'Ausklammern bringt nur etwas, wenn in jedem Glied ein x steckt. Hier gibt es eine Zahl ohne x.' },
  zero: { name: 'Jeden Faktor einzeln gleich null setzen', sign: 'Ein Produkt ist gleich null. Dann ist einer der Faktoren null, mehr ist nicht zu tun.', needs: 'Dafür müsste schon ein Produkt gleich null dastehen. Das ist hier nicht so.' },
  vieta: { name: 'Mit Vieta zerlegen', sign: 'Vor x² steht nichts, und zwei ganze Zahlen passen: Ihr Produkt ist die Zahl am Ende, ihre Summe die Zahl vor x mit umgekehrtem Vorzeichen.', needs: 'Such zwei ganze Zahlen mit passendem Produkt und passender Summe: Es gibt keine. Dann hilft Vieta nicht.' },
  formula: { name: 'pq-Formel oder quadratische Ergänzung', sign: 'x², x und eine Zahl kommen vor, aber keine ganzen Zahlen passen zu Vieta. Dann hilft die Formel, die geht immer.', needs: 'Die Formel braucht eine Gleichung mit x², x und einer Zahl.' },
  subst: { name: 'z für x² einsetzen', sign: 'Es kommen nur x⁴, x² und eine Zahl vor. Mit z = x² wird daraus eine gewöhnliche quadratische Gleichung.', needs: 'Das lohnt sich nur, wenn x⁴ vorkommt.' },
  expand: { name: 'Erst ausmultiplizieren und auf null bringen', sign: 'Links steht ein Produkt, rechts aber keine Null. Dann verraten die Faktoren einzeln nichts.', needs: 'Ausmultiplizieren macht es hier nur länger.' },
};

const base = { instruction: '', targetForms: ISOLATED, domain: X, askSolutionSet: true };
const eq = (latex: string): TaskCore => ({ ...base, start: P(latex) });
const br = (r: number): string => (r === 0 ? 'x' : `\\left(x${signed(-r)}\\right)`);
const quad = (p: number, q: number): string => `x^2${p === 0 ? '' : p === 1 ? '+x' : p === -1 ? '-x' : `${signed(p)}x`}${plus(q)}`;
const two = (rng: Rng, lo: number, hi: number): readonly [number, number] => [nonZero(rng, lo, hi), nonZero(rng, lo, hi)];
const pure = EQ_STRATEGY.pure;
const SLOW = 'Damit kommst du auch hin, es dauert nur länger.';

const looks = (rng: Rng): Look => {
  const n = rng.int(1, 12);
  const [a, b] = [rng.int(1, 9), nonZero(rng, -9, 9)];
  const none = 'Es gibt keine Lösung, das siehst du sofort.';
  return rng.pick<() => Look>([
    () => ({ term: `x^2+${n * a}=0`, right: none, why: 'Ein Quadrat ist nie negativ. Zusammen mit einer positiven Zahl kann es nicht null werden.', wrong: [[`Die Wurzel aus ${n * a} mit plus und minus löst sie.`, `Bring die Zahl hinüber: Rechts steht dann −${n * a}. Daraus gibt es keine Wurzel.`], ['Man braucht die pq-Formel.', 'Die würde es auch zeigen, aber hinsehen genügt.'], ['x = 0 ist die Lösung.', 'Setz 0 ein: Es bleibt eine Zahl stehen, die nicht null ist.']] }),
    () => ({ term: `\\left(x${signed(b)}\\right)^2=-${n}`, right: none, why: 'Links steht ein Quadrat, das ist nie negativ. Rechts steht eine negative Zahl.', wrong: [['Wurzel ziehen gibt zwei Lösungen.', 'Aus einer negativen Zahl gibt es keine Wurzel.'], ['Ausmultiplizieren hilft weiter.', 'Auch danach gibt es keine Lösung. Die Rechnung kannst du dir sparen.'], [`x = ${-b} ist die Lösung.`, 'Setz ein: Links steht dann 0, rechts aber nicht.']] }),
    () => ({ term: `\\left(x${signed(b)}\\right)^2=0`, right: `Es gibt genau eine Lösung: x = ${-b}.`, why: 'Ein Quadrat ist nur dann null, wenn die Klammer null ist.', wrong: [[`Es gibt zwei Lösungen: ${b} und ${-b}.`, `Setz ${b} ein: Die Klammer ist dann ${2 * b}, nicht 0.`, eqBug('sqrt-one-root')], ['Es gibt keine Lösung.', 'Null ist erlaubt: Die Wurzel aus 0 ist 0.'], [`x = ${b} ist die einzige Lösung.`, 'Das Vorzeichen: Die Klammer muss null werden.']] }),
    () => ({ term: `x\\cdot\\left(x${signed(b)}\\right)=0`, right: `Die Lösungen sind 0 und ${-b}.`, why: 'Ein Produkt ist null, wenn einer der Faktoren null ist. Das x davor ist auch ein Faktor.', wrong: [[`Nur ${-b} ist eine Lösung.`, 'Auch x = 0 macht das Produkt null.', eqBug('divide-by-variable')], [`Die Lösungen sind 0 und ${b}.`, 'Das Vorzeichen: Die Klammer muss null werden.'], ['Man muss erst ausmultiplizieren.', 'Im Gegenteil: So fertig bekommst du sie nie wieder.']] }),
    () => ({ term: `${br(-b)}^2=x^2`, right: 'Die Gleichung ist gar nicht quadratisch.', why: 'Beim Ausmultiplizieren heben sich die beiden x² weg. Übrig bleibt eine lineare Gleichung mit einer Lösung.', wrong: [['Die Klammer und x müssen gleich sein, also gibt es keine Lösung.', 'Zwei Quadrate sind auch dann gleich, wenn sich nur das Vorzeichen unterscheidet.', eqBug('sqrt-one-root')], ['Es gibt immer zwei Lösungen, weil Quadrate vorkommen.', 'Die Quadrate fallen weg. Dann bleibt nur eine Lösung.'], ['Man braucht die pq-Formel.', 'Es bleibt kein x² übrig.']] }),
  ])();
};

export const CHOOSE_QUADRATIC = chooserGenerators<K>({
  skill: CHOOSE.quadratic,
  id: eqGen('choose-quadratic'),
  pickId: eqGen('choose-quadratic-pick'),
  title: 'Erst entscheiden, dann rechnen',
  instruction: 'Löse die Gleichung und gib alle Lösungen an.',
  thing: 'Gleichung',
  methods: METHODS,
  bugs: [eqBug('divide-by-variable'), eqBug('zero-product-nonzero'), eqBug('sqrt-one-root')],
  policy: () => ({ maxAbsCoefficient: 200, maxAbsIntermediate: 400, maxDenominator: 24, maxExponent: 4, allowNegative: true }),
  looks,
  families: {
    root: {
      right: 'root',
      rules: pure,
      core: (rng, d) => {
        const [k, a, b] = [rng.int(2, 12), rng.int(2, 5), nonZero(rng, -8, 8)];
        if (d <= 1) return eq(rng.chance(0.5) ? `x^2=${k * k}` : `x^2-${k * k}=0`);
        if (d === 2) return k > 6 ? null : eq(rng.chance(0.5) ? `${a}x^2=${a * k * k}` : `${a}x^2-${a * k * k}=0`);
        if (d === 3) return eq(`\\left(x${signed(b)}\\right)^2=${k * k}`);
        return k > 6 ? null : eq(`${a}\\left(x${signed(b)}\\right)^2=${a * k * k}`);
      },
      longer: { formula: `${SLOW} Es gibt kein einzelnes x, also wäre p gleich 0.` },
      wrong: ['common', 'subst'],
    },
    rootBracket: {
      right: 'root',
      rules: pure,
      core: (rng, d) => {
        const [k, b, a] = [rng.int(1, 9), nonZero(rng, -8, 8), rng.int(2, 4)];
        return eq(d <= 3 ? `\\left(x${signed(b)}\\right)^2=${k * k}` : `${a}\\left(x${signed(b)}\\right)^2-${a * k * k}=0`);
      },
      longer: { formula: 'Ausmultiplizieren und Formel führt auch hin. Aber das Quadrat steht ja schon da.' },
      wrong: ['zero', 'common'],
    },
    common: {
      right: 'common',
      rules: pure,
      core: (rng, d) => {
        const [r, a] = [nonZero(rng, -9, 9), rng.int(2, 5)];
        if (d <= 1) return eq(`x^2=${coef(r)}`);
        if (d === 2) return eq(`x^2${r === -1 ? '+x' : r === 1 ? '-x' : `${signed(-r)}x`}=0`);
        if (d === 3) return eq(`${a}x^2=${a * r}x`);
        const c = nonZero(rng, -6, 6);
        return c === a * r ? null : eq(`${a}x^2${signed(c)}x=${coef(a * r + c)}`);
      },
      longer: { formula: `${SLOW} Eine Zahl ohne x gibt es nicht, also wäre q gleich 0.` },
      wrong: ['root', 'subst'],
      special: ['Beide Seiten durch x teilen', 'Dabei geht die Lösung x = 0 verloren. Durch x darfst du nur teilen, wenn es sicher nicht 0 ist.', eqBug('divide-by-variable')],
    },
    zero: {
      right: 'zero',
      rules: pure,
      core: (rng, d) => {
        const [r, s] = two(rng, -9, 9);
        if (r === s) return null;
        if (d <= 1) return eq(rng.chance(0.3) ? `x\\cdot ${br(r)}=0` : `${br(r)}${br(s)}=0`);
        const a = rng.int(2, 5);
        return eq(d <= 3 ? `${a}${br(r)}${br(s)}=0` : `${a}x\\cdot ${br(r)}=0`);
      },
      longer: { formula: 'Ausmultiplizieren und Formel führt auch hin. Damit machst du aber kaputt, was schon fertig dasteht.' },
      wrong: ['root', 'subst'],
    },
    vieta: {
      right: 'vieta',
      rules: pure,
      core: (rng, d) => {
        const [r, s] = two(rng, -8, 8);
        if (r === s || r + s === 0) return null;
        const [p, q] = [-(r + s), r * s];
        if (d <= 2) return eq(`${quad(p, q)}=0`);
        if (d === 3) return eq(rng.chance(0.5) ? `x^2${plus(q)}=${coef(-p)}` : `${quad(p, 0)}=${-q}`);
        const c = nonZero(rng, -6, 6);
        return p + c === 0 ? null : eq(`${quad(p + c, q)}=${coef(c)}`);
      },
      longer: { formula: `${SLOW} Zwei passende ganze Zahlen findest du hier im Kopf.` },
      wrong: ['common', 'root'],
    },
    formula: {
      right: 'formula',
      rules: EQ_STRATEGY.pq,
      core: (rng, d) => {
        const [m, D] = [nonZero(rng, -5, 5), rng.pick([2, 3, 5, 6, 7, 10])];
        const [p, q] = [-2 * m, m * m - D];
        if (q === 0) return null;
        return eq(d <= 3 ? `${quad(p, q)}=0` : `x^2${plus(q)}=${coef(-p)}`);
      },
      wrong: ['vieta', 'common', 'root'],
    },
    subst: {
      right: 'subst',
      rules: EQ_STRATEGY.substitution,
      core: (rng) => {
        const [u, v] = [rng.int(1, 5), rng.int(1, 5)];
        if (u === v) return null;
        const [s, t] = [u * u + v * v, u * u * v * v];
        return t > 200 ? null : eq(`x^4-${s}x^2+${t}=0`);
      },
      wrong: ['formula', 'common', 'root'],
    },
    expand: {
      right: 'expand',
      rules: pure,
      core: (rng) => {
        const [r, s] = two(rng, -7, 7);
        const a = nonZero(rng, -5, 5);
        const b = r + s - a;
        const c = a * b - r * s;
        if (r === s || r + s === 0 || b === 0 || a === b || c === 0 || Math.abs(c) > 30 || Math.abs(b) > 9) return null;
        return eq(`${br(a)}${br(b)}=${c}`);
      },
      wrong: ['root', 'subst'],
      special: ['Jeden Faktor einzeln gleich der rechten Zahl setzen', 'Das geht nur bei null. Aus einem Produkt, das 6 ergibt, folgt nicht, dass ein Faktor 6 ist.', eqBug('zero-product-nonzero')],
    },
  },
  levels: {
    1: [['root', 1], ['common', 1], ['zero', 1]],
    2: [['root', 2], ['common', 2], ['zero', 3], ['vieta', 2]],
    3: [['rootBracket', 3], ['common', 3], ['vieta', 3], ['formula', 3], ['subst', 3]],
    4: [['rootBracket', 4], ['common', 4], ['zero', 4], ['vieta', 4], ['formula', 4], ['expand', 4]],
    5: [['expand', 5], ['subst', 5], ['formula', 5], ['vieta', 5], ['common', 5]],
  },
});

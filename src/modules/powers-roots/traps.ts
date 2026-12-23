/** Jagdaufgaben zu den Nebelwesen des Energieviertels. */
import { bugPatternId, generatorId } from '@core/ids';
import { defineTrap, type TrapSpec } from '@core/learning/generator/trap';
import { PR, prBug, prSkill } from './ids';

const T: readonly TrapSpec[] = [
  {
    id: generatorId(PR, 'trap-power-of-sum'),
    bug: bugPatternId('core', 'power-of-sum'),
    skill: prSkill('same-exponent'),
    make: (r) => {
      const [a, b] = r.shuffle([1, 2, 3, 4]).slice(0, 2) as [number, number];
      const s = a + b;
      return {
        ask: `Wie rechnest du \\((${a}+${b})^3\\) richtig aus?`,
        from: `(${a}+${b})^3`,
        right: `${s}^3=${s ** 3}`,
        wrong: `${a}^3+${b}^3=${a ** 3 + b ** 3}`,
        also: [[`3\\cdot ${s}=${3 * s}`, 'Hoch 3 heißt dreimal als Faktor, nicht mal 3.']],
        slip: `Die Hochzahl lässt sich nicht auf die Summanden verteilen. Erst addieren: ${a} + ${b} = ${s}.`,
        why: `Erst die Klammer: ${a} + ${b} = ${s}, dann ${s} · ${s} · ${s} = ${s ** 3}.`,
      };
    },
  },
  {
    id: generatorId(PR, 'trap-power-product-from-sum'),
    bug: bugPatternId('core', 'power-product-from-sum'),
    skill: prSkill('root-laws'),
    make: (r) => {
      const [a, b, c] = r.pick([[4, 3, 5], [8, 6, 10], [12, 5, 13]] as const);
      return {
        ask: `Was ergibt \\(\\sqrt{${a}^2+${b}^2}\\)?`,
        from: `\\sqrt{${a}^2+${b}^2}`,
        right: `\\sqrt{${c * c}}=${c}`,
        wrong: `\\sqrt{(${a}\\cdot ${b})^2}=${a * b}`,
        also: [[`${a}+${b}=${a + b}`, 'Aus einer Summe darfst du die Wurzel nicht einzeln ziehen.']],
        slip: `Gleiche Hochzahlen fasst du nur bei Mal zusammen. Hier steht aber Plus: ${a * a} + ${b * b} = ${c * c}.`,
        why: `${a}² + ${b}² = ${a * a} + ${b * b} = ${c * c}, und die Wurzel daraus ist ${c}.`,
      };
    },
  },
  {
    id: generatorId(PR, 'trap-missing-absolute'),
    bug: prBug('missing-absolute'),
    skill: prSkill('root-definition'),
    make: (r) => {
      const a = r.int(2, 9);
      return r.chance(0.5)
        ? { ask: 'Was ist \\(\\sqrt{x^2}\\) für jede reelle Zahl x?', from: '\\sqrt{x^2}', right: '\\left|x\\right|', wrong: 'x', also: [['-x', 'Für positive x wäre das negativ, eine Wurzel ist aber nie negativ.']], slip: `Setz x = −${a} ein: √((−${a})²) = √${a * a} = ${a}, nicht −${a}.`, why: 'Eine Wurzel ist nie negativ. Darum steht hier der Betrag von x.' }
        : { ask: `Was ergibt \\(\\sqrt{(-${a})^2}\\)?`, from: `\\sqrt{(-${a})^2}`, right: `${a}`, wrong: `-${a}`, also: [[`${a * a}`, 'Das ist erst das Quadrat, die Wurzel fehlt noch.']], slip: 'Eine Wurzel ist nie negativ. Quadrat und Wurzel heben sich nur für nicht negative Zahlen auf.', why: `(−${a})² = ${a * a}, und √${a * a} = ${a}. Allgemein gilt √(x²) = |x|.` };
    },
  },
  {
    id: generatorId(PR, 'trap-minus-binding'),
    bug: prBug('minus-binding'),
    skill: prSkill('power-definition'),
    make: (r) => {
      const a = r.int(3, 9);
      return {
        ask: `Was ergibt \\(-${a}^2\\)? (Ohne Klammer!)`,
        from: `-${a}^2`,
        right: `-${a * a}`,
        wrong: `${a * a}`,
        also: [[`-${2 * a}`, `${a}² heißt ${a} · ${a}, nicht ${a} · 2.`]],
        slip: `Das wäre (−${a})². Ohne Klammer gehört das Minus nicht zur Basis.`,
        why: `Die Hochzahl bindet stärker als das Minus: −(${a} · ${a}) = −${a * a}.`,
      };
    },
  },
  {
    id: generatorId(PR, 'trap-zero-exponent-zero'),
    bug: prBug('zero-exponent-zero'),
    skill: prSkill('zero-negative-exponent'),
    make: (r) => {
      const a = r.int(2, 12);
      const k = r.int(2, 5);
      return {
        ask: `Was ergibt \\(${k}+${a}^0\\)?`,
        from: `${k}+${a}^0`,
        right: `${k + 1}`,
        wrong: `${k}`,
        also: [[`${k + a}`, `${a}⁰ ist nicht ${a}. Das wäre ${a}¹.`]],
        slip: `Hier hast du ${a}⁰ als 0 gerechnet. Hoch 0 ist aber 1.`,
        why: `${a}⁰ = 1, also ${k} + 1 = ${k + 1}.`,
      };
    },
  },
  {
    id: generatorId(PR, 'trap-coefficient-not-powered'),
    bug: prBug('coefficient-not-powered'),
    skill: prSkill('same-exponent'),
    make: (r) => {
      const a = r.int(2, 5);
      const n = r.pick([2, 3]);
      return {
        ask: `Schreib \\((${a}x)^${n}\\) ohne Klammer.`,
        from: `(${a}x)^${n}`,
        right: `${a ** n}x^${n}`,
        wrong: `${a}x^${n}`,
        also: [[`${a * n}x^${n}`, `Die Hochzahl macht aus ${a} nicht ${a} · ${n}, sondern ${a}${n === 2 ? '²' : '³'} = ${a ** n}.`]].filter(() => a * n !== a ** n) as [string, string][],
        slip: `Die ${a} steht mit in der Klammer und bekommt die Hochzahl auch.`,
        why: `${a}${n === 2 ? '²' : '³'} · x${n === 2 ? '²' : '³'} = ${a ** n}x${n === 2 ? '²' : '³'}.`,
      };
    },
  },
  {
    id: generatorId(PR, 'trap-add-exponents-on-sum'),
    bug: prBug('add-exponents-on-sum'),
    skill: prSkill('product-same-base'),
    make: (r) => {
      const [p, q] = r.pick([[2, 3], [2, 4], [3, 4], [2, 5]] as const);
      return {
        ask: `Was kannst du mit \\(x^${p}+x^${q}\\) machen?`,
        from: `x^${p}+x^${q}`,
        right: `x^${p}\\cdot(1+x^${q - p})`,
        wrong: `x^{${p + q}}`,
        also: [[`2x^{${p + q}}`, 'Zusammenfassen geht nur bei gleicher Hochzahl.'], [`x^{${p * q}}`, 'Hier wird nichts potenziert, die Hochzahlen werden nicht malgenommen.']],
        slip: `Hochzahlen addierst du nur bei Mal. Probe mit x = 2: ${2 ** p} + ${2 ** q} = ${2 ** p + 2 ** q}, aber 2 hoch ${p + q} ist ${2 ** (p + q)}.`,
        why: 'Zusammenfassen geht nicht, weil die Hochzahlen verschieden sind. Ausklammern geht.',
      };
    },
  },
  {
    id: generatorId(PR, 'trap-log-of-one'),
    bug: prBug('log-of-one'),
    skill: prSkill('log-laws'),
    make: (r) => {
      if (r.chance(0.4)) {
        const f = r.pick(['\\ln', '\\lg']);
        const [name, b] = f === '\\ln' ? ['ln', 'e'] : ['lg', '10'];
        return {
          ask: `Was ergibt \\(${f}(0)\\)?`,
          right: '\\text{nicht definiert}',
          wrong: '0',
          also: [['1', `${b} hoch 1 ist ${b}, nicht 0.`]],
          slip: `Das wäre ${name} 1: ${b} hoch 0 ist 1, nicht 0.`,
          why: `Keine Hochzahl macht aus ${b} eine 0, denn ${b} hoch irgendwas bleibt immer größer als 0.`,
        };
      }
      const k = r.int(2, 9);
      return {
        ask: `Was ergibt \\(${k}+\\ln(1)\\)?`,
        from: `${k}+\\ln(1)`,
        right: `${k}`,
        wrong: `${k + 1}`,
        also: [[`${k}+e`, 'e ist die Basis. Gefragt ist die Hochzahl, mit der 1 herauskommt.']],
        slip: 'Hier hast du ln 1 als 1 gerechnet. Der ln fragt aber: e hoch wie viel ist 1?',
        why: `e⁰ = 1, also ln 1 = 0 und das Ergebnis ist ${k}.`,
      };
    },
  },
];

export const PR_TRAPS = T.map((t) => defineTrap(PR, t));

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
  {
    id: generatorId(PR, 'trap-number-joins-power'),
    bug: prBug('number-joins-power'),
    skill: prSkill('power-definition'),
    make: (r) => {
      const [k, a] = [r.int(2, 4), r.int(3, 6)];
      return {
        ask: `${k} quadratische Platten haben je ${a} dm Kantenlänge. Wie groß ist die Fläche zusammen, also \\(${k}\\cdot ${a}^2\\)?`,
        from: `${k}\\cdot ${a}^2`,
        right: `${k}\\cdot ${a * a}=${k * a * a}`,
        wrong: `${k * a}^2=${(k * a) ** 2}`,
        also: [[`${k}\\cdot ${2 * a}=${2 * a * k}`, `${a}² heißt ${a} · ${a}, nicht ${a} · 2.`]],
        slip: `Das wäre eine einzige Platte mit ${k * a} dm Kante. Die Hochzahl gehört nur zur ${a}.`,
        why: `Erst hoch, dann mal: ${a}² = ${a * a}, und ${k} · ${a * a} = ${k * a * a}.`,
      };
    },
  },
  {
    id: generatorId(PR, 'trap-sqrt-sum-merge'),
    bug: prBug('sqrt-sum-merge'),
    skill: prSkill('root-laws'),
    make: (r) => {
      const [a, b] = r.pick([[2, 3], [4, 3], [2, 5], [3, 5], [1, 4]] as const);
      const [p, q] = [a * a, b * b];
      return {
        ask: `Zwei quadratische Bleche mit \\(${p}\\) und \\(${q}\\) cm² liegen nebeneinander. Was ergibt \\(\\sqrt{${p}}+\\sqrt{${q}}\\)?`,
        from: `\\sqrt{${p}}+\\sqrt{${q}}`,
        right: `${a}+${b}=${a + b}`,
        wrong: `\\sqrt{${p + q}}`,
        also: [[`${p + q}`, 'Das ist die Fläche. Gefragt sind die Kanten.']],
        slip: `√${p + q} ist die Kante eines einzigen Quadrats mit der ganzen Fläche. Die beiden Kanten zusammen sind länger.`,
        why: `Jede Wurzel für sich: √${p} = ${a} und √${q} = ${b}, zusammen ${a + b}.`,
      };
    },
  },
  {
    id: generatorId(PR, 'trap-unlike-roots'),
    bug: prBug('unlike-roots'),
    skill: prSkill('root-laws'),
    make: (r) => {
      const [p, q] = r.shuffle([2, 3, 5, 7]).slice(0, 2) as [number, number];
      const [c, d, e] = [r.int(4, 7), r.int(2, 3), r.int(2, 5)];
      return {
        ask: `Fass so weit wie möglich zusammen: \\(${c}\\sqrt{${p}}+${e}\\sqrt{${q}}-${d}\\sqrt{${p}}\\)`,
        from: `${c}\\sqrt{${p}}+${e}\\sqrt{${q}}-${d}\\sqrt{${p}}`,
        right: `${c - d}\\sqrt{${p}}+${e}\\sqrt{${q}}`,
        wrong: `${c - d + e}\\sqrt{${p + q}}`,
        also: [[`${c + d}\\sqrt{${p}}+${e}\\sqrt{${q}}`, `Vor der ${d} steht ein Minus.`]],
        slip: `√${p} und √${q} sind verschiedene Sorten. Nur die beiden Wurzeln aus ${p} passen zusammen.`,
        why: `${c}√${p} − ${d}√${p} = ${c - d}√${p}. Die ${e}√${q} bleiben für sich stehen.`,
      };
    },
  },
  {
    id: generatorId(PR, 'trap-exponent-sum-split'),
    bug: prBug('exponent-sum-split'),
    skill: prSkill('product-same-base'),
    make: (r) => {
      const [b, n] = [r.pick([2, 3, 5]), r.int(2, 3)];
      return {
        ask: `Zerlege \\(${b}^{x+${n}}\\).`,
        from: `${b}^{x+${n}}`,
        right: `${b}^x\\cdot ${b}^${n}`,
        wrong: `${b}^x+${b}^${n}`,
        also: [[`${b}^{${n}x}`, 'Mal in der Hochzahl gehört zu einer Potenz von einer Potenz.']],
        slip: `Setz x = 1 ein: ${b}^${1 + n} = ${b ** (1 + n)}, aber ${b} + ${b ** n} = ${b + b ** n}.`,
        why: 'Beim Malnehmen gleicher Basen addieren sich die Hochzahlen. Rückwärts wird aus Plus also Mal.',
      };
    },
  },
  {
    id: generatorId(PR, 'trap-factor-into-base'),
    bug: prBug('factor-into-base'),
    skill: prSkill('same-exponent'),
    make: (r) => {
      const [k, b, n] = [r.int(3, 6), r.pick([2, 3]), r.int(2, 3)];
      return {
        ask: `${k} Bakterien ver${b === 2 ? 'doppeln' : 'dreifachen'} sich jede Stunde. Wie viele sind es nach ${n} Stunden, also \\(${k}\\cdot ${b}^${n}\\)?`,
        from: `${k}\\cdot ${b}^${n}`,
        right: `${k}\\cdot ${b ** n}=${k * b ** n}`,
        wrong: `${k * b}^${n}=${(k * b) ** n}`,
        also: [[`${k}+${b ** n}=${k + b ** n}`, 'Zwischen Startwert und Potenz steht Mal.']],
        slip: `Dann würde sich die Zahl jede Stunde ver-${k * b}-fachen. Die ${k} ist nur der Startwert.`,
        why: `Erst die Potenz: ${b}^${n} = ${b ** n}, dann mal Startwert: ${k} · ${b ** n} = ${k * b ** n}.`,
      };
    },
  },
  {
    id: generatorId(PR, 'trap-log-difference-split'),
    bug: prBug('log-difference-split'),
    skill: prSkill('log-laws'),
    make: (r) => {
      const a = r.int(2, 6);
      return {
        ask: `Welcher Term ist gleich \\(\\ln(x)-\\ln(${a})\\)?`,
        from: `\\ln(x)-\\ln(${a})`,
        right: `\\ln\\left(\\frac{x}{${a}}\\right)`,
        wrong: `\\ln(x-${a})`,
        also: [[`\\frac{\\ln(x)}{\\ln(${a})}`, 'Ein Bruch aus zwei Logarithmen ist etwas anderes als der Logarithmus eines Bruchs.']],
        slip: `Setz x = ${a} ein: Links kommt 0 heraus. ln(${a} − ${a}) = ln 0 gibt es aber gar nicht.`,
        why: 'Minus zwischen zwei Logarithmen gehört zu einem Bruch im Logarithmus.',
      };
    },
  },
  {
    id: generatorId(PR, 'trap-power-numerator-only'),
    bug: prBug('power-numerator-only'),
    skill: prSkill('same-exponent'),
    make: (r) => {
      const [k, n] = [r.int(2, 5), r.int(2, 3)];
      return {
        ask: `Lös die Klammer auf: \\(\\left(\\frac{x}{${k}}\\right)^${n}\\)`,
        from: `\\left(\\frac{x}{${k}}\\right)^${n}`,
        right: `\\frac{x^${n}}{${k ** n}}`,
        wrong: `\\frac{x^${n}}{${k}}`,
        also: k * n === k ** n ? [[`\\frac{x}{${k ** n}}`, 'Die Hochzahl gilt auch für das x.']] : [[`\\frac{x^${n}}{${k * n}}`, `${k} hoch ${n} heißt nicht ${k} mal ${n}.`]],
        slip: `Setz x = ${k} ein: Der Bruch ist 1, und 1 hoch ${n} ist 1. Mit nur ${k} unten käme ${k ** (n - 1)} heraus.`,
        why: `Der ganze Bruch steht ${n}-mal als Faktor da, also auch die ${k}: ${k}^${n} = ${k ** n}.`,
      };
    },
  },
  {
    id: generatorId(PR, 'trap-log-quotient-cancel'),
    bug: prBug('log-quotient-cancel'),
    skill: prSkill('log-laws'),
    make: (r) => {
      const [b, n] = r.pick([[2, 3], [2, 4], [2, 5], [3, 2], [3, 3], [5, 2]] as const);
      const N = b ** n;
      return {
        ask: `Wie oft musst du mit ${b} malnehmen, bis aus 1 die Zahl ${N} wird? Die Formel dafür ist \\(\\frac{\\ln(${N})}{\\ln(${b})}\\).`,
        from: `\\frac{\\ln(${N})}{\\ln(${b})}`,
        right: `${n}`,
        wrong: `\\frac{${N}}{${b}}=${N / b}`,
        also: [[`\\ln(${N / b})`, 'Der Bruch zweier Logarithmen ist nicht der Logarithmus des Bruchs.']],
        slip: `ln ist kein Faktor, den man kürzen kann. ${b} hoch ${N / b} wäre ${N / b > 20 ? 'riesig' : b ** (N / b)}, nicht ${N}.`,
        why: `Gefragt ist die Hochzahl: ${b}^${n} = ${N}.`,
      };
    },
  },
  {
    id: generatorId(PR, 'trap-inverse-cancel-early'),
    bug: prBug('inverse-cancel-early'),
    skill: prSkill('log-laws'),
    make: (r) => {
      const k = r.int(2, 6);
      return r.chance(0.5)
        ? {
            ask: `Vereinfache \\(\\ln\\left(${k}e^x\\right)\\).`,
            from: `\\ln\\left(${k}e^x\\right)`,
            right: `\\ln(${k})+x`,
            wrong: `${k}x`,
            also: [[`\\ln(${k})\\cdot x`, 'Aus Mal im Logarithmus wird Plus, nicht Mal.']],
            slip: `Setz x = 0 ein: Links steht ln ${k}, rechts 0. Die ${k} steht zwischen ln und e.`,
            why: `Erst zerlegen: ln ${k} + ln eˣ. Jetzt berühren sich ln und e, übrig bleibt x.`,
          }
        : {
            ask: `Vereinfache \\(e^{${k}\\ln(x)}\\) für positive x.`,
            from: `e^{${k}\\ln(x)}`,
            right: `x^${k}`,
            wrong: `${k}x`,
            also: [[`e^${k}\\cdot x`, 'Aus dem Faktor in der Hochzahl wird kein eigener Faktor e hoch.']],
            slip: `Setz x = 1 ein: Links steht e⁰ = 1, rechts ${k}.`,
            why: `Die ${k} wandert als Hochzahl in den Logarithmus: e^(ln x^${k}) = x^${k}.`,
          };
    },
  },
  {
    id: generatorId(PR, 'trap-root-of-negative'),
    bug: prBug('root-of-negative'),
    skill: prSkill('root-definition'),
    make: (r) => {
      const a = r.int(2, 9);
      return {
        ask: `Was ist \\(\\sqrt{-${a * a}}\\) in den reellen Zahlen?`,
        right: '\\text{nicht definiert}',
        wrong: `-${a}`,
        also: [[`${a}`, `${a} · ${a} ist +${a * a}, nicht −${a * a}.`, 'same']],
        slip: `Mach die Probe: (−${a}) · (−${a}) = +${a * a}. Das Minus verschwindet.`,
        why: 'Eine Zahl mal sich selbst ist nie negativ. Unter einer Quadratwurzel darf deshalb nichts Negatives stehen.',
      };
    },
  },
  {
    id: generatorId(PR, 'trap-root-number-only'),
    bug: prBug('root-number-only'),
    skill: prSkill('root-laws'),
    make: (r) => {
      const k = r.int(2, 9);
      return {
        ask: `Zieh die Wurzel so weit wie möglich: \\(\\sqrt{${k * k}x}\\)`,
        from: `\\sqrt{${k * k}x}`,
        right: `${k}\\sqrt{x}`,
        wrong: `${k}x`,
        also: [[`${k * k}\\sqrt{x}`, `Auch aus der ${k * k} wird die Wurzel gezogen.`]],
        slip: `Probe: (${k}x)² = ${k * k}x². Unter der Wurzel steht aber nur ein einfaches x.`,
        why: `Jeder Faktor bekommt seine Wurzel: √${k * k} = ${k}, und √x bleibt stehen.`,
      };
    },
  },
  {
    id: generatorId(PR, 'trap-odd-power-sign'),
    bug: prBug('odd-power-sign'),
    skill: prSkill('power-definition'),
    make: (r) => {
      const [a, n] = r.pick([[2, 3], [3, 3], [4, 3], [5, 3], [2, 5]] as const);
      return {
        ask: `Was ergibt \\((-${a})^${n}\\)?`,
        from: `(-${a})^${n}`,
        right: `-${a ** n}`,
        wrong: `${a ** n}`,
        also: [[`-${a * n}`, `Hoch ${n} heißt ${n}-mal als Faktor, nicht mal ${n}.`]],
        slip: `Das Minus kommt ${n}-mal vor. Je zwei heben sich auf, eins bleibt übrig.`,
        why: `${n} ist ungerade, also bleibt das Minus: −${a ** n}.`,
      };
    },
  },
  {
    id: generatorId(PR, 'trap-root-of-sum'),
    bug: bugPatternId('core', 'root-of-sum'),
    skill: prSkill('root-laws'),
    big: true,
    make: (r, big) => {
      const k = big ? 10 * r.int(1, 9) : 1;
      const [a, b, c] = r.pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17]] as const).map((x) => x * k) as [number, number, number];
      return {
        ask: `Was ergibt \\(\\sqrt{${a * a}+${b * b}}\\)?`,
        from: `\\sqrt{${a * a}+${b * b}}`,
        right: `\\sqrt{${c * c}}=${c}`,
        wrong: `${a}+${b}=${a + b}`,
        also: [[`${c * c}`, 'Die Wurzel musst du noch ziehen.']],
        slip: `Quer über ein Rechteck ist es kürzer als außen herum. ${a + b} wäre der Weg außen herum.`,
        why: `Erst die Summe: ${a * a} + ${b * b} = ${c * c}, dann die Wurzel: ${c}.`,
      };
    },
  },
  {
    id: generatorId(PR, 'trap-negative-exponent-sign'),
    bug: bugPatternId('core', 'negative-exponent-sign'),
    skill: prSkill('zero-negative-exponent'),
    big: true,
    make: (r, big) => {
      const [a, n] = big ? r.pick([[10, 4], [10, 5], [10, 6], [20, 3], [30, 3], [20, 4], [40, 2], [50, 2], [60, 2], [25, 2]] as const) : ([r.int(2, 5), r.int(2, 3)] as const);
      return {
        ask: `Was ergibt \\(${a}^{-${n}}\\)?`,
        from: `${a}^{-${n}}`,
        right: `\\frac{1}{${a ** n}}`,
        wrong: `-${a ** n}`,
        also: [[`-\\frac{1}{${a ** n}}`, 'Der Kehrwert stimmt, aber negativ wird er nicht.', 'same']],
        slip: 'Ein Minus in der Hochzahl heißt Kehrwert. Negativ wird das Ergebnis dadurch nie.',
        why: `${a} hoch ${n} ist ${a ** n}, und das Minus stellt es unter den Bruchstrich.`,
      };
    },
  },
  {
    id: generatorId(PR, 'trap-product-multiplies-exponents'),
    bug: bugPatternId('core', 'product-multiplies-exponents'),
    skill: prSkill('product-same-base'),
    big: true,
    make: (r, big) => {
      const [p, q] = [r.int(3, big ? 6 : 5), r.int(big ? 2 : 3, big ? 4 : 7)];
      if (big)
        return {
          ask: `Ein Rechenzentrum speichert \\(10^${p}\\) Ordner mit je \\(10^${q}\\) Dateien. Wie viele Dateien sind das?`,
          from: `10^${p}\\cdot 10^${q}`,
          right: `10^{${p + q}}`,
          wrong: `10^{${p * q}}`,
          also: [[`100^{${p + q}}`, 'Die Basis bleibt 10.']],
          slip: `10 hoch ${p} hat ${p} Nullen, 10 hoch ${q} hat ${q}. Zusammen sind es ${p + q}, nicht ${p * q}.`,
          why: `Nullen zählen zusammen: ${p} + ${q} = ${p + q}.`,
        };
      return {
        ask: `Was ergibt \\(x^${p}\\cdot x^${q}\\)?`,
        from: `x^${p}\\cdot x^${q}`,
        right: `x^{${p + q}}`,
        wrong: `x^{${p * q}}`,
        also: [[`2x^{${p + q}}`, 'Malnehmen verdoppelt nichts, es bleibt ein einziges x mit Hochzahl.']],
        slip: `Schreib es aus: erst ${p}-mal das x, dann noch ${q}-mal. Das sind ${p + q} Faktoren.`,
        why: `Gleiche Basis, also Hochzahlen addieren: ${p} + ${q} = ${p + q}.`,
      };
    },
  },
];

export const PR_TRAPS = T.map((t) => defineTrap(PR, t));

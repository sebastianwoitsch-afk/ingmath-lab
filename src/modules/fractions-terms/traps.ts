/** Jagdaufgaben zu den Nebelwesen des Werkstattviertels. */
import { defineTrap, type TrapSpec } from '@core/learning/generator/trap';
import { bugPatternId } from '@core/ids';
import { FR, frBug, frGen, frSkill } from './ids';

const T: readonly TrapSpec[] = [
  {
    id: frGen('trap-minus-before-fraction'),
    bug: frBug('minus-before-fraction'),
    skill: frSkill('rational-add'),
    make: (r) => {
      const a = r.int(2, 7);
      const n = r.pick([2, 3, 5, 7].filter((k) => k !== a));
      return {
        ask: `Zieh das Minus in den Zähler: \\(-\\frac{x-${a}}{${n}}\\)`,
        from: `-\\frac{x-${a}}{${n}}`,
        right: `\\frac{-x+${a}}{${n}}`,
        wrong: `\\frac{-x-${a}}{${n}}`,
        also: [[`\\frac{x+${a}}{${n}}`, 'Das x muss sein Vorzeichen auch wechseln.']],
        slip: `Das Minus gilt für den ganzen Zähler. Aus −${a} wird +${a}.`,
        why: `−(x − ${a}) = −x + ${a}. Der Bruchstrich wirkt wie eine Klammer.`,
      };
    },
  },
  {
    id: frGen('trap-integer-times-both'),
    bug: frBug('integer-times-both'),
    skill: frSkill('fraction-multiply'),
    make: (r) => {
      const [a, b] = r.pick([[2, 5], [2, 7], [3, 7], [4, 9], [3, 10], [5, 11]] as const);
      const k = r.pick([2, 3, 4].filter((x) => b % x !== 0));
      return {
        ask: `Was ergibt \\(${k}\\cdot\\frac{${a}}{${b}}\\)?`,
        from: `${k}\\cdot\\frac{${a}}{${b}}`,
        right: `\\frac{${k * a}}{${b}}`,
        wrong: `\\frac{${k * a}}{${k * b}}`,
        also: [[`\\frac{${a}}{${k * b}}`, 'Das wäre geteilt durch, nicht mal.']],
        slip: `Oben und unten mal ${k} ist bloß erweitert, der Wert bleibt ${a}/${b}.`,
        why: `Die ${k} geht nur in den Zähler: ${k} · ${a} = ${k * a}, der Nenner bleibt ${b}.`,
      };
    },
  },
  {
    id: frGen('trap-factor-missing-one'),
    bug: frBug('factor-missing-one'),
    skill: frSkill('factor-common'),
    make: (r) => {
      const a = r.int(2, 6);
      const k = r.int(2, 5);
      return {
        ask: `Klammere so weit wie möglich aus: \\(${a * k}x^2+${a}x\\)`,
        from: `${a * k}x^2+${a}x`,
        right: `${a}x\\cdot(${k}x+1)`,
        wrong: `${a}x\\cdot ${k}x`,
        also: [[`${a}x\\cdot(${k}x+${a})`, 'Mach die Probe: Der zweite Summand kommt zu groß heraus.']],
        slip: `Der Summand ${a}x ist ganz ausgeklammert. An seiner Stelle bleibt eine 1.`,
        why: `Probe: ${a}x · ${k}x = ${a * k}x² und ${a}x · 1 = ${a}x.`,
      };
    },
  },
  {
    id: frGen('trap-binomial-last-sign'),
    bug: frBug('binomial-last-sign'),
    skill: frSkill('binomial'),
    make: (r) => {
      const a = r.int(2, 9);
      return {
        ask: `Multipliziere aus: \\((x-${a})^2\\)`,
        from: `(x-${a})^2`,
        right: `x^2-${2 * a}x+${a * a}`,
        wrong: `x^2-${2 * a}x-${a * a}`,
        also: [[`x^2-${a * a}`, 'Das Mittelglied fehlt.']],
        slip: `Hinten steht (−${a}) · (−${a}), und das ist +${a * a}.`,
        why: `Mitte: 2 · x · (−${a}) = −${2 * a}x. Ende: (−${a})² = +${a * a}.`,
      };
    },
  },
  {
    id: frGen('trap-pairwise-product'),
    bug: frBug('pairwise-product'),
    skill: frSkill('distribute'),
    make: (r) => {
      const [a, b] = r.shuffle([1, 2, 3, 4, 5, 6]).slice(0, 2) as [number, number];
      return {
        ask: `Multipliziere aus: \\((x+${a})(x+${b})\\)`,
        from: `(x+${a})(x+${b})`,
        right: `x^2+${a + b}x+${a * b}`,
        wrong: `x^2+${a * b}`,
        also: a + b === a * b ? [] : [[`x^2+${a * b}x+${a + b}`, 'Summe und Produkt sind vertauscht.']],
        slip: `Zwei Produkte fehlen: x · ${b} und ${a} · x.`,
        why: `x · x, x · ${b}, ${a} · x und ${a} · ${b}: vier Produkte, in der Mitte zusammen ${a + b}x.`,
      };
    },
  },
  {
    id: frGen('trap-left-to-right'),
    bug: frBug('left-to-right'),
    skill: frSkill('mental-tricks'),
    make: (r) => {
      const a = r.int(2, 9);
      const b = r.int(2, 6);
      const c = r.int(3, 6);
      return {
        ask: `Was ergibt \\(${a}+${b}\\cdot ${c}\\)?`,
        from: `${a}+${b}\\cdot ${c}`,
        right: `${a + b * c}`,
        wrong: `${(a + b) * c}`,
        also: [[`${a + b + c}`, 'Zwischen den letzten beiden Zahlen steht Mal.']],
        slip: `Du hast von links gerechnet: erst ${a} + ${b}. Mal kommt aber vor Plus.`,
        why: `Erst ${b} · ${c} = ${b * c}, dann + ${a} = ${a + b * c}.`,
      };
    },
  },
  {
    id: frGen('trap-numerator-forgotten'),
    bug: frBug('numerator-forgotten'),
    skill: frSkill('fraction-add'),
    make: (r) => {
      const [a, b] = r.pick([[2, 3], [2, 5], [3, 4], [3, 5], [4, 5], [2, 7]] as const);
      const L = a * b;
      return {
        ask: `Ein Tank ist zu \\(\\frac{1}{${a}}\\) mit Öl gefüllt, dazu kommt noch \\(\\frac{1}{${b}}\\). Wie sieht \\(\\frac{1}{${a}}+\\frac{1}{${b}}\\) mit gleichem Nenner aus?`,
        from: `\\frac{1}{${a}}+\\frac{1}{${b}}`,
        right: `\\frac{${b}}{${L}}+\\frac{${a}}{${L}}`,
        wrong: `\\frac{1}{${L}}+\\frac{1}{${L}}`,
        also: [[`\\frac{2}{${a + b}}`, 'Nenner werden nie addiert. Erst gleichnamig machen.']],
        slip: `Aus 1/${a} wird nicht 1/${L}, das wäre viel weniger Öl. Der Zähler muss mitwachsen: 1/${a} = ${b}/${L}.`,
        why: `Oben und unten mit derselben Zahl malnehmen: 1/${a} = ${b}/${L} und 1/${b} = ${a}/${L}.`,
      };
    },
  },
  {
    id: frGen('trap-cancel-to-zero'),
    bug: frBug('cancel-to-zero'),
    skill: frSkill('rational-reduce'),
    make: (r) => {
      const a = r.int(2, 9);
      const b = r.int(1, 9);
      return r.chance(0.5)
        ? {
            ask: `Was ergibt \\(\\frac{x-${a}}{x-${a}}\\)? (x ist nicht ${a}.)`,
            from: `\\frac{x+${a}}{x+${a}}`,
            right: '1',
            wrong: '0',
            also: [['x', 'Oben und unten steht genau dasselbe. Eine Zahl geteilt durch sich selbst ist 1.']],
            slip: 'Weggekürzt heißt nicht weg. Beim Teilen durch sich selbst bleibt 1.',
            why: 'Jede Zahl außer 0, geteilt durch sich selbst, ergibt 1.',
          }
        : {
            ask: `Kürze \\(\\frac{x}{x\\left(x+${b}\\right)}\\).`,
            from: `\\frac{x}{x\\left(x+${b}\\right)}`,
            right: `\\frac{1}{x+${b}}`,
            wrong: `x+${b}`,
            also: [['0', 'Das x kürzt sich zu 1, nicht zu 0.', 'same']],
            slip: `Setz x = 1 ein: Der Bruch ist 1/${b + 1} und nicht ${b + 1}. Oben bleibt eine 1 stehen.`,
            why: 'Oben bleibt x : x = 1 übrig, die Klammer steht weiter im Nenner.',
          };
    },
  },
  {
    id: frGen('trap-swapped-difference'),
    bug: frBug('swapped-difference'),
    skill: frSkill('rational-reduce'),
    make: (r) => {
      const a = r.pick([2, 3, 4, 5, 6, 8, 9]);
      const k = r.int(2, 5);
      return {
        ask: `Kürze \\(\\frac{${k}\\left(${a}-x\\right)}{x-${a}}\\).`,
        from: `\\frac{${k}\\left(${a}-x\\right)}{x-${a}}`,
        right: `-${k}`,
        wrong: `${k}`,
        also: [['0', 'Beim Kürzen bleibt nie 0 übrig, sondern 1 oder −1 als Faktor.']],
        slip: `Setz x = ${a + 1} ein: Oben steht ${k} · (−1), unten 1. Das Ergebnis ist negativ.`,
        why: `${a} − x = −(x − ${a}). Es kürzt sich also zu −1, und übrig bleibt −${k}.`,
      };
    },
  },
  {
    id: frGen('trap-minus-factor-partial'),
    bug: frBug('minus-factor-partial'),
    skill: frSkill('factor-common'),
    make: (r) => {
      const [k, b] = [r.int(2, 6), r.int(2, 8)];
      return {
        ask: `Klammere \\(-${k}\\) aus: \\(-${k}x+${k * b}\\)`,
        from: `-${k}x+${k * b}`,
        right: `-${k}\\left(x-${b}\\right)`,
        wrong: `-${k}\\left(x+${b}\\right)`,
        also: [[`${k}\\left(x-${b}\\right)`, 'Das Minus vor der Klammer fehlt.']],
        slip: `Mach die Probe: −${k} · (+${b}) = −${k * b}. Im Term steht aber +${k * b}.`,
        why: `${k * b} : (−${k}) = −${b}. In der Klammer drehen sich alle Vorzeichen um.`,
      };
    },
  },
  {
    id: frGen('trap-cancel-across-sum'),
    bug: bugPatternId('core', 'cancel-across-sum'),
    skill: frSkill('fraction-reduce'),
    big: true,
    make: (r, big) => {
      const a = big ? 10 * r.int(2, 9) : r.int(2, 6);
      const b = a * r.int(2, 9);
      return {
        ask: `Was ergibt \\(\\frac{${a}+${b}}{${a}}\\)?`,
        from: `\\frac{${a}+${b}}{${a}}`,
        right: `\\frac{${a + b}}{${a}}=${1 + b / a}`,
        wrong: `${b}`,
        also: [[`${1 + b}`, `Auch die ${b} muss durch ${a} geteilt werden.`, 'same']],
        slip: `Die ${a} steckt in einer Summe. Kürzen darfst du nur, was oben überall als Faktor steht.`,
        why: `Erst die Summe: ${a + b} : ${a} = ${1 + b / a}.`,
      };
    },
  },
  {
    id: frGen('trap-minus-distribution'),
    bug: bugPatternId('core', 'minus-distribution'),
    skill: frSkill('distribute'),
    big: true,
    make: (r, big) => {
      const [a, b] = big ? [100 * r.int(12, 48), 50 * r.int(3, 19)] : [r.int(12, 20), r.int(2, 6)];
      const c = big ? 50 * r.int(1, 9) : r.int(1, 5);
      return {
        ask: `Löse die Klammer auf: \\(${a}-(${b}x-${c})\\)`,
        from: `${a}-(${b}x-${c})`,
        right: `${a + c}-${b}x`,
        wrong: `${a - c}-${b}x`,
        also: [[`${a + c}+${b}x`, 'Auch das erste Glied in der Klammer wechselt sein Vorzeichen.']],
        slip: `Das Minus vor der Klammer dreht auch die −${c} um. Daraus wird +${c}.`,
        why: `−(${b}x − ${c}) = −${b}x + ${c}, zusammen mit ${a} also ${a + c} − ${b}x.`,
      };
    },
  },
  {
    id: frGen('trap-binomial-missing-cross-term'),
    bug: bugPatternId('core', 'binomial-missing-cross-term'),
    skill: frSkill('binomial'),
    big: true,
    make: (r, big) => {
      if (big) {
        const [t, e] = [100 * r.int(1, 9), r.int(1, 9)];
        return {
          ask: `Rechne mit der binomischen Formel: \\(${t + e}^2=(${t}+${e})^2\\)`,
          from: `(${t}+${e})^2`,
          right: `${(t + e) ** 2}`,
          wrong: `${t * t + e * e}`,
          also: [[`${t * t + t * e + e * e}`, 'In der Mitte steht das doppelte Produkt, hier nur das einfache.']],
          slip: `Es fehlt die Mitte: 2 · ${t} · ${e} = ${2 * t * e}.`,
          why: `${t}² + 2 · ${t} · ${e} + ${e}² = ${t * t} + ${2 * t * e} + ${e * e} = ${(t + e) ** 2}.`,
        };
      }
      const b = r.int(2, 9);
      return {
        ask: `Was ergibt \\((x+${b})^2\\)?`,
        from: `(x+${b})^2`,
        right: `x^2+${2 * b}x+${b * b}`,
        wrong: `x^2+${b * b}`,
        also: [[`x^2+${b}x+${b * b}`, 'In der Mitte steht das doppelte Produkt, hier nur das einfache.']],
        slip: `Es fehlt die Mitte: 2 · x · ${b} = ${2 * b}x. Zeichne ein Quadrat mit der Seite x + ${b}, dann siehst du zwei Streifen.`,
        why: `(x + ${b}) · (x + ${b}) = x² + ${b}x + ${b}x + ${b * b}.`,
      };
    },
  },
  {
    id: frGen('trap-fraction-add-across'),
    bug: bugPatternId('core', 'fraction-add-across'),
    skill: frSkill('fraction-add'),
    big: true,
    make: (r, big) => {
      const [b, d] = r.pick<readonly [number, number]>(big ? [[20, 30], [40, 60], [25, 100], [50, 75], [30, 40], [20, 50]] : [[2, 3], [3, 4], [2, 5], [3, 5], [4, 5]]);
      const [a, c] = big ? [b - 1, d - 1] : [1, r.int(1, d - 1)];
      const n = a * d + c * b;
      const g = ((x: number, y: number) => { while (y) [x, y] = [y, x % y]; return x; })(n, b * d);
      const nl = (b * d) / g;
      return {
        ask: `Was ergibt \\(\\frac{${a}}{${b}}+\\frac{${c}}{${d}}\\)?`,
        from: `\\frac{${a}}{${b}}+\\frac{${c}}{${d}}`,
        right: `\\frac{${n / g}}{${nl}}`,
        wrong: `\\frac{${a + c}}{${b + d}}`,
        also: [[`\\frac{${a + c}}{${nl}}`, 'Beim Gleichnamigmachen ändern sich auch die Zähler.']],
        slip: `Dann wäre die Summe kleiner als einer der beiden Brüche. Zähler und Nenner darfst du nie einfach zusammenzählen.`,
        why: `Erst gleichnamig machen, dann nur die Zähler addieren. Gekürzt bleibt ${n / g}/${nl}.`,
      };
    },
  },
];

export const FR_TRAPS = T.map((t) => defineTrap(FR, t));

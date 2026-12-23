/** Jagdaufgaben zu den Nebelwesen des Werkstattviertels. */
import { defineTrap, type TrapSpec } from '@core/learning/generator/trap';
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
];

export const FR_TRAPS = T.map((t) => defineTrap(FR, t));

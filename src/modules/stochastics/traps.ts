/** Jagdaufgaben zu den Nebelwesen des Marktviertels. */
import { bugPatternId } from '@core/ids';
import { defineTrap, type TrapSpec } from '@core/learning/generator/trap';
import { ST, stBug, stGen, stSkill } from './ids';

const fact = (n: number): number => (n <= 1 ? 1 : n * fact(n - 1));

const T: readonly TrapSpec[] = [
  {
    id: stGen('trap-prob-range'),
    bug: bugPatternId('core', 'prob-range'),
    skill: stSkill('addition'),
    make: (r) => {
      const [a, b, both] = r.pick([[70, 60, 40], [80, 50, 35], [75, 45, 30], [90, 40, 35]] as const);
      const f = (x: number) => String(x / 100).replace('.', '{,}');
      return {
        ask: `\\(P(A)=${f(a)}\\), \\(P(B)=${f(b)}\\), \\(P(A\\cap B)=${f(both)}\\). Wie groß ist \\(P(A\\cup B)\\)?`,
        from: `${f(a)}+${f(b)}-${f(both)}`,
        right: f(a + b - both),
        wrong: f(a + b),
        also: [[f(a + b - 2 * both), 'Die Schnittmenge wird nur einmal abgezogen.']],
        slip: `Mehr als 1 kann keine Wahrscheinlichkeit sein. Was in A und B zugleich liegt, ist doppelt gezählt.`,
        why: `P(A) + P(B) − P(A ∩ B) = ${(a + b - both) / 100}`.replace('.', ',') + '. Ein Wert über 1 wäre immer ein Warnzeichen.',
      };
    },
  },
  {
    id: stGen('trap-false-laplace'),
    bug: stBug('false-laplace'),
    skill: stSkill('laplace'),
    make: (r) => {
      const s = r.pick([4, 5, 6, 7, 8, 9, 10]);
      const g = 6 - Math.abs(7 - s);
      return {
        ask: `Zwei Würfel fallen. Wie wahrscheinlich ist die Augensumme ${s}?`,
        from: `\\frac{${g}}{36}`,
        right: `\\frac{${g}}{36}`,
        wrong: `\\frac{1}{11}`,
        also: [[`\\frac{${g}}{12}`, 'Zwei Würfel haben 6 · 6 = 36 Paare, nicht 12.']],
        slip: 'Die elf Summen 2 bis 12 sind nicht gleich wahrscheinlich. Gleich wahrscheinlich sind nur die 36 Paare.',
        why: `Von 36 Paaren ergeben ${g} die Summe ${s}.`,
      };
    },
  },
  {
    id: stGen('trap-zero-factorial'),
    bug: stBug('zero-factorial'),
    skill: stSkill('permutation'),
    make: (r) => {
      const n = r.int(3, 6);
      if (r.chance(0.5)) {
        const k = n + r.int(1, 4);
        return {
          ask: `Was ergibt \\(\\binom{${k}}{0}\\)?`,
          right: '1',
          wrong: '0',
          also: [[`${k}`, `${k} über 1 ist ${k}. Hier wird aber gar nichts ausgewählt.`]],
          slip: 'Nichts auszuwählen ist auch eine Möglichkeit, also 1 und nicht 0.',
          why: `Von ${k} Dingen keines zu nehmen geht auf genau eine Weise. Die Formel sagt dasselbe: ${k}! : (0! · ${k}!) = 1.`,
        };
      }
      return {
        ask: `Was ergibt \\(\\frac{${n}!}{0!}\\)?`,
        right: `${fact(n)}`,
        wrong: `\\text{nicht definiert}`,
        also: [[`${n}`, `${n}! ist ${Array.from({ length: n }, (_, i) => n - i).join(' · ')}, nicht ${n}.`]],
        slip: 'Hier hast du 0! als 0 gerechnet. 0! ist aber 1.',
        why: `0! = 1, also ${n}! : 1 = ${fact(n)}.`,
      };
    },
  },
  {
    id: stGen('trap-variance-factor'),
    bug: stBug('variance-factor'),
    skill: stSkill('expectation'),
    make: (r) => {
      const a = r.int(2, 4);
      const v = r.int(3, 9);
      if (r.chance(0.4)) {
        const b = r.int(2, 8);
        return {
          ask: `\\(V(X)=${v}\\). Zu jedem Wert kommt ${b} dazu. Wie groß ist \\(V(X+${b})\\)?`,
          right: `${v}`,
          wrong: `${v + b}`,
          also: [[`${v + b * b}`, `Quadriert wird nur ein Faktor. Die ${b} wird aber dazugezählt.`]],
          slip: `Alle Werte rücken gleich weit. Die Abstände zur Mitte bleiben gleich, also auch die Varianz.`,
          why: `V(X + ${b}) = V(X) = ${v}. Nur der Erwartungswert wächst um ${b}.`,
        };
      }
      return {
        ask: `\\(V(X)=${v}\\). Alle Werte werden mal ${a} genommen. Wie groß ist \\(V(${a}X)\\)?`,
        from: `${a}^2\\cdot ${v}`,
        right: `${a * a * v}`,
        wrong: `${a * v}`,
        also: [[`${v}`, 'Größere Abstände geben auch eine größere Varianz.']],
        slip: `Die Varianz misst quadrierte Abstände. Darum kommt die ${a} als ${a}² = ${a * a} heraus.`,
        why: `V(${a}X) = ${a}² · V(X) = ${a * a} · ${v} = ${a * a * v}.`,
      };
    },
  },
];

export const ST_TRAPS = T.map((t) => defineTrap(ST, t));

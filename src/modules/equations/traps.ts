/** Jagdaufgaben zu den Nebelwesen des Brückenviertels. */
import { bugPatternId } from '@core/ids';
import { defineTrap, type TrapSpec } from '@core/learning/generator/trap';
import { EQ, eqBug, eqGen, eqSkill } from './ids';

const komma = (x: number, digits: number): string => x.toFixed(digits).replace('.', '{,}');

const T: readonly TrapSpec[] = [
  {
    id: eqGen('trap-ineq-no-flip'),
    bug: eqBug('ineq-no-flip'),
    skill: eqSkill('ineq-linear'),
    make: (r) => {
      if (r.chance(0.5)) {
        const a = r.int(2, 6);
        const k = r.int(2, 7);
        return {
          ask: `\\(-${a}x<${a * k}\\). Was folgt für \\(x\\)?`,
          right: `x>-${k}`,
          wrong: `x<-${k}`,
          also: [[`x>${k}`, `${a * k} : (−${a}) ist −${k}, nicht ${k}.`]],
          slip: `Du teilst durch −${a}. Dabei dreht sich das Zeichen um.`,
          why: `Durch −${a} teilen dreht das Zeichen um: x > −${k}. Probe mit x = 0: 0 < ${a * k} stimmt.`,
        };
      }
      const q = r.pick([0.9, 0.8, 0.7, 0.5]);
      const c = r.pick([0.1, 0.05, 0.01]);
      const [lq, lc] = [Math.log(q), Math.log(c)];
      const [Q1, C1] = [String(q).replace('.', '{,}'), String(c).replace('.', '{,}')];
      const bound = komma(lc / lq, 1);
      const plain = (s: string) => s.replace('{,}', ',');
      return {
        ask: `\\(n\\cdot\\ln(${Q1})\\le\\ln(${C1})\\) mit \\(\\ln(${Q1})\\approx${komma(lq, 3)}\\) und \\(\\ln(${C1})\\approx${komma(lc, 3)}\\). Was folgt ungefähr für \\(n\\)?`,
        right: `n\\ge ${bound}`,
        wrong: `n\\le ${bound}`,
        also: [[`n\\ge -${bound}`, 'Minus durch Minus gibt Plus.']],
        slip: `ln(${plain(Q1)}) ist negativ. Beim Teilen dreht sich das Zeichen um.`,
        why: `Du teilst durch die negative Zahl ln(${plain(Q1)}), also dreht sich das Zeichen um: n ≥ ${plain(bound)}. Probe: Je größer n, desto kleiner wird ${plain(Q1)} hoch n.`,
      };
    },
  },
  {
    id: eqGen('trap-solution-missing'),
    bug: bugPatternId('core', 'solution-missing'),
    skill: eqSkill('pure-quadratic'),
    make: (r) => {
      const a = r.int(1, 5);
      const b = r.pick([1, 2, 3, 4, 5, 6].filter((x) => x !== a));
      return {
        ask: `Welche Lösungsmenge hat \\((x-${a})(x+${b})=0\\)?`,
        right: `L=\\{-${b};\\,${a}\\}`,
        wrong: `L=\\{${a}\\}`,
        also: [[`L=\\{-${a};\\,${b}\\}`, `Setz ${b} ein: Dann ist keine der Klammern null.`]],
        slip: `Auch die zweite Klammer kann null werden: x + ${b} = 0 für x = −${b}.`,
        why: `Ein Produkt ist null, wenn einer der Faktoren null ist. Das passiert bei ${a} und bei −${b}.`,
      };
    },
  },
  {
    id: eqGen('trap-pq-sign-of-q'),
    bug: eqBug('pq-sign-of-q'),
    skill: eqSkill('pq'),
    make: (r) => {
      const h = r.int(1, 4);
      const [root] = r.shuffle([h + 1, h + 2, h + 3]);
      const q = root! * root! - h * h;
      return {
        ask: `\\(x^2+${2 * h}x-${q}=0\\). Was steht in der pq-Formel unter der Wurzel?`,
        right: `${h * h}+${q}=${h * h + q}`,
        wrong: `${h * h}-${q}=${h * h - q}`,
        also: [[`${4 * h * h}+${q}=${4 * h * h + q}`, `Unter der Wurzel steht (p/2)², also ${h}², nicht p².`]],
        slip: `q ist hier −${q}. Minus q wird damit zu plus ${q}.`,
        why: `(p/2)² − q = ${h}² − (−${q}) = ${h * h} + ${q} = ${h * h + q}.`,
      };
    },
  },
  {
    id: eqGen('trap-denominator-skips-term'),
    bug: eqBug('denominator-skips-term'),
    skill: eqSkill('fractions'),
    make: (r) => {
      const n = r.int(2, 6);
      const k = r.int(2, 5);
      const c = k + r.int(1, 5);
      return {
        ask: `\\(\\frac{x}{${n}}+${k}=${c}\\). Du nimmst alles mal ${n}. Was steht dann da?`,
        right: `x+${n * k}=${n * c}`,
        wrong: `x+${k}=${n * c}`,
        also: [[`x+${n * k}=${c}`, 'Die rechte Seite muss auch malgenommen werden.']],
        slip: `Die ${k} steht ohne Bruch da, wird aber auch mal ${n} genommen: ${n} · ${k} = ${n * k}.`,
        why: `Jeder Summand mal ${n}: x, ${n} · ${k} = ${n * k} und ${n} · ${c} = ${n * c}. Lösung: x = ${n * (c - k)}.`,
      };
    },
  },
  {
    id: eqGen('trap-newton-sign'),
    bug: eqBug('newton-sign'),
    skill: eqSkill('newton'),
    make: (r) => {
      const x0 = r.int(2, 6);
      const slope = r.pick([2, 4, 5]);
      const f = slope * r.pick([2, 4]);
      const d = f / slope;
      return {
        ask: `Newton-Verfahren: \\(x_0=${x0}\\), \\(f(${x0})=${f}\\), \\(f'(${x0})=${slope}\\). Wie groß ist \\(x_1\\)?`,
        right: `${x0}-\\frac{${f}}{${slope}}=${x0 - d}`,
        wrong: `${x0}+\\frac{${f}}{${slope}}=${x0 + d}`,
        also: [[`${x0}-\\frac{${slope}}{${f}}=${String(x0 - slope / f).replace('.', '{,}')}`, 'Der Bruch steht auf dem Kopf: Funktion durch Ableitung.', 'same']],
        slip: 'Mit Plus läufst du von der Nullstelle weg.',
        why: `Alter Wert minus Funktion durch Ableitung: ${x0} − ${f} : ${slope} = ${x0 - d}.`,
      };
    },
  },
];

export const EQ_TRAPS = T.map((t) => defineTrap(EQ, t));

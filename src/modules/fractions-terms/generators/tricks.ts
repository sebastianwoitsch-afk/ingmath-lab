/** Rechenhilfen mit eigenem Skill: über Kreuz vergleichen, Mitte und Abstand, Zahl vor x². */
import { again, askCore, lead, signed, tx } from '@core/learning/generator/ask';
import { choiceCore, shuffle } from '@core/learning/generator/choice';
import type { DifficultyLevel, NumberPolicy, Rng } from '@core/learning/types';
import { asLatex } from '@core/math/types';
import * as Q from '@core/math/rational';
import { frBug, frGen, frSkill } from '../ids';
import { FR_STRATEGY } from '../rules';
import { twoNumbers } from '../rules/leading';
import { ALL, gcd, nonZero, poly, realX, type Spec } from './common';

const ASK = { modes: ['scratchpad'], strategy: [] } as const;
const FACTORED = [{ id: 'fr/fully-factored' as const }];
const SIGN = frBug('vieta-sign');
type Pair = readonly [number, number];
const fr = ([a, b]: Pair): string => `${a < 0 ? '-' : ''}\\frac{${Math.abs(a)}}{${b}}`;
const cmp = (x: Pair, y: Pair): number => x[0] * y[1] - y[0] * x[1];
const lowest = (rng: Rng, lo: number, hi: number): Pair => again((r): Pair | null => {
  const b = r.int(lo, hi);
  const a = r.int(1, b - 1);
  return gcd(a, b) === 1 ? [a, b] : null;
})(rng);
/** Zwei gekürzte Brüche mit verschiedenen Nennern, deren Kreuzprodukte sich höchstens um `gap` unterscheiden. */
const rivals = (rng: Rng, lo: number, hi: number, gap: number): [Pair, Pair] => again((r): [Pair, Pair] | null => {
  const [x, y] = [lowest(r, lo, hi), lowest(r, lo, hi)];
  const diff = Math.abs(cmp(x, y));
  return x[1] !== y[1] && x[0] !== y[0] && diff > 0 && diff <= gap ? [x, y] : null;
})(rng);

const about = (x: number): string => String(Number(x.toFixed(2))).replace('.', ',');
/** Vom Vergleich zum Unterschied. */
const compareNext = (x: Pair, y: Pair): string => {
  const [p, q] = [Math.abs(cmp(x, y)), x[1] * y[1]];
  return `So vergleichst du Angebote, Trefferquoten oder Übersetzungen ohne Hauptnenner. Willst du auch wissen, um wie viel: Unterschied der beiden Produkte durch das Produkt der Nenner, hier ${tx(`\\frac{${p}}{${q}}`)}, also rund ${about((100 * p) / q)} Prozentpunkte.`;
};

const crossText = (x: Pair, y: Pair): string => `${tx(`${x[0]}\\cdot ${y[1]}=${x[0] * y[1]}`)} gehört zu ${tx(fr(x))}, ${tx(`${y[0]}\\cdot ${x[1]}=${y[0] * x[1]}`)} gehört zu ${tx(fr(y))}. Das größere Produkt zeigt auf den größeren Bruch.`;

export const compareGen: Spec = {
  id: frGen('compare'),
  title: 'Welcher Bruch ist größer?',
  skills: [frSkill('fraction-compare')],
  difficulties: ALL,
  provokes: [],
  ...ASK,
  makeCore(rng, d) {
    if (d === 5) {
      const three = again((r) => {
        const xs = [lowest(r, 4, 12), lowest(r, 4, 12), lowest(r, 4, 12)];
        return new Set(xs.map((x) => x[1])).size === 3 && cmp(xs[0]!, xs[1]!) && cmp(xs[1]!, xs[2]!) && cmp(xs[0]!, xs[2]!) ? xs : null;
      })(rng);
      const [a, b, c] = [...three].sort(cmp) as [Pair, Pair, Pair];
      const text = (...xs: Pair[]) => tx(xs.map(fr).join('<'));
      return choiceCore({
        instruction: `Ordne ${tx(fr(three[0]!))}, ${tx(fr(three[1]!))} und ${tx(fr(three[2]!))} vom kleinsten zum größten.`,
        question: 'Welche Reihenfolge stimmt?',
        options: shuffle(rng, [
          { text: text(a, b, c), correct: true, feedback: 'Richtig.' },
          { text: text(b, a, c), correct: false, feedback: `Vergleiche die ersten beiden über Kreuz. ${crossText(a, b)}` },
          { text: text(a, c, b), correct: false, feedback: `Vergleiche die letzten beiden über Kreuz. ${crossText(b, c)}` },
          { text: text(c, b, a), correct: false, feedback: 'Das ist die Reihenfolge vom größten zum kleinsten.' },
        ]),
        explanation: `${crossText(a, b)} Genauso: ${crossText(b, c)}`,
        next: 'Bei drei und mehr Brüchen vergleichst du immer nur Nachbarn. So sortierst du auch längere Listen, zum Beispiel Angebote nach dem Preis je Kilogramm.',
      });
    }
    if (d === 1) {
      // gleicher Zähler oder gleicher Nenner: ohne Rechnen
      const same = rng.chance(0.6);
      const [n, m] = shuffle(rng, [3, 4, 5, 6, 7, 8, 9, 10, 11]).slice(0, 2) as [number, number];
      const top = rng.int(1, Math.min(n, m) - 1);
      const [t1, t2] = shuffle(rng, Array.from({ length: n - 1 }, (_, i) => i + 1)).slice(0, 2) as [number, number];
      const [x, y]: [Pair, Pair] = same ? [[top, n], [top, m]] : [[t1, n], [t2, n]];
      const why = same ? `Beide Male ${top === 1 ? 'ist es 1 Stück' : `sind es ${top} Stücke`}. Bei ${Math.min(n, m)} Teilen sind die Stücke größer als bei ${Math.max(n, m)}.` : 'Die Stücke sind gleich groß, also zählt nur die Anzahl.';
      return choiceCore({
        instruction: `Vergleiche ${tx(fr(x))} und ${tx(fr(y))}. Denk an Pizzastücke.`,
        question: 'Welcher Bruch ist größer?',
        options: [x, y].map((q) => ({ text: tx(fr(q)), correct: cmp(q, q === x ? y : x) > 0, feedback: cmp(q, q === x ? y : x) > 0 ? `Richtig. ${why}` : why })),
        explanation: why,
        next: 'Damit erkennst du schon vor dem Rechnen, ob ein Ergebnis zu groß oder zu klein ist. Sind Zähler und Nenner verschieden, vergleichst du über Kreuz.',
      });
    }
    let [x, y] = d === 2 ? rivals(rng, 3, 9, 12) : rivals(rng, 5, 13, d === 3 ? 3 : 6);
    if (d === 4) [x, y] = [[-x[0], x[1]], [-y[0], y[1]]];
    const story = d <= 3 && rng.chance(0.4);
    const name = (q: Pair) => (story ? (q === x ? 'Mia' : 'Jonas') : tx(fr(q)));
    const minus = 'Bei negativen Zahlen ist die größer, die näher an der Null liegt.';
    const tail = d === 4 ? ` ${minus}` : '';
    return choiceCore({
      instruction: story ? `Mia trifft ${x[0]} von ${x[1]} Würfen, Jonas trifft ${y[0]} von ${y[1]}. Vergleiche ${tx(fr(x))} und ${tx(fr(y))} über Kreuz.` : `Vergleiche ${tx(fr(x))} und ${tx(fr(y))} über Kreuz.`,
      question: story ? 'Wer trifft öfter?' : 'Welcher Bruch ist größer?',
      options: [
        ...[x, y].map((q) => {
          const right = cmp(q, q === x ? y : x) > 0;
          return { text: name(q), correct: right, feedback: `${right ? 'Richtig. ' : ''}${crossText(x, y)}${tail}` };
        }),
        { text: story ? 'Beide gleich oft' : 'Beide sind gleich', correct: false, feedback: `Dann müssten beide Produkte gleich sein. ${crossText(x, y)}` },
      ],
      explanation: `${crossText(x, y)}${tail}`,
      next: compareNext(x, y),
    });
  },
};

export const compareCrossGen: Spec = {
  id: frGen('compare-cross'),
  title: 'Über Kreuz rechnen',
  skills: [frSkill('fraction-compare')],
  difficulties: [1, 3, 5],
  provokes: [],
  ...ASK,
  makeCore(rng, d) {
    const [x, y] = rivals(rng, d === 1 ? 3 : 4, d === 1 ? 9 : 12, d === 1 ? 20 : 8);
    const [[a, b], [c, e]] = [x, y];
    if (d === 1)
      return askCore({
        instruction: `Du willst ${tx(fr(x))} und ${tx(fr(y))} vergleichen. Welches Produkt gehört zu welchem Bruch?`,
        find: [
          { name: `\\text{zu }${fr(x)}`, value: a * e, wrong: [[c * b, 'Vertauscht: Nimm den Zähler dieses Bruchs mal den Nenner des anderen.'], [a * c, 'Das ist Zähler mal Zähler. Über Kreuz heißt Zähler mal Nenner.']] },
          { name: `\\text{zu }${fr(y)}`, value: c * b, wrong: [[a * e, 'Vertauscht: Nimm den Zähler dieses Bruchs mal den Nenner des anderen.'], [b * e, 'Das ist Nenner mal Nenner. Über Kreuz heißt Zähler mal Nenner.']] },
        ],
        hints: ['Zu jedem Bruch gehört sein eigener Zähler, malgenommen mit dem Nenner des anderen.', `Zum ersten gehört ${tx(`${a}\\cdot ${e}`)}, zum zweiten ${tx(`${c}\\cdot ${b}`)}.`],
        solution: `${crossText(x, y)} Also ist ${tx(`${fr(x)}${a * e > c * b ? '>' : '<'}${fr(y)}`)}.`,
        next: compareNext(x, y),
      });
    if (d === 3) {
      const [big, small] = cmp(x, y) > 0 ? [x, y] : [y, x];
      const [p, q] = [cmp(big, small), b * e];
      return askCore({
        instruction: `Um wie viel ist ${tx(fr(big))} größer als ${tx(fr(small))}? Gib einen Bruch an.`,
        find: [{ name: '\\text{Unterschied}', value: Q.rat(p, q), wrong: [[p, 'Das ist der Unterschied der Produkte. Er steht noch über dem gemeinsamen Nenner.'], [Q.rat(p, b + e), 'Die Nenner werden malgenommen, nicht zusammengezählt.']] }],
        hints: ['Die Produkte über Kreuz sind die Zähler, wenn du beide Brüche auf denselben Nenner bringst.', `${tx(`${big[0]}\\cdot ${small[1]}-${small[0]}\\cdot ${big[1]}=${p}`)}, der gemeinsame Nenner ist ${tx(`${b}\\cdot ${e}=${q}`)}.`],
        solution: `${tx(`${fr(big)}-${fr(small)}=\\frac{${big[0] * small[1]}-${small[0] * big[1]}}{${q}}=\\frac{${p}}{${q}}`)}${gcd(p, q) > 1 ? `. Gekürzt ist das ${tx(`\\frac{${p / gcd(p, q)}}{${q / gcd(p, q)}}`)}` : ''}.`,
        next: `Als Dezimalzahl sind das etwa ${about(p / q)}, also rund ${about((100 * p) / q)} Prozentpunkte. Daran siehst du, ob der Unterschied wichtig ist oder kaum auffällt.`,
      });
    }
    const n = Math.floor((c * b) / e) + 1;
    return askCore({
      instruction: `Welche ist die kleinste ganze Zahl ${tx('n')}, für die ${tx(`\\frac{n}{${b}}`)} größer als ${tx(fr(y))} ist?`,
      find: [{ name: 'n', value: n, wrong: [[n - 1, `Noch zu klein: ${(n - 1) * e} ist nicht größer als ${c * b}.`], [n + 1, 'Das klappt, es geht aber noch eine Zahl kleiner.']] }],
      hints: ['Schreib den Vergleich über Kreuz auf.', `${tx(`n\\cdot ${e}`)} muss größer als ${tx(`${c}\\cdot ${b}=${c * b}`)} sein.`],
      solution: `${tx(`${n}\\cdot ${e}=${n * e}`)} ist größer als ${c * b}, ${tx(`${n - 1}\\cdot ${e}=${(n - 1) * e}`)} noch nicht. Also ${tx(`n=${n}`)}.`,
      next: `So findest du eine Mindestmenge: Bei ${b} Versuchen brauchst du ${n} Treffer, damit deine Quote über ${tx(fr(y))} liegt.`,
    });
  },
};

/** (x − r)(x − s) mit den Nullstellen. */
const bracketsOf = (r: number, s: number): string => `${r === 0 ? 'x' : `\\left(x${signed(-r)}\\right)`}${s === 0 ? 'x' : `\\left(x${signed(-s)}\\right)`}`;

/** x² + bx + c mit den Nullstellen r und s. */
const quad = (r: number, s: number, x = 'x'): string => `${x}^2${signed(-(r + s), x)}${signed(r * s)}`;
const half = (n: number): string => (n % 2 === 0 ? String(n / 2) : `${n < 0 ? '-' : ''}${Math.floor(Math.abs(n) / 2)}{,}5`);
const parH = (n: number): string => (n < 0 ? `\\left(${half(n)}\\right)` : half(n));

export const middleGen: Spec = {
  id: frGen('middle-distance'),
  title: 'Mitte und Abstand ausrechnen',
  skills: [frSkill('factor-middle')],
  difficulties: ALL,
  provokes: [SIGN],
  ...ASK,
  makeCore(rng, d) {
    const hi = d <= 2 ? 9 : d === 3 ? 10 : 20;
    const [r, s] = again((g): Pair | null => {
      const [p, q] = [nonZero(g, -hi, hi), nonZero(g, -hi, hi)];
      const [lo, up] = [Math.min(p, q), Math.max(p, q)];
      if (lo === up || lo + up === 0 || Math.abs(lo + up) % 2 !== (d === 3 ? 1 : 0)) return null;
      return d >= 4 && Math.abs(p * q) < 60 ? null : [lo, up];
    })(rng);
    const [S, P, D] = [r + s, r * s, s - r];
    const sq = `${parH(S)}^2${signed(-P)}=${D % 2 === 0 ? (D / 2) ** 2 : String((D / 2) ** 2).replace('.', '{,}')}`;
    const way = `Die Mitte ist ${tx(half(S))}. ${tx(`d^2=${sq}`)}, also ${tx(`d=${half(D)}`)}.`;
    if (d === 1)
      return askCore({
        decimal: true,
        instruction: `Die Nullstellen von ${tx(quad(r, s))} liegen gleich weit von ihrer Mitte entfernt. Wo ist die Mitte, und wie groß ist der Abstand ${tx('d')}?`,
        find: [
          { name: '\\text{Mitte}', value: S / 2, wrong: [[-S / 2, 'Das Vorzeichen: Die Zahl vor x wird halbiert und umgedreht.', SIGN], [S, 'Noch halbieren.'], [-S, 'Halbieren und das Vorzeichen umdrehen.', SIGN]] },
          { name: 'd', value: D / 2, wrong: [[(D / 2) ** 2, 'Das ist erst d². Zieh noch die Wurzel.'], [D, 'Das ist der Abstand der beiden Nullstellen. Zur Mitte ist es die Hälfte.']] },
        ],
        hints: ['Mitte: Zahl vor x halbieren, Vorzeichen umdrehen. Dann d² = Mitte² − letzte Zahl.', `${tx(`d^2=${sq}`)}.`],
        solution: way,
        next: `Geh von der Mitte um d nach links und nach rechts: ${tx(`${half(S)}-${half(D)}=${r}`)} und ${tx(`${half(S)}+${half(D)}=${s}`)}. Das sind die Nullstellen. In den Klammern stehen sie mit umgedrehtem Vorzeichen: ${tx(`${quad(r, s)}=${bracketsOf(r, s)}`)}. Damit hast du auch ${tx(`${quad(r, s)}=0`)} gelöst, ganz ohne Raten und ohne pq-Formel.`,
      });
    const story = d === 5;
    const flip = (v: number, w: number): [number, string, typeof SIGN][] => [[-v, 'Das Vorzeichen: Die Mitte ist die halbe Zahl vor x mit umgedrehtem Vorzeichen.', SIGN], [-w, 'Das Vorzeichen: Die Mitte ist die halbe Zahl vor x mit umgedrehtem Vorzeichen.', SIGN]];
    const swap = 'Das ist die andere der beiden Zahlen.';
    return askCore({
      instruction: story ? `Zwei Zahlen ergeben zusammen ${S} und malgenommen ${P}. Wie heißen sie? Rechne mit Mitte und Abstand.` : `Finde die Nullstellen von ${tx(quad(r, s))} ohne Raten, mit Mitte und Abstand.`,
      find: [
        { name: '\\text{kleinere}', value: r, wrong: [[s, swap], ...(story ? [] : flip(r, s))] },
        { name: '\\text{größere}', value: s, wrong: [[r, swap], ...(story ? [] : flip(s, r))] },
      ],
      hints: [story ? 'Die Mitte ist die halbe Summe. Dann d² = Mitte² − Produkt.' : 'Mitte: Zahl vor x halbieren, Vorzeichen umdrehen. Dann d² = Mitte² − letzte Zahl.', `Die Mitte ist ${tx(half(S))}, und ${tx(`d^2=${sq}`)}.`],
      solution: `${way} Das ergibt ${tx(`${half(S)}-${half(D)}=${r}`)} und ${tx(`${half(S)}+${half(D)}=${s}`)}.`,
      next: story
        ? `Die zwei Zahlen sind auch die Lösungen von ${tx(`${quad(r, s)}=0`)}. ${r > 0 ? `Und ein Rechteck mit dem Umfang ${2 * S} und der Fläche ${P} hat genau diese Seiten.` : 'Immer wenn du Summe und Produkt kennst, kommst du so auf die Zahlen selbst.'}`
        : `Dreh die Vorzeichen um und schreib Klammern: ${tx(`${quad(r, s)}=${bracketsOf(r, s)}`)}. Als Produkt kannst du den Term in Brüchen kürzen. Außerdem ist ${tx(`${quad(r, s)}=0`)} gelöst, und du weißt, wo die Parabel die x-Achse schneidet: bei ${r} und ${s}.`,
    });
  },
};

const bigPolicy = (_d: DifficultyLevel): NumberPolicy => ({ maxAbsCoefficient: 1600, maxAbsIntermediate: 3000, maxDenominator: 12, maxExponent: 4, allowNegative: true });

export const middleFactorGen: Spec = {
  id: frGen('middle-factor'),
  title: 'Große Zahlen zerlegen',
  skills: [frSkill('factor-middle')],
  modes: ['scratchpad'],
  difficulties: [2, 3, 5],
  provokes: [SIGN],
  strategy: FR_STRATEGY.factor,
  policy: bigPolicy,
  makeCore: (rng, d) =>
    again((g) => {
      const [lo, hi] = d === 2 ? [4, 12] : [7, 20];
      const [r, s] = [g.int(lo, hi) * g.pick([-1, 1]), g.int(3, hi) * g.pick([-1, 1])];
      if (Math.abs(r) === Math.abs(s) || Math.abs(r * s) < (d === 2 ? 30 : 60)) return null;
      const k = d === 5 ? g.int(2, 4) : 1;
      return { start: poly([k * r * s, -k * (r + s), k]), instruction: 'Zerlege den Term in ein Produkt. Mitte und Abstand sparen dir das Raten.', targetForms: FACTORED, domain: realX, targetShape: asLatex(`${k > 1 ? 'k' : ''}(x-x_1)(x-x_2)`), next: `Ein Produkt ist nur dann 0, wenn eine Klammer 0 ist. Du liest also sofort ab: Der Term wird 0 bei ${tx(`x=${r}`)} und ${tx(`x=${s}`)}. In einem Bruch kannst du jetzt gleiche Klammern kürzen.` };
    })(rng),
};

export const middleExistsGen: Spec = {
  id: frGen('middle-exists'),
  title: 'Geht es mit ganzen Zahlen?',
  skills: [frSkill('factor-middle')],
  difficulties: [2, 4],
  provokes: [],
  ...ASK,
  makeCore(rng, d) {
    const kind = rng.int(0, 2);
    const [m, D] = again((g): Pair | null => {
      const mid = nonZero(g, d === 2 ? -6 : -12, d === 2 ? 6 : 12);
      const dist = kind === 0 ? g.int(1, d === 2 ? 7 : 14) ** 2 : kind === 1 ? g.int(2, d === 2 ? 40 : 150) : -g.int(1, d === 2 ? 15 : 60);
      const root = Math.sqrt(Math.max(dist, 0));
      return (kind === 1 && Number.isInteger(root)) || dist === mid * mid ? null : [mid, dist];
    })(rng);
    const c = m * m - D;
    const why = `Die Mitte ist ${m}, also ${tx(`d^2=${m < 0 ? `\\left(${m}\\right)` : m}^2${signed(-c)}=${D}`)}.`;
    const end = [`Das ist ${Math.sqrt(Math.max(D, 0))}². Die Nullstellen sind ${m - Math.sqrt(Math.max(D, 0))} und ${m + Math.sqrt(Math.max(D, 0))}.`, 'Das ist keine Quadratzahl. Es gibt zwei Nullstellen, aber keine ganzen.', 'Aus einer negativen Zahl gibt es keine Wurzel, also auch keine Nullstellen.'][kind]!;
    return choiceCore({
      instruction: `Lässt sich ${tx(`x^2${signed(-2 * m, 'x')}${signed(c)}`)} mit ganzen Zahlen in zwei Klammern zerlegen? Rechne ${tx('d^2')} aus.`,
      question: 'Was stimmt?',
      options: ['Ja, denn d² ist eine Quadratzahl.', 'Nein, d² ist positiv, aber keine Quadratzahl.', 'Nein, d² ist negativ.'].map((text, i) => ({ text, correct: i === kind, feedback: `${i === kind ? 'Richtig. ' : ''}${why} ${end}` })),
      explanation: `${why} ${end}`,
      next: [
        `Dann lohnt sich das Zerlegen: ${tx(`x^2${signed(-2 * m, 'x')}${signed(c)}=${bracketsOf(m - Math.sqrt(Math.max(D, 0)), m + Math.sqrt(Math.max(D, 0)))}`)}.`,
        `Du musst nicht weiter nach ganzen Zahlen suchen. Mitte und Abstand sind trotzdem schon das Ergebnis: ${tx(`x=${m}\\pm\\sqrt{${D}}`)}. Genau das liefert auch die pq-Formel.`,
        `Du kannst hier aufhören: ${tx(`x^2${signed(-2 * m, 'x')}${signed(c)}=0`)} hat keine reelle Lösung. Die Parabel liegt ganz über der x-Achse.`,
      ][kind]!,
    });
  },
};

interface Lead { readonly p: number; readonly q: number; readonly r: number; readonly s: number }
/** (px + q)(rx + s), teilerfremd, mit mittlerem Glied und ohne Binom. */
const pickLead = (rng: Rng, d: DifficultyLevel): Lead =>
  again((g): Lead | null => {
    const [p, r] = d <= 2 ? [g.pick([2, 3, 5]), 1] : g.pick([[2, 2], [2, 3], [3, 2], [4, 1], [6, 1], [3, 4], [5, 2]] as const);
    const range = d <= 2 ? 5 : 4;
    const [q, s] = d === 1 ? [g.int(1, range), g.int(1, range)] : [nonZero(g, -range, range), nonZero(g, -range, range)];
    if (d >= 2 && q > 0 && s > 0) return null;
    if (gcd(p, q) > 1 || gcd(r, s) > 1 || p * s + q * r === 0 || (p === r && q === s)) return null;
    return { p, q, r, s };
  })(rng);
const br = (a: number, b: number): string => `\\left(${lead(a, 'x')}${signed(b)}\\right)`;
const full = ({ p, q, r, s }: Lead): string => `${lead(p * r, 'x^2')}${signed(p * s + q * r, 'x')}${signed(q * s)}`;

const zeroAt = (a: number, b: number): string => {
  const g = gcd(a, b) || 1;
  const [t, n] = [-b / g, a / g];
  return n === 1 ? String(t) : `${t < 0 ? '-' : ''}\\frac{${Math.abs(t)}}{${n}}`;
};
const zerosText = ({ p, q, r, s }: Lead): string => `Setz jede Klammer gleich 0, dann hast du die Nullstellen: ${tx(`x=${zeroAt(p, q)}`)} und ${tx(`x=${zeroAt(r, s)}`)}. So löst du die Gleichung ohne abc-Formel, und in Brüchen kannst du gleiche Klammern kürzen.`;

export const leadingGen: Spec = {
  id: frGen('leading'),
  title: 'Zerlegen mit einer Zahl vor x²',
  skills: [frSkill('factor-leading')],
  modes: ['scratchpad'],
  difficulties: ALL,
  provokes: [SIGN],
  strategy: FR_STRATEGY.leading,
  policy: bigPolicy,
  makeCore(rng, d) {
    const { p, q, r, s } = pickLead(rng, d);
    const k = d === 4 ? rng.int(2, 4) : 1;
    return {
      start: poly([k * q * s, k * (p * s + q * r), k * p * r]),
      instruction: d === 4 ? 'Faktorisiere vollständig. Klammere zuerst die gemeinsame Zahl aus.' : 'Faktorisiere. Teile dazu den mittleren Teil auf.',
      targetForms: FACTORED,
      domain: realX,
      targetShape: asLatex(`${k > 1 ? 'k' : ''}(p\\,x+q)(r\\,x+s)`),
      next: zerosText({ p, q, r, s }),
    };
  },
  asks: {
    5(rng) {
      const l = pickLead(rng, 3);
      const { p, q, r, s } = l;
      return askCore({
        instruction: `Eine Klammer kennst du schon: ${tx(`${full(l)}=${br(p, q)}\\cdot\\left(a\\cdot x+b\\right)`)}. Welche Zahlen gehören für ${tx('a')} und ${tx('b')} hin?`,
        find: [
          { name: 'a', value: r, wrong: [[p * r, `Vorne steht das Produkt: ${p} mal a muss ${p * r} ergeben.`]] },
          { name: 'b', value: s, wrong: [[-s, 'Das Vorzeichen: Das Produkt der letzten Zahlen muss hinten herauskommen.', SIGN], [q * s, `Hinten steht das Produkt der beiden letzten Zahlen.`]] },
        ],
        hints: ['Vergleiche nur den ersten und den letzten Teil.', `${tx(`${p}\\cdot a=${p * r}`)} und ${tx(`${q < 0 ? `\\left(${q}\\right)` : q}\\cdot b=${q * s}`)}.`],
        solution: `${tx(`a=${r}`)} und ${tx(`b=${s}`)}. Probe in der Mitte: ${tx(`${p}\\cdot ${s < 0 ? `\\left(${s}\\right)` : s}${signed(q * r)}=${p * s + q * r}`)}.`,
        next: zerosText(l),
      });
    },
  },
};

export const leadingNumbersGen: Spec = {
  id: frGen('leading-numbers'),
  title: 'Die zwei Zahlen zum Aufteilen',
  skills: [frSkill('factor-leading')],
  difficulties: [1, 3, 5],
  provokes: [SIGN],
  ...ASK,
  makeCore(rng, d) {
    const l = again((g) => {
      const x = pickLead(g, d === 1 ? 1 : 3);
      return x.p * x.s === x.q * x.r ? null : x;
    })(rng);
    const [a, b, c] = [l.p * l.r, l.p * l.s + l.q * l.r, l.q * l.s];
    const [lo, up] = twoNumbers(a * c, b)!;
    const pc = c < 0 ? `\\left(${c}\\right)` : `${c}`;
    if (d === 5)
      return askCore({
        instruction: `Bei ${tx(`${a}x^2+b\\cdot x+c`)} teilst du die Mitte in ${tx(lead(up, 'x'))} und ${tx(lead(lo, 'x'))} auf. Wie heißen ${tx('b')} und ${tx('c')}?`,
        find: [
          { name: 'b', value: b, wrong: [[lo * up, 'Das ist das Produkt der beiden Zahlen. Für b zählst du sie zusammen.']] },
          { name: 'c', value: c, wrong: [[lo * up, `Das Produkt ist a mal c. Teile noch durch ${a}.`], [-c, 'Achte auf das Vorzeichen des Produkts.', SIGN]] },
        ],
        hints: ['Die Summe der beiden Zahlen ist b, ihr Produkt ist a · c.', `${tx(`${a}\\cdot c=${lo * up}`)}.`],
        solution: `${tx(`b=${up}${signed(lo)}=${b}`)} und ${tx(`c=${lo * up}:${a}=${c}`)}.`,
        next: `Damit steht der ganze Term da, und zerlegt ist er auch schon: ${tx(`${full(l)}=${br(l.p, l.q)}${br(l.r, l.s)}`)}.`,
      });
    const swap = 'Das ist die andere der beiden Zahlen.';
    return askCore({
      instruction: `Du willst ${tx(full(l))} zerlegen. In welche zwei Zahlen teilst du die ${b} in der Mitte auf?`,
      find: [
        ...(d === 1 ? [{ name: 'a\\cdot c', value: a * c, wrong: [[c, 'Die Zahl vor x² gehört auch dazu.'] as const] }] : []),
        { name: '\\text{kleinere}', value: lo, wrong: [[up, swap], [-up, 'Summe und Produkt müssen beide mit Vorzeichen stimmen.', SIGN], [-lo, 'Summe und Produkt müssen beide mit Vorzeichen stimmen.', SIGN]] },
        { name: '\\text{größere}', value: up, wrong: [[lo, swap], [-lo, 'Summe und Produkt müssen beide mit Vorzeichen stimmen.', SIGN], [-up, 'Summe und Produkt müssen beide mit Vorzeichen stimmen.', SIGN]] },
      ],
      hints: ['Das Produkt der zwei Zahlen ist nicht c, sondern a · c. Ihre Summe ist die Zahl in der Mitte.', `Produkt ${tx(`${a}\\cdot ${pc}=${a * c}`)}, Summe ${b}. Mitte und Abstand hilft auch hier.`],
      solution: `${tx(`${lo}`)} und ${tx(`${up}`)}: Das Produkt ist ${a * c}, die Summe ${b}. Aufgeteilt heißt das ${tx(`${lead(a, 'x^2')}${signed(up, 'x')}${signed(lo, 'x')}${signed(c)}`)}.`,
      next: `Jetzt klammerst du aus den ersten zwei Teilen etwas aus und dann aus den letzten zwei. Beide Male bleibt dieselbe Klammer übrig, die holst du nach vorn: ${tx(`${full(l)}=${br(l.p, l.q)}${br(l.r, l.s)}`)}.`,
    });
  },
};

export const TRICK_GENERATORS: readonly Spec[] = [compareGen, compareCrossGen, middleGen, middleFactorGen, middleExistsGen, leadingGen, leadingNumbersGen];

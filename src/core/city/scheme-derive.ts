/** Schemata zum Ableiten: Polynom, Produkt/Bruch mit Werten, Tangente, Innen-Außen, 0 durch 0. */
import { N, line, par, polyTex, show, signed, whole, type Raw, type Scheme, type SchemeStep } from './scheme-kit';

const at = (c: readonly number[], x: number): number => c.reduce((s, k) => s * x + k, 0);
const down = (c: readonly number[]): number[] => c.slice(0, -1).map((k, i) => k * (c.length - 1 - i));
const coeffs = (v: Raw): number[] => ['a', 'b', 'c', 'd'].map((k) => N(v, k));
const PRODUCT = 'Produkt u · v';
const QUOTIENT = 'Bruch u : v';
const rule = (v: Raw) => {
  const [u, w, du, dw] = ['u', 'v', 'du', 'dv'].map((k) => N(v, k)) as [number, number, number, number];
  const frac = v.kind === QUOTIENT;
  const [p, q] = [du * w, u * dw];
  return { u, w, du, dw, frac, p, q, top: frac ? p - q : p + q, end: frac ? (p - q) / (w * w) : p + q };
};
const tangent = (v: Raw) => {
  const [c, x0] = [coeffs(v), N(v, 'x')];
  const [y, m] = [at(c, x0), at(down(c), x0)];
  return { c, x0, y, m, b: y - m * x0 };
};
const POWER = 'hoch n';
const EXP = 'e hoch …';
const SIN = 'Sinus von …';
const COS = 'Kosinus von …';
const chain = (v: Raw) => {
  const [k, a, b, n] = ['k', 'a', 'b', 'n'].map((x) => N(v, x)) as [number, number, number, number];
  return { k, a, b, n, f: v.f ?? '' };
};
const inner = (a: number, b: number): string => polyTex([a, b]);
const YES = 'ja, 0 durch 0';
const NO = 'nein, unten steht keine 0';
const zero = (v: Raw) => {
  const [u, w, du, dw] = ['u', 'v', 'du', 'dv'].map((k) => N(v, k)) as [number, number, number, number];
  return { u, w, du, dw };
};

export const DERIVE: readonly Scheme[] = [
  {
    id: 'slope-table',
    title: 'Steigungstabelle',
    icon: '⛰️',
    district: 'df',
    price: 0,
    works: 'allen Polynomen bis x³',
    drawback: 'bei höheren Hochzahlen fehlt ein Feld, der Weg ist derselbe',
    faster: 'Vorzahl mal Hochzahl im Kopf, Hochzahl eins kleiner, Zahl am Ende weglassen.',
    skills: ['df.sum', 'df.power'],
    form: '\\(ax^3+bx^2+cx+d\\) und eine Stelle x',
    inputs: [
      { key: 'a', label: '\\(a\\) (vor x³)', example: '1' },
      { key: 'b', label: '\\(b\\) (vor x²)', example: '-3' },
      { key: 'c', label: '\\(c\\) (vor x)', example: '2' },
      { key: 'd', label: '\\(d\\) (ohne x)', example: '7' },
      { key: 'x', label: 'Stelle x', example: '2' },
    ],
    problem: (v) => (coeffs(v).slice(0, 3).every((k) => k === 0) ? 'Ohne x gibt es nichts abzuleiten. Die Steigung ist dann überall 0.' : undefined),
    next(v, done) {
      const [a, b, c, d] = coeffs(v) as [number, number, number, number];
      const x = N(v, 'x');
      const steps: SchemeStep[] = [];
      if (a) steps.push({ ask: `Aus ${show(a)}x³ wird … x². Vorzahl mal Hochzahl: ${show(a)} · 3`, want: 3 * a });
      if (b) steps.push({ ask: `Aus ${show(b)}x² wird … x: ${show(b)} · 2`, want: 2 * b });
      if (c) steps.push({ ask: `Aus ${show(c)}x wird eine Zahl ohne x. Welche?`, want: c, tip: 'x allein hat die Steigung 1.' });
      if (d) steps.push({ ask: `Was wird beim Ableiten aus der ${show(d)}?`, want: 0, tip: 'Eine Zahl ohne x ändert sich nie.' });
      steps.push({ ask: `Setz x = ${show(x)} ein: ${show(3 * a)} · ${par(x)}² ${signed(2 * b)} · ${par(x)} ${signed(c)}`, want: at(down([a, b, c, d]), x) });
      return line(steps, done.length);
    },
    result(v) {
      const c = coeffs(v);
      return `\\(f'(x)=${polyTex(down(c))}\\), bei x = ${show(N(v, 'x'))} ist die Steigung ${show(at(down(c), N(v, 'x')))}`;
    },
    useOf(v) {
      const c = coeffs(v);
      const x = N(v, 'x');
      const m = at(down(c), x);
      const y = at(c, x);
      return `${m > 0 ? 'Dort geht es bergauf.' : m < 0 ? 'Dort geht es bergab.' : 'Dort ist die Kurve waagerecht, das kann ein Gipfel oder ein Tal sein.'} Mit der Höhe ${show(y)} hast du auch gleich die Tangente: y = ${show(m)} · (x ${signed(-x)}) ${signed(y)}.`;
    },
  },
  {
    id: 'two-strips',
    title: 'Zwei Streifen',
    icon: '🟦',
    district: 'df',
    price: 500,
    works: 'Produkten und Brüchen, wenn du u, v und ihre Ableitungen an einer Stelle kennst',
    drawback: 'rechnet nur mit Zahlen, nicht mit Termen',
    faster: 'Bei Produkten u′v + uv′ direkt hinschreiben. Bei Brüchen beginnt es mit dem abgeleiteten Zähler.',
    skills: ['df.product', 'df.quotient', 'df.combined'],
    form: 'die Werte u, v, u′ und v′ an einer Stelle',
    inputs: [
      { key: 'kind', label: 'Was leitest du ab?', example: PRODUCT, options: [PRODUCT, QUOTIENT] },
      { key: 'u', label: '\\(u\\)', example: '4' },
      { key: 'v', label: '\\(v\\)', example: '3' },
      { key: 'du', label: "\\(u'\\)", example: '1' },
      { key: 'dv', label: "\\(v'\\)", example: '2' },
    ],
    problem: (v) => (v.kind === QUOTIENT && N(v, 'v') === 0 ? 'Der Nenner darf nicht 0 sein.' : undefined),
    next(v, done) {
      const { u, w, du, dw, frac, p, q, top, end } = rule(v);
      return line(
        [
          { ask: `Erster Teil u′ · v: ${show(du)} · ${par(w)}`, want: p },
          { ask: `Zweiter Teil u · v′: ${show(u)} · ${par(dw)}`, want: q },
          { ask: frac ? `Beim Bruch wird abgezogen: ${show(p)} ${signed(-q)}` : `Beim Produkt wird zusammengezählt: ${show(p)} ${signed(q)}`, want: top },
          ...(frac ? [{ ask: `Nenner im Quadrat: ${par(w)}²`, want: w * w }, { ask: `Geteilt: ${show(top)} : ${show(w * w)}`, want: end }] : []),
        ],
        done.length,
      );
    },
    result: (v) => `Die Ableitung ist dort ${show(rule(v).end)}`,
    useOf(v) {
      const { frac, p, q, end } = rule(v);
      return `${end > 0 ? 'Der Wert wächst dort gerade.' : end < 0 ? 'Der Wert wird dort gerade kleiner.' : 'Der Wert ändert sich dort gerade nicht.'} ${Math.abs(p) === Math.abs(q) ? 'Beide Anteile sind gleich groß.' : `Den größeren Anteil hat ${Math.abs(p) > Math.abs(q) ? 'die Änderung von u' : 'die Änderung von v'}.`}${frac ? ' Der Nenner im Quadrat ist immer positiv, das Vorzeichen kommt allein vom Zähler.' : ''}`;
    },
  },
  {
    id: 'touch-line',
    title: 'Punkt und Richtung',
    icon: '📐',
    district: 'df',
    price: 400,
    works: 'der Tangente und der Normalen an ein Polynom bis x³',
    drawback: 'eine Rechnung mehr als mit der fertigen Formel',
    faster: 'y = f′(a) · (x − a) + f(a) hinschreiben und ausmultiplizieren.',
    skills: ['df.tangent'],
    form: '\\(ax^3+bx^2+cx+d\\) und die Berührstelle',
    inputs: [
      { key: 'a', label: '\\(a\\) (vor x³)', example: '0' },
      { key: 'b', label: '\\(b\\) (vor x²)', example: '1' },
      { key: 'c', label: '\\(c\\) (vor x)', example: '0' },
      { key: 'd', label: '\\(d\\) (ohne x)', example: '0' },
      { key: 'x', label: 'Berührstelle', example: '3' },
    ],
    next(v, done) {
      const { x0, y, m, b, c } = tangent(v);
      const [a3, b2, c1] = c as [number, number, number];
      return line(
        [
          { ask: `Höhe: Setz ${show(x0)} in die Funktion ein`, want: y },
          { ask: `Ableitung bei ${show(x0)}: ${show(3 * a3)} · ${par(x0)}² ${signed(2 * b2)} · ${par(x0)} ${signed(c1)}`, want: m, tip: 'Das ist die Steigung.' },
          { ask: `Abschnitt b: Höhe minus Steigung mal Stelle, ${show(y)} − ${par(m)} · ${par(x0)}`, want: b },
        ],
        done.length,
      );
    },
    result(v) {
      const { m, b } = tangent(v);
      return `Die Tangente ist \\(y=${polyTex([m, b])}\\)`;
    },
    useOf(v) {
      const { x0, y, m, b } = tangent(v);
      const normal = m ? `Die Normale hat die Steigung ${show(-1 / m)} und geht durch denselben Punkt (${show(x0)} | ${show(y)}).` : 'Sie ist waagerecht, die Normale steht also genau senkrecht.';
      return `${normal}${m ? ` Bei x = ${show(-b / m)} schneidet die Tangente die x-Achse, das wäre der nächste Schritt im Newton-Verfahren.` : ''}`;
    },
  },
  {
    id: 'onion',
    title: 'Zwiebel schälen',
    icon: '🧅',
    district: 'df',
    price: 800,
    works: 'der Kettenregel, wenn innen ax + b steht',
    drawback: 'steht innen etwas Krummes wie x², nimmst du dessen Ableitung statt a',
    faster: 'Bei ax + b innen einfach den Faktor a nach vorn holen.',
    skills: ['df.chain', 'df.combined'],
    form: '\\(k\\cdot f(ax+b)\\), zum Beispiel \\(2(3x+1)^5\\)',
    inputs: [
      { key: 'f', label: 'Was passiert außen?', example: POWER, options: [POWER, EXP, SIN, COS] },
      { key: 'k', label: '\\(k\\) (Zahl davor)', example: '2' },
      { key: 'a', label: '\\(a\\) (vor dem x innen)', example: '3' },
      { key: 'b', label: '\\(b\\) (Zahl innen)', example: '1' },
      { key: 'n', label: 'Hochzahl n (sonst leer)', example: '5', empty: '1' },
    ],
    problem(v) {
      const { a, k, n, f } = chain(v);
      if (a === 0 || k === 0) return 'Mit einer 0 bleibt nichts zum Ableiten übrig.';
      return f === POWER && (!whole(n) || n < 2) ? 'Für „hoch n“ brauchst du eine ganze Hochzahl ab 2.' : undefined;
    },
    next(v, done) {
      const { k, a, n, f } = chain(v);
      const p = f === POWER;
      const steps: SchemeStep[] = [];
      if (p) steps.push({ ask: `Außen: Die Hochzahl kommt nach vorn. ${show(k)} · ${show(n)}`, want: k * n }, { ask: 'Neue Hochzahl', want: n - 1 });
      else steps.push({ ask: 'Außen ableiten: Was wird daraus?', want: f === EXP ? 'bleibt e hoch …' : f === SIN ? 'Kosinus' : 'minus Sinus', options: ['bleibt e hoch …', 'Kosinus', 'minus Sinus', 'Sinus'] });
      steps.push({ ask: 'Innere Ableitung', want: a, tip: 'Die Ableitung von ax + b ist a.' }, { ask: `Vorfaktor: ${p ? show(k * n) : show(f === COS ? -k : k)} · ${par(a)}`, want: (p ? k * n : f === COS ? -k : k) * a });
      return line(steps, done.length);
    },
    result(v) {
      const { k, a, b, n, f } = chain(v);
      const u = inner(a, b);
      const c = (f === POWER ? k * n : f === COS ? -k : k) * a;
      const lead = c === 1 ? '' : c === -1 ? '-' : polyTex([c]);
      return `\\(${lead}${f === POWER ? `\\left(${u}\\right)${n > 2 ? `^{${n - 1}}` : ''}` : f === EXP ? `e^{${u}}` : f === SIN ? `\\cos\\left(${u}\\right)` : `\\sin\\left(${u}\\right)`}\\)`;
    },
    useOf(v) {
      const { a, b, f } = chain(v);
      return f === POWER ? `Null wird die Ableitung genau dort, wo die Klammer 0 ist: bei x = ${show(-b / a)}. Dort ist die Kurve waagerecht.` : f === EXP ? 'Die e-Funktion wird nie 0. Diese Kurve hat also nirgends eine waagerechte Stelle.' : `Der Faktor ${show(a)} innen macht die Schwingung schneller und damit auch um denselben Faktor steiler.`;
    },
  },
  {
    id: 'zero-zero',
    title: 'Null durch null',
    icon: '🕳️',
    district: 'df',
    price: 1400,
    works: 'Grenzwerten von Brüchen, wenn du die Werte und Ableitungen an der Stelle kennst',
    drawback: 'kommt nach dem Ableiten wieder 0 durch 0 heraus, fängst du mit den neuen Termen von vorn an',
    faster: 'Bei Polynomen lässt sich oft kürzen, dann brauchst du keine Ableitung.',
    skills: ['df.hospital'],
    form: 'Zähler und Nenner an der Stelle, dazu ihre Ableitungen dort',
    inputs: [
      { key: 'u', label: 'Zähler an der Stelle', example: '0' },
      { key: 'v', label: 'Nenner an der Stelle', example: '0' },
      { key: 'du', label: 'Ableitung des Zählers dort', example: '5' },
      { key: 'dv', label: 'Ableitung des Nenners dort', example: '2' },
    ],
    problem(v) {
      const { u, w, dw, du } = zero(v);
      if (w === 0 && u !== 0) return 'Oben steht keine 0, unten schon. Dann wächst der Bruch über jede Zahl, de l’Hospital hilft hier nicht.';
      return u === 0 && w === 0 && dw === 0 ? (du === 0 ? 'Auch nach dem Ableiten steht 0 durch 0 da. Leite beide noch einmal ab und trag die neuen Werte ein.' : 'Nach dem Ableiten steht unten 0 und oben nicht. Der Bruch wächst dann über jede Zahl.') : undefined;
    },
    next(v, done) {
      const { u, w, du, dw } = zero(v);
      const both = u === 0 && w === 0;
      return line([{ ask: `Beim Einsetzen kommt ${show(u)} durch ${show(w)} heraus. Ist das ein Fall für de l’Hospital?`, want: both ? YES : NO, options: [YES, NO] }, both ? { ask: `Ableitungen teilen: ${show(du)} : ${par(dw)}`, want: du / dw } : { ask: `Einfach ausrechnen: ${show(u)} : ${par(w)}`, want: u / w }], done.length);
    },
    result(v) {
      const { u, w, du, dw } = zero(v);
      return `Der Grenzwert ist ${show(w === 0 ? du / dw : u / w)}`;
    },
    useOf(v) {
      const { w } = zero(v);
      return w === 0 ? 'Kontrolle: Setz eine Zahl ganz nah an der Stelle in den ursprünglichen Bruch ein, es muss fast dasselbe herauskommen. Mit diesem Wert darfst du die Lücke der Funktion schließen.' : 'Hier war gar keine Lücke. Merk dir: erst einsetzen, dann entscheiden.';
    },
  },
];

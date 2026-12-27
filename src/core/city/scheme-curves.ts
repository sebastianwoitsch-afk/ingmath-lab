/** Schemata zum Untersuchen von Kurven: Gipfel und Tal, Wendepunkt, Ränder, Steckbrief, Taylor, Naht. */
import { N, line, near, par, polyTex, show, signed, solveSteps, type Raw, type Scheme, type SchemeStep } from './scheme-kit';

const at = (c: readonly number[], x: number): number => c.reduce((s, k) => s * x + k, 0);
const down = (c: readonly number[]): number[] => c.slice(0, -1).map((k, i) => k * (c.length - 1 - i));
const list = (v: Raw, ...keys: string[]): number[] => keys.map((k) => N(v, k));
const cubic = (v: Raw): number[] => list(v, 'a', 'b', 'c', 'd');
const CUBIC_INPUTS = (a: string, b: string, c: string, d: string) => [
  { key: 'a', label: '\\(a\\) (vor x³)', example: a },
  { key: 'b', label: '\\(b\\) (vor x²)', example: b },
  { key: 'c', label: '\\(c\\) (vor x)', example: c },
  { key: 'd', label: '\\(d\\) (ohne x)', example: d },
] as const;
const kind = (s: number): string => (s < 0 ? 'Hochpunkt' : s > 0 ? 'Tiefpunkt' : 'noch offen');

const peaks = (v: Raw) => {
  const f = cubic(v);
  const [A, B, C] = down(f) as [number, number, number];
  const { steps, xs } = solveSteps(A, B, C);
  return { f, A, B, C, steps, xs: [...xs].sort((x, y) => x - y) };
};
const turn = (v: Raw) => {
  const f = cubic(v);
  const [a, b] = f as [number, number];
  const x = -b / (3 * a);
  return { f, a, b, x, y: at(f, x), m: at(down(f), x) };
};
const edges = (v: Raw) => {
  const f = list(v, 'a', 'b', 'c');
  const [l, r] = [Math.min(N(v, 'l'), N(v, 'r')), Math.max(N(v, 'l'), N(v, 'r'))];
  const [a, b] = f as [number, number];
  const x = -b / (2 * a);
  const inside = x > l && x < r;
  const spots = inside ? [l, x, r] : [l, r];
  const ys = spots.map((s) => at(f, s));
  return { f, a, b, l, r, x, inside, spots, hi: Math.max(...ys), lo: Math.min(...ys) };
};
const vertex = (v: Raw) => {
  const [p, q, r, s] = list(v, 'p', 'q', 'r', 's') as [number, number, number, number];
  const a = (s - q) / (r - p) ** 2;
  return { p, q, r, s, a, b: -2 * a * p, c: q + a * p * p };
};
const FACT = [1, 1, 2, 6, 24];
const taylor = (v: Raw) => list(v, 'f0', 'f1', 'f2', 'f3', 'f4').map((d, k) => ({ d, k, t: d / FACT[k]! }));
const seam = (v: Raw) => {
  const f = list(v, 'a', 'b', 'c');
  const p = N(v, 'p');
  const [y, m] = [at(f, p), at(down(f), p)];
  return { f, p, y, m, t: y - m * p };
};

export const CURVES: readonly Scheme[] = [
  {
    id: 'peak-finder',
    title: 'Gipfelsucher',
    icon: '🏔️',
    district: 'df',
    price: 900,
    works: 'allen Polynomen bis x³',
    drawback: 'bei höheren Hochzahlen musst du die Gleichung f′ = 0 anders lösen',
    faster: 'Fehlt in der Ableitung ein Glied, brauchst du keine Formel: ausklammern oder Wurzel ziehen.',
    skills: ['df.extrema', 'df.discussion'],
    form: '\\(ax^3+bx^2+cx+d\\)',
    inputs: CUBIC_INPUTS('1', '0', '-3', '0'),
    problem(v) {
      const { A, B, xs } = peaks(v);
      if (A === 0 && B === 0) return 'Eine Gerade hat keinen Gipfel und kein Tal.';
      return xs.length === 0 ? 'Die Ableitung wird nie 0. Diese Kurve steigt immer oder fällt immer.' : undefined;
    },
    next(v, done) {
      const { f, A, B, C, steps, xs } = peaks(v);
      const pre: SchemeStep[] = [];
      if (f[0]) pre.push({ ask: `Ableitung, Zahl vor x²: 3 · ${par(f[0])}`, want: A });
      if (f[1]) pre.push({ ask: `Ableitung, Zahl vor x: 2 · ${par(f[1])}`, want: B });
      pre.push({ ask: 'Ableitung, Zahl ohne x', want: C, tip: 'Das ist die Vorzahl c. Die Zahl d fällt weg.' });
      const post = xs.flatMap((x): SchemeStep[] => {
        const s = 2 * A * x + B;
        return [
          { ask: `Zweite Ableitung bei ${show(x)}: ${show(2 * A)} · ${par(x)} ${signed(B)}`, want: s },
          { ask: 'Was liegt dort?', want: kind(s), options: ['Hochpunkt', 'Tiefpunkt', 'noch offen'], tip: 'Minus ist eine Kuppe, plus eine Schale.' },
          { ask: `Höhe: Setz ${show(x)} in die Funktion ein, nicht in die Ableitung`, want: at(f, x) },
        ];
      });
      return line([...pre, ...steps, ...post], done.length);
    },
    result(v) {
      const { f, A, B, xs } = peaks(v);
      return xs.map((x) => { const s = 2 * A * x + B; return `${s === 0 ? 'Waagerechte Stelle' : kind(s)} \\((${near(x)}\\mid ${near(at(f, x))})\\)`; }).join(', ');
    },
    useOf(v) {
      const { f, A, B, xs } = peaks(v);
      if (xs.length === 2) return `Dazwischen ${at(f, xs[0]!) > at(f, xs[1]!) ? 'fällt' : 'steigt'} die Kurve durchgehend. Genau in der Mitte, bei x = ${show((xs[0]! + xs[1]!) / 2)}, liegt der Wendepunkt.`;
      return 2 * A * xs[0]! + B === 0 ? 'Die zweite Ableitung ist hier auch 0: Es ist ein Sattelpunkt, die Kurve läuft in derselben Richtung weiter.' : 'Bei einer Parabel ist das der Scheitel. Die Kurve ist links und rechts davon gleich geformt.';
    },
  },
  {
    id: 'straight-handlebar',
    title: 'Lenker gerade',
    icon: '🚲',
    district: 'df',
    price: 300,
    works: 'dem Wendepunkt von Polynomen dritten Grades',
    drawback: 'bei anderen Funktionen musst du zweimal von Hand ableiten',
    faster: 'Die Wendestelle ist immer −b durch 3a.',
    skills: ['df.curvature', 'df.discussion'],
    form: '\\(ax^3+bx^2+cx+d\\)',
    inputs: CUBIC_INPUTS('1', '-6', '0', '0'),
    problem: (v) => (N(v, 'a') === 0 ? 'Ohne x³ gibt es keinen Wendepunkt.' : undefined),
    next(v, done) {
      const { a, b, x, y, m } = turn(v);
      return line(
        [
          { ask: `Zweite Ableitung, Zahl vor x: 6 · ${par(a)}`, want: 6 * a },
          { ask: `Zweite Ableitung, Zahl ohne x: 2 · ${par(b)}`, want: 2 * b },
          { ask: `Wo ist sie 0? ${show(-2 * b)} : ${par(6 * a)}`, want: x },
          { ask: `Höhe: Setz ${show(x)} in die Funktion ein`, want: y },
          { ask: `Steigung dort: Setz ${show(x)} in die erste Ableitung ein`, want: m },
        ],
        done.length,
      );
    },
    result(v) {
      const { x, y } = turn(v);
      return `Wendepunkt \\((${near(x)}\\mid ${near(y)})\\)`;
    },
    useOf(v) {
      const { a, x, y, m } = turn(v);
      return `${a > 0 ? 'Links davon ist die Kurve eine Kuppe, rechts eine Schale.' : 'Links davon ist die Kurve eine Schale, rechts eine Kuppe.'} Die Steigung ${show(m)} ist die ${a > 0 ? 'kleinste' : 'größte'}, die vorkommt. Die Tangente dort heißt y = ${show(m)} · (x ${signed(-x)}) ${signed(y)}.`;
    },
  },
  {
    id: 'edge-check',
    title: 'Mitte und Ränder',
    icon: '🚧',
    district: 'df',
    price: 600,
    works: 'dem größten und kleinsten Wert einer Parabel in einem erlaubten Bereich',
    drawback: 'bei höheren Hochzahlen gibt es mehrere waagerechte Stellen, die alle geprüft werden müssen',
    faster: 'Bei einer Parabel liegt ein Extremwert am Scheitel, der andere am Rand, der weiter davon weg ist.',
    skills: ['df.optimize'],
    form: '\\(ax^2+bx+c\\) und die beiden Grenzen für x',
    inputs: [
      { key: 'a', label: '\\(a\\) (vor x²)', example: '-2' },
      { key: 'b', label: '\\(b\\) (vor x)', example: '20' },
      { key: 'c', label: '\\(c\\) (ohne x)', example: '0' },
      { key: 'l', label: 'x mindestens', example: '0' },
      { key: 'r', label: 'x höchstens', example: '8' },
    ],
    problem: (v) => (N(v, 'a') === 0 ? 'Bei einer Geraden liegt das Beste immer am Rand. Rechne einfach beide Ränder aus.' : N(v, 'l') === N(v, 'r') ? 'Die beiden Grenzen müssen verschieden sein.' : undefined),
    next(v, done) {
      const { a, b, l, r, x, inside, spots, f, hi, lo } = edges(v);
      const [YES, NO] = ['ja', 'nein'];
      return line(
        [
          { ask: `Waagerechte Stelle: ${show(-b)} : ${par(2 * a)}`, want: x, tip: `Die Ableitung ${show(2 * a)}x ${signed(b)} ist dort 0.` },
          { ask: `Liegt ${show(x)} zwischen ${show(l)} und ${show(r)}?`, want: inside ? YES : NO, options: [YES, NO] },
          ...spots.map((s): SchemeStep => ({ ask: `Wert bei x = ${show(s)}`, want: at(f, s) })),
          { ask: 'Welcher Wert ist der größte?', want: hi },
          { ask: 'Und welcher der kleinste?', want: lo },
        ],
        done.length,
      );
    },
    result(v) {
      const { spots, f, hi, lo } = edges(v);
      const where = (y: number): string => show(spots.find((s) => at(f, s) === y)!);
      return `Größter Wert ${show(hi)} bei x = ${where(hi)}, kleinster Wert ${show(lo)} bei x = ${where(lo)}`;
    },
    useOf(v) {
      const { inside, a, x } = edges(v);
      return inside ? `Rund um x = ${show(x)} ist die Kurve flach. Kleine Abweichungen vom ${a < 0 ? 'besten' : 'tiefsten'} Punkt machen kaum etwas aus.` : `Die Grenze bremst dich aus: Ohne sie läge die waagerechte Stelle bei x = ${show(x)}. Vielleicht lohnt es sich, die Grenze zu verschieben.`;
    },
  },
  {
    id: 'vertex-profile',
    title: 'Steckbrief Parabel',
    icon: '🕵️',
    district: 'df',
    price: 700,
    works: 'jeder Parabel, von der du den Hoch- oder Tiefpunkt und einen weiteren Punkt kennst',
    drawback: 'für Kurven dritten Grades brauchst du ein Gleichungssystem',
    faster: 'Schreib gleich a · (x − p)² + q hin und setz den Punkt ein.',
    skills: ['df.fitting'],
    form: 'Hoch- oder Tiefpunkt \\((p\\mid q)\\) und ein Punkt \\((r\\mid s)\\)',
    inputs: [
      { key: 'p', label: '\\(p\\)', example: '0' },
      { key: 'q', label: '\\(q\\)', example: '4' },
      { key: 'r', label: '\\(r\\)', example: '2' },
      { key: 's', label: '\\(s\\)', example: '0' },
    ],
    problem: (v) => (N(v, 'p') === N(v, 'r') ? 'Der zweite Punkt muss an einer anderen Stelle x liegen.' : N(v, 'q') === N(v, 's') ? 'Liegt der zweite Punkt gleich hoch, wäre es eine waagerechte Gerade.' : undefined),
    next(v, done) {
      const { p, q, r, s, a, b, c } = vertex(v);
      return line(
        [
          { ask: `Höhenunterschied: ${show(s)} ${signed(-q)}`, want: s - q },
          { ask: `Abstand zum Quadrat: (${show(r)} ${signed(-p)})²`, want: (r - p) ** 2 },
          { ask: `a = ${show(s - q)} : ${show((r - p) ** 2)}`, want: a },
          { ask: `b = −2 · ${par(a)} · ${par(p)}`, want: b, tip: 'Das folgt aus der Steigung 0 im Hoch- oder Tiefpunkt.' },
          { ask: `c = ${show(q)} + ${par(a)} · ${par(p)}²`, want: c },
        ],
        done.length,
      );
    },
    result(v) {
      const { a, b, c } = vertex(v);
      return `\\(f(x)=${polyTex([a, b, c])}\\)`;
    },
    useOf(v) {
      const { a, p, q } = vertex(v);
      return `${a < 0 ? 'Der Punkt ist ein Hochpunkt, die Parabel ist nach unten offen.' : 'Der Punkt ist ein Tiefpunkt, die Parabel ist nach oben offen.'} ${a * q < 0 ? `Sie schneidet die x-Achse bei x = ${show(p - Math.sqrt(-q / a))} und x = ${show(p + Math.sqrt(-q / a))}.` : q === 0 ? 'Sie berührt die x-Achse genau dort.' : 'Die x-Achse trifft sie nie.'}`;
    },
  },
  {
    id: 'taylor-table',
    title: 'Ableitung durch Fakultät',
    icon: '🎯',
    district: 'df',
    price: 1000,
    works: 'Taylorpolynomen bei 0 bis zum vierten Grad',
    drawback: 'die Ableitungen musst du vorher selbst bestimmen',
    faster: 'Die Reihen von eˣ, sin x und cos x auswendig können und nur noch einsetzen.',
    skills: ['df.taylor', 'df.taylor-error'],
    form: 'die Werte von f und seinen Ableitungen bei 0',
    inputs: [
      { key: 'f0', label: "\\(f(0)\\)", example: '1' },
      { key: 'f1', label: "\\(f'(0)\\)", example: '0' },
      { key: 'f2', label: "\\(f''(0)\\)", example: '-1' },
      { key: 'f3', label: "\\(f'''(0)\\), sonst leer", example: '0', empty: '0' },
      { key: 'f4', label: 'vierte Ableitung bei 0, sonst leer', example: '1', empty: '0' },
    ],
    problem: (v) => (taylor(v).every((x) => x.d === 0) ? 'Sind alle Werte 0, bleibt vom Polynom nichts übrig.' : undefined),
    next(v, done) {
      const steps = taylor(v).slice(2).flatMap(({ d, k, t }): SchemeStep[] => (d === 0 ? [] : [{ ask: `${k}! = ${Array.from({ length: k }, (_, i) => k - i).join(' · ')}`, want: FACT[k]! }, { ask: `Zahl vor x${'²³⁴'[k - 2]}: ${show(d)} : ${FACT[k]}`, want: t }]));
      return line([{ ask: 'Zahl ohne x: Die Höhe bei 0', want: N(v, 'f0') }, { ask: 'Zahl vor x: Die Steigung bei 0', want: N(v, 'f1') }, ...steps], done.length);
    },
    result: (v) => `\\(T(x)=${polyTex(taylor(v).map((x) => x.t).reverse())}\\)`,
    useOf(v) {
      const c = taylor(v).map((x) => x.t).reverse();
      return `Zum Beispiel bei x = 0,1 ergibt das ungefähr ${show(at(c, 0.1))}. Je näher du an 0 bleibst, desto genauer ist es. Der Fehler richtet sich nach dem ersten Glied, das du weglässt.`;
    },
  },
  {
    id: 'smooth-seam',
    title: 'Glatte Naht',
    icon: '🛤️',
    district: 'df',
    price: 500,
    works: 'einer Parabel, die ohne Knick in eine Gerade übergehen soll',
    drawback: 'soll auch die Krümmung passen, reicht eine Gerade nicht',
    faster: 'Die gesuchte Gerade ist einfach die Tangente an der Nahtstelle.',
    skills: ['df.smooth'],
    form: '\\(ax^2+bx+c\\) links und die Nahtstelle, rechts \\(mx+t\\)',
    inputs: [
      { key: 'a', label: '\\(a\\) (vor x²)', example: '1' },
      { key: 'b', label: '\\(b\\) (vor x)', example: '0' },
      { key: 'c', label: '\\(c\\) (ohne x)', example: '1' },
      { key: 'p', label: 'Nahtstelle', example: '3' },
    ],
    next(v, done) {
      const { f, p, y, m, t } = seam(v);
      return line(
        [
          { ask: `Höhe links: Setz ${show(p)} ein`, want: y },
          { ask: `Steigung links: ${show(2 * f[0]!)} · ${par(p)} ${signed(f[1]!)}`, want: m, tip: 'Die Gerade rechts bekommt dieselbe Steigung.' },
          { ask: `Abschnitt t: ${show(y)} − ${par(m)} · ${par(p)}`, want: t },
        ],
        done.length,
      );
    },
    result(v) {
      const { m, t } = seam(v);
      return `Rechts geht es weiter mit \\(y=${polyTex([m, t])}\\)`;
    },
    useOf(v) {
      const { p, y, m } = seam(v);
      return `Probe: Bei x = ${show(p)} haben beide Stücke die Höhe ${show(y)} und die Steigung ${show(m)}. Mit jeder anderen Steigung gäbe es einen Knick, in einer Maschine also einen Ruck.`;
    },
  },
];

/** Schemata „Bruchgleichung“ und „Wurzelgleichung“ (p31). */
import { N, line, near, par, polyText, show, signed, solveSteps, type Raw, type Scheme, type SchemeStep } from './scheme-kit';

const EPS = 1e-9;
const same = (a: number, b: number) => Math.abs(a - b) < EPS * Math.max(1, Math.abs(a), Math.abs(b));
const without = (p: number): string => polyText([1, -p]);
/** Term als Faktor: x ohne Klammer, x − 4 mit. */
const factor = (t: string): string => (/^-?[\dx,]+$/.test(t) ? t : `(${t})`);
const setTex = (xs: readonly number[]): string => (xs.length ? (xs.some((x) => near(x).startsWith('\\approx')) ? xs.map((x) => `x${near(x).startsWith('\\approx') ? '' : '='}${near(x)}`).join('\\lor ') : `L=\\left\\{${[...xs].sort((a, b) => a - b).map(near).join(';\\,')}\\right\\}`) : 'L=\\{\\}');

const ratio = (v: Raw) => {
  const [e, a, b, p, c, d] = ['e', 'a', 'b', 'p', 'c', 'd'].map((k) => N(v, k)) as [number, number, number, number, number, number];
  const q = (v.q ?? '').trim() === '' ? undefined : N(v, 'q');
  const mode = q === undefined ? 'plain' : same(p, q) ? 'same' : 'cross';
  const left = mode === 'cross' ? [a, b - a * q!, -b * q!] : [e, a, b];
  const right = mode === 'same' ? [0, c, d] : [c, d - c * p, -d * p];
  const [A, B, C] = left.map((x, i) => x - right[i]!) as [number, number, number];
  return { e, a, b, p, c, d, q, mode, left, right, A, B, C, sol: solveSteps(A, B, C) };
};
const forbidden = (r: ReturnType<typeof ratio>): number[] => (r.q === undefined || r.mode === 'same' ? [r.p] : [r.p, r.q]);
const BAN = 'verboten';
const OK = 'erlaubt';

const root = (v: Raw) => {
  const [a, b, c, d, e] = ['a', 'b', 'c', 'd', 'e'].map((k) => N(v, k)) as [number, number, number, number, number];
  const g = e - c;
  const sol = d === 0 ? { steps: [], xs: g < 0 ? [] : [(g * g - b) / a] } : solveSteps(d * d, 2 * d * g - a, g * g - b);
  const fits = (x: number) => d * x + g > -EPS;
  return { a, b, c, d, e, g, sol, fits };
};
const FITS = 'passt';
const FAKE = 'Scheinlösung';

export const EQUATIONS: readonly Scheme[] = [
  {
    id: 'ratio',
    title: 'Bruchgleichung',
    icon: '🚧',
    district: 'eq',
    price: 1300,
    works: 'Gleichungen mit x im Nenner, links und rechts höchstens ein Bruch',
    drawback: 'bei drei Brüchen musst du erst zusammenfassen',
    faster: 'Steht links und rechts nur je ein Bruch, rechne über Kreuz: Zähler links mal Nenner rechts gleich Zähler rechts mal Nenner links.',
    skills: ['eq.rational'],
    form: '\\(\\frac{e\\,x^2+a\\,x+b}{x-p}=\\frac{c\\,x+d}{x-q}\\), was fehlt, bleibt leer',
    inputs: [
      { key: 'e', label: 'links: Zahl vor \\(x^2\\)', example: '', empty: '0' },
      { key: 'a', label: 'links: Zahl vor \\(x\\)', example: '1', empty: '0' },
      { key: 'b', label: 'links: Zahl ohne \\(x\\)', example: '', empty: '0' },
      { key: 'p', label: 'links: \\(p\\) (bei \\(x-4\\) ist es 4)', example: '4' },
      { key: 'c', label: 'rechts: Zahl vor \\(x\\)', example: '', empty: '0' },
      { key: 'd', label: 'rechts: Zahl ohne \\(x\\)', example: '3', empty: '0' },
      { key: 'q', label: 'rechts: \\(q\\) (kein Nenner: leer)', example: '5', empty: '' },
    ],
    problem(v) {
      const r = ratio(v);
      if (!r.e && !r.a && !r.b) return 'Links steht noch nichts im Zähler.';
      if (r.e && r.mode === 'cross') return 'Mit x² im Zähler müssen beide Nenner gleich sein, sonst wird die Gleichung zu lang für das Schema.';
      return undefined;
    },
    next(v, done) {
      const r = ratio(v);
      const { p, q, mode, left, right, A, B, C } = r;
      const [L, R] = [without(p), q === undefined ? '' : without(q)];
      const main = mode === 'cross' ? `${factor(L)} · ${factor(R)}` : L;
      const steps: SchemeStep[] = [{ ask: `Welche Zahl macht den Nenner ${L} zu 0?`, want: p, tip: 'Durch 0 darfst du nicht teilen. Diese Zahl ist verboten.' }];
      if (mode === 'cross') steps.push({ ask: `Welche Zahl macht den Nenner ${R} zu 0?`, want: q! });
      steps.push({ ask: 'Womit nimmst du beide Seiten mal, damit alle Nenner verschwinden?', want: main, options: mode === 'cross' ? [L, main, R] : [L, `${factor(L)}²`], tip: 'Der Hauptnenner enthält jeden Nenner genau so oft wie nötig.' });
      const top = polyText(mode === 'cross' ? [r.a, r.b] : [r.e, r.a, r.b]);
      const other = polyText([r.c, r.d]);
      if (mode === 'cross') {
        steps.push({ ask: `Links bleibt ${factor(top)} · ${factor(R)}. Welche Zahl steht vor x?`, want: left[1]!, tip: 'Jeder Summand mal jeder Summand, dann die x-Teile zusammenzählen.' }, { ask: `Links: Welche Zahl steht ohne x?`, want: left[2]! });
      }
      if (mode !== 'same') steps.push({ ask: `Rechts bleibt ${factor(other)} · ${factor(L)}. Welche Zahl steht vor x?`, want: right[1]! }, { ask: 'Rechts: Welche Zahl steht ohne x?', want: right[2]! });
      const line2 = `${polyText(left)} = ${polyText(right)}`;
      if (left[0] || right[0]) steps.push({ ask: `${line2}. Bring alles nach links. Welche Zahl steht dann vor x²?`, want: A });
      steps.push({ ask: `${left[0] || right[0] ? '' : `${line2}. Bring alles nach links. `}Zahl vor x: ${show(left[1]!)} ${signed(-right[1]!)}`, want: B }, { ask: `Zahl ohne x: ${show(left[2]!)} ${signed(-right[2]!)}`, want: C });
      steps.push(...r.sol.steps);
      for (const x of r.sol.xs) steps.push({ ask: `x = ${show(x)}: Vergleiche mit den verbotenen Zahlen. Darf sie bleiben?`, want: forbidden(r).some((f) => same(f, x)) ? BAN : OK, options: [OK, BAN] });
      return line(steps, done.length);
    },
    result(v) {
      const r = ratio(v);
      const D = `D=\\mathbb{R}\\setminus\\{${[...forbidden(r)].sort((a, b) => a - b).map(near).join(';\\,')}\\}`;
      if (r.A === 0 && r.B === 0) return r.C === 0 ? `\\(${D}\\). Links und rechts steht immer dasselbe: Jede Zahl aus D ist eine Lösung.` : `\\(${D}\\). Es bleibt ${show(r.C)} = 0, das ist nie wahr: \\(L=\\{\\}\\)`;
      const xs = r.sol.xs.filter((x) => !forbidden(r).some((f) => same(f, x)));
      return `\\(${D}\\) und \\(${setTex(xs)}\\)`;
    },
  },
  {
    id: 'radical',
    title: 'Wurzelgleichung',
    icon: '🥕',
    district: 'eq',
    price: 1300,
    works: 'Gleichungen mit einer Quadratwurzel',
    drawback: 'Quadrieren bringt Scheinlösungen, die Probe ist Pflicht',
    faster: 'Schau zuerst auf die andere Seite: Eine Wurzel ist nie negativ. Bei √(…) = −2 bist du sofort fertig.',
    skills: ['eq.radical'],
    form: '\\(\\sqrt{a\\,x+b}+c=d\\,x+e\\), was fehlt, bleibt leer',
    inputs: [
      { key: 'a', label: '\\(a\\) (unter der Wurzel vor x)', example: '-2', empty: '1' },
      { key: 'b', label: '\\(b\\) (unter der Wurzel)', example: '16', empty: '0' },
      { key: 'c', label: '\\(c\\) (neben der Wurzel)', example: '4', empty: '0' },
      { key: 'd', label: '\\(d\\) (rechts vor x)', example: '1', empty: '0' },
      { key: 'e', label: '\\(e\\) (rechts ohne x)', example: '', empty: '0' },
    ],
    problem: (v) => (N(v, 'a') === 0 ? 'Unter der Wurzel muss ein x stehen.' : undefined),
    next(v, done) {
      const { a, b, c, d, e, g, sol, fits } = root(v);
      const W = `√(${polyText([a, b])})`;
      const steps: SchemeStep[] = [];
      if (c !== 0) steps.push({ ask: `Wurzel allein stellen: ${show(c)} auf die andere Seite. Rechts steht ohne x: ${show(e)} ${signed(-c)}`, want: g });
      if (d === 0) {
        steps.push({ ask: `${W} = ${show(g)}. Kann eine Wurzel diesen Wert haben?`, want: g < 0 ? 'nein' : 'ja', options: ['ja', 'nein'], tip: 'Eine Quadratwurzel ist nie negativ.' });
        if (g >= 0) steps.push({ ask: `Beide Seiten quadrieren. Rechts: ${show(g)}²`, want: g * g }, { ask: `${polyText([a, b])} = ${show(g * g)}, also x = …`, want: (g * g - b) / a }, { ask: `Probe: ${W} für x = ${show((g * g - b) / a)}`, want: g });
        return line(steps, done.length);
      }
      const R = polyText([d, g]);
      steps.push(
        { ask: `${W} = ${R}. Beide Seiten quadrieren. (${R})²: Zahl vor x²`, want: d * d, tip: g === 0 ? 'Alles quadrieren, auch die Zahl vor x.' : 'Rechts entsteht ein Binom mit drei Teilen.' },
        ...(g === 0 ? [] : [{ ask: `(${R})²: Zahl vor x, also 2 · ${par(d)} · ${par(g)}`, want: 2 * d * g, tip: 'Das Mittelglied wird am häufigsten vergessen.' }, { ask: `(${R})²: Zahl ohne x`, want: g * g }]),
        { ask: `${polyText([a, b])} = ${polyText([d * d, 2 * d * g, g * g])}. Alles nach rechts: Zahl vor x`, want: 2 * d * g - a },
        { ask: 'Alles nach rechts: Zahl ohne x', want: g * g - b },
        ...sol.steps,
      );
      for (const x of sol.xs) steps.push({ ask: `Probe für x = ${show(x)}, rechts: ${R}`, want: d * x + g }, { ask: `Links ist die Wurzel ${show(Math.abs(d * x + g))}, rechts steht ${show(d * x + g)}. Was heißt das?`, want: fits(x) ? FITS : FAKE, options: [FITS, FAKE], tip: 'Beide Seiten müssen gleich sein, auch im Vorzeichen.' });
      return line(steps, done.length);
    },
    result(v) {
      const { sol, fits, g, d } = root(v);
      const xs = sol.xs.filter(fits);
      return `\\(${setTex(xs)}\\)${xs.length ? '' : d === 0 && g < 0 ? ', denn eine Wurzel ist nie negativ' : ', es gibt keine Lösung'}`;
    },
  },
];

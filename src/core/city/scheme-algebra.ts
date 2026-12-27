/** Weitere Schemata für Werkstatt (Brüche, Terme), Energie (Potenzen) und Brücken (Gleichungen). */
import { N, asFraction, gcd, lcm, line, par, plusTex, polyTex, primes, show, signed, tex, whole, type Raw, type Scheme, type SchemeStep } from './scheme-kit';

const nums = (v: Raw, keys: string): number[] => [...keys].map((k) => N(v, k));

/** Größter Faktor k mit k² | n und der Rest. */
const squarePart = (n: number): { pairs: number[]; k: number; rest: number } => {
  const left = primes(n);
  const pairs: number[] = [];
  const single: number[] = [];
  while (left.length) {
    const p = left.shift()!;
    if (left[0] === p) {
      left.shift();
      pairs.push(p);
    } else single.push(p);
  }
  return { pairs, k: pairs.reduce((a, b) => a * b, 1), rest: single.reduce((a, b) => a * b, 1) };
};

/** Wert eines Polynoms mit Vorzahlen von der höchsten Potenz an. */
const poly = (c: readonly number[], x: number): number => c.reduce((s, k) => s * x + k, 0);
const derive = (c: readonly number[]): number[] => c.slice(0, -1).map((k, i) => k * (c.length - 1 - i));

const newton = (v: Raw) => {
  const c = nums(v, 'abcd');
  const d = derive(c);
  const x0 = N(v, 'x');
  const at = (x: number) => ({ x, f: poly(c, x), d: poly(d, x) });
  const p0 = at(x0);
  const p1 = at(x0 - p0.f / p0.d);
  return { p0, p1, x2: p1.x - p1.f / p1.d };
};
const X = ['x₀', 'x₁', 'x₂'];
/** Rundungsreste rund um 0 zählen als 0. */
const zero = (x: number): boolean => Math.abs(x) < 1e-12;

const common = (v: Raw) => {
  const [a, b, r, s, c, d, e] = nums(v, 'abrscde') as [number, number, number, number, number, number, number];
  const H = lcm(lcm(b, c), e);
  const [f1, f2, f3] = [H / b, H / c, H / e];
  return { a, r, s, d, H, f1, f2, f3, X: f1 + f2 * r, K: f1 * a + f2 * s, R: f3 * d };
};

const middle = (v: Raw) => {
  const [b, c] = nums(v, 'bc') as [number, number];
  const m = -b / 2;
  return { b, c, m, D: m * m - c, d: Math.sqrt(m * m - c) };
};

export const ALGEBRA: readonly Scheme[] = [
  {
    id: 'middle',
    title: 'Mitte und Abstand',
    icon: '🎪',
    district: 'fr',
    price: 300,
    works: 'jedem Term x² + b·x + c',
    drawback: 'steht vor x² eine andere Zahl, musst du sie erst ausklammern',
    faster: 'Bei kleinen Zahlen siehst du das Paar oft sofort: malgenommen die letzte Zahl, zusammengezählt die mittlere.',
    skills: ['fr.factor-vieta', 'fr.factor-middle', 'eq.pq'],
    form: '\\(x^2+b\\,x+c\\)',
    inputs: [
      { key: 'b', label: '\\(b\\) (Zahl vor x, mit Vorzeichen)', example: '-4', empty: '0' },
      { key: 'c', label: '\\(c\\) (letzte Zahl, mit Vorzeichen)', example: '-12', empty: '0' },
    ],
    next(v, done) {
      const { b, c, m, D, d } = middle(v);
      const steps: SchemeStep[] = [
        { ask: `Mitte der beiden Nullstellen: ${show(-b)} : 2`, want: m, tip: 'Die Zahl vor x halbieren und das Vorzeichen umdrehen.' },
        { ask: `Abstand zum Quadrat: d² = ${par(m)}² ${signed(-c)}`, want: D, tip: 'Mitte mal Mitte, minus die letzte Zahl. Minus eine negative Zahl gibt plus.' },
      ];
      if (D > 0) steps.push({ ask: `Abstand d = √${show(D)}`, want: d }, { ask: `Von der Mitte nach rechts: ${show(m)} + ${show(d)}`, want: m + d }, { ask: `Von der Mitte nach links: ${show(m)} − ${show(d)}`, want: m - d }, { ask: `Probe: ${show(m + d)} · ${par(m - d)} muss die letzte Zahl ergeben`, want: c });
      return line(steps, done.length);
    },
    result(v) {
      const { m, D, d } = middle(v);
      if (D < 0) return 'd² ist negativ. Der Term lässt sich mit reellen Zahlen nicht zerlegen.';
      const f = (x: number) => (x === 0 ? 'x' : `\\left(x${plusTex(-x)}\\right)`);
      if (D === 0) return `Beide Zahlen sind gleich ${show(m)}: \\(${m === 0 ? 'x^2' : `${f(m)}^2`}\\)`;
      if (!asFraction(d)) return `Keine glatten Zahlen: x ≈ ${show(m + d)} und x ≈ ${show(m - d)}. Genau: ${show(m)} ± √${show(D)}`;
      return `Nullstellen ${show(m + d)} und ${show(m - d)}, also \\(${m - d === 0 || m + d === 0 ? `x${m + d === 0 ? f(m - d) : f(m + d)}` : f(m + d) + f(m - d)}\\)`;
    },
    useOf(v) {
      const { m, D, d } = middle(v);
      if (D < 0) return 'Setzt du den Term gleich 0, gibt es keine reelle Lösung. Die Parabel schneidet die x-Achse nicht.';
      return D === 0
        ? `Der Term ist ein vollständiges Quadrat. Gleich 0 gesetzt hat er nur die eine Lösung x = ${show(m)}, dort berührt die Parabel die x-Achse.`
        : `Setzt du den Term gleich 0, sind ${show(m + d)} und ${show(m - d)} die Lösungen, dort schneidet die Parabel die x-Achse. ${asFraction(d) ? 'Mit den Klammern kannst du den Term außerdem in einem Bruch kürzen.' : 'Das ist dasselbe Ergebnis wie mit der pq-Formel.'}`;
    },
  },
  {
    id: 'flip',
    title: 'Kehrwert nehmen',
    icon: '🔃',
    district: 'fr',
    price: 200,
    works: 'jedem Bruch durch Bruch, auch als Doppelbruch',
    drawback: 'große Zahlen, wenn du erst am Ende kürzt',
    faster: 'Kürze vor dem Malnehmen: Bei 2/3 : 4/9 stecken die 2 und die 3 schon in 4 und 9. Übrig bleibt 3/2.',
    skills: ['fr.nested-fraction'],
    form: '\\(\\frac{a}{b}:\\frac{c}{d}\\)',
    inputs: [
      { key: 'a', label: '\\(a\\) (oben links)', example: '5' },
      { key: 'b', label: '\\(b\\) (unten links)', example: '6', empty: '1' },
      { key: 'c', label: '\\(c\\) (oben rechts)', example: '3' },
      { key: 'd', label: '\\(d\\) (unten rechts)', example: '4', empty: '1' },
    ],
    problem: (v) => (!whole(...nums(v, 'abcd')) ? 'Zähler und Nenner müssen ganze Zahlen sein.' : N(v, 'b') === 0 || N(v, 'd') === 0 ? 'Ein Nenner darf nicht 0 sein.' : N(v, 'c') === 0 ? 'Durch 0 kann man nicht teilen.' : undefined),
    next(v, done) {
      const [a, b, c, d] = nums(v, 'abcd') as [number, number, number, number];
      const g = gcd(a * d, b * c);
      return line(
        [
          { ask: `Der zweite Bruch wird umgedreht: ${show(d)}/${show(c)}. Neuer Zähler: ${show(a)} · ${par(d)}`, want: a * d, tip: 'Nur der Bruch, durch den geteilt wird, wird umgedreht.' },
          { ask: `Neuer Nenner: ${show(b)} · ${par(c)}`, want: b * c },
          { ask: `Größte Zahl, die in ${show(a * d)} und ${show(b * c)} steckt`, want: g, tip: 'Das ist der ggT. Steckt nichts drin, ist es die 1.' },
          { ask: `Gekürzt, Zähler: ${show(a * d)} : ${show(g)}`, want: (a * d) / g },
          { ask: `Gekürzt, Nenner: ${show(b * c)} : ${show(g)}`, want: (b * c) / g },
        ],
        done.length,
      );
    },
    result: (v) => `\\(${tex((N(v, 'a') * N(v, 'd')) / (N(v, 'b') * N(v, 'c')))}\\)`,
  },
  {
    id: 'cover',
    title: 'Zuhaltemethode',
    icon: '🖐️',
    district: 'fr',
    price: 1800,
    works: 'der Partialbruchzerlegung mit zwei verschiedenen Nullstellen im Nenner',
    drawback: 'bei doppelten Nullstellen reicht sie nicht für alle Zähler',
    faster: 'A und B ergeben zusammen immer p. Kennst du A, ist B = p − A.',
    skills: ['fr.partial-fractions', 'it.partial'],
    form: '\\(\\frac{p\\cdot x+q}{(x-r)(x-s)}=\\frac{A}{x-r}+\\frac{B}{x-s}\\)',
    inputs: [
      { key: 'p', label: '\\(p\\) (Zahl vor x im Zähler)', example: '5', empty: '0' },
      { key: 'q', label: '\\(q\\) (mit Vorzeichen)', example: '-1', empty: '0' },
      { key: 'r', label: '\\(r\\) (eine Nullstelle unten)', example: '1' },
      { key: 's', label: '\\(s\\) (die andere Nullstelle)', example: '-1' },
    ],
    problem: (v) => (N(v, 'r') === N(v, 's') ? 'Bei einer doppelten Nullstelle brauchst du einen anderen Ansatz, mit dem Quadrat im zweiten Nenner.' : N(v, 'p') === 0 && N(v, 'q') === 0 ? 'Der Zähler ist 0. Da gibt es nichts zu zerlegen.' : undefined),
    next(v, done) {
      const [p, q, r, s] = nums(v, 'pqrs') as [number, number, number, number];
      const half = (at: number, other: number, name: string, first: boolean): SchemeStep[] => [
        { ask: `${first ? 'Setz' : 'Jetzt setz'} x = ${show(at)} in den Zähler ein: ${show(p)} · ${par(at)} ${signed(q)}`, want: p * at + q, ...(first ? { tip: `Bei x = ${show(at)} wird der eigene Faktor 0. Den hältst du einfach zu.` } : {}) },
        { ask: `Der andere Faktor bei x = ${show(at)}: ${show(at)} ${signed(-other)}`, want: at - other },
        { ask: `${name} = ${show(p * at + q)} : ${par(at - other)}`, want: (p * at + q) / (at - other) },
      ];
      return line([...half(r, s, 'A', true), ...half(s, r, 'B', false)], done.length);
    },
    result(v) {
      const [p, q, r, s] = nums(v, 'pqrs') as [number, number, number, number];
      const under = (z: number) => (z === 0 ? 'x' : `x${plusTex(-z)}`);
      const part = (at: number, other: number): string => {
        const f = asFraction((p * at + q) / (at - other)) ?? [(p * at + q) / (at - other), 1];
        if (f[0] === 0) return '';
        const top = whole(f[0]) ? String(Math.abs(f[0])) : tex(Math.abs(f[0]));
        return `${f[0] < 0 ? '-' : '+'}\\frac{${top}}{${f[1] === 1 ? under(at) : `${f[1]}(${under(at)})`}}`;
      };
      return `\\(${(part(r, s) + part(s, r)).replace(/^\+/, '')}\\)`;
    },
  },
  {
    id: 'ledger',
    title: 'Hochzahlen-Kassenbuch',
    icon: '📒',
    district: 'pr',
    price: 200,
    works: 'Potenzen mit derselben Basis',
    drawback: 'jede Basis braucht ihre eigene Rechnung',
    faster: 'Alles in einer Zeile: Hochzahlen oben zusammenzählen, die unten abziehen.',
    skills: ['pr.product-same-base', 'pr.quotient-same-base', 'pr.power-of-power', 'pr.zero-negative-exponent'],
    form: '\\(\\frac{(x^{m})^{p}\\cdot x^{n}}{x^{k}}\\), was fehlt, bleibt leer',
    inputs: [
      { key: 'm', label: '\\(m\\) (erste Hochzahl)', example: '3' },
      { key: 'p', label: '\\(p\\) (hoch außen)', example: '2', empty: '1' },
      { key: 'n', label: '\\(n\\) (mal genommen mit)', example: '4', empty: '0' },
      { key: 'k', label: '\\(k\\) (im Nenner)', example: '12', empty: '0' },
    ],
    problem: (v) => (N(v, 'p') === 1 && N(v, 'n') === 0 && N(v, 'k') === 0 && N(v, 'm') >= 0 ? 'Mit nur einer Hochzahl gibt es nichts zu rechnen. Trag noch p, n oder k ein.' : undefined),
    next(v, done) {
      const [m, p, n, k] = nums(v, 'mpnk') as [number, number, number, number];
      const steps: SchemeStep[] = [];
      if (p !== 1) steps.push({ ask: `Hoch und noch einmal hoch: ${show(m)} · ${par(p)}`, want: m * p, tip: 'Potenz einer Potenz: Hochzahlen malnehmen.' });
      if (n !== 0) steps.push({ ask: `Mal genommen: ${show(m * p)} ${signed(n)}`, want: m * p + n, tip: 'Gleiche Basis mal gleiche Basis: Hochzahlen zusammenzählen.' });
      if (k !== 0) steps.push({ ask: `Geteilt: ${show(m * p + n)} ${signed(-k)}`, want: m * p + n - k, tip: 'Geteilt durch dieselbe Basis: Hochzahl abziehen.' });
      const e = m * p + n - k;
      if (e < 0) steps.push({ ask: `Die Hochzahl ${show(e)} ist negativ, also kommt die Potenz in den Nenner. Hochzahl dort`, want: -e });
      if (e === 0) steps.push({ ask: 'Irgendetwas hoch 0 (Basis nicht 0) ergibt', want: 1 });
      return line(steps, done.length);
    },
    result(v) {
      const e = N(v, 'm') * N(v, 'p') + N(v, 'n') - N(v, 'k');
      const pow = (x: number) => (x === 1 ? 'x' : `x^{${tex(x)}}`);
      return e === 0 ? '\\(x^{0}=1\\)' : e > 0 ? `\\(${pow(e)}\\)` : `\\(x^{${tex(e)}}=\\frac{1}{${pow(-e)}}\\)`;
    },
  },
  {
    id: 'pairs',
    title: 'Paare unter der Wurzel',
    icon: '👯',
    district: 'pr',
    price: 400,
    works: 'Quadratwurzeln aus ganzen Zahlen',
    drawback: 'dauert bei großen Zahlen',
    faster: 'Such gleich die größte Quadratzahl, die drinsteckt: 72 = 36 · 2, also 6 · √2.',
    skills: ['pr.root-laws'],
    form: '\\(\\sqrt{a}\\) oder \\(\\sqrt{a}\\cdot\\sqrt{b}\\)',
    inputs: [
      { key: 'a', label: '\\(a\\) (unter der Wurzel)', example: '72' },
      { key: 'b', label: '\\(b\\) (zweite Wurzel, sonst leer)', example: '', empty: '1' },
    ],
    problem(v) {
      const [a, b] = nums(v, 'ab') as [number, number];
      return !whole(a, b) || a < 1 || b < 1 || a * b < 2 || a * b > 20000 ? 'Es braucht positive ganze Zahlen, zusammen malgenommen höchstens 20 000.' : undefined;
    },
    next(v, done) {
      const [a, b] = nums(v, 'ab') as [number, number];
      const n = a * b;
      const steps: SchemeStep[] = [];
      if (b !== 1) steps.push({ ask: `Alles unter eine Wurzel: ${a} · ${b}`, want: n });
      let k = n;
      for (const p of primes(n)) {
        steps.push({ ask: k === n ? `Kleinster Primteiler von ${n}` : `Bleibt ${k}. Kleinster Primteiler davon`, want: p, tip: 'Der Reihe nach probieren: 2, 3, 5, 7, 11, …' });
        k /= p;
      }
      const s = squarePart(n);
      steps.push(
        { ask: `${n} = ${primes(n).join(' · ')}. ${s.pairs.length ? `Aus jedem Paar darf eine Zahl vor die Wurzel. Davor steht dann` : 'Kein Faktor kommt doppelt vor. Vor der Wurzel steht dann'}`, want: s.k, tip: 'Je Paar eine Zahl, mehrere Paare malnehmen. Ohne Paar bleibt es bei 1.' },
        { ask: 'Was keinen Partner hat, bleibt unter der Wurzel. Dort steht', want: s.rest, tip: 'Bleibt nichts übrig, steht dort die 1, und die Wurzel fällt weg.' },
      );
      return line(steps, done.length);
    },
    result(v) {
      const { k, rest } = squarePart(N(v, 'a') * N(v, 'b'));
      return rest === 1 ? `\\(${k}\\)` : `\\(${k === 1 ? '' : k}\\sqrt{${rest}}\\)`;
    },
  },
  {
    id: 'away',
    title: 'Nenner wegräumen',
    icon: '🧹',
    district: 'eq',
    price: 700,
    works: 'linearen Gleichungen mit Brüchen',
    drawback: 'viele Felder zum Ausfüllen',
    faster: 'Schreib den Hauptnenner nur einmal an den Rand und kürze jeden Bruch sofort im Kopf.',
    skills: ['eq.fractions'],
    form: '\\(\\frac{x+a}{b}+\\frac{r\\cdot x+s}{c}=\\frac{d}{e}\\), bei Minus vor dem zweiten Bruch r und s mit umgekehrtem Vorzeichen',
    inputs: [
      { key: 'a', label: '\\(a\\)', example: '3', empty: '0' },
      { key: 'b', label: '\\(b\\)', example: '2' },
      { key: 'r', label: '\\(r\\) (Zahl vor x)', example: '-1', empty: '0' },
      { key: 's', label: '\\(s\\)', example: '', empty: '0' },
      { key: 'c', label: '\\(c\\)', example: '5', empty: '1' },
      { key: 'd', label: '\\(d\\)', example: '9', empty: '0' },
      { key: 'e', label: '\\(e\\)', example: '10', empty: '1' },
    ],
    problem(v) {
      const n = nums(v, 'abrscde');
      if (!whole(...n) || N(v, 'b') < 1 || N(v, 'c') < 1 || N(v, 'e') < 1) return 'Trag ganze Zahlen ein. Die Nenner b, c und e sind positiv, ein Minus kommt in den Zähler.';
      const { X, K, R } = common(v);
      return X === 0 ? (K === R ? 'x fällt weg, und es bleibt eine wahre Aussage. Jede Zahl ist Lösung.' : 'x fällt weg, und es bleibt eine falsche Aussage. Es gibt keine Lösung.') : undefined;
    },
    next(v, done) {
      const { a, r, s, d, H, f1, f2, f3, X, K, R } = common(v);
      const steps: SchemeStep[] = [
        { ask: `Kleinste Zahl, die durch ${show(N(v, 'b'))}, ${show(N(v, 'c'))} und ${show(N(v, 'e'))} teilbar ist`, want: H, tip: 'Das ist der Hauptnenner. Damit nimmst du jeden Bruch mal.' },
        { ask: `Der erste Zähler wird mal … genommen (${H} : ${show(N(v, 'b'))})`, want: f1 },
        ...(r !== 0 || s !== 0 ? [{ ask: `Der zweite Zähler wird mal … genommen (${H} : ${show(N(v, 'c'))})`, want: f2 }] : []),
        { ask: `Rechte Seite: ${show(d)} · ${f3}`, want: R },
        { ask: `Alle x zusammen: ${f1}${r !== 0 ? ` + ${f2} · ${par(r)}` : ' · 1'}`, want: X },
        { ask: `Alle Zahlen links: ${f1} · ${par(a)} + ${f2} · ${par(s)}`, want: K, tip: 'Der Faktor gilt für den ganzen Zähler, nicht nur für x.' },
        { ask: `${show(X)} · x ${signed(K)} = ${show(R)}. Bring ${show(K)} hinüber: ${show(X)} · x = …`, want: R - K },
        { ask: `x = ${show(R - K)} : ${par(X)}`, want: (R - K) / X },
      ];
      return line(steps, done.length);
    },
    result: (v) => `\\(x=${tex((common(v).R - common(v).K) / common(v).X)}\\)`,
  },
  {
    id: 'horner',
    title: 'Horner-Tafel',
    icon: '📐',
    district: 'eq',
    price: 1500,
    works: 'dem Teilen eines Polynoms durch \u201ex minus Zahl\u201c',
    drawback: 'die Nullstelle musst du vorher raten',
    faster: 'Teste zuerst r = 1: Zähl alle Vorzahlen zusammen. Kommt 0 heraus, ist 1 eine Nullstelle.',
    skills: ['eq.poly-division', 'fn.polynomials'],
    form: '\\((a\\,x^4+b\\,x^3+c\\,x^2+d\\,x+e):(x-r)\\)',
    inputs: [
      { key: 'a', label: '\\(a\\) (vor \\(x^4\\))', example: '', empty: '0' },
      { key: 'b', label: '\\(b\\) (vor \\(x^3\\))', example: '1', empty: '0' },
      { key: 'c', label: '\\(c\\) (vor \\(x^2\\))', example: '-4', empty: '0' },
      { key: 'd', label: '\\(d\\) (vor \\(x\\))', example: '1', empty: '0' },
      { key: 'e', label: '\\(e\\) (Zahl ohne x)', example: '6', empty: '0' },
      { key: 'r', label: '\\(r\\) (mögliche Nullstelle)', example: '-1' },
    ],
    problem: (v) => (N(v, 'a') === 0 && N(v, 'b') === 0 && N(v, 'c') === 0 ? 'Es braucht mindestens ein x². Fehlt eine Potenz, bleibt ihr Feld leer.' : undefined),
    next(v, done) {
      const c = nums(v, 'abcde');
      while (c[0] === 0) c.shift();
      const r = N(v, 'r');
      const steps: SchemeStep[] = [{ ask: 'Die erste Vorzahl kommt unverändert nach unten', want: c[0]!, tip: `Alle Vorzahlen der Reihe nach: ${c.map(show).join(', ')}. Eine fehlende Potenz zählt als 0.` }];
      let b = c[0]!;
      c.slice(1).forEach((k, i) => {
        const last = i === c.length - 2;
        steps.push({ ask: `${last ? 'Letzte Spalte, das ist der Rest' : `Spalte ${i + 2}`}: ${show(k)} + ${par(r)} · ${par(b)}`, want: k + r * b, ...(i === 0 ? { tip: 'Immer Vorzahl plus r mal die Zahl links davor.' } : {}) });
        b = k + r * b;
      });
      return line(steps, done.length);
    },
    result(v) {
      const c = nums(v, 'abcde');
      while (c[0] === 0) c.shift();
      const r = N(v, 'r');
      const out: number[] = [];
      for (const k of c) out.push(k + r * (out.at(-1) ?? 0));
      const rest = out.pop()!;
      return zero(rest) ? `Rest 0, also ist ${show(r)} eine Nullstelle. Es bleibt \\(${polyTex(out)}\\).` : `Rest ${show(rest)}, also ist ${show(r)} keine Nullstelle. Das ist zugleich der Funktionswert an dieser Stelle.`;
    },
  },
  {
    id: 'newton',
    title: 'Newton-Tafel',
    icon: '🎢',
    district: 'eq',
    price: 2600,
    works: 'Nullstellen von Polynomen bis zum dritten Grad',
    drawback: 'braucht die Ableitung und einen Startwert in der Nähe',
    faster: 'Bei x² − a wird jeder Schritt zu einem Mittelwert: halbe Summe aus x und a : x.',
    skills: ['eq.newton'],
    form: '\\(f(x)=a\\,x^3+b\\,x^2+c\\,x+d\\) mit Startwert \\(x_0\\)',
    inputs: [
      { key: 'a', label: '\\(a\\) (vor \\(x^3\\))', example: '', empty: '0' },
      { key: 'b', label: '\\(b\\) (vor \\(x^2\\))', example: '1', empty: '0' },
      { key: 'c', label: '\\(c\\) (vor \\(x\\))', example: '', empty: '0' },
      { key: 'd', label: '\\(d\\) (Zahl ohne x)', example: '-5', empty: '0' },
      { key: 'x', label: '\\(x_0\\) (Startwert)', example: '2' },
    ],
    problem(v) {
      if (N(v, 'a') === 0 && N(v, 'b') === 0) return 'Ohne x² und x³ löst du die Gleichung direkt.';
      const { p0 } = newton(v);
      return zero(p0.f) ? 'Der Startwert ist schon eine Nullstelle.' : zero(p0.d) ? 'Beim Startwert ist die Tangente waagerecht (Ableitung 0). Nimm einen anderen.' : undefined;
    },
    next(v, done) {
      const { p0, p1, x2 } = newton(v);
      const round = (p: typeof p0, n: number, to: number): SchemeStep[] => [
        { ask: `f(${X[n]}) mit ${X[n]} = ${show(p.x)}`, want: p.f, ...(n === 0 ? { tip: 'Setz den Startwert in die Funktion ein.' } : { tol: 0.002 * Math.max(1, Math.abs(p.f)) }) },
        { ask: `Ableitung an derselben Stelle: f′(${X[n]})`, want: p.d, ...(n === 0 ? { tip: 'Hochzahl nach vorn, Hochzahl um eins kleiner: aus x² wird 2x.' } : {}) },
        { ask: `${X[n + 1]} = ${show(p.x)} − ${par(p.f)} : ${par(p.d)}${n ? ' (auf 4 Nachkommastellen)' : ' (gern als Bruch)'}`, want: to, ...(n ? { tol: 0.0002 } : {}) },
      ];
      return line([...round(p0, 0, p1.x), ...(zero(p1.f) || zero(p1.d) ? [] : round(p1, 1, x2))], done.length);
    },
    result(v) {
      const { p1, x2 } = newton(v);
      const f = asFraction(p1.x);
      const first = f && f[1] > 1 ? `\\(x_1=${tex(p1.x)}\\approx ${show(p1.x).replace(',', '{,}').replace('−', '-')}\\)` : `\\(x_1=${tex(p1.x)}\\)`;
      if (zero(p1.f)) return `${first}, und das ist genau die Nullstelle.`;
      if (zero(p1.d)) return `${first}. Dort ist die Ableitung 0, hier geht es nicht weiter.`;
      return `${first} und \\(x_2\\approx ${show(x2).replace(',', '{,}').replace('−', '-')}\\)`;
    },
  },
];

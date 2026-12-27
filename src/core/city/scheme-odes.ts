/** Schemata zu Differenzialgleichungen: halbieren, sortieren, drei Fragen, Probe, Heizung, Zahlen vergleichen, C läuft mit. */
import { N, line, par, show, signed, sup, whole, type Raw, type Scheme, type SchemeStep } from './scheme-kit';

const list = <K extends string>(v: Raw, ...keys: K[]): Record<K, number> => Object.fromEntries(keys.map((k) => [k, N(v, k)])) as Record<K, number>;
const ex = (k: number): string => (k === 0 ? '1' : `e^(${k === 1 ? '' : k === -1 ? '−' : show(k)}x)`);

const cool = (v: Raw) => {
  const { u, s, h, t } = list(v, 'u', 's', 'h', 't');
  const n = t / h;
  return { u, s, h, t, gap: s - u, n, left: (s - u) / 2 ** n };
};
const sorted = (v: Raw) => {
  const { k, n, y } = list(v, 'k', 'n', 'y');
  return { k, n, y, K: k / (n + 1) };
};
const heat = (v: Raw) => {
  const { a, s, y } = list(v, 'a', 's', 'y');
  return { a, s, y, end: s / a, C: y - s / a };
};
const match = (v: Raw) => {
  const { a, p, q } = list(v, 'a', 'p', 'q');
  return { a, p, q, A: p / a, B: (q - p / a) / a };
};
const runs = (v: Raw) => {
  const { a, s, b } = list(v, 'a', 's', 'b');
  return { a, s, b, q: a + b, f: s / (a + b) };
};
const probe = (v: Raw) => {
  const { A, k, B, a, s } = list(v, 'A', 'k', 'B', 'a', 's');
  return { A, k, B, a, s, waves: A * k + a * A, plain: a * B };
};
const kinds = (v: Raw) => {
  const [n, e] = [N(v, 'n'), N(v, 'e')];
  const linear = e === 1 && v.f === 'nein';
  const homogeneous = v.s === 'nein';
  return { n, linear, homogeneous };
};
const YES = ['ja', 'nein'] as const;
const LINEAR = (a: string) => ({ key: 'a', label: '\\(a\\) (vor y)', example: a });
const noA = (v: Raw): string | undefined => (N(v, 'a') === 0 ? 'Ohne y in der Gleichung brauchst du nur zu integrieren.' : undefined);

export const ODES: readonly Scheme[] = [
  {
    id: 'half-the-gap',
    title: 'Den Unterschied halbieren',
    icon: '☕',
    district: 'dg',
    price: 0,
    works: 'jedem Abkühlen, Aufwärmen oder Laden mit bekannter Halbwertszeit',
    drawback: 'die Zeit muss ein ganzes Vielfaches der Halbwertszeit sein, sonst brauchst du die e-Funktion',
    faster: 'Dreimal halbieren ist ein Achtel, viermal ein Sechzehntel.',
    skills: ['dg.apply', 'dg.homogeneous'],
    form: 'Endwert, Startwert, Halbwertszeit, Zeit',
    inputs: [{ key: 'u', label: 'Endwert (Raum)', example: '20' }, { key: 's', label: 'Startwert', example: '84' }, { key: 'h', label: 'Halbwertszeit', example: '5' }, { key: 't', label: 'vergangene Zeit', example: '15' }],
    problem(v) {
      const { h, t, n, gap } = cool(v);
      if (h <= 0 || t <= 0) return 'Zeiten sind hier größer als 0.';
      if (gap === 0) return 'Start und Endwert sind gleich, da ändert sich nichts.';
      return whole(n) && n <= 10 ? undefined : 'Die Zeit ist kein ganzes Vielfaches der Halbwertszeit. Dann rechnest du mit der e-Funktion.';
    },
    next(v, done) {
      const { u, s, h, t, gap, n, left } = cool(v);
      return line([
        { ask: `Unterschied am Anfang: ${show(s)} − ${par(u)}`, want: gap, tip: 'Beim Laden ist er negativ, das macht nichts.' },
        { ask: `Wie oft passt die Halbwertszeit hinein? ${show(t)} : ${show(h)}`, want: n },
        { ask: `Den Unterschied ${show(n)}-mal halbieren: ${show(gap)} : ${show(2 ** n)}`, want: left },
        { ask: `Endwert dazu: ${show(u)} ${signed(left)}`, want: u + left },
      ], done.length);
    },
    result: (v) => `Der Wert ist dann ${show(cool(v).u + cool(v).left)}`,
    useOf(v) {
      const { u, gap, left, h } = cool(v);
      return `Es fehlen noch ${show(Math.abs(left))} bis zum Endwert ${show(u)}. Nach einer weiteren Halbwertszeit (${show(h)}) sind es nur noch ${show(Math.abs(left / 2))}. Von den ${show(Math.abs(gap))} am Anfang ist also schon das meiste weg.`;
    },
  },
  {
    id: 'three-questions',
    title: 'Drei Fragen an die Gleichung',
    icon: '🔎',
    district: 'dg',
    price: 800,
    works: 'jeder Differenzialgleichung, vor dem ersten Rechenschritt',
    drawback: 'es löst noch nichts, sagt aber, welches Verfahren passt',
    faster: 'Setz y = 0 ein: Kommt 0 = 0 heraus, gibt es kein Störglied.',
    skills: ['dg.classify'],
    form: 'was du an der Gleichung siehst',
    inputs: [
      { key: 'n', label: 'Striche an der höchsten Ableitung', example: '1' },
      { key: 'e', label: 'höchste Hochzahl an y, y′, y″', example: '1' },
      { key: 'f', label: 'y in sin, e, Wurzel oder y · y′?', example: 'nein', text: true, options: YES },
      { key: 's', label: 'Summand ganz ohne y?', example: 'ja', text: true, options: YES },
    ],
    problem: (v) => (!whole(N(v, 'n'), N(v, 'e')) || N(v, 'n') < 1 || N(v, 'e') < 1 ? 'Beide Zahlen sind mindestens 1. Ohne Strich ist es keine Differenzialgleichung.' : undefined),
    next(v, done) {
      const { n, linear, homogeneous } = kinds(v);
      const steps: SchemeStep[] = [
        { ask: 'Welche Ordnung hat die Gleichung?', want: n, tip: 'Nur Striche zählen, keine Hochzahlen.' },
        { ask: 'Ist sie linear?', want: linear ? 'ja' : 'nein', options: YES, tip: 'y und seine Ableitungen nur einzeln und nur hoch 1. Auf x kommt es nicht an.' },
        ...(linear ? [{ ask: 'Ist sie homogen?', want: homogeneous ? 'ja' : 'nein', options: YES, tip: 'Homogen heißt: kein Summand ohne y.' }] : []),
      ];
      return line(steps, done.length);
    },
    result(v) {
      const { n, linear, homogeneous } = kinds(v);
      return `Ordnung ${show(n)}, ${linear ? `linear und ${homogeneous ? 'homogen' : 'inhomogen'}` : 'nicht linear'}`;
    },
    useOf(v) {
      const { n, linear, homogeneous } = kinds(v);
      return `${n > 1 ? `Bei Ordnung ${show(n)} brauchst du ${show(n)} Startwerte, und die Verfahren für Ordnung 1 passen nicht direkt.` : linear ? (homogeneous ? 'Trennen klappt immer, und das Ergebnis ist eine e-Funktion mit C davor.' : 'Nimm den Störansatz oder die Variation der Konstanten.') : 'Versuch, die Variablen zu trennen: Steht rechts ein Produkt aus x-Teil und y-Teil?'}`;
    },
  },
  {
    id: 'both-sides',
    title: 'Probe auf beiden Seiten',
    icon: '⚖️',
    district: 'dg',
    price: 800,
    works: 'der Probe, ob A · e^(kx) + B die Gleichung y′ + a · y = s löst',
    drawback: 'nur für diese Bauform; die Idee „ableiten und einsetzen“ gilt immer',
    faster: 'Es muss k = −a und B = s : a sein. Das siehst du oft auf einen Blick.',
    skills: ['dg.check'],
    form: '\\(y=A\\cdot e^{kx}+B\\) in \\(y\'+a\\cdot y=s\\)',
    inputs: [{ key: 'A', label: '\\(A\\)', example: '5', letters: true }, { key: 'k', label: '\\(k\\) (Hochzahl)', example: '-2' }, { key: 'B', label: '\\(B\\) (feste Zahl)', example: '3', letters: true }, LINEAR('2'), { key: 's', label: '\\(s\\) (rechte Seite)', example: '6' }],
    problem: (v) => (N(v, 'k') === 0 || N(v, 'A') === 0 ? 'A und k dürfen nicht 0 sein, sonst gibt es keine e-Funktion.' : undefined),
    next(v, done) {
      const { A, k, B, a, s, waves, plain } = probe(v);
      return line([
        { ask: `y′: Welche Zahl steht nach dem Ableiten vor der e-Funktion? ${par(A)} · ${par(k)}`, want: A * k, tip: 'Die feste Zahl B fällt beim Ableiten weg.' },
        { ask: `a · y bringt auch e-Funktionen mit: ${par(a)} · ${par(A)}`, want: a * A },
        { ask: `Beide zusammen: ${show(A * k)} ${signed(a * A)}`, want: waves, tip: 'Damit es eine Lösung ist, muss hier 0 herauskommen.' },
        { ask: `Übrig bleibt die feste Zahl: ${par(a)} · ${par(B)}`, want: plain },
        { ask: `Passt es zur rechten Seite ${show(s)}, für jedes x?`, want: waves === 0 && Math.abs(plain - s) < 1e-9 ? 'ja' : 'nein', options: YES },
      ], done.length);
    },
    result: (v) => (probe(v).waves === 0 && Math.abs(probe(v).plain - probe(v).s) < 1e-9 ? 'Ja, das ist eine Lösung' : 'Nein, das ist keine Lösung'),
    useOf(v) {
      const { a, s } = probe(v);
      return a === 0 ? undefined : `Alle Lösungen sehen so aus: feste Zahl ${show(s / a)}, Hochzahl ${show(-a)}, und A darf beliebig sein.`;
    },
  },
  {
    id: 'sort-the-wash',
    title: 'Sortieren, integrieren, auflösen',
    icon: '🧺',
    district: 'dg',
    price: 1000,
    works: 'der Trennung bei y′ = k · xⁿ · y mit Startwert bei 0',
    drawback: 'bei anderen x-Teilen brauchst du deren Stammfunktion, der Weg bleibt gleich',
    faster: 'Steht rechts nur Zahl mal y, ist n = 0: Die Zahl kommt direkt in die Hochzahl.',
    skills: ['dg.separate', 'dg.initial'],
    form: '\\(y\'=k\\cdot x^n\\cdot y\\) und \\(y(0)\\)',
    inputs: [{ key: 'k', label: '\\(k\\)', example: '6' }, { key: 'n', label: '\\(n\\) (Hochzahl von x)', example: '2' }, { key: 'y', label: 'Startwert \\(y(0)\\)', example: '5' }],
    problem: (v) => (!whole(N(v, 'n')) || N(v, 'n') < 0 ? 'n ist hier 0, 1, 2, 3 …' : N(v, 'k') === 0 ? 'Mit k = 0 ändert sich nichts, y bleibt beim Startwert.' : undefined),
    next(v, done) {
      const { k, n, y, K } = sorted(v);
      return line([
        { ask: 'Zu welcher Seite kommt das y?', want: 'zu dy, in den Nenner', options: ['zu dy, in den Nenner', 'zu dx, in den Zähler'], tip: 'Durch y teilen.' },
        { ask: `Rechts integrieren: Welche Hochzahl bekommt x? ${show(n)} + 1`, want: n + 1 },
        { ask: `Durch die neue Hochzahl teilen: ${show(k)} : ${show(n + 1)}`, want: K },
        { ask: `Startwert einsetzen: ${show(y)} = C · e⁰. Wie groß ist C?`, want: y, tip: 'e⁰ ist 1.' },
      ], done.length);
    },
    result: (v) => { const { n, y, K } = sorted(v); return `y = ${show(y)} · e^(${show(K)} · x${n ? sup(n + 1) : ''})`; },
    useOf(v) {
      const { k, n, y, K } = sorted(v);
      return `Bei x = 1 steht da ${show(y)} · e^(${show(K)}), das sind rund ${show(Math.round(y * Math.exp(K) * 100) / 100)}. Probe: Beim Ableiten kommt ${show(k)}${n ? ` · x${n > 1 ? sup(n) : ''}` : ''} nach vorn, genau wie in der Gleichung.`;
    },
  },
  {
    id: 'room-and-heater',
    title: 'Zimmer und Heizung',
    icon: '🔥',
    district: 'dg',
    price: 1200,
    works: 'jeder Gleichung y′ + a · y = s mit festen Zahlen und Startwert',
    drawback: 'steht rechts etwas mit x, nimm „Zahlen vergleichen“ oder „C läuft mit“',
    faster: 'Endwert = s : a, C = Startwert minus Endwert.',
    skills: ['dg.ansatz', 'dg.initial', 'dg.homogeneous', 'dg.apply'],
    form: '\\(y\'+a\\cdot y=s\\) und \\(y(0)\\)',
    inputs: [LINEAR('0,5'), { key: 's', label: '\\(s\\) (rechte Seite)', example: '10' }, { key: 'y', label: 'Startwert \\(y(0)\\)', example: '4' }],
    problem: noA,
    next(v, done) {
      const { a, s, y, end, C } = heat(v);
      return line([
        { ask: 'Ohne Heizung: Welche Zahl steht in der Hochzahl vor x?', want: -a, tip: 'Die Zahl vor y mit gedrehtem Vorzeichen.' },
        { ask: `Auf Dauer ändert sich nichts mehr, y′ = 0: ${show(s)} : ${par(a)}`, want: end },
        { ask: `C ist der Unterschied am Anfang: ${show(y)} − ${par(end)}`, want: C },
      ], done.length);
    },
    result: (v) => { const { a, end, C } = heat(v); return `y = ${show(end)} ${signed(C)} · ${ex(-a)}`; },
    useOf(v) {
      const { a, end, y } = heat(v);
      return a > 0 ? `y läuft von ${show(y)} auf ${show(end)} zu. Die Zeitkonstante ist 1 : ${show(a)} = ${show(1 / a)}, nach dem Fünffachen ist der Endwert praktisch erreicht.` : `Hier ist die Hochzahl positiv: Der Unterschied zu ${show(end)} wächst immer weiter, statt abzuklingen.`;
    },
  },
  {
    id: 'compare-numbers',
    title: 'Zahlen vergleichen',
    icon: '🧩',
    district: 'dg',
    price: 1200,
    works: 'dem Störansatz Ax + B bei y′ + a · y = px + q',
    drawback: 'bei x² brauchst du drei Zahlen, das Vergleichen geht genauso',
    faster: 'Immer mit der höchsten Potenz anfangen, der Rest folgt von allein.',
    skills: ['dg.ansatz'],
    form: '\\(y\'+a\\cdot y=px+q\\)',
    inputs: [LINEAR('2'), { key: 'p', label: '\\(p\\) (vor x)', example: '4' }, { key: 'q', label: '\\(q\\) (ohne x)', example: '0' }],
    problem: noA,
    next(v, done) {
      const { a, p, q, A, B } = match(v);
      return line([
        { ask: `Was mit x: a · A = p, also A = ${show(p)} : ${par(a)}`, want: A },
        { ask: 'Ansatz ableiten: Wie groß ist die Ableitung von Ax + B?', want: A, tip: 'Das x fällt weg, das B auch.' },
        { ask: `Was ohne x: A + a · B = q. Bring A hinüber: ${show(q)} − ${par(A)}`, want: q - A },
        { ask: `Durch a teilen: ${show(q - A)} : ${par(a)}`, want: B },
      ], done.length);
    },
    result: (v) => { const { A, B } = match(v); return `y_p = ${show(A)}x ${signed(B)}`; },
    useOf(v) {
      const { a, A, B } = match(v);
      return `Alle Lösungen: ${show(A)}x ${signed(B)} + C · ${ex(-a)}. ${a > 0 ? 'Der Teil mit C klingt ab, auf Dauer bleibt nur die Gerade.' : 'Der Teil mit C wächst hier und überholt die Gerade.'}`;
    },
  },
  {
    id: 'constant-runs',
    title: 'C läuft mit',
    icon: '🏃',
    district: 'dg',
    price: 1500,
    works: 'der Variation der Konstanten bei y′ + a · y = s · e^(bx)',
    drawback: 'bei anderen Störgliedern wird das Integral schwerer, die Schritte bleiben gleich',
    faster: 'Direkt: s : (a + b) ist die Zahl vor e^(bx), wenn a + b nicht 0 ist.',
    skills: ['dg.variation', 'dg.ansatz'],
    form: '\\(y\'+a\\cdot y=s\\cdot e^{bx}\\)',
    inputs: [LINEAR('2'), { key: 's', label: '\\(s\\)', example: '10' }, { key: 'b', label: '\\(b\\) (Hochzahl rechts)', example: '3' }],
    problem: (v) => noA(v) ?? (N(v, 's') === 0 ? 'Ohne Störglied ist die Gleichung homogen, dann reicht das Trennen.' : undefined),
    next(v, done) {
      const { a, s, b, q, f } = runs(v);
      return line([
        { ask: 'Homogene Lösung: Welche Zahl steht in der Hochzahl vor x?', want: -a },
        { ask: `C′(x) = Störglied mal ${ex(a)}. Hochzahlen zusammenzählen: ${show(b)} ${signed(a)}`, want: q },
        q === 0 ? { ask: `Dann ist C′(x) = ${show(s)}. Integriert steht vor dem x …`, want: s } : { ask: `Integrieren heißt durch die Hochzahl teilen: ${show(s)} : ${par(q)}`, want: f },
        { ask: `Mal ${ex(-a)}: Welche Hochzahl hat der erste Teil? ${show(q)} ${signed(-a)}`, want: b },
      ], done.length);
    },
    result(v) {
      const { a, s, b, q, f } = runs(v);
      return q === 0 ? `y = ${show(s)}x · ${ex(-a)} + C · ${ex(-a)}` : `y = ${show(f)} · ${ex(b)} + C · ${ex(-a)}`;
    },
    useOf(v) {
      const { q, f } = runs(v);
      return q === 0 ? 'Das ist der Sonderfall, in dem auch der Störansatz ein zusätzliches x braucht.' : `Mit Startwert y(0) ist C = y(0) − ${par(f)}. Der Störansatz liefert dieselbe Zahl ${show(f)}, ohne Integral.`;
    },
  },
];

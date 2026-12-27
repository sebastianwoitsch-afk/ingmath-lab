/** Schemata zum Integrieren: Zählerstände, an der Null teilen, Zwei-Drittel-Kasten, Klammer mit Grenzen, Tauschtabelle, Münzrolle, Seil. */
import { N, line, par, polyTex, show, signed, solveSteps, whole, type Raw, type Scheme, type SchemeStep } from './scheme-kit';

const list = (v: Raw, ...keys: string[]): number[] => keys.map((k) => N(v, k));
const at = (c: readonly number[], x: number): number => c.reduce((s, k) => s * x + k, 0);
/** Stammfunktion eines Polynoms ohne C. */
const up = (c: readonly number[]): number[] => [...c.map((k, i) => k / (c.length - i)), 0];
const QUAD = (a: string, b: string, c: string) => [
  { key: 'a', label: '\\(a\\) (vor x²)', example: a },
  { key: 'b', label: '\\(b\\) (vor x)', example: b },
  { key: 'c', label: '\\(c\\) (ohne x)', example: c },
] as const;
const BOUNDS = (l: string, r: string) => [
  { key: 'l', label: 'untere Grenze', example: l },
  { key: 'r', label: 'obere Grenze', example: r },
] as const;
const order = (v: Raw): string | undefined => (N(v, 'l') >= N(v, 'r') ? 'Die obere Grenze muss größer sein als die untere.' : undefined);

const meter = (v: Raw) => {
  const f = list(v, 'a', 'b', 'c');
  const [l, r] = [N(v, 'l'), N(v, 'r')];
  const F = up(f);
  return { f, l, r, F, hi: at(F, r), lo: at(F, l) };
};
const pieces = (v: Raw) => {
  const { f, l, r, F } = meter(v);
  const { steps, xs } = solveSteps(f[0]!, f[1]!, f[2]!);
  const zeros = [...xs].sort((a, b) => a - b).filter((x) => x > l && x < r);
  const cuts = [l, ...zeros, r];
  return { F, steps, zeros, cuts, parts: cuts.slice(1).map((x, i) => at(F, x) - at(F, cuts[i]!)) };
};
const lens = (v: Raw) => {
  const [a, b, c, m, n] = list(v, 'a', 'b', 'c', 'm', 'n') as [number, number, number, number, number];
  const d: [number, number, number] = [a, b - m, c - n];
  const { steps, xs } = solveSteps(...d);
  const [x1, x2] = [...xs].sort((p, q) => p - q) as [number, number];
  const mid = (x1 + x2) / 2;
  return { d, steps, xs, x1, x2, w: x2 - x1, mid, gap: Math.abs(at(d, mid)) };
};
const inside = (v: Raw) => {
  const [k, a, b, n, l, r] = list(v, 'k', 'a', 'b', 'n', 'l', 'r') as [number, number, number, number, number, number];
  const [p, q] = [a * l + b, a * r + b];
  return { k, a, b, n, l, r, p, q, diff: q ** (n + 1) - p ** (n + 1), end: (k * (q ** (n + 1) - p ** (n + 1))) / (a * (n + 1)) };
};
const swap = (v: Raw) => {
  const [a, b, c, k] = list(v, 'a', 'b', 'c', 'k') as [number, number, number, number];
  const A = a / k;
  const B = (b - 2 * A) / k;
  return { a, b, c, k, A, B, C: (c - B) / k };
};
const roll = (v: Raw) => {
  const [p, q, h] = list(v, 'p', 'q', 'h') as [number, number, number];
  const mid = (p + q) / 2;
  return { p, q, h, mid, sum: p * p + 4 * mid * mid + q * q, V: ((p * p + 4 * mid * mid + q * q) * h) / 6 };
};
const rope = (v: Raw) => {
  const [w, h] = list(v, 'w', 'h') as [number, number];
  return { w, h, more: (8 * h * h) / (3 * w) };
};

export const INTEGRATE: readonly Scheme[] = [
  {
    id: 'meter-reading',
    title: 'Zwei Zählerstände',
    icon: '🔢',
    district: 'it',
    price: 0,
    works: 'dem bestimmten Integral aller Polynome bis x²',
    drawback: 'bei höheren Hochzahlen fehlt ein Feld, der Weg ist derselbe',
    faster: 'Ist die untere Grenze 0, ist bei einem Polynom auch der untere Stand 0.',
    skills: ['it.definite', 'it.powers', 'it.mean'],
    form: '\\(ax^2+bx+c\\) und zwei Grenzen',
    inputs: [...QUAD('3', '-2', '1'), ...BOUNDS('1', '3')],
    problem: order,
    next(v, done) {
      const { f, l, r, F, hi, lo } = meter(v);
      const steps: SchemeStep[] = [];
      if (f[0]) steps.push({ ask: `Aus ${show(f[0])}x² wird … x³. Durch die neue Hochzahl teilen: ${show(f[0])} : 3`, want: F[0]! });
      if (f[1]) steps.push({ ask: `Aus ${show(f[1])}x wird … x²: ${show(f[1])} : 2`, want: F[1]! });
      if (f[2]) steps.push({ ask: `Aus der ${show(f[2])} wird … x. Welche Zahl steht davor?`, want: f[2], tip: 'Eine Zahl allein bekommt ein x dazu.' });
      steps.push({ ask: `Stand oben: Setz ${show(r)} in die Stammfunktion ein`, want: hi }, { ask: `Stand unten: Setz ${show(l)} ein`, want: lo }, { ask: `Neuer Stand minus alter Stand: ${show(hi)} − ${par(lo)}`, want: hi - lo });
      return line(steps, done.length);
    },
    result(v) {
      const { hi, lo } = meter(v);
      return `Das Integral ist ${show(hi - lo)}`;
    },
    useOf(v) {
      const { l, r, hi, lo } = meter(v);
      return `So viel ist zwischen ${show(l)} und ${show(r)} insgesamt dazugekommen. Durch die Breite ${show(r - l)} geteilt ist das im Mittel ${show((hi - lo) / (r - l))}.`;
    },
  },
  {
    id: 'cut-at-zero',
    title: 'An der Null teilen',
    icon: '✂️',
    district: 'it',
    price: 800,
    works: 'der Fläche zwischen einer Parabel oder Geraden und der x-Achse',
    drawback: 'bei höheren Hochzahlen findest du die Nullstellen anders',
    faster: 'Ist die Kurve symmetrisch zur y-Achse, rechne nur die rechte Hälfte und nimm sie doppelt.',
    skills: ['it.area'],
    form: '\\(ax^2+bx+c\\) und zwei Grenzen',
    inputs: [...QUAD('1', '0', '-4'), ...BOUNDS('0', '3')],
    problem: (v) => order(v) ?? (list(v, 'a', 'b', 'c').every((k) => k === 0) ? 'Diese Kurve ist die x-Achse selbst.' : undefined),
    next(v, done) {
      const { steps, zeros, cuts, parts } = pieces(v);
      return line(
        [
          ...steps,
          { ask: `Wie viele Nullstellen liegen zwischen ${show(cuts[0]!)} und ${show(cuts.at(-1)!)}?`, want: zeros.length, tip: 'Genau auf einer Grenze zählt nicht.' },
          ...parts.map((x, i): SchemeStep => ({ ask: `Integral von ${show(cuts[i]!)} bis ${show(cuts[i + 1]!)}, mit Vorzeichen`, want: x, tip: 'Stammfunktion oben minus unten, wie bei „Zwei Zählerstände“.' })),
          { ask: 'Alle Stücke positiv zusammenzählen', want: parts.reduce((s, x) => s + Math.abs(x), 0) },
        ],
        done.length,
      );
    },
    result: (v) => `Die Fläche ist ${show(pieces(v).parts.reduce((s, x) => s + Math.abs(x), 0))}`,
    useOf(v) {
      const { parts } = pieces(v);
      const I = parts.reduce((s, x) => s + x, 0);
      return parts.length === 1 ? `Hier gibt es nur ein Stück. Das Integral ist ${show(I)}, die Fläche hat denselben Betrag.` : `Das Integral wäre ${show(I)}, denn Stücke unter der Achse zählen dort negativ. Brauchst du die Bilanz am Ende, nimm diese Zahl. Brauchst du Farbe zum Ausmalen, nimm die Fläche.`;
    },
  },
  {
    id: 'two-thirds-box',
    title: 'Zwei Drittel vom Kasten',
    icon: '📦',
    district: 'it',
    price: 1000,
    works: 'der Fläche zwischen einer Parabel und einer Geraden, ganz ohne Stammfunktion',
    drawback: 'nur für Parabeln, bei x³ stimmt es nicht mehr',
    faster: 'Kennst du die Schnittstellen schon, genügt Vorzahl mal Breite hoch 3 durch 6.',
    skills: ['it.between', 'it.area'],
    form: 'Parabel \\(ax^2+bx+c\\) und Gerade \\(mx+n\\)',
    inputs: [...QUAD('1', '0', '0'), { key: 'm', label: '\\(m\\) (Gerade, vor x)', example: '1' }, { key: 'n', label: '\\(n\\) (Gerade, ohne x)', example: '0' }],
    problem(v) {
      if (N(v, 'a') === 0) return 'Ohne x² sind es zwei Geraden. Die schließen keine Fläche ein.';
      return lens(v).xs.length < 2 ? 'Die beiden schneiden sich nicht zweimal, also schließen sie keine Fläche ein.' : undefined;
    },
    next(v, done) {
      const { d, steps, w, mid, gap } = lens(v);
      return line(
        [
          { ask: `Parabel minus Gerade, Zahl vor x: ${show(N(v, 'b'))} − ${par(N(v, 'm'))}`, want: d[1] },
          { ask: `Parabel minus Gerade, Zahl ohne x: ${show(N(v, 'c'))} − ${par(N(v, 'n'))}`, want: d[2] },
          ...steps,
          { ask: 'Wie weit liegen die Schnittstellen auseinander?', want: w },
          { ask: `Abstand der Kurven genau in der Mitte, bei x = ${show(mid)}, ohne Vorzeichen`, want: gap, tip: `Setz in ${show(d[0])}x² ${signed(d[1])}x ${signed(d[2])} ein.` },
          { ask: `Zwei Drittel von Breite mal Höhe: ${show(w)} · ${show(gap)} · 2 : 3`, want: (2 * w * gap) / 3 },
        ],
        done.length,
      );
    },
    result(v) {
      const { w, gap } = lens(v);
      return `Die Fläche ist ${show((2 * w * gap) / 3)}`;
    },
    useOf(v) {
      const { w, gap, d } = lens(v);
      return `${d[0] > 0 ? 'Die Gerade liegt oben.' : 'Die Parabel liegt oben.'} Der größte Abstand ist ${show(gap)}, der mittlere ${show((2 * gap) / 3)}. Mit dem Integral kommt dasselbe heraus: ${show(Math.abs(d[0]))} · ${show(w)}³ : 6.`;
    },
  },
  {
    id: 'bracket-bounds',
    title: 'Klammer mit neuen Grenzen',
    icon: '🎁',
    district: 'it',
    price: 700,
    works: 'der Klammer (ax + b) hoch n zwischen zwei Grenzen',
    drawback: 'steht innen etwas Krummes wie x², brauchst du davor die passende Ableitung',
    faster: 'Durch a und durch die neue Hochzahl darfst du auf einmal teilen.',
    skills: ['it.linear', 'it.substitution'],
    form: '\\(k\\cdot(ax+b)^n\\) und zwei Grenzen',
    inputs: [
      { key: 'k', label: '\\(k\\) (Zahl davor)', example: '1' },
      { key: 'a', label: '\\(a\\) (vor dem x innen)', example: '2' },
      { key: 'b', label: '\\(b\\) (Zahl innen)', example: '1' },
      { key: 'n', label: 'Hochzahl n', example: '3' },
      ...BOUNDS('0', '1'),
    ],
    problem(v) {
      const { k, a, n } = inside(v);
      if (a === 0 || k === 0) return 'Mit einer 0 davor bleibt keine Klammer mit x übrig.';
      return !whole(n) || n < 1 ? 'Dieses Schema braucht eine ganze Hochzahl ab 1.' : order(v);
    },
    next(v, done) {
      const { k, a, b, n, l, r, p, q, diff, end } = inside(v);
      return line(
        [
          { ask: `Untere Grenze für die Klammer: ${show(a)} · ${par(l)} ${signed(b)}`, want: p },
          { ask: `Obere Grenze für die Klammer: ${show(a)} · ${par(r)} ${signed(b)}`, want: q },
          { ask: 'Neue Hochzahl', want: n + 1 },
          { ask: `Oben minus unten: ${par(q)} hoch ${show(n + 1)} − ${par(p)} hoch ${show(n + 1)}`, want: diff },
          { ask: `Teiler: neue Hochzahl mal innere Zahl, ${show(n + 1)} · ${par(a)}`, want: (n + 1) * a },
          { ask: `Ergebnis: ${show(k)} · ${par(diff)} : ${par((n + 1) * a)}`, want: end },
        ],
        done.length,
      );
    },
    result: (v) => `Das Integral ist ${show(inside(v).end)}`,
    useOf(v) {
      const { k, a, b, n } = inside(v);
      const u = polyTex([a, b]);
      return `Die Stammfunktion dazu ist \\(${k === 1 ? '' : k === -1 ? '-' : `${polyTex([k])}\\cdot `}\\frac{\\left(${u}\\right)^{${n + 1}}}{${show((n + 1) * a).replace('−', '-').replace(',', '{,}')}}+C\\). Leite sie zur Probe ab: Der Teiler kürzt sich weg.`;
    },
  },
  {
    id: 'swap-table',
    title: 'Tauschtabelle',
    icon: '🔄',
    district: 'it',
    price: 1300,
    works: 'jedem Polynom bis x² mal \\(e^{kx}\\), auch wenn du sonst zweimal partiell integrieren müsstest',
    drawback: 'nur für die e-Funktion, bei sin und cos wechseln die Funktionen',
    faster: 'Bei k = 1 brauchst du nicht zu teilen: Zahl davor minus Ableitung der vorigen.',
    skills: ['it.parts'],
    form: '\\((ax^2+bx+c)\\cdot e^{kx}\\)',
    inputs: [...QUAD('0', '1', '0'), { key: 'k', label: '\\(k\\) (im Exponenten)', example: '1' }],
    problem(v) {
      if (N(v, 'k') === 0) return 'Mit k = 0 steht dort nur ein Polynom.';
      return N(v, 'a') === 0 && N(v, 'b') === 0 ? 'Ohne x davor brauchst du keine partielle Integration. Teile einfach durch k.' : undefined;
    },
    next(v, done) {
      const { a, b, c, k, A, B, C } = swap(v);
      const steps: SchemeStep[] = [];
      if (a) steps.push({ ask: `Vor x²: ${show(a)} : ${par(k)}`, want: A });
      steps.push({ ask: a ? `Vor x: Zieh das Doppelte davon ab und teile. (${show(b)} − 2 · ${par(A)}) : ${par(k)}` : `Vor x: ${show(b)} : ${par(k)}`, want: B, ...(a ? { tip: 'Das Doppelte kommt aus der Ableitung von x².' } : {}) });
      steps.push({ ask: `Ohne x: Zieh die letzte Zahl ab und teile. (${show(c)} − ${par(B)}) : ${par(k)}`, want: C, tip: 'Die Ableitung von x ist 1.' });
      return line(steps, done.length);
    },
    result(v) {
      const { A, B, C, k } = swap(v);
      return `Stammfunktion \\(\\left(${polyTex([A, B, C])}\\right)\\cdot e^{${polyTex([k, 0])}}+C\\)`;
    },
    useOf(v) {
      const { C, k } = swap(v);
      return k < 0 ? `Von 0 bis unendlich ergibt das ${show(-C)}, denn weit draußen verschwindet die e-Funktion und bei 0 bleibt nur die letzte Zahl.` : 'Probe durch Ableiten: Mit der Produktregel müssen sich alle Zusatzglieder wegheben. Mit Grenzen setzt du wie immer oben und unten ein.';
    },
  },
  {
    id: 'coin-roll',
    title: 'Münzrolle',
    icon: '🪙',
    district: 'it',
    price: 900,
    works: 'jedem Drehkörper mit gerader Wand: Eimer, Kegel, Trichter',
    drawback: 'bei geschwungener Wand ist es nur eine sehr gute Näherung',
    faster: 'Bei einem spitzen Kegel ist es einfach π · r² · h durch 3.',
    skills: ['it.rotation'],
    form: 'Radius an beiden Enden und die Länge dazwischen',
    inputs: [
      { key: 'p', label: 'Radius am einen Ende', example: '10' },
      { key: 'q', label: 'Radius am anderen Ende', example: '16' },
      { key: 'h', label: 'Länge', example: '20' },
    ],
    problem: (v) => (N(v, 'p') < 0 || N(v, 'q') < 0 || N(v, 'h') <= 0 ? 'Radien sind nie negativ, und die Länge muss größer als 0 sein.' : N(v, 'p') + N(v, 'q') === 0 ? 'Mit Radius 0 auf beiden Seiten bleibt nur ein Strich.' : undefined),
    next(v, done) {
      const { p, q, h, mid, sum, V } = roll(v);
      return line(
        [
          { ask: `Radius in der Mitte: (${show(p)} + ${show(q)}) : 2`, want: mid },
          { ask: `Kreis am Anfang, ohne π: ${show(p)}²`, want: p * p },
          { ask: `Kreis in der Mitte, viermal gezählt: 4 · ${show(mid)}²`, want: 4 * mid * mid },
          { ask: `Kreis am Ende: ${show(q)}²`, want: q * q },
          { ask: 'Alle drei zusammen', want: sum },
          { ask: `Mal Länge durch 6: ${show(sum)} · ${show(h)} : 6`, want: V },
        ],
        done.length,
      );
    },
    result(v) {
      const { V } = roll(v);
      return `Das Volumen ist ${show(V)} · π, also rund ${show(Math.round(V * Math.PI * 100) / 100)}`;
    },
    useOf(v) {
      const { p, q, h, V } = roll(v);
      const s = Math.hypot(h, q - p);
      return `Hast du in Zentimetern gerechnet, sind das ${show(Math.round((V * Math.PI) / 10) / 100)} Liter. Mal Dichte ergibt die Masse. Die Mantelfläche ist π · (${show(p)} + ${show(q)}) · ${show(Math.round(s * 100) / 100)}, die letzte Zahl ist die Schräge.`;
    },
  },
  {
    id: 'rope-sag',
    title: 'Durchhang',
    icon: '🪢',
    district: 'it',
    price: 400,
    works: 'flach durchhängenden Seilen, Kabeln und Ketten',
    drawback: 'hängt das Seil tiefer als ungefähr ein Zehntel der Breite, wird es ungenau',
    faster: 'Doppelter Durchhang kostet viermal so viel zusätzliches Seil.',
    skills: ['it.arc'],
    form: 'Abstand der Aufhängepunkte und Durchhang in der Mitte',
    inputs: [
      { key: 'w', label: 'Breite w', example: '100' },
      { key: 'h', label: 'Durchhang h', example: '3' },
    ],
    problem(v) {
      const { w, h } = rope(v);
      if (w <= 0 || h < 0) return 'Die Breite muss größer als 0 sein, der Durchhang darf nicht negativ sein.';
      return h > w / 4 ? 'So tief gilt die Näherung nicht mehr. Dann brauchst du das genaue Integral.' : undefined;
    },
    next(v, done) {
      const { w, h, more } = rope(v);
      return line(
        [
          { ask: `Durchhang im Quadrat: ${show(h)}²`, want: h * h },
          { ask: `Mal 8: 8 · ${show(h * h)}`, want: 8 * h * h },
          { ask: `Durch das Dreifache der Breite: ${show(8 * h * h)} : ${show(3 * w)}`, want: more },
          { ask: `Zur Breite dazu: ${show(w)} + ${show(more)}`, want: w + more },
        ],
        done.length,
      );
    },
    result(v) {
      const { w, more } = rope(v);
      return `Das Seil ist rund ${show(w + more)} lang`;
    },
    useOf(v) {
      const { w, h, more } = rope(v);
      return `Es ist nur um ${show(more)} länger als die gerade Strecke. An den Masten geht es mit der Steigung 4h : w hinunter, hier ${show((4 * h) / w)}. Daraus berechnet man, wie stark das Seil an den Masten zieht.`;
    },
  },
];

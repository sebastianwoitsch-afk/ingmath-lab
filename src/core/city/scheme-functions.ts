/** Schemata für das Verkehrsviertel (Funktionen). */
import { N, line, par, plusTex, polyTex, show, signed, tex, type Raw, type Scheme, type SchemeStep } from './scheme-kit';

/** Winkel aus Grad oder Vielfachem von π, auf 0° bis unter 360° gebracht. */
const angle = (v: Raw): { raw: number; at: number; ref: number } => {
  const raw = (v.g ?? '').trim() !== '' ? N(v, 'g') : N(v, 'p') * 180;
  const deg = Math.round(raw * 1e6) / 1e6;
  const at = ((deg % 360) + 360) % 360;
  return { raw: deg, at, ref: Math.min(at, Math.abs(180 - at), 360 - at) };
};
/** sin² · 4 am Bezugswinkel: 0, 1, 2, 3, 4 bei 0°, 30°, 45°, 60°, 90°. */
const QUARTERS: Readonly<Record<number, number>> = { 0: 0, 30: 1, 45: 2, 60: 3, 90: 4 };
const HALVES = ['0', '\\frac{1}{2}', '\\frac{\\sqrt{2}}{2}', '\\frac{\\sqrt{3}}{2}', '1'];
const TAN = ['0', '\\frac{\\sqrt{3}}{3}', '1', '\\sqrt{3}'];
const kind = (v: Raw): string => (v.f ?? '').trim().toLowerCase();

const line2 = (v: Raw) => {
  const [x, y, u, w] = [N(v, 'x'), N(v, 'y'), N(v, 'u'), N(v, 'w')];
  const m = (w - y) / (u - x);
  return { x, y, u, w, m, t: y - m * x };
};
const peak = (v: Raw) => {
  const [a, b, c] = [N(v, 'a'), N(v, 'b'), N(v, 'c')];
  const x = -b / (2 * a);
  return { a, b, c, x, y: a * x * x + b * x + c };
};
const wave = (v: Raw) => {
  const [M, m, s, t] = [N(v, 'M'), N(v, 'm'), N(v, 's'), N(v, 't')];
  const p = 2 * (t - s);
  return { M, m, s, t, a: (M - m) / 2, d: (M + m) / 2, p, c: s - p / 4 };
};

export const FUNCTIONS: readonly Scheme[] = [
  {
    id: 'line',
    title: 'Zwei Punkte, eine Gerade',
    icon: '📏',
    district: 'fn',
    price: 300,
    works: 'jeder Geraden durch zwei Punkte',
    drawback: 'nicht für senkrechte Geraden',
    faster: 'Liegt ein Punkt auf der y-Achse (x = 0), ist sein y-Wert schon der Achsenabschnitt.',
    skills: ['fn.linear'],
    form: '\\(P(x_1\\mid y_1)\\) und \\(Q(x_2\\mid y_2)\\), gesucht \\(y=m\\,x+t\\)',
    inputs: [
      { key: 'x', label: '\\(x_1\\)', example: '1' },
      { key: 'y', label: '\\(y_1\\)', example: '2' },
      { key: 'u', label: '\\(x_2\\)', example: '4' },
      { key: 'w', label: '\\(y_2\\)', example: '-4' },
    ],
    problem: (v) => (N(v, 'x') === N(v, 'u') ? 'Beide Punkte haben denselben x-Wert. Die Gerade ist senkrecht und keine Funktion.' : undefined),
    next(v, done) {
      const { x, y, u, w, m, t } = line2(v);
      return line(
        [
          { ask: `Hoch: ${show(w)} ${signed(-y)}`, want: w - y, tip: 'Zweiter Punkt minus erster Punkt, oben und unten in derselben Reihenfolge.' },
          { ask: `Rüber: ${show(u)} ${signed(-x)}`, want: u - x },
          { ask: `Steigung m = ${show(w - y)} : ${par(u - x)}`, want: m },
          { ask: `P einsetzen: ${show(y)} = ${show(m)} · ${par(x)} + t. Wie groß ist ${show(m)} · ${par(x)}?`, want: m * x },
          { ask: `t = ${show(y)} ${signed(-m * x)}`, want: t },
          { ask: `Probe mit Q: ${show(m)} · ${par(u)} ${signed(t)}`, want: w },
        ],
        done.length,
      );
    },
    result(v) {
      const { m, t } = line2(v);
      return m === 0 ? `\\(y=${tex(t)}\\) (waagerecht, m = 0)` : `\\(y=${polyTex([m, t])}\\)`;
    },
  },
  {
    id: 'peak',
    title: 'Scheitel zuerst',
    icon: '⛰️',
    district: 'fn',
    price: 1000,
    works: 'jeder Parabel in der allgemeinen Form',
    drawback: 'die Nullstellen brauchen noch einen eigenen Schritt',
    faster: 'Bei x² mit einer 1 davor: Halbe die mittlere Zahl, Vorzeichen wechseln, fertig ist der x-Wert.',
    skills: ['fn.quadratic', 'eq.complete-square'],
    form: '\\(f(x)=a\\,x^2+b\\,x+c\\)',
    inputs: [
      { key: 'a', label: '\\(a\\)', example: '1', empty: '1' },
      { key: 'b', label: '\\(b\\)', example: '-6', empty: '0' },
      { key: 'c', label: '\\(c\\)', example: '4', empty: '0' },
    ],
    problem: (v) => (N(v, 'a') === 0 ? 'Ohne x² gibt es keine Parabel.' : undefined),
    next(v, done) {
      const { a, b, c, x, y } = peak(v);
      return line(
        [
          { ask: `Nenner: 2 · ${par(a)}`, want: 2 * a },
          { ask: `x-Wert des Scheitels: ${show(-b)} : ${par(2 * a)}`, want: x, tip: 'Minus b geteilt durch 2a.' },
          { ask: `Einsetzen, erster Teil: ${show(a)} · ${par(x)}²`, want: a * x * x },
          { ask: `Zweiter Teil: ${show(b)} · ${par(x)}`, want: b * x },
          { ask: `y-Wert des Scheitels: ${show(a * x * x)} ${signed(b * x)} ${signed(c)}`, want: y },
        ],
        done.length,
      );
    },
    result(v) {
      const { a, x, y } = peak(v);
      const lead = a === 1 ? '' : a === -1 ? '-' : tex(a);
      const sq = x === 0 ? 'x^2' : `\\left(x${plusTex(-x)}\\right)^2`;
      return `Scheitel \\(S\\left(${tex(x)}\\mid ${tex(y)}\\right)\\), also \\(f(x)=${lead}${sq}${y === 0 ? '' : plusTex(y)}\\)`;
    },
  },
  {
    id: 'quarter',
    title: 'Bezugswinkel suchen',
    icon: '🧭',
    district: 'fn',
    price: 1600,
    works: 'sin, cos und tan aller Vielfachen von 30° und 45°',
    drawback: 'andere Winkel gehen nur mit dem Taschenrechner',
    faster: 'Merk dir die Reihe √0/2, √1/2, √2/2, √3/2, √4/2 für sin bei 0°, 30°, 45°, 60°, 90°. Für cos läuft sie rückwärts.',
    skills: ['fn.trig-basics'],
    form: '\\(\\sin\\), \\(\\cos\\) oder \\(\\tan\\) eines Winkels, in Grad oder als Vielfaches von \\(\\pi\\)',
    inputs: [
      { key: 'f', label: 'sin, cos oder tan', example: 'sin', text: true },
      { key: 'g', label: 'Winkel in Grad', example: '210', empty: '' },
      { key: 'p', label: 'oder die Zahl vor \\(\\pi\\)', example: '', empty: '' },
    ],
    problem(v) {
      if (!['sin', 'cos', 'tan'].includes(kind(v))) return 'Trag sin, cos oder tan ein.';
      const [g, p] = [(v.g ?? '').trim(), (v.p ?? '').trim()];
      if (!g === !p) return 'Trag den Winkel einmal ein: entweder in Grad oder als Zahl vor π, etwa 7/6 für 7π/6.';
      const { ref } = angle(v);
      if (QUARTERS[ref] === undefined) return 'Dieser Winkel ist kein Vielfaches von 30° oder 45°. Dafür gibt es keinen einfachen Wert.';
      return kind(v) === 'tan' && ref === 90 ? 'Bei 90° und 270° ist cos gleich 0. Der tan ist dort nicht definiert.' : undefined;
    },
    next(v, done) {
      const { raw, at, ref } = angle(v);
      const f = kind(v);
      const steps: SchemeStep[] = [];
      if ((v.g ?? '').trim() === '') steps.push({ ask: `In Grad: ${show(N(v, 'p'))} · 180`, want: raw, tip: 'π entspricht 180°.' });
      if (raw !== at) steps.push({ ask: `Volle Umdrehungen weg, bis der Winkel zwischen 0° und 360° liegt: ${show(raw)}° wird zu`, want: at, tip: '360 abziehen oder dazuzählen, so oft wie nötig.' });
      steps.push({ ask: `Abstand von ${show(at)}° zur waagerechten Achse (0°, 180° oder 360°)`, want: ref, tip: 'Das ist der Bezugswinkel, er liegt zwischen 0° und 90°.' });
      const k = QUARTERS[ref]!;
      if (f !== 'cos') steps.push({ ask: `sin ${ref}° = √? : 2. Welche Zahl steht unter der Wurzel?`, want: k, tip: 'Bei 0°, 30°, 45°, 60°, 90° sind es 0, 1, 2, 3, 4.' });
      if (f !== 'sin') steps.push({ ask: `cos ${ref}° = √? : 2. Welche Zahl steht unter der Wurzel?`, want: 4 - k, tip: 'Beim cos läuft die Reihe rückwärts: 4, 3, 2, 1, 0.' });
      const sin = at === 0 || at === 180 ? 0 : at < 180 ? 1 : -1;
      const cos = at === 90 || at === 270 ? 0 : at < 90 || at > 270 ? 1 : -1;
      const s = f === 'sin' ? sin : f === 'cos' ? cos : sin * cos;
      if (s !== 0) steps.push({ ask: `${show(at)}°: Welches Vorzeichen hat ${f} dort, + oder −?`, want: s > 0 ? '+' : '-', tip: f === 'sin' ? 'sin ist die Höhe: über der Achse plus, darunter minus.' : f === 'cos' ? 'cos ist rechts und links: rechts plus, links minus.' : 'tan ist sin durch cos: gleiche Vorzeichen geben plus.' });
      return line(steps, done.length);
    },
    result(v) {
      const { at, ref } = angle(v);
      const f = kind(v);
      const k = QUARTERS[ref]!;
      const text = f === 'sin' ? HALVES[k]! : f === 'cos' ? HALVES[4 - k]! : TAN[k]!;
      const sin = at <= 180 ? 1 : -1;
      const cos = at <= 90 || at >= 270 ? 1 : -1;
      const s = f === 'sin' ? sin : f === 'cos' ? cos : sin * cos;
      return `\\(\\${f}(${show(at)}^{\\circ})=${s < 0 && text !== '0' ? '-' : ''}${text}\\)`;
    },
  },
  {
    id: 'wave',
    title: 'Wellen-Steckbrief',
    icon: '🌊',
    district: 'fn',
    price: 2000,
    works: 'Sinuskurven, von denen du einen Hochpunkt und den nächsten Tiefpunkt kennst',
    drawback: 'du brauchst zwei benachbarte Extrempunkte',
    faster: 'Mittellinie ist die Mitte zwischen hoch und tief, a ist der Abstand dorthin. Beides liest du am Graphen direkt ab.',
    skills: ['fn.sinusoid'],
    form: '\\(f(x)=a\\cdot\\sin(b(x-c))+d\\)',
    inputs: [
      { key: 'M', label: 'höchster Wert', example: '9' },
      { key: 's', label: 'an der Stelle \\(x\\)', example: '1' },
      { key: 'm', label: 'nächster tiefster Wert', example: '3' },
      { key: 't', label: 'an der Stelle \\(x\\) danach', example: '7' },
    ],
    problem: (v) => (N(v, 'M') <= N(v, 'm') ? 'Der höchste Wert muss größer sein als der tiefste.' : N(v, 't') <= N(v, 's') ? 'Der Tiefpunkt soll rechts vom Hochpunkt liegen. Nimm den nächsten danach.' : undefined),
    next(v, done) {
      const { M, m, s, t, a, d, p, c } = wave(v);
      return line(
        [
          { ask: `Ganzer Höhenunterschied: ${show(M)} ${signed(-m)}`, want: M - m },
          { ask: `Amplitude a: die Hälfte davon`, want: a },
          { ask: `Mittellinie d: ${show(M)} ${signed(-a)}`, want: d },
          { ask: `Von hoch bis tief: ${show(t)} ${signed(-s)}`, want: t - s, tip: 'Das ist eine halbe Periode.' },
          { ask: `Ganze Periode p: 2 · ${show(t - s)}`, want: p },
          { ask: `b = 2π : ${show(p)}. Welche Zahl steht vor π? (2 : ${show(p)})`, want: 2 / p },
          { ask: `Der Sinus startet eine Viertelperiode vor dem Hochpunkt. c = ${show(s)} ${signed(-p / 4)}`, want: c },
        ],
        done.length,
      );
    },
    result(v) {
      const { a, d, p, c } = wave(v);
      const b = 2 / p === 1 ? '\\pi' : `${tex(2 / p)}\\pi`;
      const inner = c === 0 ? 'x' : `\\left(x${plusTex(-c)}\\right)`;
      return `\\(f(x)=${a === 1 ? '' : tex(a)}\\sin\\left(${b}${c === 0 ? '\\,' : ''}${inner}\\right)${d === 0 ? '' : plusTex(d)}\\), Periode ${show(p)}`;
    },
  },
];

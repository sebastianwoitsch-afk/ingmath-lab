/** Schemata zu Folgen und Reihen: Schritte zählen, Paare bilden, Grenzwert ablesen, geometrische Reihe, Konvergenzradius. */
import { N, line, par, show, signed, whole, type Raw, type Scheme, type SchemeStep } from './scheme-kit';

const ADD = 'immer derselbe Abstand';
const MUL = 'immer derselbe Faktor';
const TOP = 'oben';
const BOTTOM = 'unten';
const SAME = 'gleich hoch';
const INNER = 'kleiner als 1';
const OUTER = '1 oder größer';
/** Rundung wie auf dem Papier: große Werte bleiben ganz. */
const r6 = (x: number): number => Math.round(x * 1e6) / 1e6;

const walk = (v: Raw) => {
  const [a, b, n] = ['a', 'b', 'n'].map((k) => N(v, k)) as [number, number, number];
  const mul = v.kind === MUL;
  const k = mul ? b / a : b - a;
  const an = mul ? a * k ** (n - 1) : a + (n - 1) * k;
  return { a, b, n, mul, k, an };
};
const pairs = (v: Raw) => {
  const [a, z, d] = ['a', 'z', 'd'].map((k) => N(v, k)) as [number, number, number];
  const n = (z - a) / d + 1;
  return { a, z, d, n, S: (n * (a + z)) / 2 };
};
const geo = (v: Raw) => {
  const [a, b] = ['a', 'b'].map((k) => N(v, k)) as [number, number];
  const endless = (v.n ?? '').trim() === '' || v.n === '∞';
  const n = endless ? Infinity : N(v, 'n');
  const q = b / a;
  return { a, b, n, q, endless, S: endless ? a / (1 - q) : (a * (q ** n - 1)) / (q - 1) };
};
const race = (v: Raw) => {
  const [a, p, b, q] = ['a', 'p', 'b', 'q'].map((k) => N(v, k)) as [number, number, number, number];
  return { a, p, b, q, who: p > q ? TOP : p < q ? BOTTOM : SAME };
};
const rad = (v: Raw) => {
  const [L, c] = ['L', 'c'].map((k) => N(v, k)) as [number, number];
  return { L, c, R: 1 / L };
};

export const SERIES: readonly Scheme[] = [
  {
    id: 'climb',
    title: 'Treppenzähler',
    icon: '🪜',
    district: 'sq',
    price: 0,
    works: 'Folgen mit gleichem Abstand oder gleichem Faktor',
    drawback: 'braucht die ersten beiden Glieder',
    faster: 'Im Kopf: Schritte sind immer Platznummer minus 1.',
    skills: ['sq.arith-geo'],
    form: 'erstes Glied, zweites Glied, gesuchter Platz',
    inputs: [
      { key: 'a', label: 'erstes Glied', example: '5' },
      { key: 'b', label: 'zweites Glied', example: '8' },
      { key: 'kind', label: 'Was bleibt gleich?', example: ADD, options: [ADD, MUL] },
      { key: 'n', label: 'gesuchter Platz n', example: '20' },
    ],
    problem(v) {
      const { a, n, mul, an, b } = walk(v);
      if (!whole(n) || n < 1) return 'Der Platz ist eine ganze Zahl ab 1.';
      if (mul && (a === 0 || b === 0)) return 'Bei gleichem Faktor darf kein Glied 0 sein.';
      return Math.abs(an) > 1e9 || (mul && n > 40) ? 'Das wird zu groß. Nimm einen kleineren Platz.' : undefined;
    },
    next(v, done) {
      const { a, b, n, mul, k, an } = walk(v);
      return line(
        [
          mul ? { ask: `Faktor: ${show(b)} : ${par(a)}`, want: k } : { ask: `Abstand: ${show(b)} − ${par(a)}`, want: k },
          { ask: `Schritte von Platz 1 bis Platz ${n}`, want: n - 1, tip: 'Zehn Zaunpfosten haben neun Lücken.' },
          ...(mul
            ? [{ ask: `Faktor hoch Schritte: ${par(k)} hoch ${n - 1}`, want: k ** (n - 1) }, { ask: `Mal das erste Glied: ${show(a)} · ${par(k ** (n - 1))}`, want: an }]
            : [{ ask: `Alle Schritte zusammen: ${n - 1} · ${par(k)}`, want: (n - 1) * k }, { ask: `Zum ersten Glied dazu: ${show(a)} ${signed((n - 1) * k)}`, want: an }]),
        ],
        done.length,
      );
    },
    result(v) {
      const { n, an } = walk(v);
      return `Auf Platz ${n} steht ${show(an)}`;
    },
    useOf(v) {
      const { a, n, mul, k, an } = walk(v);
      if (!mul) return `Willst du alle ${n} Glieder zusammenzählen, nimmst du die Anzahl mal den Mittelwert aus erstem und letztem: ${n} · (${show(a)} ${signed(an)}) : 2 = ${show((n * (a + an)) / 2)}.`;
      return Math.abs(k) < 1 ? 'Der Faktor liegt unter 1, die Folge läuft also gegen 0. Du kannst sogar unendlich viele Glieder zusammenzählen, das macht die „Reihe ohne Ende“.' : 'Der Faktor verrät, wie es weitergeht: Mit jedem weiteren Platz wird noch einmal damit malgenommen.';
    },
  },
  {
    id: 'sum-pairs',
    title: 'Paare bilden',
    icon: '👫',
    district: 'sq',
    price: 200,
    works: 'Summen, deren Glieder immer denselben Abstand haben',
    drawback: 'bei gleichem Faktor klappt es nicht',
    faster: 'Von 1 bis n geht es direkt: n mal n + 1, halbiert.',
    skills: ['sq.sigma', 'sq.induction'],
    form: 'erster Summand, letzter Summand, Abstand',
    inputs: [
      { key: 'a', label: 'erster Summand', example: '1' },
      { key: 'z', label: 'letzter Summand', example: '100' },
      { key: 'd', label: 'Abstand von einem zum nächsten', example: '1' },
    ],
    problem(v) {
      const { d, n } = pairs(v);
      if (d === 0) return 'Der Abstand darf nicht 0 sein.';
      if (n < 1) return 'So kommst du nie vom ersten zum letzten Summanden. Prüf das Vorzeichen des Abstands.';
      return Math.abs(n - Math.round(n)) > 1e-9 ? 'Mit diesem Abstand triffst du den letzten Summanden nicht genau.' : undefined;
    },
    next(v, done) {
      const { a, z, d, S } = pairs(v);
      const n = Math.round(pairs(v).n);
      return line(
        [
          { ask: `Schritte vom ersten zum letzten: (${show(z)} ${signed(-a)}) : ${par(d)}`, want: n - 1 },
          { ask: 'Anzahl der Summanden', want: n, tip: 'Einer mehr als Schritte, der erste zählt mit.' },
          { ask: `Ein Paar, erster und letzter: ${show(a)} ${signed(z)}`, want: r6(a + z) },
          { ask: `Anzahl mal Paar, dann halbieren: ${n} · ${par(r6(a + z))} : 2`, want: r6(S), tip: 'Jede Zahl steckt nur in einem Paar, deshalb halb so viele Paare wie Zahlen.' },
        ],
        done.length,
      );
    },
    result: (v) => `Die Summe ist ${show(pairs(v).S)}`,
    useOf(v) {
      const { a, z, S, n } = pairs(v);
      return `Geteilt durch die Anzahl ergibt sie den Mittelwert: ${show(S)} : ${Math.round(n)} = ${show((a + z) / 2)}. Das ist genau die Mitte zwischen erstem und letztem Summanden, damit kannst du das Ergebnis prüfen.`;
    },
  },
  {
    id: 'endless',
    title: 'Reihe ohne Ende',
    icon: '♾️',
    district: 'sq',
    price: 700,
    works: 'geometrische Reihen, endlich oder unendlich lang',
    drawback: 'nur, wenn der Faktor immer derselbe ist',
    faster: 'Im Kopf bei ½: das Doppelte vom ersten Summanden. Bei ⅓: das Eineinhalbfache.',
    skills: ['sq.geometric'],
    form: 'die ersten beiden Summanden, dazu die Anzahl (leer = unendlich viele)',
    inputs: [
      { key: 'a', label: 'erster Summand', example: '6' },
      { key: 'b', label: 'zweiter Summand', example: '3' },
      { key: 'n', label: 'Anzahl der Summanden (leer = unendlich)', example: '', empty: '∞', text: true },
    ],
    problem(v) {
      const { a, b, n, q, endless } = geo(v);
      if (a === 0 || b === 0) return 'Die Summanden dürfen nicht 0 sein.';
      if (!endless && (!whole(n) || n < 1 || n > 30)) return 'Die Anzahl ist eine ganze Zahl von 1 bis 30. Für unendlich viele lässt du das Feld leer.';
      if (!endless && q === 1) return 'Alle Summanden sind gleich. Dann rechnest du einfach Anzahl mal Summand.';
      return !endless && Math.abs(q) ** n > 1e9 ? 'Das wird zu groß. Nimm weniger Summanden.' : undefined;
    },
    next(v, done) {
      const { a, b, n, q, endless, S } = geo(v);
      const steps: SchemeStep[] = [{ ask: `Faktor: ${show(b)} : ${par(a)}`, want: q, tip: 'Zweiter durch ersten Summanden.' }];
      if (endless) {
        steps.push({ ask: `Betrag des Faktors ist ${show(Math.abs(q))}. Wie groß ist das?`, want: Math.abs(q) < 1 ? INNER : OUTER, options: [INNER, OUTER], tip: 'Nur unter 1 werden die Summanden schnell genug klein.' });
        if (Math.abs(q) < 1) steps.push({ ask: `1 minus Faktor: 1 ${signed(-q)}`, want: 1 - q }, { ask: `Erster Summand geteilt durch 1 minus Faktor: ${show(a)} : ${show(1 - q)}`, want: S });
      } else {
        steps.push({ ask: `Faktor hoch Anzahl: ${par(q)} hoch ${n}`, want: q ** n }, { ask: `Oben: ${show(q ** n)} − 1`, want: q ** n - 1 }, { ask: `Unten: ${show(q)} − 1`, want: q - 1 }, { ask: `Erster Summand mal oben durch unten: ${show(a)} · ${par(q ** n - 1)} : ${par(q - 1)}`, want: S });
      }
      return line(steps, done.length);
    },
    result(v) {
      const { q, endless, S, n } = geo(v);
      if (endless && Math.abs(q) >= 1) return 'Kein fester Wert, denn die Summanden werden nicht kleiner.';
      return endless ? `Die ganze Reihe hat den Wert ${show(S)}` : `Die ersten ${n} Summanden ergeben ${show(S)}`;
    },
    useOf(v) {
      const { a, b, q, endless, S } = geo(v);
      if (endless && Math.abs(q) >= 1) return 'Endlich viele Summanden kannst du trotzdem zusammenzählen. Trag dafür eine Anzahl ein.';
      if (endless) return `${q > 0 ? 'Das ist die Grenze' : 'Darauf pendelt es sich ein'}: Nach zwei Summanden bist du bei ${show(a + b)}, es fehlen noch ${show(S - a - b)}. Mit jedem weiteren Summanden schrumpft der Rest auf das ${show(Math.abs(q))}-Fache.`;
      return Math.abs(q) < 1 ? `Mit unendlich vielen Summanden käme ${show(a / (1 - q))} heraus. Der Unterschied zeigt dir, wie viel noch fehlt.` : 'Bei einem Sparplan ist das dein Guthaben direkt nach der letzten Rate. Der Faktor ist dann 1 plus Zinssatz.';
    },
  },
  {
    id: 'race',
    title: 'Wettlauf der Potenzen',
    icon: '🏁',
    district: 'sq',
    price: 300,
    works: 'Brüchen, in denen oben und unten nur Potenzen von n stehen',
    drawback: 'nicht bei Potenzen mit n in der Hochzahl, wie 2ⁿ',
    faster: 'Alles außer den höchsten Potenzen zuhalten, dann ablesen.',
    skills: ['sq.limit', 'fn.limits'],
    form: 'höchste Potenz oben und unten, jeweils mit ihrer Vorzahl',
    inputs: [
      { key: 'a', label: 'oben: Vorzahl der höchsten Potenz', example: '3' },
      { key: 'p', label: 'oben: höchste Hochzahl von n', example: '2' },
      { key: 'b', label: 'unten: Vorzahl der höchsten Potenz', example: '4' },
      { key: 'q', label: 'unten: höchste Hochzahl von n', example: '2' },
    ],
    problem(v) {
      const { a, b, p, q } = race(v);
      if (a === 0 || b === 0) return 'Eine Vorzahl 0 gibt es nicht. Nimm die höchste Potenz, die wirklich dasteht.';
      return !whole(p, q) || p < 0 || q < 0 ? 'Die Hochzahlen sind ganze Zahlen ab 0. Steht kein n da, ist es 0.' : undefined;
    },
    next(v, done) {
      const { a, b, p, q, who } = race(v);
      return line([{ ask: `Oben n hoch ${p}, unten n hoch ${q}. Wo wächst es schneller?`, want: who, options: [TOP, BOTTOM, SAME] }, ...(who === SAME ? [{ ask: `Gleich schnell, also zählen die Vorzahlen: ${show(a)} : ${par(b)}`, want: a / b }] : who === BOTTOM ? [{ ask: 'Der Nenner gewinnt. Welchem Wert nähert sich der Bruch?', want: 0 }] : [])], done.length);
    },
    result(v) {
      const { a, b, who } = race(v);
      return who === SAME ? `Der Grenzwert ist ${show(a / b)}` : who === BOTTOM ? 'Der Grenzwert ist 0' : `Kein Grenzwert: Der Bruch wächst ${a / b > 0 ? 'über jede Zahl hinaus' : 'ins Negative, unter jede Zahl'}.`;
    },
    useOf(v) {
      const { a, b, who } = race(v);
      return who === TOP ? 'Der Vorgang pendelt sich nicht ein. Frag dann, ab welchem n eine erlaubte Grenze überschritten ist.' : `Zeichnest du die Punkte, schmiegen sie sich an die waagerechte Linie bei ${who === SAME ? show(a / b) : '0'}. Kontrolle: Setz n = 1000 in den ganzen Bruch ein.`;
    },
  },
  {
    id: 'reach',
    title: 'Reichweite einer Potenzreihe',
    icon: '🎯',
    district: 'sq',
    price: 1100,
    works: 'Potenzreihen, wenn du den Quotienten der Vorzahlen kennst',
    drawback: 'sagt nichts über die beiden Ränder',
    faster: 'Steht b hoch n vor xⁿ, ist der Radius 1/b. Steht b hoch n im Nenner, ist er b.',
    skills: ['sq.power-series'],
    form: 'Quotient der Vorzahlen für große n (nächste durch jetzige) und die Mitte',
    inputs: [
      { key: 'L', label: 'Quotient der Vorzahlen, Betrag', example: '1/3' },
      { key: 'c', label: 'Mitte (bei xⁿ ist sie 0)', example: '0' },
    ],
    problem: (v) => (rad(v).L <= 0 ? 'Der Quotient ist hier ein Betrag über 0. Geht er gegen 0, klappt die Reihe für jedes x.' : undefined),
    next(v, done) {
      const { L, c, R } = rad(v);
      return line([{ ask: `Radius ist der Kehrwert: 1 : ${show(L)}`, want: R }, { ask: `Linker Rand: ${show(c)} − ${show(R)}`, want: c - R }, { ask: `Rechter Rand: ${show(c)} + ${show(R)}`, want: c + R }], done.length);
    },
    result(v) {
      const { c, R } = rad(v);
      return `Radius ${show(R)}: Fester Wert für x zwischen ${show(c - R)} und ${show(c + R)}`;
    },
    useOf(v) {
      const { c, R } = rad(v);
      return `Setz ${show(c - R)} und ${show(c + R)} noch einzeln in die Reihe ein, dort kann beides vorkommen. Am schnellsten rechnet die Reihe für x nahe ${show(c)}.`;
    },
  },
];

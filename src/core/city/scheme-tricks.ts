/** Schemata zu den Rechenhilfen: über Kreuz vergleichen, Zahl vor x², Mittelwert mit geschätzter Mitte. */
import { N, gcd, line, par, parseNumber, plusTex, polyText, show, signed, whole, type Raw, type Scheme, type SchemeStep } from './scheme-kit';

const LEFT = 'der erste';
const RIGHT = 'der zweite';
const EQUAL = 'beide gleich';
const verdict = (d: number): string => (d > 0 ? LEFT : d < 0 ? RIGHT : EQUAL);

const cross = (v: Raw) => {
  const [a, b, c, d] = ['a', 'b', 'c', 'd'].map((k) => N(v, k)) as [number, number, number, number];
  return { a, b, c, d, L: a * d, R: c * b };
};

const lead = (v: Raw) => {
  const [a, b, c] = ['a', 'b', 'c'].map((k) => N(v, k)) as [number, number, number];
  const [m, P] = [b / 2, a * c];
  const D = m * m - P;
  const d = Math.sqrt(D);
  return { a, b, c, m, P, D, d, up: m + d, lo: m - d, fits: D >= 0 && whole(m + d, m - d) };
};
const xs = (k: number): string => (k === 1 ? 'x' : k === -1 ? '−x' : `${show(k)}x`);
const bracket = (a: number, b: number): string => `\\left(${a === 1 ? '' : a === -1 ? '-' : a}x${plusTex(b)}\\right)`;

/** „98; 103; 101“ oder mit Leerzeichen getrennt. */
const values = (s: string): number[] => s.split(/[;\s]+/).filter(Boolean).map((t) => parseNumber(t) ?? NaN);
const mean = (v: Raw) => {
  const ws = values(v.w ?? '');
  const G = N(v, 'm');
  const dev = ws.map((w) => Math.round((w - G) * 1e6) / 1e6);
  const S = Math.round(dev.reduce((a, b) => a + b, 0) * 1e6) / 1e6;
  return { ws, G, dev, S, n: ws.length, avg: G + S / ws.length };
};

export const TRICKS: readonly Scheme[] = [
  {
    id: 'cross',
    title: 'Kreuzvergleich',
    icon: '🥨',
    district: 'fr',
    price: 200,
    works: 'zwei Brüchen mit positiven Nennern',
    drawback: 'sagt dir, welcher Bruch größer ist, aber noch nicht, um wie viel',
    faster: 'Sind die Zähler gleich, gewinnt der kleinere Nenner. Sind die Nenner gleich, gewinnt der größere Zähler.',
    skills: ['fr.fraction-compare'],
    form: '\\(\\frac{a}{b}\\) und \\(\\frac{c}{d}\\)',
    inputs: [
      { key: 'a', label: '\\(a\\) (Zähler links)', example: '3' },
      { key: 'b', label: '\\(b\\) (Nenner links)', example: '7' },
      { key: 'c', label: '\\(c\\) (Zähler rechts)', example: '4' },
      { key: 'd', label: '\\(d\\) (Nenner rechts)', example: '9' },
    ],
    problem: (v) => (!(N(v, 'b') > 0) || !(N(v, 'd') > 0) ? 'Beide Nenner müssen größer als 0 sein. Ein Minus schreibst du in den Zähler.' : undefined),
    next(v, done) {
      const { a, b, c, d, L, R } = cross(v);
      return line(
        [
          { ask: `Zum ersten Bruch gehört sein Zähler mal der andere Nenner: ${show(a)} · ${show(d)}`, want: L },
          { ask: `Zum zweiten Bruch genauso: ${show(c)} · ${show(b)}`, want: R },
          { ask: `${show(L)} gehört zum ersten, ${show(R)} zum zweiten. Welcher Bruch ist größer?`, want: verdict(L - R), options: [LEFT, RIGHT, EQUAL], tip: L < 0 && R < 0 ? 'Bei negativen Zahlen ist die größer, die näher an der Null liegt.' : 'Das größere Produkt zeigt auf den größeren Bruch.' },
        ],
        done.length,
      );
    },
    result(v) {
      const { a, b, c, d, L, R } = cross(v);
      return `${show(a)}/${show(b)} ${L > R ? 'ist größer als' : L < R ? 'ist kleiner als' : 'ist gleich'} ${show(c)}/${show(d)}`;
    },
    useOf(v) {
      const { b, d, L, R } = cross(v);
      return L === R ? 'Beide Brüche haben denselben Wert. Du darfst den einen durch den anderen ersetzen, nimm den mit den kleineren Zahlen.' : `Um wie viel? Teil den Unterschied der Produkte durch das Produkt der Nenner: ${show(Math.abs(L - R))} : ${show(b * d)}, das sind rund ${show(Math.round((1000 * Math.abs(L - R)) / (b * d)) / 10)} Prozentpunkte.`;
    },
  },
  {
    id: 'split',
    title: 'Mitte aufteilen',
    icon: '🪓',
    district: 'fr',
    price: 500,
    works: 'a·x² + b·x + c, wenn vor x² eine Zahl steht, die sich nicht ausklammern lässt',
    drawback: 'klappt nur, wenn die beiden Zahlen ganz sind',
    faster: 'Bei kleinen Zahlen siehst du das Paar oft sofort: malgenommen a·c, zusammengezählt b.',
    skills: ['fr.factor-leading', 'eq.pq'],
    form: '\\(a\\,x^2+b\\,x+c\\)',
    inputs: [
      { key: 'a', label: '\\(a\\) (Zahl vor x²)', example: '2' },
      { key: 'b', label: '\\(b\\) (Zahl vor x, mit Vorzeichen)', example: '7' },
      { key: 'c', label: '\\(c\\) (letzte Zahl, mit Vorzeichen)', example: '3' },
    ],
    problem(v) {
      const { a, b, c } = lead(v);
      if (!whole(a, b, c)) return 'Es braucht drei ganze Zahlen. Bei Brüchen nimm vorher alles mit dem Nenner mal.';
      if (a === 0) return 'Ohne x² gibt es hier nichts zu zerlegen.';
      if (c === 0) return 'Ohne letzte Zahl klammerst du einfach x aus.';
      const g = gcd(gcd(a, b), c);
      if (g > 1) return `Alle Zahlen sind durch ${g} teilbar. Klammere ${g} aus und gib ${polyText([a / g, b / g, c / g])} ein.`;
      if (a < 0) return `Klammere zuerst das Minus aus und gib ${polyText([-a, -b, -c])} ein.`;
      return a === 1 ? 'Vor x² steht keine Zahl. Nimm dafür „Mitte und Abstand“.' : undefined;
    },
    next(v, done) {
      const { a, b, c, m, P, D, d, up, lo, fits } = lead(v);
      const steps: SchemeStep[] = [
        { ask: `Produkt der zwei Zahlen: ${show(a)} · ${par(c)}`, want: P, tip: 'Erste mal letzte Zahl, mit Vorzeichen.' },
        { ask: `Ihre Summe ist ${show(b)}. Mitte der zwei Zahlen: ${show(b)} : 2`, want: m },
        { ask: `Abstand zum Quadrat: ${par(m)}² ${signed(-P)}`, want: D, tip: 'Mitte mal Mitte, minus das Produkt.' },
      ];
      if (D >= 0) steps.push({ ask: `Abstand: √${show(D)}`, want: d });
      if (fits) {
        const g = gcd(a, up);
        steps.push(
          { ask: `Größere Zahl: ${show(m)} + ${show(d)}`, want: up },
          { ask: `Kleinere Zahl: ${show(m)} − ${show(d)}`, want: lo },
          { ask: `Aufgeteilt: ${show(a)}x² ${up < 0 ? '−' : '+'} ${xs(Math.abs(up))} ${lo < 0 ? '−' : '+'} ${xs(Math.abs(lo))} ${signed(c)}. Welche Zahl steckt in ${show(a)} und in ${show(up)}? Nimm die größte`, want: g, tip: 'Das x kommt auch mit heraus.' },
          { ask: `Im ersten Paar bleibt die Klammer (${xs(a / g)} ${signed(up / g)}). Was klammerst du aus ${lo < 0 ? '−' : ''}${xs(Math.abs(lo))} ${signed(c)} aus, damit dieselbe Klammer übrig bleibt?`, want: (lo * g) / a, tip: `${show(lo)} : ${show(a / g)}` },
        );
      }
      return line(steps, done.length);
    },
    result(v) {
      const { a, D, up, lo, fits } = lead(v);
      if (D < 0) return 'Das Quadrat des Abstands ist negativ. Der Term lässt sich mit reellen Zahlen nicht zerlegen.';
      if (!fits) return 'Die zwei Zahlen sind nicht ganz. Mit ganzen Zahlen lässt sich der Term nicht zerlegen, nimm die pq-Formel.';
      const g = gcd(a, up);
      const [p, q, r, s] = [a / g, up / g, g, (lo * g) / a];
      return p === r && q === s ? `\\(${bracket(p, q)}^2\\)` : `\\(${bracket(r, s)}${bracket(p, q)}\\)`;
    },
    useOf(v) {
      const { a, D, up, lo, fits } = lead(v);
      if (D < 0) return 'Setzt du den Term gleich 0, gibt es keine reelle Lösung.';
      if (!fits) return undefined;
      return up === lo ? `Der Term wird nur bei x = ${show(-up / a)} gleich 0, dort berührt die Parabel die x-Achse.` : `Setz jede Klammer gleich 0: Die Lösungen sind x = ${show(-up / a)} und x = ${show(-lo / a)}. In einem Bruch kannst du jetzt gleiche Klammern kürzen.`;
    },
  },
  {
    id: 'mean',
    title: 'Mittelwert-Wippe',
    icon: '🪀',
    district: 'gr',
    price: 200,
    works: 'zwei bis zehn Werten, die nah beieinander liegen',
    drawback: 'bei weit gestreuten Werten bleiben die Abweichungen groß',
    faster: 'Streich zuerst Paare, die sich aufheben, zum Beispiel +3 und −3.',
    skills: ['gr.mean'],
    form: 'Die Werte und eine runde Zahl, die du als Mitte schätzt',
    inputs: [
      { key: 'w', label: 'Werte, mit Strichpunkt getrennt', example: '98; 103; 101; 106', text: true, letters: true },
      { key: 'm', label: 'geschätzte Mitte', example: '100' },
    ],
    problem(v) {
      const { ws, G } = mean(v);
      if (ws.some((w) => Number.isNaN(w))) return 'Schreib die Werte mit Strichpunkt dazwischen, zum Beispiel 20,1; 19,8; 20,3.';
      if (ws.length < 2 || ws.length > 10) return 'Es braucht zwei bis zehn Werte.';
      return Number.isNaN(G) ? 'Es fehlt die geschätzte Mitte.' : undefined;
    },
    next(v, done) {
      const { ws, G, dev, S, n, avg } = mean(v);
      return line(
        [
          ...ws.map((w, i): SchemeStep => ({ ask: `Abweichung von ${show(w)}: ${show(w)} − ${par(G)}`, want: dev[i]!, tip: 'Über der Mitte plus, darunter minus.' })),
          { ask: `Alle Abweichungen zusammen: ${dev.map((x, i) => (i ? signed(x) : show(x))).join(' ')}`, want: S },
          { ask: `Auf ${n} Werte verteilt: ${show(S)} : ${n}`, want: S / n },
          { ask: `Zur Mitte dazu: ${show(G)} ${signed(S / n)}`, want: avg },
        ],
        done.length,
      );
    },
    result: (v) => {
      const { avg, S, G } = mean(v);
      return `Der Mittelwert ist ${show(avg)}. ${S === 0 ? 'Deine Schätzung war genau richtig.' : `Deine Schätzung ${show(G)} lag ${S > 0 ? 'etwas zu tief' : 'etwas zu hoch'}.`}`;
    },
    useOf(v) {
      const { ws, n, avg } = mean(v);
      const off = Math.max(...ws.map((w) => Math.abs(w - avg)));
      const far = [...new Set(ws.filter((w) => Math.abs(w - avg) > off - 1e-9))];
      return `Mit dem Mittelwert rechnest du weiter, er ist dein bester Schätzwert. Mal Anzahl ergibt er die Summe aller Werte: ${show(avg)} · ${n} = ${show(ws.reduce((a, b) => a + b, 0))}. ${off < 1e-9 ? 'Alle Werte sind gleich.' : `Am weitesten daneben ${far.length > 1 ? 'liegen' : 'liegt'} ${far.map(show).join(' und ')}, dort würdest du zuerst nachmessen.`}`;
    },
  },
];

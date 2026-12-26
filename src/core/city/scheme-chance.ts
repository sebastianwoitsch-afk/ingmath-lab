/** Schemata „Erwartungswert-Tabelle“ und „Testrezept“ (p31). */
import { TABLE_N, TABLE_P, binomialCdf } from '../cas/prob/tables';
import { N, line, show, signed, type Raw, type Scheme, type SchemeStep } from './scheme-kit';

/* ---------- Erwartungswert ---------- */
const ROWS = [1, 2, 3, 4, 5] as const;
const has = (v: Raw, k: string): boolean => (v[k] ?? '').trim() !== '';
const dist = (v: Raw) => {
  const rows = ROWS.filter((i) => has(v, `x${i}`));
  const open = rows.filter((i) => !has(v, `p${i}`));
  const known = rows.filter((i) => has(v, `p${i}`)).reduce((s, i) => s + N(v, `p${i}`), 0);
  const r = rows.map((i) => ({ x: N(v, `x${i}`), p: has(v, `p${i}`) ? N(v, `p${i}`) : 1 - known }));
  const mu = r.reduce((s, { x, p }) => s + x * p, 0);
  const V = r.reduce((s, { x, p }) => s + (x - mu) ** 2 * p, 0);
  return { rows, open, known, r, mu, V, gap: open.length === 1 ? rows.indexOf(open[0]!) : -1 };
};

/* ---------- Test ---------- */
const SIDES = ['p ist größer geworden', 'p ist kleiner geworden', 'p hat sich verändert'] as const;
const test = (v: Raw) => {
  const [n, p, x] = [N(v, 'n'), N(v, 'p'), has(v, 'x') ? N(v, 'x') : undefined];
  const side = SIDES.indexOf(v.s as (typeof SIDES)[number]);
  const alpha = N(v, 'a') / 100;
  const F = binomialCdf(n, p);
  const tail = side === 2 ? alpha / 2 : alpha;
  /** Größtes k mit P(X ≤ k) ≤ α; −1: keins. */
  const low = side === 0 ? -1 : F.filter((f) => f <= tail + 1e-12).length - 1;
  /** Kleinstes m mit P(X ≤ m) ≥ 1 − α; abgelehnt wird ab m + 1. */
  const m = F.findIndex((f) => f >= 1 - tail - 1e-12);
  const high = side === 1 ? n + 1 : m + 1;
  return { n, p, x, side, alpha, tail, low, m, high, reject: x !== undefined && ((side !== 0 && x <= low) || (side !== 1 && x >= high)) };
};
const DROP = 'H₀ ablehnen';
const KEEP = 'H₀ beibehalten';

export const CHANCE: readonly Scheme[] = [
  {
    id: 'expect',
    title: 'Erwartungswert-Tabelle',
    icon: '🧮',
    district: 'st',
    price: 900,
    works: 'Verteilungen mit zwei bis fünf Werten',
    drawback: 'viele kleine Rechnungen',
    faster: 'Ist die Verteilung symmetrisch, liegt der Erwartungswert genau in der Mitte. Dann rechnest du gleich die Varianz.',
    skills: ['st.expectation', 'st.distribution'],
    form: 'Werte \\(x\\) mit ihren Wahrscheinlichkeiten \\(p\\). Eine Wahrscheinlichkeit darf fehlen.',
    inputs: ROWS.flatMap((i) => [
      { key: `x${i}`, label: `\\(x_${i}\\)`, example: ['0', '1', '2', '3', ''][i - 1]!, empty: '' },
      { key: `p${i}`, label: `\\(p_${i}\\)`, example: ['0,4', '0,1', '0,3', '0,2', ''][i - 1]!, empty: '' },
    ]),
    problem(v) {
      const { rows, open, known, r } = dist(v);
      if (ROWS.some((i) => has(v, `p${i}`) && !has(v, `x${i}`))) return 'Zu einer Wahrscheinlichkeit fehlt der Wert x.';
      if (rows.length < 2) return 'Trag mindestens zwei Werte ein.';
      if (new Set(r.map((t) => t.x)).size < r.length) return 'Ein Wert steht zweimal da. Fass ihn zu einer Zeile zusammen.';
      if (rows.some((i) => has(v, `p${i}`) && !(N(v, `p${i}`) >= 0 && N(v, `p${i}`) <= 1))) return 'Wahrscheinlichkeiten liegen zwischen 0 und 1. 30 % trägst du als 0,3 ein.';
      if (open.length > 1) return 'Es darf nur eine Wahrscheinlichkeit fehlen.';
      if (open.length ? known > 1 + 1e-9 : Math.abs(known - 1) > 1e-6) return `Alle Wahrscheinlichkeiten zusammen müssen 1 ergeben. Hier sind es ${show(known)}.`;
      return undefined;
    },
    next(v, done) {
      const { r, mu, V, gap, known } = dist(v);
      const steps: SchemeStep[] = [];
      if (gap >= 0) steps.push({ ask: `Fehlende Wahrscheinlichkeit bei x = ${show(r[gap]!.x)}: 1 − ${show(known)}`, want: 1 - known, tip: 'Zusammen ergeben alle genau 1.' });
      r.forEach(({ x, p }, i) => steps.push({ ask: `Spalte x · P: ${show(x)} · ${show(p)}`, want: x * p, ...(i ? {} : { tip: 'Jeder Wert zählt so viel, wie er wahrscheinlich ist.' }) }));
      steps.push({ ask: 'Summe dieser Spalte: der Erwartungswert μ', want: mu, tip: 'So viel kommt auf lange Sicht im Schnitt heraus.' });
      r.forEach(({ x, p }, i) => steps.push({ ask: `Spalte (x − μ)² · P: (${show(x)} ${signed(-mu)})² · ${show(p)}`, want: (x - mu) ** 2 * p, ...(i ? {} : { tip: 'Erst den Abstand zu μ, dann quadrieren, dann mal P.' }) }));
      steps.push({ ask: 'Summe dieser Spalte: die Varianz V(X)', want: V }, { ask: `Standardabweichung σ = √${show(V)}`, want: Math.sqrt(V) });
      return line(steps, done.length);
    },
    result(v) {
      const { mu, V } = dist(v);
      return `μ = ${show(mu)}, V(X) = ${show(V)}, σ ${Math.abs(Math.sqrt(V) * 1e4 - Math.round(Math.sqrt(V) * 1e4)) < 1e-6 ? '=' : '≈'} ${show(Math.sqrt(V))}`;
    },
  },
  {
    id: 'testplan',
    title: 'Testrezept',
    icon: '⚗️',
    district: 'st',
    price: 3600,
    works: 'Binomialtests mit der Tafel, links-, rechts- und zweiseitig',
    drawback: 'nur für n und p, die in der Tafel stehen',
    faster: 'Schreib dir nur zwei Dinge auf: die Seite des Verdachts und die Zahl 1 − α. Den Rest liest du in der Tafel ab.',
    skills: ['st.hypotheses', 'st.test-table'],
    form: '\\(H_0\\) mit \\(p_0\\), Stichprobe \\(n\\), Niveau \\(\\alpha\\) und dein Verdacht',
    inputs: [
      { key: 's', label: 'Verdacht (das willst du zeigen)', example: SIDES[0], options: SIDES },
      { key: 'p', label: '\\(p_0\\) (bisheriger Wert)', example: '0,4', options: TABLE_P.map(show) },
      { key: 'n', label: '\\(n\\) (Stichprobe)', example: '50', options: TABLE_N.map(show) },
      { key: 'a', label: '\\(\\alpha\\) in %', example: '5' },
      { key: 'x', label: 'Treffer in der Stichprobe (darf leer bleiben)', example: '27', empty: '' },
    ],
    problem(v) {
      const a = N(v, 'a');
      if (!(a > 0 && a < 50)) return 'α liegt zwischen 0 und 50 Prozent, üblich sind 5 oder 1.';
      const { x, n, side, low, high } = test(v);
      if (x !== undefined && (!Number.isInteger(x) || x < 0 || x > n)) return `Die Trefferzahl muss eine ganze Zahl von 0 bis ${n} sein.`;
      return (side === 1 && low < 0) || (side === 0 && high > n) || (side === 2 && low < 0 && high > n) ? 'Bei dieser kleinen Stichprobe und diesem α wird H₀ nie abgelehnt. Nimm ein größeres n.' : undefined;
    },
    next(v, done) {
      const { n, p, x, side, alpha, tail, low, m, high, reject } = test(v);
      const P = show(p);
      const H = [`p ≤ ${P}`, `p ≥ ${P}`, `p = ${P}`];
      const sides = ['bei vielen Treffern', 'bei wenigen Treffern', 'auf beiden Seiten'];
      const table = { n, p };
      const steps: SchemeStep[] = [
        { ask: 'Wie lautet die Nullhypothese H₀?', want: H[side]!, options: H, tip: 'H₀ ist das Gegenteil deines Verdachts. Das Gleichheitszeichen gehört immer zu H₀.' },
        { ask: `Wie viele Treffer erwartest du, wenn H₀ stimmt? μ = ${n} · ${P}`, want: n * p },
        { ask: 'Wo liegt der Ablehnungsbereich?', want: sides[side]!, options: sides, tip: 'Abgelehnt wird dort, wo der Verdacht hinzeigt.' },
      ];
      if (side === 2) steps.push({ ask: `Für jede Seite bleibt die Hälfte von α: ${show(alpha)} : 2`, want: tail });
      if (side !== 0 && low >= 0) steps.push({ ask: `Linke Seite: größtes k, bei dem F(k) höchstens ${show(tail)} ist`, want: low, table, tip: 'Geh in der Tafel von oben nach unten und bleib vor der ersten zu großen Zahl stehen.' });
      if (side !== 1 && high <= n) steps.push({ ask: `Rechte Seite: 1 − ${show(tail)}`, want: 1 - tail }, { ask: `Kleinstes k, bei dem F(k) mindestens ${show(1 - tail)} ist`, want: m, table, tip: 'P(X ≥ k) = 1 − F(k − 1). Darum suchst du die Gegenwahrscheinlichkeit.' }, { ask: `Bis ${m} wird H₀ noch beibehalten. Abgelehnt wird ab …`, want: high, tip: 'Genau ein Treffer mehr.' });
      if (x !== undefined) steps.push({ ask: `Es gab ${show(x)} Treffer. Was folgt?`, want: reject ? DROP : KEEP, options: [DROP, KEEP] });
      return line(steps, done.length);
    },
    result(v) {
      const { n, x, side, low, high, reject, alpha } = test(v);
      const area = [side !== 0 && low >= 0 && `höchstens ${low}`, side !== 1 && high <= n && `mindestens ${high}`].filter(Boolean).join(' oder ');
      const end = x === undefined ? '' : reject ? ` Mit ${x} Treffern wird H₀ abgelehnt. Der Verdacht ist auf dem Niveau ${show(alpha * 100)} % bestätigt.` : ` Mit ${x} Treffern bleibt H₀ bestehen. Das beweist H₀ nicht, der Verdacht ist nur nicht belegt.`;
      return `H₀ ablehnen bei ${area} Treffern.${end}`;
    },
  },
];

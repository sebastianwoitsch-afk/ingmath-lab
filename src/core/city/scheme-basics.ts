/** Schemata für das Grundrechnen (p31): Dreisatz, Einheiten, Primfaktoren, Rechenreihenfolge. */
import { N, gcd, lcm, line, par, primes, show, sup, tex, whole, type Raw, type Scheme, type SchemeStep } from './scheme-kit';

const MORE = 'größer';
const LESS = 'kleiner';
const DIRECT = 'je mehr, desto mehr';
const INVERSE = 'je mehr, desto weniger';

/* ---------- Einheiten ---------- */
interface Unit {
  readonly kind: string;
  /** Zehnerstufen einer einfachen Länge oder Menge gegenüber der Grundeinheit. */
  readonly e?: number;
  /** 2 bei Flächen, 3 bei Volumen. */
  readonly dim?: 2 | 3;
  /** Sekunden. */
  readonly s?: number;
}
const metric = (kind: string, names: readonly (readonly [string, number])[], dim?: 2 | 3): [string, Unit][] => names.map(([n, e]) => [n, { kind, e, ...(dim ? { dim } : {}) }]);
const LENGTHS = [['km', 3], ['m', 0], ['dm', -1], ['cm', -2], ['mm', -3], ['µm', -6], ['nm', -9]] as const;
const UNITS = new Map<string, Unit>([
  ...metric('Länge', LENGTHS),
  ...metric('Fläche', LENGTHS.slice(0, 5).map(([n, e]) => [`${n}²`, e] as const), 2),
  ...metric('Volumen', LENGTHS.slice(1, 5).map(([n, e]) => [`${n}³`, e] as const), 3),
  // 1 l = 1 dm³: als Volumenstufe gerechnet, ml = cm³
  ...metric('Hohlmaß', [['hl', 2], ['l', 0], ['dl', -1], ['cl', -2], ['ml', -3]]),
  ...metric('Masse', [['t', 6], ['kg', 3], ['g', 0], ['mg', -3], ['µg', -6]]),
  ...([['d', 86400], ['h', 3600], ['min', 60], ['s', 1]] as const).map(([n, s]): [string, Unit] => [n, { kind: 'Zeit', s }]),
  ...metric('Vorsatz', [['Giga (G)', 9], ['Mega (M)', 6], ['Kilo (k)', 3], ['ohne Vorsatz', 0], ['Milli (m)', -3], ['Mikro (µ)', -6], ['Nano (n)', -9]]),
  ['km/h', { kind: 'Geschwindigkeit', s: 1 }],
  ['m/s', { kind: 'Geschwindigkeit', s: 3.6 }],
]);
const units = (v: Raw) => {
  const [a, b] = [UNITS.get(v.from ?? ''), UNITS.get(v.to ?? '')];
  const x = N(v, 'x');
  if (!a || !b) return undefined;
  if (a.e !== undefined && b.e !== undefined) {
    const stages = Math.abs(a.e - b.e);
    const dim = a.dim ?? 1;
    const up = a.e > b.e;
    const exp = stages * dim * (up ? 1 : -1);
    return { a, b, x, stages, dim, up, exp, factor: 10 ** Math.abs(exp), y: exp >= 0 ? x * 10 ** exp : x / 10 ** -exp };
  }
  const up = a.s! > b.s!;
  const factor = up ? a.s! / b.s! : b.s! / a.s!;
  return { a, b, x, stages: 0, dim: 1, up, exp: undefined, factor, y: up ? x * factor : x / factor };
};
/** Lässt sich der Wert mit vier Nachkommastellen genau hinschreiben? */
const writable = (y: number): boolean => Math.abs(y) < 1e12 && (y === 0 || Math.abs(Math.round(y * 1e4) / 1e4 - y) <= 1e-9 * Math.abs(y));

/* ---------- Rechenreihenfolge ---------- */
type Token = number | '+' | '-' | '*' | ':' | '^' | '(' | ')';
const SUPS = '⁰¹²³⁴⁵⁶⁷⁸⁹';

/** Aufgabe in Zahlen und Zeichen zerlegen; Text = Grund, warum es nicht geht. */
export function readTask(text: string): Token[] | string {
  const src = text.replace(/\s/g, '').replace(/[−–]/g, '-').replace(/[·×x]/g, '*').replace(/[/÷]/g, ':').replace(/\[/g, '(').replace(/\]/g, ')').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (m) => `^${[...m].map((c) => SUPS.indexOf(c)).join('')}`);
  if (!src) return 'Trag eine Aufgabe ein, zum Beispiel 31 − 5 · (1 + 2)².';
  const out: Token[] = [];
  const before = (): Token | undefined => out.at(-1);
  const closes = (t: Token | undefined) => typeof t === 'number' || t === ')';
  for (let i = 0; i < src.length; ) {
    const num = /^\d+(?:[.,]\d+)?/.exec(src.slice(i));
    if (num) {
      if (before() === ')') out.push('*');
      out.push(Number(num[0].replace(',', '.')));
      i += num[0].length;
      continue;
    }
    const c = src[i]!;
    if (!'+-*:^()'.includes(c)) return `„${c}“ kennt das Schema nicht. Es rechnet mit Zahlen, + − · : hoch und runden Klammern.`;
    if (c === '-' && !closes(before())) {
      // Vorzeichen: gehört zur Zahl, vor einer Klammer oder Potenz heißt es −1 mal
      const next = /^-(\d+(?:[.,]\d+)?)(\^?)/.exec(src.slice(i));
      if (next && !next[2]) {
        out.push(-Number(next[1]!.replace(',', '.')));
        i += next[0].length;
        continue;
      }
      if (before() === ':' || before() === '*' || before() === '^') return 'Setz die negative Zahl nach dem Rechenzeichen in Klammern.';
      if (!next && src[i + 1] !== '(') return 'Nach dem Minus fehlt eine Zahl.';
      out.push(-1, '*');
      i++;
      continue;
    }
    if (c === '(' && closes(before())) out.push('*');
    if ('+-*:^)'.includes(c) && !closes(before())) return 'Zwischen zwei Rechenzeichen fehlt eine Zahl.';
    out.push(c as Token);
    i++;
  }
  if (!closes(before())) return 'Am Ende fehlt eine Zahl.';
  let depth = 0;
  for (const t of out) if ((depth += t === '(' ? 1 : t === ')' ? -1 : 0) < 0) return 'Eine Klammer geht zu, die nie aufging.';
  if (depth) return 'Eine Klammer ist noch offen.';
  if (out.some((t, i) => t === '^' && out[i + 2] === '^')) return 'Hochzahlen von Hochzahlen rechnet dieses Schema nicht.';
  return tidyBrackets(out);
}
/** (5) → 5 */
function tidyBrackets(ts: readonly Token[]): Token[] {
  const i = ts.findIndex((t, k) => t === '(' && typeof ts[k + 1] === 'number' && ts[k + 2] === ')');
  return i < 0 ? [...ts] : tidyBrackets([...ts.slice(0, i), ts[i + 1]!, ...ts.slice(i + 3)]);
}
const SIGN: Record<string, string> = { '+': '+', '-': '−', '*': '·', ':': ':' };
const part = (a: number, o: Token, b: number, inner = false): string => (o === '^' ? `${par(a)}${Number.isInteger(b) ? sup(b) : ` hoch ${show(b)}`}` : `${inner ? par(a) : show(a)} ${SIGN[o as string]} ${par(b)}`);
const taskText = (ts: readonly Token[]): string => {
  let s = '';
  ts.forEach((t, i) => {
    if (typeof t === 'number') {
      if (ts[i - 1] === '^') s += Number.isInteger(t) ? sup(t) : `^${show(t)}`;
      else s += ts[i + 1] === '^' || (ts[i - 1] !== undefined && ts[i - 1] !== '(') ? par(t) : show(t);
    } else if (t === '(' || t === ')') s += t;
    else if (t !== '^') s += ` ${SIGN[t]} `;
  });
  return s;
};
const apply = (a: number, o: Token, b: number): number => {
  const y = o === '+' ? a + b : o === '-' ? a - b : o === '*' ? a * b : o === ':' ? a / b : a ** b;
  return Math.round(y * 1e10) / 1e10;
};
/** Stelle des Rechenzeichens, das als Nächstes dran ist. */
function nextOp(ts: readonly Token[]): number {
  const end = ts.indexOf(')');
  const from = end < 0 ? 0 : ts.lastIndexOf('(', end) + 1;
  const to = end < 0 ? ts.length : end;
  for (const level of [['^'], ['*', ':'], ['+', '-']]) for (let i = from; i < to; i++) if (level.includes(ts[i] as string)) return i;
  return -1;
}
const reduce = (ts: readonly Token[], i: number): Token[] => tidyBrackets([...ts.slice(0, i - 1), apply(ts[i - 1] as number, ts[i]!, ts[i + 1] as number), ...ts.slice(i + 2)]);
export function valueOf(ts: readonly Token[]): number {
  let t = [...ts];
  for (let i = nextOp(t); i >= 0; i = nextOp(t)) t = reduce(t, i);
  return t[0] as number;
}
/** Alle Zeilen von der Aufgabe bis zum Ergebnis. */
function lines(ts: readonly Token[]): { ts: Token[]; op: number }[] {
  const out: { ts: Token[]; op: number }[] = [];
  let t = [...ts];
  for (let i = nextOp(t); i >= 0; i = nextOp(t)) {
    out.push({ ts: t, op: i });
    t = reduce(t, i);
  }
  return out;
}
const KIND = (ts: readonly Token[], i: number): string => (ts.includes(')') ? 'Die innerste Klammer kommt zuerst.' : ts[i] === '^' ? 'Potenzen kommen vor Punkt und Strich.' : ts[i] === '*' || ts[i] === ':' ? 'Punkt vor Strich, bei mehreren von links nach rechts.' : 'Nur noch Plus und Minus: von links nach rechts.');
/** Verlockende, aber falsche Stellen: Zahl Zeichen Zahl, deren Ergebnis die Aufgabe verändern würde. */
function traps(ts: readonly Token[], op: number): string[] {
  const right = valueOf(ts);
  return ts.flatMap((t, i) => {
    if (i === op || typeof t === 'number' || t === '(' || t === ')' || typeof ts[i - 1] !== 'number' || typeof ts[i + 1] !== 'number') return [];
    const y = apply(ts[i - 1] as number, t, ts[i + 1] as number);
    return Number.isFinite(y) && Math.abs(valueOf(reduce(ts, i)) - right) > 1e-9 ? [part(ts[i - 1] as number, t, ts[i + 1] as number)] : [];
  });
}

export const BASICS: readonly Scheme[] = [
  {
    id: 'triple',
    title: 'Dreisatz-Tafel',
    icon: '⚖️',
    district: 'gr',
    price: 200,
    works: 'Aufgaben, in denen zwei Größen gleichmäßig zusammenhängen',
    drawback: 'nicht bei Grundgebühren oder anderen festen Anteilen',
    faster: 'Oft geht es ohne die 1: Von 4 kg auf 12 kg ist mal 3, also auch der Preis mal 3.',
    skills: ['gr.rule-of-three', 'fr.word-fractions'],
    form: 'Ein bekanntes Paar und die Menge, zu der etwas gesucht ist',
    inputs: [
      { key: 'r', label: 'Wie hängen die Größen zusammen?', example: DIRECT, options: [DIRECT, INVERSE] },
      { key: 'a', label: 'bekannte Menge (z. B. kg, Maschinen)', example: '6' },
      { key: 'b', label: 'dazu gehört (z. B. €, Stunden)', example: '15' },
      { key: 'c', label: 'gesucht für diese Menge', example: '4' },
    ],
    problem: (v) => (!(N(v, 'a') > 0) || !(N(v, 'c') > 0) || !(N(v, 'b') > 0) ? 'Alle drei Zahlen müssen größer als 0 sein.' : N(v, 'a') === N(v, 'c') ? 'Beide Mengen sind gleich, also auch die Werte dazu.' : undefined),
    next(v, done) {
      const [a, b, c] = [N(v, 'a'), N(v, 'b'), N(v, 'c')];
      const direct = v.r === DIRECT;
      const one = direct ? b / a : b * a;
      return line(
        [
          { ask: `Die Menge geht von ${show(a)} auf ${show(c)}. Muss das Ergebnis größer oder kleiner als ${show(b)} werden?`, want: c > a === direct ? MORE : LESS, options: [MORE, LESS], tip: direct ? 'Mehr Menge heißt mehr, weniger Menge heißt weniger.' : 'Mehr Maschinen heißt weniger Zeit, weniger Maschinen heißt mehr Zeit.' },
          { ask: `Auf 1 rechnen: ${show(b)} ${direct ? ':' : '·'} ${show(a)}`, want: one, tip: direct ? 'Für 1 ist es nur ein Teil davon, also teilen.' : 'Eine allein muss die ganze Arbeit machen, also malnehmen.' },
          { ask: `Auf ${show(c)} rechnen: ${show(one)} ${direct ? '·' : ':'} ${show(c)}`, want: direct ? one * c : one / c },
        ],
        done.length,
      );
    },
    result(v) {
      const [a, b, c] = [N(v, 'a'), N(v, 'b'), N(v, 'c')];
      const y = v.r === DIRECT ? (b * c) / a : (b * a) / c;
      return `Zu ${show(c)} gehört ${show(y)}. Das ist wie erwartet ${y > b ? MORE : LESS} als ${show(b)}.`;
    },
  },
  {
    id: 'stairs',
    title: 'Einheiten-Treppe',
    icon: '📐',
    district: 'gr',
    price: 300,
    works: 'Länge, Fläche, Volumen, Masse, Zeit, Geschwindigkeit und Vorsätzen',
    drawback: 'zusammengesetzte Einheiten wie N/mm² gehen nur Schritt für Schritt',
    faster: 'Verschieb gleich das Komma: von m zu mm drei Stellen nach rechts, bei m² zu mm² sechs.',
    skills: ['gr.units', 'gr.powers-of-ten'],
    form: 'Eine Zahl mit ihrer Einheit und die Zieleinheit',
    inputs: [
      { key: 'x', label: 'Zahl', example: '7,6' },
      { key: 'from', label: 'Einheit', example: 'm²', options: [...UNITS.keys()] },
      { key: 'to', label: 'Zieleinheit', example: 'dm²', options: [...UNITS.keys()] },
    ],
    problem(v) {
      const u = units(v);
      if (!u) return 'Wähl beide Einheiten aus der Liste.';
      if (u.a.kind !== u.b.kind) return `${v.from} und ${v.to} messen Verschiedenes (${u.a.kind} und ${u.b.kind}).${[u.a.kind, u.b.kind].sort().join() === 'Hohlmaß,Volumen' ? ' Nutz 1 l = 1 dm³ und 1 ml = 1 cm³.' : ''}`;
      return v.from === v.to ? 'Das ist schon die Zieleinheit.' : undefined;
    },
    next(v, done) {
      const u = units(v)!;
      const { x, y, up, stages, dim, exp, factor } = u;
      const steps: SchemeStep[] = [{ ask: `Von ${v.from} nach ${v.to}: Wird die Zahl größer oder kleiner?`, want: up ? MORE : LESS, options: [MORE, LESS], tip: 'Kleine Einheit heißt große Zahl: Von einem Meter gehen viele Millimeter weg.' }];
      if (exp === undefined) {
        steps.push({ ask: u.a.kind === 'Zeit' ? `Wie viele ${up ? v.to : v.from} stecken in 1 ${up ? v.from : v.to}?` : 'Umrechnungszahl zwischen m/s und km/h', want: factor, tip: u.a.kind === 'Zeit' ? '1 d = 24 h, 1 h = 60 min, 1 min = 60 s. Mehrere Stufen nimmst du mal.' : 'In einer Stunde sind es 3600 Sekunden, 1 km sind 1000 m: 3600 : 1000.' });
      } else {
        const name = (s: string) => s.replace(/[²³]/, '');
        steps.push({ ask: `Wie viele Zehnerstufen liegen zwischen ${name(v.from!)} und ${name(v.to!)}?`, want: stages, tip: u.a.kind === 'Masse' ? 'Von t zu kg, von kg zu g und von g zu mg sind es je 3.' : u.a.kind === 'Vorsatz' ? 'Von Vorsatz zu Vorsatz sind es hier immer 3.' : u.a.kind === 'Hohlmaß' ? 'hl, (10 l), l, dl, cl, ml: jeder Schritt ist eine Stufe.' : 'km bis m sind 3, dann m, dm, cm, mm je eine. Bis µm und nm sind es jeweils 3 weitere.' });
        if (dim > 1) steps.push({ ask: `${dim === 2 ? 'Bei Flächen zählt jede Stufe doppelt' : 'Bei Volumen zählt jede Stufe dreifach'}: ${dim} · ${stages}`, want: dim * stages });
        if (dim * stages <= 6) steps.push({ ask: `Umrechnungszahl: 1 mit ${dim * stages} ${dim * stages === 1 ? 'Null' : 'Nullen'}`, want: factor });
      }
      if (exp === undefined || (writable(y) && writable(x))) steps.push({ ask: `${show(x)} ${up ? '·' : ':'} ${factor > 1e6 ? `10${sup(Math.abs(exp!))}` : show(factor)}`, want: y, tip: exp === undefined ? (up ? 'Kleinere Einheit, also malnehmen.' : 'Größere Einheit, also teilen.') : `Komma ${dim * stages} ${dim * stages === 1 ? 'Stelle' : 'Stellen'} nach ${up ? 'rechts' : 'links'}.` });
      else steps.push({ ask: `Die Zahl wird sehr ${up ? 'groß' : 'klein'}, also bleibt die Zehnerpotenz stehen: mal 10 hoch …`, want: exp, tip: up ? 'Malnehmen gibt eine positive Hochzahl.' : 'Teilen gibt eine negative Hochzahl.' });
      return line(steps, done.length);
    },
    result(v) {
      const { x, y, exp } = units(v)!;
      const t = v.to === 'ohne Vorsatz' ? '' : ` ${v.to}`;
      const f = v.from === 'ohne Vorsatz' ? '' : ` ${v.from}`;
      return writable(y) && writable(x) ? `${show(x)}${f} = ${show(y)}${t}` : exp === undefined ? `${show(x)}${f} ≈ ${show(y)}${t}` : `${show(x)}${f} = ${show(x)} · 10${exp < 0 ? '⁻' : ''}${sup(Math.abs(exp))}${t}`;
    },
  },
  {
    id: 'factors',
    title: 'Primfaktor-Tabelle',
    icon: '🗂️',
    district: 'gr',
    price: 200,
    works: 'ggT und kgV von zwei Zahlen',
    drawback: 'dauert bei großen Zahlen mit großen Primfaktoren',
    faster: 'Kennst du den ggT schon, bekommst du das kgV gratis: Zahl mal Zahl, geteilt durch den ggT.',
    skills: ['gr.divisors'],
    form: 'Zwei ganze Zahlen \\(a\\) und \\(b\\)',
    inputs: [
      { key: 'a', label: '\\(a\\)', example: '28' },
      { key: 'b', label: '\\(b\\)', example: '32' },
    ],
    problem: (v) => (!whole(N(v, 'a'), N(v, 'b')) || Math.min(N(v, 'a'), N(v, 'b')) < 2 || Math.max(N(v, 'a'), N(v, 'b')) > 9999 ? 'Es braucht zwei ganze Zahlen von 2 bis 9999.' : undefined),
    next(v, done) {
      const [a, b] = [N(v, 'a'), N(v, 'b')];
      const steps: SchemeStep[] = [];
      for (const x of [a, b]) {
        let k = x;
        for (const p of primes(x)) {
          steps.push({ ask: k === x ? `Kleinster Primteiler von ${x}` : `Bleibt ${k}. Kleinster Primteiler davon`, want: p, tip: 'Der Reihe nach probieren: 2, 3, 5, 7, 11, …' });
          k /= p;
        }
      }
      const count = (x: number, p: number) => primes(x).filter((q) => q === p).length;
      const table = [...new Set([...primes(a), ...primes(b)])].sort((p, q) => p - q);
      steps.push({ ask: `${a} = ${primes(a).join(' · ')} und ${b} = ${primes(b).join(' · ')}. Nimm nur die gemeinsamen Faktoren mal: ggT`, want: gcd(a, b), tip: 'Jeder Faktor zählt so oft, wie er in beiden Zahlen vorkommt. Gibt es keinen, ist es die 1.' });
      steps.push({ ask: `Jetzt jeden Faktor so oft, wie er höchstens vorkommt (${table.map((p) => `${p}: ${count(a, p)}-mal und ${count(b, p)}-mal`).join(', ')}). Alles mal: kgV`, want: lcm(a, b), tip: 'Bei 2-mal und 5-mal nimmst du den Faktor 5-mal.' });
      steps.push({ ask: `Probe: ${gcd(a, b)} · ${lcm(a, b)} muss ${a} · ${b} ergeben`, want: a * b });
      return line(steps, done.length);
    },
    result: (v) => `ggT = ${gcd(N(v, 'a'), N(v, 'b'))} und kgV = ${lcm(N(v, 'a'), N(v, 'b'))}`,
  },
  {
    id: 'order',
    title: 'Rechenbaum',
    icon: '🌿',
    district: 'gr',
    price: 100,
    works: 'jeder Aufgabe mit Zahlen, Klammern, Potenzen, Punkt und Strich',
    drawback: 'jede Rechnung bekommt eine eigene Zeile',
    faster: 'Rechnungen, die sich nicht in die Quere kommen, schaffst du in einer Zeile: Bei 2 · 3 + 4 · 5 gleich 6 + 20.',
    skills: ['gr.order'],
    form: 'Eine Aufgabe nur mit Zahlen. Bruchstriche schreibst du als Klammer geteilt durch Klammer.',
    inputs: [{ key: 't', label: 'Aufgabe', example: '31 − 5 · (1 + 2)²', text: true, letters: true }],
    problem(v) {
      const ts = readTask(v.t ?? '');
      if (typeof ts === 'string') return ts;
      if (ts.length < 3) return 'Hier gibt es nichts zu rechnen.';
      if (ts.length > 40) return 'Die Aufgabe ist zu lang für das Schema.';
      for (const l of lines(ts)) {
        const [a, o, b] = [l.ts[l.op - 1] as number, l.ts[l.op], l.ts[l.op + 1] as number];
        if (o === ':' && b === 0) return `Unterwegs steht ${part(a, ':', b)} da. Durch 0 kann man nicht teilen.`;
        const y = apply(a, o!, b);
        if (!Number.isFinite(y) || Math.abs(y) > 1e9) return 'Die Zahlen werden zu groß oder sind nicht definiert.';
      }
      return undefined;
    },
    next(v, done) {
      const steps = lines(readTask(v.t!) as Token[]).flatMap(({ ts, op }): SchemeStep[] => {
        const [a, o, b] = [ts[op - 1] as number, ts[op]!, ts[op + 1] as number];
        const calc = part(a, o, b);
        const wrong = [...new Set(traps(ts, op))].filter((t) => t !== calc).slice(0, 3);
        return [...(wrong.length ? [{ ask: `${taskText(ts)}: Was rechnest du zuerst?`, want: calc, options: [calc, ...wrong].sort(), tip: 'Klammer, dann hoch, dann Punkt, dann Strich.' }] : []), { ask: `${wrong.length ? '' : `${taskText(ts)}: `}${calc}`, want: apply(a, o, b), tip: KIND(ts, op) }];
      });
      return line(steps, done.length);
    },
    result: (v) => {
      const y = valueOf(readTask(v.t!) as Token[]);
      return `Ergebnis: \\(${tex(y)}\\)`;
    },
  },
];

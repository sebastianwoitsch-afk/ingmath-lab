/** Rechenschemata: gemeinsame Typen und Rechenhelfer. */
export type Raw = Readonly<Record<string, string>>;

export interface SchemeInput {
  readonly key: string;
  /** Beschriftung, Formeln in \( … \). */
  readonly label: string;
  readonly example: string;
  /** Text statt Zahl (Ziffernfolge, + oder −). */
  readonly text?: boolean;
  /** Darf leer bleiben und gilt dann als dieser Wert. */
  readonly empty?: string;
  /** Auswahlliste statt Eingabe. */
  readonly options?: readonly string[];
  /** Buchstaben: Groß und klein bedeuten Verschiedenes, die Tastatur soll nicht umschalten. */
  readonly letters?: boolean;
}

export interface SchemeStep {
  readonly ask: string;
  /** Erwarteter Wert; fehlt er, zählt jede Zahl (die App kennt die Funktion nicht). */
  readonly want?: number | string;
  readonly tip?: string;
  /** Erlaubte Abweichung, wenn es genauer sein muss als üblich (Tafelwerte). */
  readonly tol?: number;
  /** Für diesen Schritt die Φ-Tafel oder die Binomialtafel zu n und p anbieten. */
  readonly table?: 'phi' | { readonly n: number; readonly p: number };
  /** Antworten zum Antippen; `want` ist eine davon. */
  readonly options?: readonly string[];
}

export interface Scheme {
  readonly id: string;
  readonly title: string;
  readonly icon: string;
  readonly district: string;
  /** 0 = geschenkt. */
  readonly price: number;
  readonly works: string;
  readonly drawback: string;
  readonly faster: string;
  /** Skills, deren Aufgaben das Schema lösen hilft. */
  readonly skills: readonly string[];
  /** Form, die in die Felder gehört. */
  readonly form: string;
  readonly inputs: readonly SchemeInput[];
  /** Grund, warum es mit diesen Zahlen nicht geht. */
  problem?(v: Raw): string | undefined;
  /** Nächster Schritt oder `undefined`, wenn alles gerechnet ist. */
  next(v: Raw, done: readonly string[]): SchemeStep | undefined;
  result(v: Raw, done: readonly string[]): string;
  /** Was das Ergebnis bringt und wie man damit weiterrechnet. */
  useOf?(v: Raw): string | undefined;
}

/** „3/4“, „−2,5“, „12“ → Zahl. */
export function parseNumber(s: string): number | undefined {
  const t = s.trim().replace(/\s/g, '').replace(/[−–]/g, '-').replace(',', '.');
  const m = /^(-?\d+(?:\.\d+)?)(?:\/(-?\d+(?:\.\d+)?))?$/.exec(t);
  if (!m) return undefined;
  const d = m[2] === undefined ? 1 : Number(m[2]);
  return d === 0 ? undefined : Number(m[1]) / d;
}

/** Ganze Zahlen exakt, alles andere auf zwei geltende Nachkommastellen; sehr kleine Werte entsprechend genauer. */
export function stepOk(want: number | string | undefined, answer: string, tol?: number): boolean {
  if (typeof want === 'string') return answer.trim().replace(/\s/g, '').replace(/[−–]/g, '-').toUpperCase() === want.replace(/[−–]/g, '-').toUpperCase();
  const n = parseNumber(answer);
  if (n === undefined) return false;
  if (want === undefined) return true;
  const size = Math.abs(want);
  if (Number.isInteger(want)) return Math.abs(n - want) < 1e-9;
  return Math.abs(n - want) <= (tol ?? (size < 0.1 ? Math.max(0.00006, 0.051 * size) : 0.0051 * Math.max(1, Math.min(10, size))));
}

/** Antwort auf einen Schritt: Auswahl wörtlich, sonst nachgerechnet. */
export const answerOk = (step: SchemeStep, answer: string): boolean => (step.options ? answer === step.want : stepOk(step.want, answer, step.tol));

export const N = (v: Raw, k: string): number => parseNumber(v[k] ?? '') ?? NaN;
export const show = (x: number): string => {
  const r = Math.round(x * 1e4) / 1e4;
  return (Object.is(r, -0) ? 0 : r).toLocaleString('de-DE', { maximumFractionDigits: 4, useGrouping: false }).replace('-', '−');
};
export const signed = (x: number): string => (x < 0 ? `− ${show(-x)}` : `+ ${show(x)}`);
export const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
export const whole = (...xs: number[]): boolean => xs.every((x) => Number.isInteger(x));
/** Feste Schrittfolge. */
export const line = (steps: readonly SchemeStep[], i: number): SchemeStep | undefined => steps[i];

/** Primfaktoren der Reihe nach. */
export const primes = (n: number): number[] => {
  const out: number[] = [];
  let k = Math.abs(n);
  for (let p = 2; k > 1; p++) while (k % p === 0) {
    out.push(p);
    k /= p;
  }
  return out;
};

export const lcm = (a: number, b: number): number => Math.abs(a * b) / gcd(a, b);
export const choose = (n: number, k: number): number => {
  let r = 1;
  for (let i = 1; i <= Math.min(k, n - k); i++) r = (r * (n - i + 1)) / i;
  return k < 0 || k > n ? 0 : Math.round(r);
};
/** Negative Zahl in Klammern. */
export const par = (x: number): string => (x < 0 ? `(${show(x)})` : show(x));
/** Kleine Hochzahl als Text: 3 → ³. */
export const sup = (n: number): string => [...String(n)].map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(c)] ?? '⁻').join('');

/** Zahl als gekürzter Bruch, falls sie einer mit Nenner bis 100 000 ist. */
export function asFraction(x: number): readonly [number, number] | undefined {
  if (!Number.isFinite(x)) return undefined;
  // Kettenbruch: findet den einfachsten passenden Bruch
  let [p0, q0, p1, q1] = [1, 0, Math.floor(x), 1];
  let r = x - Math.floor(x);
  for (let i = 0; i < 20; i++) {
    if (Math.abs(p1 / q1 - x) <= 1e-12 * Math.max(1, Math.abs(x))) return [p1, q1];
    if (r === 0) return undefined;
    const a = Math.floor(1 / r);
    r = 1 / r - a;
    [p0, q0, p1, q1] = [p1, q1, a * p1 + p0, a * q1 + q0];
    if (q1 > 100_000) return undefined;
  }
  return undefined;
}
/** Exakt als Bruch, sonst als gerundete Kommazahl (LaTeX ohne Klammern außen). */
export const tex = (x: number): string => {
  const f = asFraction(x);
  if (!f) return show(x).replace(',', '{,}').replace('−', '-');
  const [n, d] = f;
  return d === 1 ? String(n) : `${n < 0 ? '-' : ''}\\frac{${Math.abs(n)}}{${d}}`;
};
/** Vorzeichen und Betrag, für das Anhängen an einen Term. */
export const plusTex = (x: number): string => (x < 0 ? `-${tex(-x)}` : `+${tex(x)}`);

/** Vorzahlen von der höchsten Potenz an → Polynom in x. */
export const polyTex = (c: readonly number[]): string => {
  const parts = c.flatMap((k, i) => {
    if (k === 0) return [];
    const e = c.length - 1 - i;
    const name = e === 0 ? '' : e === 1 ? 'x' : `x^${e}`;
    return [`${k < 0 ? '-' : '+'}${Math.abs(k) === 1 && name ? '' : tex(Math.abs(k))}${name}`];
  });
  return parts.join('').replace(/^\+/, '') || '0';
};

/** Polynom als Text: [1, −4, 4] → „x² − 4x + 4“. */
export const polyText = (c: readonly number[], x = 'x'): string => {
  const parts = c.flatMap((k, i) => {
    if (Math.abs(k) < 1e-12) return [];
    const e = c.length - 1 - i;
    const name = e === 0 ? '' : e === 1 ? x : `${x}${sup(e)}`;
    return [`${k < 0 ? '− ' : '+ '}${Math.abs(k) === 1 && name ? '' : show(Math.abs(k))}${name}`];
  });
  return parts.join(' ').replace(/^\+ /, '').replace(/^− /, '−') || '0';
};
/** Lösung als LaTeX: exakter Bruch oder gerundet. */
export const near = (x: number): string => (asFraction(x) && asFraction(x)![1] <= 10_000 ? tex(x) : `\\approx ${show(x).replace(',', '{,}').replace('−', '-')}`);

/** Lösungsschritte für A·x² + B·x + C = 0, auch wenn A = 0 ist. */
export function solveSteps(A: number, B: number, C: number): { steps: SchemeStep[]; xs: number[] } {
  if (A === 0) return B === 0 ? { steps: [], xs: [] } : { steps: [{ ask: `${polyText([B, C])} = 0, also x = …`, want: -C / B, tip: 'Erst die Zahl ohne x hinüber, dann teilen.' }], xs: [-C / B] };
  const D = B * B - 4 * A * C;
  const w = Math.sqrt(D);
  const steps: SchemeStep[] = [{ ask: `${polyText([A, B, C])} = 0 mit der abc-Formel. Unter der Wurzel: ${par(B)}² − 4 · ${par(A)} · ${par(C)}`, want: D }];
  if (D < 0) return { steps, xs: [] };
  steps.push({ ask: `√${show(D)}`, want: w }, { ask: `${D > 0 ? 'Erste Lösung' : 'Lösung'}: (${show(-B)} + ${show(w)}) : ${par(2 * A)}`, want: (-B + w) / (2 * A) });
  if (D > 0) steps.push({ ask: `Zweite Lösung: (${show(-B)} − ${show(w)}) : ${par(2 * A)}`, want: (-B - w) / (2 * A) });
  return { steps, xs: D > 0 ? [(-B + w) / (2 * A), (-B - w) / (2 * A)] : [-B / (2 * A)] };
}

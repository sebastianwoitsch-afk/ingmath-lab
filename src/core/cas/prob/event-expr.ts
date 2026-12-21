/**
 * Ereignis-Ausdrücke in P(…): A, \overline{A}, A\cap B, A\cup B, B\mid A.
 * Parser und W-Raum teilen sich die kanonische Schreibweise, damit
 * „P(B\cap A)“ und „P(A\cap B)“ dieselbe gebundene Größe sind.
 */
import type { Rational } from '../../math/types';

export type EventExpr =
  | { readonly t: 'atom'; readonly name: string }
  | { readonly t: 'not'; readonly a: EventExpr }
  | { readonly t: 'and'; readonly args: readonly EventExpr[] }
  | { readonly t: 'or'; readonly args: readonly EventExpr[] };

/** Wahrscheinlichkeitsausdruck: P(E) oder bedingt P(E | C). */
export interface ProbExpr {
  readonly event: EventExpr;
  readonly given?: EventExpr;
}

export const ev = (name: string): EventExpr => ({ t: 'atom', name });
export const not = (a: EventExpr): EventExpr => ({ t: 'not', a });
export const and = (...args: EventExpr[]): EventExpr => ({ t: 'and', args });
export const or = (...args: EventExpr[]): EventExpr => ({ t: 'or', args });

/** Flach machen und doppelte Verneinung auflösen. */
export function simplifyEvent(e: EventExpr): EventExpr {
  switch (e.t) {
    case 'atom':
      return e;
    case 'not': {
      const a = simplifyEvent(e.a);
      return a.t === 'not' ? a.a : { t: 'not', a };
    }
    case 'and':
    case 'or': {
      const args = e.args.map(simplifyEvent).flatMap((a) => (a.t === e.t ? (a as { args: readonly EventExpr[] }).args : [a]));
      return args.length === 1 ? args[0]! : { t: e.t, args };
    }
  }
}

function print(e: EventExpr, parent: 'and' | 'or' | 'top'): string {
  switch (e.t) {
    case 'atom':
      return e.name;
    case 'not':
      return `\\overline{${print(e.a, 'top')}}`;
    case 'and':
    case 'or': {
      const sep = e.t === 'and' ? '\\cap ' : '\\cup ';
      const parts = e.args.map((a) => print(a, e.t)).sort();
      const s = parts.join(sep);
      return parent !== 'top' && parent !== e.t ? `(${s})` : s;
    }
  }
}

/** Kanonische LaTeX-Schreibweise des Ereignisses (Reihenfolge sortiert). */
export const eventLatex = (e: EventExpr): string => print(simplifyEvent(e), 'top');

/** Name der gebundenen Größe, z. B. „P(A\cap B)“ oder „P(B\mid A)“. */
export const probName = (p: ProbExpr): string =>
  p.given ? `P(${eventLatex(p.event)}\\mid ${eventLatex(p.given)})` : `P(${eventLatex(p.event)})`;

/** Alle Ereignisnamen (Atome) eines Ausdrucks. */
export function atomsOf(e: EventExpr, out = new Set<string>()): Set<string> {
  if (e.t === 'atom') out.add(e.name);
  else if (e.t === 'not') atomsOf(e.a, out);
  else e.args.forEach((a) => atomsOf(a, out));
  return out;
}

/* ───────────── Zufallsgrößen: P(X=2), P(X\le 3), P(2\le X<5) ───────────── */

export interface Bound {
  readonly value: Rational;
  readonly strict: boolean;
}

/** Bereich einer Zufallsgröße; eq = Punktwert. */
export interface RvExpr {
  readonly v: string;
  readonly eq?: Rational;
  readonly lo?: Bound;
  readonly hi?: Bound;
}

const numTex = (r: Rational): string => {
  const sign = r.num < 0 ? '-' : '';
  const n = Math.abs(r.num);
  return r.den === 1 ? `${sign}${n}` : `${sign}\\frac{${n}}{${r.den}}`;
};

/** Kanonischer Name: P(X=2), P(X\le 3), P(X>1), P(2\le X<5). */
export function rvName(r: RvExpr): string {
  if (r.eq) return `P(${r.v}=${numTex(r.eq)})`;
  const le = (b: Bound) => (b.strict ? '<' : '\\le ');
  if (r.lo && r.hi) return `P(${numTex(r.lo.value)}${le(r.lo)}${r.v}${le(r.hi)}${numTex(r.hi.value)})`;
  if (r.hi) return `P(${r.v}${le(r.hi)}${numTex(r.hi.value)})`;
  if (r.lo) return `P(${r.v}${r.lo.strict ? '>' : '\\ge '}${numTex(r.lo.value)})`;
  return `P(${r.v})`;
}

/** Die Werte k (ganzzahlig, 0 … n), die zum Bereich gehören. */
export function rvValues(r: RvExpr, n: number): number[] {
  const out: number[] = [];
  for (let k = 0; k <= n; k++) {
    const x = k;
    if (r.eq && r.eq.num !== x * r.eq.den) continue;
    if (r.lo && (r.lo.strict ? x * r.lo.value.den <= r.lo.value.num : x * r.lo.value.den < r.lo.value.num)) continue;
    if (r.hi && (r.hi.strict ? x * r.hi.value.den >= r.hi.value.num : x * r.hi.value.den > r.hi.value.num)) continue;
    out.push(x);
  }
  return out;
}

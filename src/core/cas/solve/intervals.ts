/**
 * Lösungsmengen als sortierte, disjunkte Vereinigung von Intervallen und Punkten.
 * Ränder sind Gleitkommazahlen (±Infinity erlaubt); wo bekannt, wird der exakte
 * rationale Wert bzw. ein Anzeige-Term mitgeführt.
 */
import * as Q from '../../math/rational';
import type { ExprNode, Rational } from '../../math/types';

export interface Bound {
  readonly value: number;
  readonly closed: boolean;
  readonly exact?: Rational;
  /** Anzeige-Term für irrationale Ränder (z. B. 2 + √3). */
  readonly ast?: ExprNode;
}

export interface Interval {
  readonly lo: Bound;
  readonly hi: Bound;
}

export type IntervalSet = readonly Interval[];

export const TOL = 1e-7;
const same = (a: number, b: number): boolean =>
  a === b || (Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= TOL * Math.max(1, Math.abs(a), Math.abs(b)));

export const EMPTY: IntervalSet = [];
export const REALS: IntervalSet = [{ lo: { value: -Infinity, closed: false }, hi: { value: Infinity, closed: false } }];

export const pointBound = (value: number, exact?: Rational, ast?: ExprNode): Bound => ({
  value,
  closed: true,
  ...(exact ? { exact } : {}),
  ...(ast ? { ast } : {}),
});
export const point = (b: Bound): Interval => ({ lo: { ...b, closed: true }, hi: { ...b, closed: true } });

export const isPoint = (i: Interval): boolean => same(i.lo.value, i.hi.value);

/** Liegt x in der Menge? */
export function contains(set: IntervalSet, x: number): boolean {
  return set.some((i) => {
    const aboveLo = same(x, i.lo.value) ? i.lo.closed : x > i.lo.value;
    const belowHi = same(x, i.hi.value) ? i.hi.closed : x < i.hi.value;
    return aboveLo && belowHi;
  });
}

/** Sortieren, leere Intervalle entfernen, Überlappendes und Angrenzendes zusammenfassen. */
export function normalizeSet(set: readonly Interval[]): IntervalSet {
  const valid = set.filter((i) => i.lo.value < i.hi.value || (same(i.lo.value, i.hi.value) && i.lo.closed && i.hi.closed));
  const sorted = [...valid].sort((a, b) => a.lo.value - b.lo.value || (a.lo.closed === b.lo.closed ? 0 : a.lo.closed ? -1 : 1));
  const out: Interval[] = [];
  for (const i of sorted) {
    const last = out.at(-1);
    if (last && (i.lo.value < last.hi.value - TOL || (same(i.lo.value, last.hi.value) && (i.lo.closed || last.hi.closed)))) {
      const hi = i.hi.value > last.hi.value + TOL ? i.hi : same(i.hi.value, last.hi.value) ? { ...last.hi, closed: last.hi.closed || i.hi.closed } : last.hi;
      out[out.length - 1] = { lo: last.lo, hi };
    } else out.push(i);
  }
  return out;
}

export function union(a: IntervalSet, b: IntervalSet): IntervalSet {
  return normalizeSet([...a, ...b]);
}

/** Alle Randwerte beider Mengen, sortiert und entdoppelt. */
function boundaries(...sets: IntervalSet[]): Bound[] {
  const all = sets.flatMap((s) => s.flatMap((i) => [i.lo, i.hi])).filter((b) => Number.isFinite(b.value));
  all.sort((x, y) => x.value - y.value);
  const out: Bound[] = [];
  for (const b of all) if (!out.length || !same(out.at(-1)!.value, b.value)) out.push(b);
  return out;
}

/** „Schöne“ rationale Zahl im offenen Intervall (lo, hi): bevorzugt ganze Zahlen, dann Halbe, … */
export function niceBetween(lo: number, hi: number): Rational {
  if (lo < -TOL && hi > TOL) return Q.ZERO;
  if (!Number.isFinite(lo)) {
    let n = Math.ceil(hi) - 1;
    if (n > hi - TOL) n -= 1;
    return Q.rat(n);
  }
  if (!Number.isFinite(hi)) {
    let n = Math.floor(lo) + 1;
    if (n < lo + TOL) n += 1;
    return Q.rat(n);
  }
  for (const d of [1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 50, 100, 1000, 100000]) {
    // betragskleinste Zahl mit Nenner d im Intervall
    const n = hi <= TOL ? Math.ceil(hi * d) - 1 : Math.floor(lo * d) + 1;
    if (n / d > lo + TOL / 10 && n / d < hi - TOL / 10) return Q.rat(n, d);
  }
  return Q.fromNumber((lo + hi) / 2) ?? Q.ZERO;
}

export interface SetDifference {
  readonly x: number;
  readonly exact?: Rational;
  /** true: x liegt nur in a, false: nur in b. */
  readonly onlyInA: boolean;
}

/** Ein Element der symmetrischen Differenz (bevorzugt ein schöner rationaler Wert) – oder undefined, wenn gleich. */
export function difference(a: IntervalSet, b: IntervalSet): SetDifference | undefined {
  const bs = boundaries(a, b);
  const candidates: { x: number; exact?: Rational }[] = [];
  const gaps: [number, number][] = [];
  if (bs.length === 0) gaps.push([-Infinity, Infinity]);
  else {
    gaps.push([-Infinity, bs[0]!.value]);
    for (let i = 0; i + 1 < bs.length; i++) gaps.push([bs[i]!.value, bs[i + 1]!.value]);
    gaps.push([bs.at(-1)!.value, Infinity]);
  }
  // Zuerst Intervall-Inneres (schöne Zahlen), dann die Randpunkte selbst
  for (const [lo, hi] of gaps) {
    const r = niceBetween(lo, hi);
    candidates.push({ x: Q.toNumber(r), exact: r });
  }
  for (const b of bs) candidates.push({ x: b.value, ...(b.exact ? { exact: b.exact } : {}) });
  for (const c of candidates) {
    const inA = contains(a, c.x);
    const inB = contains(b, c.x);
    if (inA !== inB) return { ...c, onlyInA: inA };
  }
  return undefined;
}

export const equalSets = (a: IntervalSet, b: IntervalSet): boolean => difference(a, b) === undefined;

/** a ⊆ b */
export function subset(a: IntervalSet, b: IntervalSet): boolean {
  const d = difference(a, b);
  if (!d) return true;
  // gibt es irgendeinen Punkt nur in a?
  const bs = boundaries(a, b);
  const pts: number[] = bs.map((x) => x.value);
  const gaps = bs.length ? [[-Infinity, bs[0]!.value], ...bs.slice(0, -1).map((x, i) => [x.value, bs[i + 1]!.value]), [bs.at(-1)!.value, Infinity]] : [[-Infinity, Infinity]];
  for (const [lo, hi] of gaps) pts.push(Q.toNumber(niceBetween(lo!, hi!)));
  return pts.every((x) => !contains(a, x) || contains(b, x));
}

/** Endliche Menge einzelner Punkte? Dann deren Werte, sonst undefined. */
export function finitePoints(set: IntervalSet): Bound[] | undefined {
  return set.every(isPoint) ? set.map((i) => i.lo) : undefined;
}

/** Schnittmenge (über Randpunkte und Lücken). */
export function intersect(a: IntervalSet, b: IntervalSet): IntervalSet {
  const bs = boundaries(a, b);
  const pieces: Interval[] = [];
  const edges = [{ value: -Infinity, closed: false } as Bound, ...bs, { value: Infinity, closed: false } as Bound];
  for (let i = 0; i + 1 < edges.length; i++) {
    const lo = edges[i]!;
    const hi = edges[i + 1]!;
    const mid = Q.toNumber(niceBetween(lo.value, hi.value));
    if (contains(a, mid) && contains(b, mid)) {
      const loIn = Number.isFinite(lo.value) && contains(a, lo.value) && contains(b, lo.value);
      const hiIn = Number.isFinite(hi.value) && contains(a, hi.value) && contains(b, hi.value);
      pieces.push({ lo: { ...lo, closed: loIn }, hi: { ...hi, closed: hiIn } });
    }
  }
  for (const p of bs) if (contains(a, p.value) && contains(b, p.value)) pieces.push(point(p));
  return normalizeSet(pieces);
}

export function complement(a: IntervalSet): IntervalSet {
  return subtract(REALS, a);
}

/** a \ b */
export function subtract(a: IntervalSet, b: IntervalSet): IntervalSet {
  const bs = boundaries(a, b);
  const pieces: Interval[] = [];
  const edges = [{ value: -Infinity, closed: false } as Bound, ...bs, { value: Infinity, closed: false } as Bound];
  const inDiff = (x: number) => contains(a, x) && !contains(b, x);
  for (let i = 0; i + 1 < edges.length; i++) {
    const lo = edges[i]!;
    const hi = edges[i + 1]!;
    if (inDiff(Q.toNumber(niceBetween(lo.value, hi.value)))) {
      pieces.push({ lo: { ...lo, closed: Number.isFinite(lo.value) && inDiff(lo.value) }, hi: { ...hi, closed: Number.isFinite(hi.value) && inDiff(hi.value) } });
    }
  }
  for (const p of bs) if (inDiff(p.value)) pieces.push(point(p));
  return normalizeSet(pieces);
}

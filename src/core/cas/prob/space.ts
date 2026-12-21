/**
 * Endlicher Wahrscheinlichkeitsraum mit exakten rationalen Gewichten.
 * Dient als „Wahrheit“ für Generatoren (gebundene Größen P(…) einer Aufgabe)
 * und als Prüfraum für Wissenskarten (Gesetze müssen in JEDEM Raum gelten).
 */
import * as Q from '../../math/rational';
import type { BoundQuantity, ExprNode, Rational } from '../../math/types';
import { binomial } from '../../math/combinatorics';
import { atomsOf, eventLatex, probName, rvName, type EventExpr, type ProbExpr, type RvExpr, and, ev, not, or } from './event-expr';

export interface ProbabilitySpace {
  /** Gewicht je Ergebnis; Summe 1. */
  readonly weights: readonly Rational[];
  /** Ereignis → Menge der Ergebnis-Indizes. */
  readonly events: Readonly<Record<string, ReadonlySet<number>>>;
}

export class SpaceError extends Error {}

/** Laplace-Raum: n gleich wahrscheinliche Ergebnisse. */
export function laplaceSpace(n: number, events: Readonly<Record<string, Iterable<number>>>): ProbabilitySpace {
  if (n < 1) throw new SpaceError('Leerer Ergebnisraum');
  return { weights: Array.from({ length: n }, () => Q.rat(1, n)), events: toSets(events) };
}

/** Beliebige Gewichte (werden auf Summe 1 geprüft). */
export function weightedSpace(weights: readonly Rational[], events: Readonly<Record<string, Iterable<number>>>): ProbabilitySpace {
  const total = weights.reduce(Q.add, Q.ZERO);
  if (!Q.eq(total, Q.ONE)) throw new SpaceError(`Gewichte summieren sich zu ${total.num}/${total.den}`);
  if (weights.some((w) => w.num < 0)) throw new SpaceError('Negatives Gewicht');
  return { weights, events: toSets(events) };
}

function toSets(events: Readonly<Record<string, Iterable<number>>>): Record<string, ReadonlySet<number>> {
  return Object.fromEntries(Object.entries(events).map(([k, v]) => [k, new Set(v)]));
}

/** Ergebnis-Indizes, die zum Ereignis gehören. */
export function outcomesOf(space: ProbabilitySpace, e: EventExpr): Set<number> {
  const all = space.weights.map((_, i) => i);
  switch (e.t) {
    case 'atom': {
      if (e.name === '\\Omega') return new Set(all);
      if (e.name === '\\emptyset') return new Set();
      const s = space.events[e.name];
      if (!s) throw new SpaceError(`Unbekanntes Ereignis ${e.name}`);
      return new Set(s);
    }
    case 'not': {
      const inner = outcomesOf(space, e.a);
      return new Set(all.filter((i) => !inner.has(i)));
    }
    case 'and':
      return e.args.map((a) => outcomesOf(space, a)).reduce((x, y) => new Set([...x].filter((i) => y.has(i))));
    case 'or':
      return e.args.map((a) => outcomesOf(space, a)).reduce((x, y) => new Set([...x, ...y]));
  }
}

const measure = (space: ProbabilitySpace, s: ReadonlySet<number>): Rational => [...s].reduce((acc, i) => Q.add(acc, space.weights[i]!), Q.ZERO);

/** P(E) bzw. P(E | C); undefined bei P(C) = 0. */
export function probability(space: ProbabilitySpace, p: ProbExpr): Rational | undefined {
  const e = outcomesOf(space, p.event);
  if (!p.given) return measure(space, e);
  const c = outcomesOf(space, p.given);
  const pc = measure(space, c);
  if (Q.isZero(pc)) return undefined;
  return Q.div(measure(space, new Set([...e].filter((i) => c.has(i)))), pc);
}

/** Alle Literale (A, \overline{A}) einer Menge von Ereignisnamen. */
const literals = (names: readonly string[]): EventExpr[] => names.flatMap((n) => [ev(n), not(ev(n))]);

/**
 * Standard-Katalog gebundener Größen für eine Aufgabe mit den Ereignissen `names`:
 * Einzel-, Gegen-, Schnitt-, Vereinigungs- und bedingte Wahrscheinlichkeiten
 * (bei zwei Ereignissen vollständig, bei drei die Paare). So kann jeder
 * sinnvolle Ansatz der Lernenden ausgewertet werden.
 */
export function standardProbabilities(names: readonly string[]): ProbExpr[] {
  const lits = literals(names);
  const out: ProbExpr[] = lits.map((event) => ({ event }));
  for (let i = 0; i < lits.length; i++) {
    for (let j = i + 1; j < lits.length; j++) {
      const a = lits[i]!;
      const b = lits[j]!;
      if (atomsOf(a).has([...atomsOf(b)][0]!)) continue; // A mit \overline{A}
      out.push({ event: and(a, b) }, { event: or(a, b) }, { event: a, given: b }, { event: b, given: a });
    }
  }
  return out;
}

/** Werte aller Größen des Katalogs als Bindungen (ohne Modell). */
export function valueBindings(space: ProbabilitySpace, exprs: readonly ProbExpr[]): Record<string, BoundQuantity> {
  const out: Record<string, BoundQuantity> = {};
  for (const p of exprs) {
    const v = probability(space, p);
    if (v) out[probName(p)] = { value: v };
  }
  return out;
}

/** Bindung mit Modell (Rechenansatz) – der Wert wird gegen den Raum geprüft. */
export function modelBinding(space: ProbabilitySpace, p: ProbExpr, model: ExprNode, why: string, evaluateModel: (m: ExprNode) => Rational | undefined): [string, BoundQuantity] {
  const v = probability(space, p);
  if (!v) throw new SpaceError(`P(${eventLatex(p.event)}) nicht definiert`);
  const mv = evaluateModel(model);
  if (!mv || !Q.eq(mv, v)) throw new SpaceError(`Modell für ${probName(p)} passt nicht zum Raum`);
  return [probName(p), { value: v, model, why }];
}

/** Zufälliger Raum für Gesetzesprüfungen: 6 Ergebnisse, Gewichte mit Nenner ≤ 60, Ereignisse als Zufallsteilmengen. */
export function randomSpace(names: readonly string[], next: () => number): ProbabilitySpace {
  const n = 6;
  const raw = Array.from({ length: n }, () => 1 + Math.floor(next() * 9));
  const total = raw.reduce((a, b) => a + b, 0);
  const weights = raw.map((r) => Q.rat(r, total));
  const events: Record<string, number[]> = {};
  for (const name of names) events[name] = Array.from({ length: n }, (_, i) => i).filter(() => next() < 0.5);
  return { weights, events: toSets(events) };
}


/* ───────────── Diskrete Zufallsgrößen ───────────── */

/** Endliche Verteilung: Werte x_i mit Wahrscheinlichkeiten p_i (Summe 1). */
export interface Distribution {
  readonly x: readonly number[];
  readonly p: readonly Rational[];
}

/** P(X ∈ Bereich) für einen kanonischen Bereich. */
export function rvProbability(dist: Distribution, r: RvExpr): Rational {
  let s = Q.ZERO;
  dist.x.forEach((x, i) => {
    const xr = Q.rat(x);
    if (r.eq && !Q.eq(r.eq, xr)) return;
    if (r.lo && (r.lo.strict ? Q.cmp(xr, r.lo.value) <= 0 : Q.cmp(xr, r.lo.value) < 0)) return;
    if (r.hi && (r.hi.strict ? Q.cmp(xr, r.hi.value) >= 0 : Q.cmp(xr, r.hi.value) > 0)) return;
    s = Q.add(s, dist.p[i]!);
  });
  return s;
}

/**
 * Alle gängigen Schreibweisen für Bereiche einer Zufallsgröße als gebundene Größen:
 * P(X=k), P(X\le k), P(X<k), P(X\ge k), P(X>k) und zweiseitige Bereiche – so wird
 * jeder sinnvolle Ansatz („mindestens“, „mehr als“, „zwischen“) ausgewertet.
 */
export function rvCatalog(dist: Distribution, v = 'X'): Record<string, BoundQuantity> {
  const lo = Math.min(...dist.x);
  const hi = Math.max(...dist.x);
  const out: Record<string, BoundQuantity> = {};
  const put = (r: RvExpr) => {
    out[rvName(r)] = { value: rvProbability(dist, r) };
  };
  for (let k = lo - 1; k <= hi + 1; k++) {
    const b = Q.rat(k);
    if (k >= lo && k <= hi) put({ v, eq: b });
    put({ v, hi: { value: b, strict: false } });
    put({ v, hi: { value: b, strict: true } });
    put({ v, lo: { value: b, strict: false } });
    put({ v, lo: { value: b, strict: true } });
  }
  for (let a = lo; a <= hi; a++) {
    for (let c = a + 1; c <= hi; c++) {
      for (const sa of [false, true]) for (const sc of [false, true]) put({ v, lo: { value: Q.rat(a), strict: sa }, hi: { value: Q.rat(c), strict: sc } });
    }
  }
  return out;
}

/** Binomialverteilung exakt (n klein). */
export function binomialDistribution(n: number, p: Rational): Distribution {
  const q = Q.sub(Q.ONE, p);
  const x = Array.from({ length: n + 1 }, (_, k) => k);
  return { x, p: x.map((k) => Q.mul(Q.mul(Q.rat(binomial(n, k)!), Q.powInt(p, k)!), Q.powInt(q, n - k)!)) };
}

/**
 * Lösungsmenge einer Aussage in einer Variablen.
 *
 * 1. Kritische Punkte: Nullstellen von „links − rechts“ jeder Relation und
 *    Ränder des Definitionsbereichs. Rationale exakt (Raster p/q), irrationale
 *    per Vorzeichenwechsel- bzw. Minimumsuche mit Verfeinerung.
 * 2. Wahrheitswert an jedem kritischen Punkt und an einem rationalen Testpunkt
 *    in jeder Lücke dazwischen – zwischen zwei kritischen Punkten ändert sich
 *    der Wahrheitswert nicht.
 */
import { expandStatement } from '../../math/plusminus';
import { add, isOp, neg, numR, substitute, variables } from '../../math/ast';
import { evalFloat, evaluate } from '../../math/evaluate';
import * as Q from '../../math/rational';
import type { ExprNode, Rational, VarName } from '../../math/types';
import { niceBetween, normalizeSet, point, pointBound, type Bound, type Interval, type IntervalSet } from './intervals';

const SCAN_MIN = -50;
const SCAN_MAX = 50;
const SCAN_STEP = 0.01;
const ZERO_TOL = 1e-9;
/** Suche außerhalb des feinen Rasters: bis 10⁷, Schrittweite 0,4 % des Werts. */
const FAR_MAX = 1e7;
const FAR_RATIO = 1.004;

interface Pt {
  readonly v: number;
  readonly r?: Rational;
}

/** Alle Relationen einer Aussage. */
export function atomsOf(stmt: ExprNode): ExprNode[] {
  if (isOp(stmt, 'Or') || isOp(stmt, 'And')) return stmt.args.flatMap(atomsOf);
  return [stmt];
}

const diff = (rel: ExprNode): ExprNode => (rel.kind === 'op' && rel.args.length === 2 ? add(rel.args[0]!, neg(rel.args[1]!)) : rel);

/** Rationale Kandidaten p/q mit q ≤ 6 im Suchbereich (typische Lösungen von Übungsaufgaben). */
const GRID: readonly Rational[] = (() => {
  const seen = new Map<string, Rational>();
  for (const q of [1, 2, 3, 4, 5, 6]) {
    for (let p = SCAN_MIN * q; p <= SCAN_MAX * q; p++) {
      const r = Q.rat(p, q);
      seen.set(`${r.num}/${r.den}`, r);
    }
  }
  return [...seen.values()];
})();

type Truth = boolean;

/** Wahrheitswert einer Relation bei Wert d = links − rechts (undefined = nicht definiert). */
function relTruth(o: string, d: number | undefined, tol: number): Truth {
  if (d === undefined || Number.isNaN(d)) return false;
  const z = Math.abs(d) <= tol;
  switch (o) {
    case 'Equal':
      return z;
    case 'NotEqual':
      return !z;
    case 'Less':
      return !z && d < 0;
    case 'LessEqual':
      return z || d < 0;
    case 'Greater':
      return !z && d > 0;
    case 'GreaterEqual':
      return z || d > 0;
    default:
      return false;
  }
}

function valueAt(e: ExprNode, x: VarName, p: Pt): { d: number | undefined; exact: boolean } {
  if (p.r) {
    const v = evaluate(e, { [x]: p.r });
    if (!v) return { d: undefined, exact: true };
    return v.exact ? { d: Q.toNumber(v.value), exact: true } : { d: v.value, exact: false };
  }
  return { d: evalFloat(e, { [x]: p.v }), exact: false };
}

function truthAt(stmt: ExprNode, x: VarName, p: Pt): Truth {
  if (isOp(stmt, 'Or')) return stmt.args.some((a) => truthAt(a, x, p));
  if (isOp(stmt, 'And')) return stmt.args.every((a) => truthAt(a, x, p));
  if (stmt.kind !== 'op') return false;
  // Beide Seiten müssen definiert sein
  for (const side of stmt.args) if (valueAt(side, x, p).d === undefined) return false;
  const { d, exact } = valueAt(diff(stmt), x, p);
  const sides = stmt.args.map((s) => Math.abs(valueAt(s, x, p).d ?? 0));
  // Beide Seiten winzig, aber nicht 0 (z. B. 3ˣ und 2ˣ⁺¹ für x → −∞): relativ vergleichen, sonst wäre dort alles „gleich“
  if (!exact && sides.length === 2 && sides.every((v) => v > 0) && Math.max(...sides) < 1e-6) {
    return relTruth(stmt.op, d, ZERO_TOL * Math.max(...sides) * 10);
  }
  const scale = Math.max(1, ...sides);
  return relTruth(stmt.op, d, exact ? 0 : ZERO_TOL * scale * 10);
}

type FloatFn = (v: number) => number;

/** Term → schnelle Gleitkommafunktion (NaN = nicht definiert). Fällt auf evalFloat zurück. */
function compile(e: ExprNode, x: VarName): FloatFn {
  switch (e.kind) {
    case 'num': {
      const c = e.value.num / e.value.den;
      return () => c;
    }
    case 'sym':
      return e.name === x ? (v) => v : () => NaN;
    case 'const': {
      const c = e.name === 'Pi' ? Math.PI : Math.E;
      return () => c;
    }
    case 'op': {
      const fs = e.args.map((a) => compile(a, x));
      const [a, b] = fs as [FloatFn, FloatFn];
      switch (e.op) {
        case 'Add':
          return fs.length === 2 ? (v) => a(v) + b(v) : (v) => fs.reduce((s, f) => s + f(v), 0);
        case 'Multiply':
          return fs.length === 2 ? (v) => a(v) * b(v) : (v) => fs.reduce((s, f) => s * f(v), 1);
        case 'Negate':
          return (v) => -a(v);
        case 'Divide':
          return (v) => {
            const d = b(v);
            return d === 0 ? NaN : a(v) / d;
          };
        case 'Sqrt':
          return (v) => {
            const r = a(v);
            return r < 0 ? NaN : Math.sqrt(r);
          };
        case 'Abs':
          return (v) => Math.abs(a(v));
        case 'Power': {
          const ex = e.args[1]!;
          if (ex.kind === 'num' && ex.value.den === 1) {
            const n = ex.value.num;
            return (v) => {
              const base = a(v);
              return n < 0 && base === 0 ? NaN : base ** n;
            };
          }
          break;
        }
        default:
          break;
      }
      return (v) => evalFloat(e, { [x]: v }) ?? NaN;
    }
  }
}

const compiled = new WeakMap<ExprNode, Map<VarName, FloatFn>>();
function fnFor(f: ExprNode, x: VarName): FloatFn {
  let m = compiled.get(f);
  if (!m) compiled.set(f, (m = new Map()));
  let g = m.get(x);
  if (!g) m.set(x, (g = compile(f, x)));
  return g;
}

const fAt = (f: ExprNode, x: VarName, v: number): number | undefined => {
  const y = fnFor(f, x)(v);
  return Number.isFinite(y) ? y : undefined;
};

/** Kritische Punkte eines Terms f (Nullstellen, Pole, Definitionsränder) per Raster und Verfeinerung. */
function criticalPoints(f: ExprNode, x: VarName): Pt[] {
  const out: Pt[] = [];
  // 1) exakte rationale Kandidaten
  const g = fnFor(f, x);
  for (const r of GRID) {
    const approx = g(r.num / r.den);
    if (Number.isFinite(approx) && Math.abs(approx) > 1e-6) continue; // sicher keine Nullstelle/Lücke
    const v = evaluate(f, { [x]: r });
    if (!v || (v.exact && Q.isZero(v.value))) out.push({ v: Q.toNumber(r), r });
  }
  // 2) Abtastung: Vorzeichenwechsel, Definitionswechsel, Beinahe-Nullstellen (Berührpunkte)
  const n = Math.round((SCAN_MAX - SCAN_MIN) / SCAN_STEP);
  let prevX = SCAN_MIN;
  let prev = fAt(f, x, prevX);
  let prevAbs = prev === undefined ? Infinity : Math.abs(prev);
  let prevPrevAbs = Infinity;
  for (let i = 1; i <= n; i++) {
    const cx = SCAN_MIN + i * SCAN_STEP;
    const cur = fAt(f, x, cx);
    if ((prev === undefined) !== (cur === undefined)) {
      out.push({ v: refineDefinedness(f, x, prevX, cx, prev !== undefined) });
    } else if (prev !== undefined && cur !== undefined && Math.sign(prev) !== Math.sign(cur) && prev !== 0 && cur !== 0) {
      out.push({ v: bisect(f, x, prevX, cx, prev) });
    }
    const curAbs = cur === undefined ? Infinity : Math.abs(cur);
    // lokales Minimum von |f| nahe 0 ohne Vorzeichenwechsel (doppelte Nullstelle)
    if (prevAbs < prevPrevAbs && prevAbs <= curAbs && prevAbs < 1e-2) {
      const m = goldenMin(f, x, prevX - SCAN_STEP, cx);
      if (m !== undefined) out.push({ v: m });
    }
    prevPrevAbs = prevAbs;
    prevAbs = curAbs;
    prevX = cx;
    prev = cur;
  }
  if (!isPeriodic(f, x)) out.push(...farPoints(f, x, 1), ...farPoints(f, x, -1));
  return out;
}

/** sin, cos, tan von x: unendlich viele Stellen – dort bleibt es beim Suchbereich. */
const isPeriodic = (e: ExprNode, x: VarName): boolean =>
  e.kind === 'op' && (((e.op === 'Sin' || e.op === 'Cos' || e.op === 'Tan') && variables(e).has(x)) || e.args.some((a) => isPeriodic(a, x)));

/** Teilterme mit x im Exponenten: Sie sprengen als Erste den Zahlenbereich. */
const growthTerms = (e: ExprNode, x: VarName): ExprNode[] => {
  if (e.kind !== 'op') return [];
  const own = e.op === 'Exp' || e.op === 'Sinh' || e.op === 'Cosh' || (e.op === 'Power' && variables(e.args[1]!).has(x));
  return [...(own && variables(e).has(x) ? [e] : []), ...e.args.flatMap((a) => growthTerms(a, x))];
};

/**
 * Stellen weit außerhalb des feinen Rasters (Formeln mit großen Zahlen: 1,19x = 238, σ = F/A …).
 * Die Schrittweite wächst mit x. Wo der Term über- oder unterläuft (eˣ), endet die Suche.
 */
function farPoints(f: ExprNode, x: VarName, dir: 1 | -1): Pt[] {
  const out: Pt[] = [];
  const push = (v: number | undefined) => v !== undefined && out.push(exactify(f, x, v));
  const growth = growthTerms(f, x);
  let prevX = dir * SCAN_MAX;
  let prev = fAt(f, x, prevX);
  let prevAbs = prev === undefined ? Infinity : Math.abs(prev);
  let prevPrevAbs = 0;
  for (let v = SCAN_MAX * FAR_RATIO; v <= FAR_MAX; v *= FAR_RATIO) {
    const cx = dir * v;
    const cur = fAt(f, x, cx);
    const curAbs = cur === undefined ? Infinity : Math.abs(cur);
    if (growth.some((g) => !(Math.abs(fAt(g, x, cx) ?? NaN) < 1e100 && Math.abs(fAt(g, x, cx)!) > 1e-100))) break;
    if ((prev === undefined) !== (cur === undefined)) push(refineDefinedness(f, x, prevX, cx, prev !== undefined));
    else if (prev !== undefined && cur !== undefined && Math.sign(prev) !== Math.sign(cur) && prev !== 0) push(cur === 0 ? cx : bisect(f, x, prevX, cx, prev));
    else if (prevAbs < prevPrevAbs && prevAbs < curAbs) push(goldenMin(f, x, prevX / FAR_RATIO, cx, 1e-10 * (v / SCAN_MAX) ** 2));
    prevPrevAbs = prevAbs;
    prevAbs = curAbs;
    prevX = cx;
    prev = cur;
  }
  return out;
}

/** Nächstliegende Zahl p/q einsetzen: Ist sie exakt Nullstelle oder Lücke, gilt der exakte Wert. */
function exactify(f: ExprNode, x: VarName, v: number): Pt {
  for (const d of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 20, 25, 50, 100, 1000]) {
    const n = Math.round(v * d);
    if (Math.abs(n / d - v) > 1e-6 * Math.abs(v)) continue;
    const r = Q.rat(n, d);
    const y = evaluate(f, { [x]: r });
    if (!y || (y.exact && Q.isZero(y.value))) return { v: n / d, r };
  }
  return { v };
}

function bisect(f: ExprNode, x: VarName, a0: number, b0: number, fa0: number): number {
  let a = a0;
  let b = b0;
  let fa = fa0;
  for (let k = 0; k < 80; k++) {
    const m = (a + b) / 2;
    const fm = fAt(f, x, m);
    if (fm === undefined) break;
    if (Math.sign(fm) === Math.sign(fa)) [a, fa] = [m, fm];
    else b = m;
  }
  return (a + b) / 2;
}

function refineDefinedness(f: ExprNode, x: VarName, a0: number, b0: number, leftDefined: boolean): number {
  let a = a0;
  let b = b0;
  for (let k = 0; k < 80; k++) {
    const m = (a + b) / 2;
    const def = fAt(f, x, m) !== undefined;
    if (def === leftDefined) a = m;
    else b = m;
  }
  return leftDefined ? a : b;
}

function goldenMin(f: ExprNode, x: VarName, a0: number, b0: number, tol = 1e-10): number | undefined {
  const g = (Math.sqrt(5) - 1) / 2;
  let a = a0;
  let b = b0;
  const h = (v: number) => Math.abs(fAt(f, x, v) ?? Infinity);
  for (let k = 0; k < 100; k++) {
    const c = b - g * (b - a);
    const d = a + g * (b - a);
    if (h(c) < h(d)) b = d;
    else a = c;
  }
  const m = (a + b) / 2;
  return h(m) < tol ? m : undefined;
}

/** Punkte entdoppeln; exakte Werte gewinnen. */
function dedupe(pts: Pt[]): Pt[] {
  const sorted = [...pts].sort((a, b) => a.v - b.v);
  const out: Pt[] = [];
  for (const p of sorted) {
    const last = out.at(-1);
    if (last && Math.abs(last.v - p.v) <= 1e-7 * Math.max(1, Math.abs(p.v))) {
      if (!last.r && p.r) out[out.length - 1] = p;
    } else out.push(p);
  }
  return out;
}

/** Gleitkommawert zu einem exakten Rational „einrasten“, wenn er sehr nahe liegt. */
function snap(p: Pt): Pt {
  if (p.r) return p;
  for (const d of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12]) {
    const n = Math.round(p.v * d);
    if (Math.abs(n / d - p.v) < 1e-9) return { v: n / d, r: Q.rat(n, d) };
  }
  return p;
}

/**
 * Lösungsmenge der Aussage in der Variablen x; weitere Variablen müssen in `env` belegt sein.
 * `predicate` erlaubt andere Fragen an dieselben kritischen Punkte (z. B. Definitionsmenge).
 */
export function solutionSet(stmt: ExprNode, x: VarName, env: Readonly<Record<VarName, Rational>> = {}, predicate?: (p: Pt) => boolean): IntervalSet {
  const raw = expandStatement(stmt); // x = a ± b ⇔ x = a + b ∨ x = a − b
  const s = Object.keys(env).length ? substitute(raw, Object.fromEntries(Object.entries(env).map(([k, r]) => [k, numR(r)]))) : raw;
  const truth = predicate ?? ((p: Pt) => truthAt(s, x, p));
  const atoms = atomsOf(s);
  // „links − rechts“ ist genau dort undefiniert, wo eine Seite es ist – das deckt auch Definitionsränder ab
  const fns = atoms.map(diff);
  if (!variables(s).has(x)) return truth({ v: 0, r: Q.ZERO }) ? normalizeSet([{ lo: { value: -Infinity, closed: false }, hi: { value: Infinity, closed: false } }]) : [];

  const crit = dedupe(fns.flatMap((f) => criticalPoints(f, x)).map(snap));
  const pieces: Interval[] = [];
  const edges: (Pt | undefined)[] = [undefined, ...crit, undefined];
  for (let i = 0; i + 1 < edges.length; i++) {
    const lo = edges[i];
    const hi = edges[i + 1];
    const mid = niceBetween(lo?.v ?? -Infinity, hi?.v ?? Infinity);
    if (truth({ v: Q.toNumber(mid), r: mid })) {
      pieces.push({ lo: lo ? bound(lo, false) : { value: -Infinity, closed: false }, hi: hi ? bound(hi, false) : { value: Infinity, closed: false } });
    }
  }
  for (const c of crit) if (truth(c)) pieces.push(point(bound(c, true)));
  return normalizeSet(pieces);
}

const bound = (p: Pt, closed: boolean): Bound => ({ ...pointBound(p.v, p.r), closed });

/** Definitionsmenge: alle x, an denen jede Seite jeder Relation definiert ist. */
export function definitionSet(stmt: ExprNode, x: VarName, env: Readonly<Record<VarName, Rational>> = {}): IntervalSet {
  const raw = expandStatement(stmt); // x = a ± b ⇔ x = a + b ∨ x = a − b
  const s = Object.keys(env).length ? substitute(raw, Object.fromEntries(Object.entries(env).map(([k, r]) => [k, numR(r)]))) : raw;
  const sides = atomsOf(s).flatMap((a) => (a.kind === 'op' ? [...a.args] : [a]));
  const defined = (p: Pt) => sides.every((e) => valueAt(e, x, p).d !== undefined);
  return solutionSet(s, x, {}, defined);
}

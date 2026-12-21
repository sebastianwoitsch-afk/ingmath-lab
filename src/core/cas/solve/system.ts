/**
 * Lineare Gleichungssysteme: Lösungsmenge exakt – in ℝ² mit eigener Darstellung (Punkt, Gerade),
 * allgemein in ℝⁿ als affiner Raum (spezielle Lösung + Richtungen).
 * Ein System ist eine Gleichung oder eine „und“-Verknüpfung von Gleichungen.
 */
import { isOp } from '../../math/ast';
import * as Q from '../../math/rational';
import type { ExprNode, Rational, VarName } from '../../math/types';

/** Linearform Σ cᵢ·vᵢ + c₀ oder undefined, wenn nicht linear. */
export type LinearForm = ReadonlyMap<VarName | '', Rational>;

function addForms(a: LinearForm, b: LinearForm, k: Rational = Q.ONE): Map<VarName | '', Rational> {
  const out = new Map(a);
  for (const [v, c] of b) out.set(v, Q.add(out.get(v) ?? Q.ZERO, Q.mul(c, k)));
  return out;
}

const isConst = (f: LinearForm): boolean => [...f].every(([v, c]) => v === '' || Q.isZero(c));

export function linearForm(e: ExprNode): LinearForm | undefined {
  try {
    switch (e.kind) {
      case 'num':
        return new Map([['', e.value]]);
      case 'sym':
        return new Map([[e.name, Q.ONE]]);
      case 'const':
        return undefined;
      case 'op': {
        if (e.op === 'Add') {
          let acc: Map<VarName | '', Rational> = new Map();
          for (const a of e.args) {
            const f = linearForm(a);
            if (!f) return undefined;
            acc = addForms(acc, f);
          }
          return acc;
        }
        if (e.op === 'Negate') {
          const f = linearForm(e.args[0]!);
          return f && addForms(new Map(), f, Q.rat(-1));
        }
        if (e.op === 'Multiply') {
          let acc: LinearForm = new Map([['', Q.ONE]]);
          for (const a of e.args) {
            const f = linearForm(a);
            if (!f) return undefined;
            if (isConst(acc)) acc = addForms(new Map(), f, acc.get('') ?? Q.ZERO);
            else if (isConst(f)) acc = addForms(new Map(), acc, f.get('') ?? Q.ZERO);
            else return undefined;
          }
          return acc;
        }
        if (e.op === 'Divide') {
          const n = linearForm(e.args[0]!);
          const d = linearForm(e.args[1]!);
          if (!n || !d || !isConst(d)) return undefined;
          const inv = Q.div(Q.ONE, d.get('') ?? Q.ZERO);
          return inv ? addForms(new Map(), n, inv) : undefined;
        }
        return undefined;
      }
    }
  } catch {
    return undefined;
  }
}

/** Zeile a·x + b·y = c */
interface Row {
  a: Rational;
  b: Rational;
  c: Rational;
}

export type SystemSolution =
  | { readonly kind: 'none' }
  | { readonly kind: 'point'; readonly x: Rational; readonly y: Rational }
  | { readonly kind: 'line'; readonly row: Row }
  | { readonly kind: 'all' };

function rowsOf(stmt: ExprNode, x: VarName, y: VarName): Row[] | undefined {
  const atoms = isOp(stmt, 'And') ? stmt.args : [stmt];
  const rows: Row[] = [];
  for (const a of atoms) {
    if (!isOp(a, 'Equal')) return undefined;
    const l = linearForm(a.args[0]!);
    const r = linearForm(a.args[1]!);
    if (!l || !r) return undefined;
    const f = addForms(l, r, Q.rat(-1));
    for (const v of f.keys()) if (v !== '' && v !== x && v !== y) return undefined;
    rows.push({ a: f.get(x) ?? Q.ZERO, b: f.get(y) ?? Q.ZERO, c: Q.neg(f.get('') ?? Q.ZERO) });
  }
  return rows;
}

const isLinearSystemShape = (s: ExprNode): boolean => isOp(s, 'Equal') || (isOp(s, 'And') && s.args.every((a) => isOp(a, 'Equal')));

/** Lösungsmenge eines linearen Systems in (x, y); undefined, wenn kein lineares System. */
export function solveSystem(stmt: ExprNode, x: VarName, y: VarName): SystemSolution | undefined {
  if (!isLinearSystemShape(stmt)) return undefined;
  const rows = rowsOf(stmt, x, y);
  if (!rows) return undefined;
  try {
    // Gauß über ℚ
    const m = rows.map((r) => [r.a, r.b, r.c]);
    let rank = 0;
    const pivots: number[] = [];
    for (let col = 0; col < 2 && rank < m.length; col++) {
      const p = m.findIndex((r, i) => i >= rank && !Q.isZero(r[col]!));
      if (p < 0) continue;
      [m[rank], m[p]] = [m[p]!, m[rank]!];
      const piv = m[rank]![col]!;
      m[rank] = m[rank]!.map((v) => Q.div(v, piv)!);
      for (let i = 0; i < m.length; i++) {
        if (i === rank || Q.isZero(m[i]![col]!)) continue;
        const k = m[i]![col]!;
        m[i] = m[i]!.map((v, j) => Q.sub(v, Q.mul(k, m[rank]![j]!)));
      }
      pivots.push(col);
      rank++;
    }
    if (m.some((r) => Q.isZero(r[0]!) && Q.isZero(r[1]!) && !Q.isZero(r[2]!))) return { kind: 'none' };
    if (rank === 0) return { kind: 'all' };
    if (rank === 2) return { kind: 'point', x: m[0]![2]!, y: m[1]![2]! };
    const r = m[0]!;
    return { kind: 'line', row: { a: r[0]!, b: r[1]!, c: r[2]! } };
  } catch {
    return undefined;
  }
}

const onLine = (row: Row, x: Rational, y: Rational): boolean => Q.eq(Q.add(Q.mul(row.a, x), Q.mul(row.b, y)), row.c);
const sameLine = (p: Row, q: Row): boolean =>
  Q.eq(Q.mul(p.a, q.b), Q.mul(p.b, q.a)) && Q.eq(Q.mul(p.a, q.c), Q.mul(p.c, q.a)) && Q.eq(Q.mul(p.b, q.c), Q.mul(p.c, q.b));

/** A ⊆ B für Lösungsmengen in ℝ². */
export function systemSubset(a: SystemSolution, b: SystemSolution): boolean {
  if (a.kind === 'none' || b.kind === 'all') return true;
  if (b.kind === 'none') return false;
  if (a.kind === 'all') return false;
  if (a.kind === 'point') return b.kind === 'point' ? Q.eq(a.x, b.x) && Q.eq(a.y, b.y) : onLine(b.row, a.x, a.y);
  return b.kind === 'line' && sameLine(a.row, b.row);
}

export const formatSystemSolution = (s: SystemSolution, x: VarName, y: VarName): string => {
  const f = (r: Rational) => (r.den === 1 ? String(r.num) : `${r.num}/${r.den}`);
  switch (s.kind) {
    case 'none':
      return 'keine Lösung';
    case 'all':
      return 'alle Paare';
    case 'point':
      return `${x} = ${f(s.x)}, ${y} = ${f(s.y)}`;
    case 'line':
      return 'unendlich viele Lösungen';
  }
};

/* ───────────── n Variablen (Phase 8a: Gauß 3×3) ───────────── */

/** Zeile Σ aᵢ·vᵢ = c als Koeffizientenvektor [a₁ … aₙ, c]. */
export type AugRow = readonly Rational[];

/** Koeffizientenzeilen eines linearen Systems in den Variablen `vars`; undefined, wenn nicht linear. */
export function systemRows(stmt: ExprNode, vars: readonly VarName[]): AugRow[] | undefined {
  if (!isLinearSystemShape(stmt)) return undefined;
  const atoms = isOp(stmt, 'And') ? stmt.args : [stmt];
  const rows: AugRow[] = [];
  for (const a of atoms) {
    if (!isOp(a, 'Equal')) return undefined;
    const l = linearForm(a.args[0]!);
    const r = linearForm(a.args[1]!);
    if (!l || !r) return undefined;
    const f = addForms(l, r, Q.rat(-1));
    for (const [v, c] of f) if (v !== '' && !vars.includes(v) && !Q.isZero(c)) return undefined;
    rows.push([...vars.map((v) => f.get(v) ?? Q.ZERO), Q.neg(f.get('') ?? Q.ZERO)]);
  }
  return rows;
}

/** Reduzierte Stufenform über ℚ: Zeilen, Pivot-Spalten; `inconsistent` bei 0 = c ≠ 0. */
export function rref(rows: readonly AugRow[], n: number): { rows: Rational[][]; pivots: number[]; inconsistent: boolean } {
  const m = rows.map((r) => [...r]);
  const pivots: number[] = [];
  let rank = 0;
  for (let col = 0; col < n && rank < m.length; col++) {
    const p = m.findIndex((r, i) => i >= rank && !Q.isZero(r[col]!));
    if (p < 0) continue;
    [m[rank], m[p]] = [m[p]!, m[rank]!];
    const piv = m[rank]![col]!;
    m[rank] = m[rank]!.map((v) => Q.div(v, piv)!);
    for (let i = 0; i < m.length; i++) {
      if (i === rank || Q.isZero(m[i]![col]!)) continue;
      const k = m[i]![col]!;
      m[i] = m[i]!.map((v, j) => Q.sub(v, Q.mul(k, m[rank]![j]!)));
    }
    pivots.push(col);
    rank++;
  }
  const inconsistent = m.some((r) => r.slice(0, n).every(Q.isZero) && !Q.isZero(r[n]!));
  return { rows: m.slice(0, rank), pivots, inconsistent };
}

/** Lösungsmenge in ℝⁿ: leer oder spezielle Lösung + Basis der Richtungen (Parameter). */
export type AffineSolution = { readonly kind: 'none' } | { readonly kind: 'affine'; readonly point: readonly Rational[]; readonly directions: readonly (readonly Rational[])[] };

export function solveLinear(stmt: ExprNode, vars: readonly VarName[]): AffineSolution | undefined {
  const rows = systemRows(stmt, vars);
  if (!rows) return undefined;
  try {
    const n = vars.length;
    const r = rref(rows, n);
    if (r.inconsistent) return { kind: 'none' };
    const point: Rational[] = Array.from({ length: n }, () => Q.ZERO);
    r.pivots.forEach((col, i) => (point[col] = r.rows[i]![n]!));
    const free = Array.from({ length: n }, (_, i) => i).filter((i) => !r.pivots.includes(i));
    const directions = free.map((f) => {
      const d: Rational[] = Array.from({ length: n }, () => Q.ZERO);
      d[f] = Q.ONE;
      r.pivots.forEach((col, i) => (d[col] = Q.neg(r.rows[i]![f]!)));
      return d;
    });
    return { kind: 'affine', point, directions };
  } catch {
    return undefined;
  }
}

const satisfies = (rows: readonly AugRow[], x: readonly Rational[], homogeneous: boolean): boolean =>
  rows.every((row) => {
    const n = x.length;
    let s = Q.ZERO;
    for (let i = 0; i < n; i++) s = Q.add(s, Q.mul(row[i]!, x[i]!));
    return Q.eq(s, homogeneous ? Q.ZERO : row[n]!);
  });

/** A ⊆ B, B gegeben durch seine Gleichungen. */
export function affineSubset(a: AffineSolution, rowsB: readonly AugRow[]): boolean {
  if (a.kind === 'none') return true;
  return satisfies(rowsB, a.point, false) && a.directions.every((d) => satisfies(rowsB, d, true));
}

export function formatAffine(s: AffineSolution, vars: readonly VarName[]): string {
  const f = (r: Rational) => (r.den === 1 ? String(r.num) : `${r.num}/${r.den}`);
  if (s.kind === 'none') return 'keine Lösung';
  if (s.directions.length === 0) return `(${s.point.map(f).join('; ')}) für (${vars.join('; ')})`;
  return `unendlich viele Lösungen (${s.directions.length} Parameter)`;
}

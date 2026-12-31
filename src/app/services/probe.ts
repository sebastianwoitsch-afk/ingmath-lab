/**
 * Probe im Schmierblatt – so, wie man sie auf Papier macht:
 *  - Lösungszeile (x = a, x = a ∨ x = b): jeden Kandidaten in die Ausgangsgleichung einsetzen
 *  - Term: Ausgangsterm und aktuelle Zeile an zwei Testwerten vergleichen
 *  - Gleichung, noch nicht gelöst: Lösungen der aktuellen Zeile in der Ausgangsgleichung prüfen
 * Gerechnet wird exakt (Rationals); geht das nicht, mit Gleitkomma und „≈“.
 */
import { ODE_POINTS, odeLine, odePart, pointsOn, slopeAt, slopeOnCurve } from '@core/math/ode';
import { cNear, complexSolutions, type Cx, evalComplex, showComplex } from '@core/math/complex';
import { isOp, isRelation, isStatement, numR, substitute, variables } from '@core/math/ast';
import { evalExact, evalFloat } from '@core/math/evaluate';
import { toLatex } from '@core/math/latex';
import { expandStatement } from '@core/math/plusminus';
import * as Q from '@core/math/rational';
import type { DomainSpec, ExprNode, Rational } from '@core/math/types';
import { unknownOf } from '@core/cas/equivalence/statement';
import { comparable } from '@core/math/functions';
import type { FunctionDef } from '@core/math/types';
import { solutionSet } from '@core/cas/solve/solve';

export interface ProbeValue {
  /** Wert als LaTeX; bei Näherung mit „≈“ davor. */
  readonly latex: string;
  readonly number: number;
  readonly exact: boolean;
}

export interface CandidateRow {
  readonly candidate: string;
  readonly left?: ProbeValue;
  readonly right?: ProbeValue;
  /** Kandidat liegt nicht in der Definitionsmenge (eine Seite undefiniert). */
  readonly outsideDomain: boolean;
  readonly holds: boolean;
  /** Kandidat als Zeile „x = a“ (zum Streichen). */
  readonly line: ExprNode;
}

export interface TestRow {
  readonly at: string;
  readonly origin: ProbeValue;
  readonly current: ProbeValue;
  readonly equal: boolean;
}

export type ProbeResult =
  | { readonly kind: 'solutions'; readonly variable: string; readonly rows: readonly CandidateRow[]; readonly remaining?: ExprNode }
  | { readonly kind: 'terms'; readonly rows: readonly TestRow[]; readonly inverse?: boolean; /** Stammfunktion: verglichen werden die Ableitungen */ readonly derived?: boolean; /** Differenzialgleichung: verlangte Steigung gegen Steigung der Zeile */ readonly field?: boolean }
  | { readonly kind: 'unavailable'; readonly reason: string };

const TOL = 1e-9;

function value(n: ExprNode, env: Readonly<Record<string, Rational>>): ProbeValue | undefined {
  const e = evalExact(n, env);
  if (typeof e !== 'string') return { latex: toLatex(numR(e)), number: Q.toNumber(e), exact: true };
  if (e === 'undefined') return undefined;
  const fenv = Object.fromEntries(Object.entries(env).map(([k, v]) => [k, Q.toNumber(v)]));
  const f = evalFloat(n, fenv);
  if (f === undefined || !Number.isFinite(f)) return undefined;
  return { latex: `\\approx ${String(Math.round(f * 1e6) / 1e6).replace('.', '{,}')}`, number: f, exact: false };
}

const sameNumber = (a: number, b: number): boolean => Math.abs(a - b) <= TOL * Math.max(1, Math.abs(a), Math.abs(b));

function relationHolds(op: string, l: number, r: number): boolean {
  switch (op) {
    case 'Equal':
      return sameNumber(l, r);
    case 'NotEqual':
      return !sameNumber(l, r);
    case 'Less':
      return l < r && !sameNumber(l, r);
    case 'LessEqual':
      return l < r || sameNumber(l, r);
    case 'Greater':
      return l > r && !sameNumber(l, r);
    case 'GreaterEqual':
      return l > r || sameNumber(l, r);
  }
  return false;
}

/** Lösungszeile „x = a“ bzw. „x = a ∨ x = b …“ → Kandidaten. */
interface Candidate {
  readonly ast: ExprNode;
  readonly number: number;
  readonly latex: string;
  readonly line: ExprNode;
}

function candidatesOf(line: ExprNode, x: string): Candidate[] | undefined {
  const pieces = isOp(line, 'Or') ? line.args : [line];
  const out: Candidate[] = [];
  for (const p of pieces) {
    if (!isOp(p, 'Equal')) return undefined;
    const [l, r] = p.args as [ExprNode, ExprNode];
    const side = l.kind === 'sym' && l.name === x ? r : r.kind === 'sym' && r.name === x ? l : undefined;
    if (!side || variables(side).size > 0) return undefined;
    const v = value(side, {});
    if (!v) return undefined;
    out.push({ ast: side, number: v.number, latex: toLatex(side), line: p });
  }
  return out;
}

function checkCandidates(origin: ExprNode, x: string, cands: readonly Candidate[]): CandidateRow[] {
  return cands.map((c) => {
    const env = {};
    if (!isRelation(origin)) {
      // Ausgangsaussage mit ∧/∨: nur wahr/falsch
      const holds = solutionSet(origin, x).some((i) => i.lo.value <= c.number + TOL && c.number <= i.hi.value + TOL);
      return { candidate: c.latex, outsideDomain: false, holds, line: c.line };
    }
    const [l, r] = origin.args as [ExprNode, ExprNode];
    const left = value(substitute(l, { [x]: c.ast }), env);
    const right = value(substitute(r, { [x]: c.ast }), env);
    if (!left || !right) return { candidate: c.latex, ...(left ? { left } : {}), ...(right ? { right } : {}), outsideDomain: true, holds: false, line: c.line };
    return { candidate: c.latex, left, right, outsideDomain: false, holds: relationHolds(origin.op, left.number, right.number), line: c.line };
  });
}

/** Testwerte für Term-Proben: klein, verschieden, keine typischen Sonderstellen 0 und 1 zuerst. */
const TEST_VALUES: readonly Rational[] = [Q.rat(2), Q.rat(3), Q.rat(-1), Q.rat(1, 2), Q.rat(5), Q.rat(-3), Q.rat(7), Q.rat(1, 3)];

export function probe(origin0: ExprNode, current0: ExprNode, domain: DomainSpec): ProbeResult {
  // Funktionen der Aufgabe einsetzen: f(x) = 0 wird zur Gleichung im Term von f
  if (domain.ode) return odeProbe(origin0, current0);
  if (domain.complex) return complexProbe(origin0, current0);
  const origin = comparable(origin0, domain);
  const current = comparable(current0, domain);
  // Umkehrfunktion: f(f⁻¹(t)) = t an zwei Testwerten
  const f = domain.functions?.f;
  if (domain.params?.probe === 'inverse' && f && !isStatement(current)) return inverseProbe(f, current);
  if (domain.bindings) return { kind: 'unavailable', reason: 'Bei Sachaufgaben mit Werten gibt es keine Einsetz-Probe – prüfe den Ansatz.' };

  if (isStatement(origin)) {
    const vars = variables(origin);
    const x = unknownOf(vars, domain);
    if (!x || vars.size !== 1) return { kind: 'unavailable', reason: 'Die Probe geht bei Gleichungen mit genau einer Unbekannten.' };
    let cands = candidatesOf(current, x);
    let remaining: ExprNode | undefined;
    if (!cands) {
      // noch nicht gelöst: Lösungen der aktuellen Zeile bestimmen (nur endlich viele Punkte)
      if (!isStatement(current)) return { kind: 'unavailable', reason: 'Die aktuelle Zeile ist keine Gleichung.' };
      const set = solutionSet(current, x);
      if (set.length === 0 || set.length > 6 || !set.every((i) => i.lo.value === i.hi.value && i.lo.exact)) {
        return { kind: 'unavailable', reason: 'Die Probe braucht eine Lösungszeile (x = …) oder eine Gleichung mit endlich vielen Lösungen.' };
      }
      cands = set.map((i) => {
        const ast = numR(i.lo.exact!);
        return { ast, number: i.lo.value, latex: toLatex(ast), line: { kind: 'op', op: 'Equal', args: [{ kind: 'sym', name: x }, ast] } as ExprNode };
      });
    }
    const rows = checkCandidates(origin, x, cands);
    const keep = rows.filter((r) => r.holds);
    if (keep.length > 0 && keep.length < rows.length) remaining = keep.length === 1 ? keep[0]!.line : { kind: 'op', op: 'Or', args: keep.map((r) => r.line) };
    return { kind: 'solutions', variable: x, rows, ...(remaining ? { remaining } : {}) };
  }

  // Term-Probe
  if (isStatement(current)) return { kind: 'unavailable', reason: 'Ausgangsterm und Zeile passen nicht zusammen (Term gegen Gleichung).' };
  const names = [...new Set([...variables(origin), ...variables(current)])].sort();
  const rows: TestRow[] = [];
  for (let k = 0; k < TEST_VALUES.length && rows.length < 2; k++) {
    const env: Record<string, Rational> = {};
    names.forEach((n, i) => (env[n] = TEST_VALUES[(k + i) % TEST_VALUES.length]!));
    const a = value(origin, env);
    const b = value(current, env);
    if (!a || !b) continue; // Polstelle o. Ä. – nächsten Testwert nehmen
    const at = names.length === 0 ? '' : names.map((n) => `${n}=${toLatex(numR(env[n]!))}`).join(',\\ ');
    rows.push({ at, origin: a, current: b, equal: sameNumber(a.number, b.number) });
    if (names.length === 0) break;
  }
  if (rows.length === 0) return { kind: 'unavailable', reason: 'Kein Testwert im Definitionsbereich gefunden.' };
  return { kind: 'terms', rows, ...(domain.upTo ? { derived: true } : {}) };
}

/** Probe-Quote je Modul: Anteil gelöster Gleichungen, bei denen vor der letzten Zeile die Probe kam. */
export function probeQuota(rows: readonly { moduleId: string; probeEligible?: boolean; probeAt?: number; outcome: string | null; lines: readonly { at: number }[] }[]): { moduleId: string; withProbe: number; total: number }[] {
  const by = new Map<string, { withProbe: number; total: number }>();
  for (const r of rows) {
    if (!r.probeEligible || (r.outcome !== 'solved' && r.outcome !== 'solved-with-hints')) continue;
    const e = by.get(r.moduleId) ?? { withProbe: 0, total: 0 };
    e.total++;
    const last = r.lines.at(-1)?.at;
    if (r.probeAt !== undefined && (last === undefined || r.probeAt <= last)) e.withProbe++;
    by.set(r.moduleId, e);
  }
  return [...by.entries()].map(([moduleId, v]) => ({ moduleId, ...v })).sort((a, b) => b.total - a.total);
}

/** Probe für eine Umkehrfunktion g: f(g(t)) muss t ergeben (an zwei Testwerten aus dem Definitionsbereich von g). */
/** Setzt die Zeile in die Differenzialgleichung ein: An zwei Stellen müssen verlangte und tatsächliche Steigung gleich sein. */
function odeProbe(origin: ExprNode, current: ExprNode): ProbeResult {
  const part = odePart(current);
  const [a, b] = [odeLine(origin), odeLine(current)];
  if (part === 'y_h') return { kind: 'unavailable', reason: 'y_h löst die Gleichung ohne Störglied. Die Probe geht wieder, sobald y dasteht.' };
  if (b.kind !== 'field' && b.kind !== 'curve') return { kind: 'unavailable', reason: 'Die Probe braucht eine Zeile mit y.' };
  const at = b.kind === 'curve' ? pointsOn(b).map(([x, y]) => [x, y] as const) : ODE_POINTS;
  const n = (v: number): ProbeValue => ({ latex: String(Number(v.toFixed(3))).replace('.', '{,}'), number: v, exact: false });
  const rows: TestRow[] = [];
  for (const [x, y] of at) {
    if (rows.length === 2) break;
    const [s, t] = [slopeAt(a, x, y), b.kind === 'curve' ? slopeOnCurve(b, x, y) : slopeAt(b, x, y)];
    if (s === undefined || t === undefined) continue;
    rows.push({ at: `(${n(x).latex}\\mid ${n(y).latex})`, origin: n(s), current: n(t), equal: Math.abs(s - t) <= 1e-6 * Math.max(1, Math.abs(s)) });
  }
  return rows.length ? { kind: 'terms', rows, field: true } : { kind: 'unavailable', reason: 'Kein passender Testpunkt gefunden.' };
}

/** Zahlen mit i: Lösungen einsetzen, Terme ausrechnen. */
function complexProbe(origin: ExprNode, current: ExprNode): ProbeResult {
  const text = (z: Cx): string => showComplex(z).replaceAll('−', '-').replaceAll(',', '{,}');
  const show = (z: Cx): ProbeValue => ({ latex: text(z), number: z.re, exact: true });
  const x = [...variables(origin)].find((v) => v !== 'i');
  if (!isStatement(origin)) {
    const [a, b] = isStatement(current) ? [] : [evalComplex(origin), evalComplex(current)];
    return a && b ? { kind: 'terms', rows: [{ at: '', origin: show(a), current: show(b), equal: cNear(a, b) }] } : { kind: 'unavailable', reason: 'Diese Zeile lässt sich nicht ausrechnen.' };
  }
  const found = x && isOp(origin, 'Equal') ? complexSolutions(expandStatement(current), x) : undefined;
  if (!found?.length || !x) return { kind: 'unavailable', reason: 'Die Probe braucht eine Zeile, in der die Unbekannte vorkommt.' };
  // Numerisch gefundene Lösungen auf glatte Werte ziehen, damit die Probe nicht an der letzten Stelle hängt
  const smooth = (v: number): number => (Math.abs(v * 60 - Math.round(v * 60)) < 1e-5 ? Math.round(v * 60) / 60 : v);
  const rows = found.map((z0): CandidateRow => {
    const z = { re: smooth(z0.re), im: smooth(z0.im) };
    const [l, r] = (origin as { args: readonly ExprNode[] }).args.map((s) => evalComplex(s, { [x]: z }));
    return { candidate: text(z), ...(l ? { left: show(l) } : {}), ...(r ? { right: show(r) } : {}), outsideDomain: !l || !r, holds: !!l && !!r && cNear(l, r, 1e-6), line: current };
  });
  return { kind: 'solutions', variable: x, rows };
}

function inverseProbe(f: FunctionDef, g: ExprNode): ProbeResult {
  const v = [...variables(g)][0] ?? 'x';
  const rows: TestRow[] = [];
  for (let k = 0; k < TEST_VALUES.length && rows.length < 2; k++) {
    const t = TEST_VALUES[k]!;
    const inner = value(g, { [v]: t });
    if (!inner) continue;
    const back = value(substitute(f.body, { [f.param]: substitute(g, { [v]: numR(t) }) }), {});
    if (!back) continue;
    rows.push({ at: `${v}=${toLatex(numR(t))}`, origin: { latex: toLatex(numR(t)), number: Q.toNumber(t), exact: true }, current: back, equal: sameNumber(back.number, Q.toNumber(t)) });
  }
  if (rows.length === 0) return { kind: 'unavailable', reason: 'Kein Testwert im Definitionsbereich der Umkehrfunktion gefunden.' };
  return { kind: 'terms', rows, inverse: true };
}

/**
 * Äquivalenz von Aussagen (Gleichungen, Ungleichungen, „oder“, Doppelungleichungen)
 * über den Vergleich ihrer Lösungsmengen:
 *   gleich              → äquivalent
 *   neue Menge größer   → nur Folgerung (Scheinlösungen möglich, z. B. Quadrieren)
 *   neue Menge kleiner  → Lösung verloren (z. B. durch x geteilt)
 *   sonst               → falsch
 * Weitere Variablen (Formeln umstellen) werden als Parameter mehrfach zufällig belegt.
 */
import { isOp, variables } from '../../math/ast';
import { samplePoints, specsFor } from '../../math/domain';
import * as Q from '../../math/rational';
import { createRng } from '../../math/random';
import type { Assignment, DomainSpec, ExprNode, Rational, VarName, VariableSpec } from '../../math/types';
import { difference, intersect, normalizeSet, point, REALS, subset, subtract, type IntervalSet } from '../solve/intervals';
import { atomsOf as atomsOfStmt, solutionSet } from '../solve/solve';
import { affineSubset, formatAffine, formatSystemSolution, solveLinear, solveSystem, systemRows, systemSubset } from '../solve/system';
import type { EquivalenceOptions, EquivalenceOutcome } from './outcome';

/** Die Variable, nach der gelöst wird: als „unknown“ markiert, sonst x, sonst die erste. */
export function unknownOf(vars: Iterable<VarName>, domain: DomainSpec): VarName | undefined {
  const vs = [...vars].sort();
  const flagged = domain.variables.find((v) => v.role === 'unknown' && vs.includes(v.name));
  if (flagged) return flagged.name;
  if (vs.includes('x')) return 'x';
  return vs[0];
}

/** Erlaubte Werte der Unbekannten laut Definitionsbereich. */
export function allowedSet(spec: VariableSpec | undefined): IntervalSet {
  if (!spec) return REALS;
  let base: IntervalSet = REALS;
  if (spec.set === 'R+') base = [{ lo: { value: 0, closed: false, exact: Q.ZERO }, hi: { value: Infinity, closed: false } }];
  if (spec.set === 'R0+') base = [{ lo: { value: 0, closed: true, exact: Q.ZERO }, hi: { value: Infinity, closed: false } }];
  if (spec.set === 'R*') base = subtract(REALS, [point({ value: 0, closed: true, exact: Q.ZERO })]);
  const ex = (spec.excluded ?? []).map((r) => point({ value: Q.toNumber(r), closed: true, exact: r }));
  return ex.length ? subtract(base, normalizeSet(ex)) : base;
}

export interface StatementComparison {
  readonly relation: 'equivalent' | 'implied' | 'lost-solutions' | 'not-equivalent';
  readonly unknown: VarName;
  readonly params: Assignment;
  readonly before: IntervalSet;
  readonly after: IntervalSet;
}

/** Lösungsmengen beider Aussagen für eine Parameterbelegung. */
export function compareStatements(a: ExprNode, b: ExprNode, x: VarName, params: Assignment, allowed: IntervalSet): StatementComparison {
  const before = intersect(solutionSet(a, x, params), allowed);
  const after = intersect(solutionSet(b, x, params), allowed);
  const ab = subset(before, after);
  const ba = subset(after, before);
  const relation = ab && ba ? 'equivalent' : ab ? 'implied' : ba ? 'lost-solutions' : 'not-equivalent';
  return { relation, unknown: x, params, before, after };
}

const fmt = (x: number, r?: Rational): string => (r ? (r.den === 1 ? String(r.num) : `${r.num}/${r.den}`) : x.toFixed(3).replace('.', ',')).replace('-', '−');

export function checkStatementEquivalence(a: ExprNode, b: ExprNode, opts: EquivalenceOptions): EquivalenceOutcome {
  const vars = new Set([...variables(a), ...variables(b)]);
  // Lineare Gleichungssysteme in zwei Variablen: exakt in ℝ²
  if (vars.size === 2) {
    const [v1, v2] = [...vars].sort() as [string, string];
    const sa = solveSystem(a, v1, v2);
    const sb = solveSystem(b, v1, v2);
    if (sa && sb) {
      const ab = systemSubset(sa, sb);
      const ba = systemSubset(sb, sa);
      const evidence = { method: 'symbolic' as const, samples: 0, confidence: 1 };
      if (ab && ba) return { relation: 'equivalent', evidence, lostPoints: [] };
      const relation = ab ? 'implied' : ba ? 'lost-solutions' : 'not-equivalent';
      return {
        relation,
        evidence,
        lostPoints: [],
        note: `Vorher: ${formatSystemSolution(sa, v1, v2)}; jetzt: ${formatSystemSolution(sb, v1, v2)}.`,
      };
    }
  }
  // Lineare Systeme in drei oder vier Variablen (Gauß): exakt in ℝⁿ
  if (vars.size >= 3 && vars.size <= 4 && isOp(a, 'And') && isOp(b, 'And')) {
    const vs = [...vars].sort();
    const sa = solveLinear(a, vs);
    const sb = solveLinear(b, vs);
    const ra = systemRows(a, vs);
    const rb = systemRows(b, vs);
    if (sa && sb && ra && rb) {
      const ab = affineSubset(sa, rb);
      const ba = affineSubset(sb, ra);
      const evidence = { method: 'symbolic' as const, samples: 0, confidence: 1 };
      if (ab && ba) return { relation: 'equivalent', evidence, lostPoints: [] };
      const relation = ab ? 'implied' : ba ? 'lost-solutions' : 'not-equivalent';
      return { relation, evidence, lostPoints: [], note: `Vorher: ${formatAffine(sa, vs)}; jetzt: ${formatAffine(sb, vs)}.` };
    }
  }
  const x = unknownOf(vars, opts.domain) ?? 'x';
  const others = [...vars].filter((v) => v !== x);
  const specs = specsFor(others, opts.domain).map((s) => ({ ...s, role: 'parameter' as const }));
  const allowed = allowedSet(opts.domain.variables.find((v) => v.name === x));
  const rng = createRng(opts.seed ?? 0x5e7);
  const paramSets: Assignment[] = others.length ? samplePoints(specs, opts.domain, 3, rng) : [{}];
  if (paramSets.length === 0) return { relation: 'undecided', evidence: { method: 'numeric', samples: 0, confidence: 0 }, lostPoints: [] };

  const results = paramSets.map((p) => compareStatements(a, b, x, p, allowed));
  const bad = results.find((r) => r.relation === 'not-equivalent') ?? results.find((r) => r.relation !== 'equivalent');
  const evidence = { method: 'numeric' as const, samples: results.length, confidence: 1 - 1e-6 };
  const shown = bad ?? results[0]!;
  const sets = others.length === 0 ? { sets: { unknown: x, before: shown.before, after: shown.after } } : {};
  if (!bad) return { relation: 'equivalent', evidence, lostPoints: [], ...sets };

  const d = difference(bad.before, bad.after)!;
  const val = d.exact ?? Q.fromNumber(d.x) ?? Q.ZERO;
  const witness: Assignment = { ...bad.params, [x]: val };
  const word = (n: string) => `${x} = ${n}`;
  // Bei Ungleichungen ist eine größere Lösungsmenge kein „erlaubtes Quadrieren“, sondern ein Fehler
  const hasInequality = [a, b].some((s) => atomsOfStmt(s).some((r) => r.kind === 'op' && r.op !== 'Equal'));
  if (bad.relation === 'implied' && !hasInequality && results.every((r) => r.relation !== 'lost-solutions' && r.relation !== 'not-equivalent')) {
    const extra = subtract(bad.after, bad.before);
    const pts = extra.filter((i) => i.lo.value === i.hi.value).map((i) => fmt(i.lo.value, i.lo.exact));
    return {
      relation: 'implied',
      evidence,
      ...sets,
      witness,
      lostPoints: [],
      note: pts.length ? `Neu hinzugekommen: ${pts.map(word).join(', ')} – Probe nötig.` : 'Die neue Zeile hat mehr Lösungen – Probe nötig.',
    };
  }
  if (bad.relation === 'lost-solutions' && results.every((r) => r.relation !== 'implied' && r.relation !== 'not-equivalent')) {
    const lost = subtract(bad.before, bad.after);
    const pts = lost.filter((i) => i.lo.value === i.hi.value);
    return {
      relation: 'lost-solutions',
      evidence,
      ...sets,
      witness,
      lostPoints: pts.filter((p) => p.lo.exact).map((p) => ({ ...bad.params, [x]: p.lo.exact! })),
      note: pts.length ? `Verloren: ${pts.map((p) => word(fmt(p.lo.value, p.lo.exact))).join(', ')}.` : `Ein Teil der Lösungsmenge fehlt, z. B. ${word(fmt(d.x, d.exact))}.`,
    };
  }
  return {
    relation: 'not-equivalent',
    evidence,
    ...sets,
    witness,
    lostPoints: [],
    note: `${word(fmt(d.x, d.exact))} erfüllt nur ${d.onlyInA ? 'die alte' : 'die neue'} Zeile.`,
  };
}

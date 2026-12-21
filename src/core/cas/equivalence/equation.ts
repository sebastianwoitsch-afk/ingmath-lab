/**
 * Äquivalenz zweier Gleichungen = gleiche Lösungsmenge.
 * Mit f₁ = l₁ − r₁ und f₂ = l₂ − r₂:
 *  1. Lösungsraster: an allen „didaktischen“ rationalen Stellen muss gelten
 *     f₁ = 0 ⇔ f₂ = 0 (inkl. Scheinlösungen, wo f₁ undefiniert ist).
 *  2. Verhältnis f₂/f₁: konstant ⇒ äquivalent (Seiten addiert/mit c ≠ 0 multipliziert).
 *  3. Nicht konstant, eine Variable: Vorzeichenwechsel von f₁ bzw. f₂ zwischen
 *     Stichproben per Bisektion lokalisieren → verlorene/gewonnene irrationale Lösungen.
 */
import { add, isOp, neg, variables } from '../../math/ast';
import { satisfiesDomain, samplePoints, specsFor } from '../../math/domain';
import { evalFloat, evaluate, valueToNumber } from '../../math/evaluate';
import * as Q from '../../math/rational';
import { createRng } from '../../math/random';
import type { Assignment, ExprNode, Rational, VariableSpec, DomainSpec } from '../../math/types';
import type { EquivalenceOptions, EquivalenceOutcome } from './outcome';

const difference = (eqn: ExprNode): ExprNode => {
  if (!isOp(eqn, 'Equal')) throw new Error('Keine Gleichung');
  return add(eqn.args[0]!, neg(eqn.args[1]!));
};

/** Rationale Kandidaten p/q mit |p| ≤ 12, q ≤ 6 (typische Lösungen von Übungsgleichungen). */
function solutionGrid(): Rational[] {
  const seen = new Map<string, Rational>();
  for (let q = 1; q <= 6; q++)
    for (let p = -12; p <= 12; p++) {
      const r = Q.rat(p, q);
      seen.set(`${r.num}/${r.den}`, r);
    }
  return [...seen.values()];
}
const GRID = solutionGrid();

const isZeroAt = (f: ExprNode, a: Assignment): boolean | undefined => {
  const v = evaluate(f, a);
  if (!v) return undefined;
  return v.exact ? Q.isZero(v.value) : Math.abs(v.value) < 1e-12;
};

function gridMismatch(f1: ExprNode, f2: ExprNode, spec: VariableSpec, domain: DomainSpec): Assignment | undefined {
  for (const x of GRID) {
    const a = { [spec.name]: x };
    if (!satisfiesDomain(a, [spec], domain)) continue;
    const z1 = isZeroAt(f1, a);
    const z2 = isZeroAt(f2, a);
    // Lösung nur auf einer Seite (andere Seite ≠ 0 oder undefiniert = Scheinlösung/verlorene Lösung)
    if ((z1 === true && z2 !== true) || (z2 === true && z1 !== true)) return a;
  }
  return undefined;
}

const f = (e: ExprNode, name: string, x: number): number | undefined => evalFloat(e, { [name]: x });

const GRID_MIN = -20;
const GRID_MAX = 20;
const GRID_STEP = 0.01;

function inSetFloat(x: number, spec: VariableSpec): boolean {
  switch (spec.set) {
    case 'R+':
      return x > 0;
    case 'R0+':
      return x >= 0;
    case 'R*':
      return x !== 0;
    default:
      return true;
  }
}

/**
 * Reelle Nullstellen (mit Vorzeichenwechsel) auf einem feinen Raster,
 * per Bisektion verfeinert; Pole werden aussortiert.
 */
function signChangeRoots(e: ExprNode, spec: VariableSpec): number[] {
  const roots: number[] = [];
  let px = GRID_MIN;
  let pv = f(e, spec.name, px);
  for (let i = 1; GRID_MIN + i * GRID_STEP <= GRID_MAX; i++) {
    const x = GRID_MIN + i * GRID_STEP;
    const v = inSetFloat(x, spec) ? f(e, spec.name, x) : undefined;
    if (pv !== undefined && v !== undefined && Math.sign(pv) !== Math.sign(v) && pv !== 0) {
      let a = px;
      let b = x;
      let fa = pv;
      for (let k = 0; k < 60; k++) {
        const m = (a + b) / 2;
        const fm = f(e, spec.name, m);
        if (fm === undefined) break;
        if (Math.sign(fm) === Math.sign(fa)) [a, fa] = [m, fm];
        else b = m;
      }
      const c = (a + b) / 2;
      const fc = f(e, spec.name, c);
      if (fc !== undefined && Math.abs(fc) < 1e-6) roots.push(c);
    }
    px = x;
    pv = v;
  }
  return roots;
}

const sameRoots = (r1: readonly number[], r2: readonly number[]): number | undefined => {
  const missing = (xs: readonly number[], ys: readonly number[]) => xs.find((x) => !ys.some((y) => Math.abs(x - y) < 1e-6));
  return missing(r1, r2) ?? missing(r2, r1);
};

export function checkEquationEquivalence(a: ExprNode, b: ExprNode, opts: EquivalenceOptions): EquivalenceOutcome {
  const f1 = difference(a);
  const f2 = difference(b);
  const vars = [...new Set([...variables(f1), ...variables(f2)])];
  const specs = specsFor(vars, opts.domain);
  const rng = createRng(opts.seed ?? 0xe9);

  if (specs.length === 1) {
    const miss = gridMismatch(f1, f2, specs[0]!, opts.domain);
    if (miss) {
      return {
        relation: 'not-equivalent',
        evidence: { method: 'numeric', samples: GRID.length, confidence: 1 },
        witness: miss,
        lostPoints: [],
        note: 'Die Lösungsmengen der beiden Gleichungen unterscheiden sich.',
      };
    }
  }

  const points = samplePoints(specs, opts.domain, opts.samples ?? 40, rng);
  const ratios: { r: number }[] = [];
  for (const p of points) {
    const v1 = evaluate(f1, p);
    const v2 = evaluate(f2, p);
    if (!v1 || !v2) continue;
    const n1 = valueToNumber(v1);
    const n2 = valueToNumber(v2);
    if (Math.abs(n1) < 1e-12) continue;
    ratios.push({ r: n2 / n1 });
  }
  if (ratios.length < 3) {
    return { relation: 'undecided', evidence: { method: 'numeric', samples: ratios.length, confidence: 0 }, lostPoints: [] };
  }

  const r0 = ratios[0]!.r;
  const constant = ratios.every(({ r }) => Math.abs(r - r0) <= 1e-9 * Math.max(1, Math.abs(r0))) && Math.abs(r0) > 1e-12;
  if (constant) {
    return { relation: 'equivalent', evidence: { method: 'numeric', samples: ratios.length, confidence: 1 - 1e-6 }, lostPoints: [] };
  }

  const spec = specs[0];
  if (specs.length === 1 && spec && (spec.set === 'R' || spec.set === 'R+' || spec.set === 'R0+' || spec.set === 'R*')) {
    const diff = sameRoots(signChangeRoots(f1, spec), signChangeRoots(f2, spec));
    if (diff !== undefined) {
      return {
        relation: 'not-equivalent',
        evidence: { method: 'numeric', samples: ratios.length, confidence: 0.99 },
        lostPoints: [],
        note: `Bei ${spec.name} ≈ ${diff.toFixed(3)} geht eine Lösung verloren oder kommt hinzu.`,
      };
    }
  }

  return { relation: 'equivalent', evidence: { method: 'numeric', samples: ratios.length, confidence: 0.95 }, lostPoints: [] };
}

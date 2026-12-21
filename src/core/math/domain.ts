/** Definitionsbereiche: Zugehörigkeit prüfen und Stichproben ziehen. */
import { evaluate, valueToNumber } from './evaluate';
import * as Q from './rational';
import type { SeededRandom } from './random';
import type { Assignment, DomainSpec, NumberSet, Rational, VarName, VariableSpec } from './types';

export function inNumberSet(r: Rational, set: NumberSet): boolean {
  switch (set) {
    case 'R':
      return true;
    case 'R+':
      return r.num > 0;
    case 'R0+':
      return r.num >= 0;
    case 'R*':
      return r.num !== 0;
    case 'Z':
      return r.den === 1;
    case 'N':
      return r.den === 1 && r.num >= 0;
    case 'N+':
      return r.den === 1 && r.num >= 1;
  }
}

/** Variablen ohne Angabe im DomainSpec gelten als reell. */
export function specsFor(vars: Iterable<VarName>, domain: DomainSpec): VariableSpec[] {
  return [...vars].sort().map(
    (name) => domain.variables.find((v) => v.name === name) ?? { name, set: 'R', role: 'unknown' },
  );
}

export function satisfiesDomain(a: Assignment, specs: readonly VariableSpec[], domain: DomainSpec): boolean {
  for (const s of specs) {
    const v = a[s.name];
    if (!v || !inNumberSet(v, s.set)) return false;
    if (s.excluded?.some((x) => Q.eq(x, v))) return false;
  }
  for (const c of domain.conditions ?? []) {
    if (c.kind !== 'op' || c.args.length !== 2) continue;
    const l = evaluate(c.args[0]!, a);
    const r = evaluate(c.args[1]!, a);
    if (!l || !r) return false;
    const d = valueToNumber(l) - valueToNumber(r);
    const ok =
      c.op === 'Less' ? d < 0 : c.op === 'LessEqual' ? d <= 0 : c.op === 'Greater' ? d > 0 : c.op === 'GreaterEqual' ? d >= 0 : c.op === 'Equal' ? d === 0 : c.op === 'NotEqual' ? d !== 0 : true;
    if (!ok) return false;
  }
  return true;
}

const DENOMINATORS = [1, 1, 1, 1, 2, 2, 3, 4, 5, 7] as const;

function randomValue(set: NumberSet, rng: SeededRandom): Rational {
  const integer = set === 'Z' || set === 'N' || set === 'N+';
  const den = integer ? 1 : rng.pick(DENOMINATORS);
  let n = rng.int(-13, 13);
  if (set === 'R+' || set === 'N+') n = Math.abs(n) || 1;
  if (set === 'R0+' || set === 'N') n = Math.abs(n);
  if (set === 'R*' && n === 0) n = 1;
  return Q.rat(n, den);
}

/** Zufällige, gültige Belegungen (Rejection-Sampling). */
export function samplePoints(
  specs: readonly VariableSpec[],
  domain: DomainSpec,
  count: number,
  rng: SeededRandom,
): Assignment[] {
  const out: Assignment[] = [];
  for (let tries = 0; out.length < count && tries < count * 20; tries++) {
    const a: Record<VarName, Rational> = {};
    for (const s of specs) a[s.name] = randomValue(s.set, rng);
    if (satisfiesDomain(a, specs, domain)) out.push(a);
  }
  return out;
}

/** Typische Problemstellen (0, ±1, ±2, ±½, 3) je Variable – findet Definitionslücken wie x/x. */
export function specialPoints(
  specs: readonly VariableSpec[],
  domain: DomainSpec,
  rng: SeededRandom,
): Assignment[] {
  const specials = [0, 1, -1, 2, -2, 3, -3].map((n) => Q.rat(n)).concat([Q.rat(1, 2), Q.rat(-1, 2)]);
  const out: Assignment[] = [];
  for (const s of specs) {
    for (const v of specials) {
      const base = samplePoints(specs, { variables: [] }, 1, rng)[0] ?? {};
      const a = { ...base, [s.name]: v };
      if (satisfiesDomain(a, specs, domain)) out.push(a);
    }
  }
  return out;
}

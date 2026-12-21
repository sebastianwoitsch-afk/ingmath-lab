/**
 * Äquivalenz zweier Terme.
 *  1. Numerik: zufällige rationale Stichproben + Sonderstellen (0, ±1, ±½ …),
 *     exakt gerechnet, wo möglich. Ein exakter Unterschied ist ein Beweis
 *     der NICHT-Äquivalenz.
 *  2. Domain: Stellen, an denen nur eine Seite definiert ist → 'equivalent-restricted'.
 *  3. Symbolik (optional): CortexJS beweist a − b ≡ 0 → confidence 1.
 */
import { neg, add, variables } from '../../math/ast';
import { samplePoints, specialPoints, specsFor } from '../../math/domain';
import { evaluate, valuesEqual } from '../../math/evaluate';
import { createRng } from '../../math/random';
import type { Assignment, ExprNode } from '../../math/types';
import type { EquivalenceOptions, EquivalenceOutcome } from './outcome';

const MAX_LOST = 3;

export function checkExpressionEquivalence(a: ExprNode, b: ExprNode, opts: EquivalenceOptions): EquivalenceOutcome {
  const vars = new Set([...variables(a), ...variables(b)]);
  const specs = specsFor(vars, opts.domain);
  const rng = createRng(opts.seed ?? 0x1ae);
  const points: Assignment[] =
    vars.size === 0
      ? [{}]
      : [...samplePoints(specs, opts.domain, opts.samples ?? 24, rng), ...specialPoints(specs, opts.domain, rng)];

  const lostPoints: Assignment[] = [];
  let compared = 0;
  let allExact = true;
  let floatWitness: Assignment | undefined;

  for (const p of points) {
    const va = evaluate(a, p);
    const vb = evaluate(b, p);
    if (!va && !vb) continue;
    if (!va || !vb) {
      if (lostPoints.length < MAX_LOST) lostPoints.push(p);
      continue;
    }
    compared++;
    allExact &&= va.exact && vb.exact;
    if (!valuesEqual(va, vb)) {
      if (va.exact && vb.exact) {
        return { relation: 'not-equivalent', evidence: { method: 'numeric', samples: compared, confidence: 1 }, witness: p, lostPoints };
      }
      floatWitness ??= p;
    }
  }

  if (floatWitness) {
    return { relation: 'not-equivalent', evidence: { method: 'numeric', samples: compared, confidence: 0.99 }, witness: floatWitness, lostPoints };
  }
  if (compared < 3 && vars.size > 0) {
    return { relation: 'undecided', evidence: { method: 'numeric', samples: compared, confidence: 0 }, lostPoints };
  }

  const relation = lostPoints.length > 0 ? 'equivalent-restricted' : 'equivalent';
  const note = lostPoints.length > 0 ? 'Gleichheit gilt nicht an allen Stellen des Definitionsbereichs.' : undefined;
  const base = { relation, lostPoints, ...(note ? { note } : {}) } as const;

  if (vars.size === 0 && allExact) {
    return { ...base, evidence: { method: 'numeric', samples: compared, confidence: 1 } };
  }
  if (opts.adapter?.provesZero(add(a, neg(b)), opts.domain) === 'zero') {
    return { ...base, evidence: { method: 'symbolic+numeric', samples: compared, confidence: 1 } };
  }
  return { ...base, evidence: { method: 'numeric', samples: compared, confidence: 1 - 1e-6 } };
}

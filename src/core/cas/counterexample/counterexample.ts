/**
 * „Mit Zahlen testen“: findet eine möglichst einfache Belegung, an der alte
 * und neue Zeile verschiedene Werte haben, und liefert beide Rechenwege.
 * Bevorzugt: kleine, verschiedene Werte; 0 und 1 zuletzt (verstecken Fehler).
 */
import { variables } from '../../math/ast';
import { satisfiesDomain, specsFor } from '../../math/domain';
import { valuesEqual } from '../../math/evaluate';
import * as Q from '../../math/rational';
import { traceEvaluation, type Trace } from '../../math/trace';
import type { Assignment, DomainSpec, ExprNode, Rational, VarName } from '../../math/types';
import type { Counterexample, CounterexamplePolicy, EvaluationTrace } from '../types';

export const DEFAULT_COUNTEREXAMPLE_POLICY: CounterexamplePolicy = {
  candidates: [
    // positive, kleine, verschiedene Werte zuerst; negative nur, wenn nötig (z. B. Betrag/Vorzeichen-Fehler)
    Q.rat(2), Q.rat(3), Q.rat(4), Q.rat(5), Q.rat(-1), Q.rat(-2), Q.rat(1, 2), Q.rat(6),
    Q.rat(-3), Q.rat(1, 3), Q.rat(9), Q.rat(1), Q.rat(0),
  ],
  maxAbsIntermediate: 1000,
};

const MAX_TUPLES = 600;

/** Index-Tupel nach steigender Indexsumme (= „Einfachheit“), optional nur paarweise verschiedene. */
function* tuples(k: number, n: number, distinct: boolean): Generator<number[]> {
  for (let total = 0; total <= k * (n - 1); total++) {
    const rec = function* (prefix: number[], left: number): Generator<number[]> {
      if (prefix.length === k) {
        if (left === 0) yield prefix;
        return;
      }
      for (let i = 0; i < n && i <= left; i++) {
        if (distinct && prefix.includes(i)) continue;
        yield* rec([...prefix, i], left - i);
      }
    };
    yield* rec([], total);
  }
}

const asEvalTrace = (expr: ExprNode, t: Trace): EvaluationTrace => ({
  expr,
  substituted: t.substituted,
  steps: t.steps,
  value: t.value,
});

export function findCounterexample(
  before: ExprNode,
  after: ExprNode,
  domain: DomainSpec,
  policy: CounterexamplePolicy = DEFAULT_COUNTEREXAMPLE_POLICY,
): Counterexample | undefined {
  const vars: VarName[] = [...new Set([...variables(before), ...variables(after)])].sort();
  const specs = specsFor(vars, domain);
  const cands = policy.candidates;
  let fallback: Counterexample | undefined;
  let tried = 0;

  for (const distinct of vars.length > 1 && vars.length <= cands.length ? [true, false] : [false]) {
    for (const idx of tuples(vars.length, cands.length, distinct)) {
      if (++tried > MAX_TUPLES) break;
      const env: Record<VarName, Rational> = {};
      vars.forEach((v, i) => (env[v] = cands[idx[i]!]!));
      const a: Assignment = env;
      if (!satisfiesDomain(a, specs, domain)) continue;

      const tb = traceEvaluation(before, a);
      const ta = traceEvaluation(after, a);
      if (!tb || !ta) continue;
      const vb = tb.exact ? { exact: true as const, value: tb.value as Rational } : { exact: false as const, value: tb.value as number };
      const va = ta.exact ? { exact: true as const, value: ta.value as Rational } : { exact: false as const, value: ta.value as number };
      if (valuesEqual(vb, va)) continue;

      const ce: Counterexample = { assignment: a, before: asEvalTrace(before, tb), after: asEvalTrace(after, ta), exact: tb.exact && ta.exact };
      const small = Math.max(tb.maxAbs, ta.maxAbs) <= policy.maxAbsIntermediate;
      if (ce.exact && small) return ce;
      fallback ??= ce;
    }
  }
  return fallback;
}

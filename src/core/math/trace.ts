/**
 * Rechenweg mit eingesetzten Zahlen: setzt die Belegung ein und rechnet
 * schrittweise die jeweils innersten rein numerischen Teilterme aus.
 *   (a+b)^2, a=2, b=3  →  (2+3)^2  →  5^2  →  25
 */
import { isNum, numR, substitute, walk } from './ast';
import { resolveDerive } from './derive';
import { hasIntegral } from './integrate';
import { evalExact, evaluate } from './evaluate';
import { toLatex } from './latex';
import { asLatex, type Assignment, type ExprNode, type Latex, type Rational } from './types';

export interface Trace {
  readonly substituted: Latex;
  readonly steps: readonly Latex[];
  readonly value: Rational | number;
  readonly exact: boolean;
  /** Größter Betrag aller auftretenden Zahlen (Kopfrechen-Check). */
  readonly maxAbs: number;
}

/** Ein Reduktionsschritt: alle Op-Knoten mit ausschließlich Zahl-Argumenten exakt ausrechnen. */
function reduceOnce(n: ExprNode): { node: ExprNode; changed: boolean } {
  if (n.kind !== 'op') return { node: n, changed: false };
  if (n.args.every(isNum)) {
    const v = evalExact(n, {});
    if (typeof v !== 'string') return { node: numR(v), changed: true };
    return { node: n, changed: false };
  }
  let changed = false;
  const args = n.args.map((a) => {
    const r = reduceOnce(a);
    changed ||= r.changed;
    return r.node;
  });
  return { node: { ...n, args }, changed };
}

function maxAbsIn(n: ExprNode): number {
  let m = 0;
  for (const [x] of walk(n)) if (isNum(x)) m = Math.max(m, Math.abs(x.value.num), x.value.den);
  return m;
}

export function traceEvaluation(raw: ExprNode, env: Assignment, maxSteps = 25): Trace | undefined {
  const expr = resolveDerive(raw);
  const final = evaluate(expr, env);
  if (!final) return undefined;
  if (hasIntegral(expr)) return undefined;
  const nodeEnv: Record<string, ExprNode> = {};
  for (const [k, v] of Object.entries(env)) nodeEnv[k] = numR(v);

  let cur = substitute(expr, nodeEnv);
  const substituted = asLatex(toLatex(cur));
  const steps: Latex[] = [];
  let maxAbs = maxAbsIn(cur);
  for (let i = 0; i < maxSteps && !isNum(cur); i++) {
    const r = reduceOnce(cur);
    if (!r.changed) break;
    cur = r.node;
    maxAbs = Math.max(maxAbs, maxAbsIn(cur));
    steps.push(asLatex(toLatex(cur)));
  }
  if (!final.exact) steps.push(asLatex(`\\approx ${final.value.toFixed(4)}`));
  return { substituted, steps, value: final.value, exact: final.exact, maxAbs };
}

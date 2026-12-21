/**
 * Anschauung zu einer Gleichung oder Ungleichung in einer Variablen: Gleichung → beide Seiten als
 * Graphen mit den Schnittpunkten (Lösungen); Ungleichung → Lösungsmenge auf dem Zahlenstrahl.
 */
import { isOp, variables } from '../math/ast';
import { evalFloat } from '../math/evaluate';
import { toLatex } from '../math/latex';
import { asLatex, type ExprNode } from '../math/types';
import type { PlotSpec } from './plot';
import type { IntervalSet } from './solve/intervals';
import { solutionSet } from './solve/solve';

export type Visual = { readonly kind: 'graph'; readonly plot: PlotSpec } | { readonly kind: 'line'; readonly set: IntervalSet; readonly variable: string };

const INEQ = ['Less', 'Greater', 'LessEqual', 'GreaterEqual', 'NotEqual'];

export function visualFor(stmt: ExprNode, x: string): Visual | undefined {
  if (stmt.kind !== 'op') return undefined;
  const vars = [...variables(stmt)];
  if (vars.length !== 1 || vars[0] !== x) return undefined;
  let set: IntervalSet;
  try {
    set = solutionSet(stmt, x);
  } catch {
    return undefined;
  }
  if (INEQ.includes(stmt.op) || (isOp(stmt, 'And') && stmt.args.every((a) => a.kind === 'op' && INEQ.includes(a.op)))) return { kind: 'line', set, variable: x };
  if (!isOp(stmt, 'Equal')) return undefined;
  const [l, r] = stmt.args as [ExprNode, ExprNode];
  const sols = set.filter((i) => i.lo.value === i.hi.value && Number.isFinite(i.lo.value)).map((i) => i.lo.value);
  if (set.some((i) => i.lo.value !== i.hi.value)) return undefined; // unendlich viele Lösungen: kein Schnittbild
  // Fenster um die Lösungen (mindestens 6 breit), sonst um den Ursprung
  const mid = sols.length ? (Math.min(...sols) + Math.max(...sols)) / 2 : 0;
  const half = Math.max(3, sols.length ? (Math.max(...sols) - Math.min(...sols)) / 2 + 2.5 : 5);
  const lo = Math.floor(mid - half);
  const hi = Math.ceil(mid + half);
  const ys: number[] = [];
  for (let i = 0; i <= 120; i++) {
    const t = lo + ((hi - lo) * i) / 120;
    for (const side of [l, r]) {
      const v = evalFloat(side, { [x]: t });
      if (v !== undefined && Number.isFinite(v)) ys.push(v);
    }
  }
  if (ys.length < 20) return undefined;
  ys.sort((a, b) => a - b);
  const solYs = sols.map((s) => evalFloat(l, { [x]: s }) ?? 0);
  const y0 = Math.floor(Math.min(ys[Math.floor(ys.length * 0.05)]!, ...solYs) - 1.5);
  const y1 = Math.ceil(Math.max(ys[Math.floor(ys.length * 0.95)]!, ...solYs) + 1.5);
  const v = x === 'x' ? {} : { variable: x };
  return {
    kind: 'graph',
    plot: {
      curves: [
        { latex: asLatex(toLatex(l)), label: 'linke Seite', ...v },
        { latex: asLatex(toLatex(r)), tone: 'second', label: 'rechte Seite', ...v },
      ],
      x: [lo, hi],
      y: [y0, y1],
      points: sols.map((s, i) => ({ x: s, y: solYs[i]!, label: `${x} = ${Number.isInteger(s) ? s : s.toFixed(2).replace('.', ',')}` })),
    },
  };
}

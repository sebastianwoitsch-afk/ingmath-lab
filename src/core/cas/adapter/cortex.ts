/**
 * Einziger Berührungspunkt zur CortexJS Compute Engine.
 * Die Engine wird erst beim ersten Gebrauch erzeugt (schneller App-Start).
 */
import { ComputeEngine } from '@cortex-js/compute-engine';
import { evalFloat } from '../../math/evaluate';
import { toLatex } from '../../math/latex';
import { asLatex, type ExprNode, type Latex, type ParseResult } from '../../math/types';
import type { CasAdapter, ZeroProof } from '../types';
import { fromMathJson, lineKindOf, toMathJson } from './mathjson';

type BoxInput = Parameters<ComputeEngine['box']>[0];

const isZeroJson = (j: unknown): boolean => j === 0 || (typeof j === 'object' && j !== null && (j as { num?: unknown }).num === '0');

export function createCortexAdapter(): CasAdapter {
  let engine: ComputeEngine | undefined;
  const ce = (): ComputeEngine => (engine ??= new ComputeEngine());

  return {
    parse(latex: Latex): ParseResult {
      if (latex.trim() === '') return { ok: false, latex, error: { message: 'Leere Zeile' } };
      try {
        const ast = fromMathJson(ce().parse(latex, { form: 'raw' }).json);
        return { ok: true, term: { latex, ast, kind: lineKindOf(ast) } };
      } catch (e) {
        return { ok: false, latex, error: { message: e instanceof Error ? e.message : 'Nicht lesbar' } };
      }
    },

    toLatex: (ast: ExprNode): Latex => asLatex(toLatex(ast)),

    canonical(ast: ExprNode): ExprNode {
      try {
        return fromMathJson(ce().box(toMathJson(ast) as BoxInput).simplify().json);
      } catch {
        return ast;
      }
    },

    provesZero(expr: ExprNode): ZeroProof {
      try {
        const boxed = ce().box(toMathJson(expr) as BoxInput);
        if (isZeroJson(boxed.simplify().json)) return 'zero';
        const expanded = ce().box(['Expand', toMathJson(expr)] as BoxInput).evaluate();
        if (isZeroJson(expanded.simplify().json)) return 'zero';
      } catch {
        /* Engine-Fehler ⇒ kein Beweis, numerische Evidenz bleibt gültig */
      }
      return 'unknown';
    },

    evaluateFloat: (ast, at) => evalFloat(ast, at),
  };
}

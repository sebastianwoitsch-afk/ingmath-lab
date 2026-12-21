/**
 * Schlanker Adapter: eigener LaTeX-Parser + eigener Evaluator.
 * Symbolische Nullbeweise liefert optional ein nachgeladener Prover
 * (CortexJS), sobald er verfügbar ist – bis dahin zählt die (exakte) Numerik.
 */
import { evalFloat } from '../../math/evaluate';
import { toLatex } from '../../math/latex';
import { asLatex, type DomainSpec, type ExprNode, type Latex, type ParseResult } from '../../math/types';
import type { CasAdapter, ZeroProof } from '../types';
import { LatexParseError, parseLatex } from './latex-parser';
import { lineKindOf } from './mathjson';

export interface SymbolicProver {
  provesZero(expr: ExprNode, domain: DomainSpec): ZeroProof;
  canonical(ast: ExprNode): ExprNode;
}

export interface LiteAdapter extends CasAdapter {
  /** Prover nachrüsten (z. B. nach dynamischem Import der Compute Engine). */
  attachProver(p: SymbolicProver): void;
  readonly hasProver: boolean;
}

export function createLiteAdapter(): LiteAdapter {
  let prover: SymbolicProver | undefined;
  return {
    get hasProver() {
      return !!prover;
    },
    attachProver(p) {
      prover = p;
    },
    parse(latex: Latex): ParseResult {
      if (latex.trim() === '') return { ok: false, latex, error: { message: 'Leere Zeile' } };
      try {
        const ast = parseLatex(latex);
        return { ok: true, term: { latex, ast, kind: lineKindOf(ast) } };
      } catch (e) {
        return { ok: false, latex, error: { message: e instanceof LatexParseError ? e.message : 'Nicht lesbar' } };
      }
    },
    toLatex: (ast) => asLatex(toLatex(ast)),
    canonical: (ast) => prover?.canonical(ast) ?? ast,
    provesZero: (expr, domain) => prover?.provesZero(expr, domain) ?? 'unknown',
    evaluateFloat: (ast, at) => evalFloat(ast, at),
  };
}

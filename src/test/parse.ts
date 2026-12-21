import { createCortexAdapter } from '../core/cas/adapter/cortex';
import { asLatex, type ExprNode, type MathTerm } from '../core/math/types';

export const adapter = createCortexAdapter();

export function term(latex: string): MathTerm {
  const r = adapter.parse(asLatex(latex));
  if (!r.ok) throw new Error(`Parse-Fehler in Test: ${latex} – ${r.error.message}`);
  return r.term;
}

export const P = (latex: string): ExprNode => term(latex).ast;

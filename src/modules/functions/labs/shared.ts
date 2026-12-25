/** Gemeinsame Bausteine der Funktions-Labs: Basisfunktionen und numerischer Abgleich. */
import { parseLatex } from '@core/cas/adapter/latex-parser';
import { isOp } from '@core/math/ast';
import { evalFloat } from '@core/math/evaluate';
import type { ExprNode } from '@core/math/types';

export interface BaseFn {
  readonly label: string;
  /** LaTeX mit Platzhalter U für das innere Argument. */
  readonly tpl: string;
  readonly f: (u: number) => number;
}

export const BASE_FNS: readonly BaseFn[] = [
  { label: 'x²', tpl: '\\left(U\\right)^2', f: (u) => u * u },
  { label: '√x', tpl: '\\sqrt{U}', f: (u) => (u >= 0 ? Math.sqrt(u) : NaN) },
  { label: '|x|', tpl: '\\left|U\\right|', f: (u) => Math.abs(u) },
  { label: 'eˣ', tpl: 'e^{U}', f: (u) => Math.exp(u) },
  { label: 'x³', tpl: '\\left(U\\right)^3', f: (u) => u * u * u },
];

/** Inneres Argument b(x − c) als LaTeX. */
export function inner(b: number, c: number): string {
  const shift = c === 0 ? 'x' : c > 0 ? `x-${c}` : `x+${-c}`;
  if (b === 1) return shift;
  return c === 0 ? `${b}x` : `${b}\\left(${shift}\\right)`;
}

/** a·f(b(x − c)) + d als LaTeX (ohne „y =“). */
export function transformedLatex(base: BaseFn, a: number, b: number, c: number, d: number): string {
  let core = base.tpl.replace('U', inner(b, c));
  if (base.tpl.startsWith('\\left(U')) core = b === 1 && c === 0 ? base.tpl.replace('\\left(U\\right)', 'x') : core;
  const pre = a === 1 ? '' : a === -1 ? '-' : `${a}\\cdot `;
  const tail = d === 0 ? '' : d > 0 ? `+${d}` : `${d}`;
  return `${pre}${core}${tail}`;
}

export function transformedAst(base: BaseFn, a: number, b: number, c: number, d: number): ExprNode {
  return parseLatex(`y=${transformedLatex(base, a, b, c, d)}`);
}

/** Rechte Seite von „y = …“ bzw. der Term selbst. */
export function rhsOf(ast: ExprNode): ExprNode {
  return isOp(ast, 'Equal') ? ast.args[1]! : ast;
}

const SAMPLES = [-2.5, -1.3, -0.4, 0.35, 1.1, 2.7, 3.6, 4.2, 5.3, 6.1, 7.4];

/** Stimmt ein Term numerisch mit g(x) überein (an den definierten Stützstellen)? */
export function matches(term: ExprNode, g: (x: number) => number): boolean {
  let hits = 0;
  for (const x of SAMPLES) {
    const want = g(x);
    const got = evalFloat(term, { x });
    if (!Number.isFinite(want)) {
      if (got !== undefined && Number.isFinite(got)) return false;
      continue;
    }
    if (got === undefined || Math.abs(got - want) > 1e-7 * Math.max(1, Math.abs(want))) return false;
    hits++;
  }
  return hits >= 3;
}

/**
 * Regeln Schritt 4: Polynomdivision für rationale Funktionen (Asymptote ablesen) und Kürzen
 * gemeinsamer Linearfaktoren (stetige Fortsetzung, hebbare Lücke).
 */
import type { RewriteRule } from '@core/cas/types';
import { add, div, isOp, variables } from '@core/math/ast';
import * as Q from '@core/math/rational';
import { asLatex, type Rational } from '@core/math/types';
import { degree, fromPoly, toPoly } from '../../equations/rules/poly';
import { fnRule, fnSkill } from '../ids';

const F12 = fnSkill('rational');
const F18 = fnSkill('continuity');

/** Polynomdivision P : Q → Quotient und Rest (Koeffizienten aufsteigend). */
export function polyDivide(p: readonly Rational[], q: readonly Rational[]): { quot: Rational[]; rem: Rational[] } | undefined {
  const dq = degree(q);
  if (dq < 0) return undefined;
  const rem = [...p];
  const quot: Rational[] = [];
  for (let k = degree(rem) - dq; k >= 0; k--) {
    const c = Q.div(rem[k + dq] ?? Q.ZERO, q[dq]!);
    if (!c) return undefined;
    quot[k] = c;
    for (let j = 0; j <= dq; j++) rem[k + j] = Q.sub(rem[k + j] ?? Q.ZERO, Q.mul(c, q[j]!));
  }
  for (let i = 0; i < quot.length; i++) quot[i] ??= Q.ZERO;
  return { quot, rem: rem.slice(0, Math.max(dq, 1)) };
}

/** P(x)/Q(x) mit Grad P ≥ Grad Q → ganzrationaler Teil + Rest/Q. */
export const rationalDivide: RewriteRule = {
  id: fnRule('poly-divide'),
  name: 'Polynomdivision',
  law: asLatex('\\frac{x^2+1}{x-1}=x+1+\\frac{2}{x-1}'),
  skills: [F12],
  apply(ast) {
    if (!isOp(ast, 'Divide')) return [];
    const vars = [...variables(ast)];
    if (vars.length !== 1) return [];
    const x = vars[0]!;
    const p = toPoly(ast.args[0]!, x);
    const q = toPoly(ast.args[1]!, x);
    if (!p || !q || degree(q) < 1 || degree(p) < degree(q)) return [];
    const r = polyDivide(p, q);
    if (!r) return [];
    const quot = fromPoly(r.quot, x);
    const result = degree(r.rem) < 0 ? quot : add(quot, div(fromPoly(r.rem, x), ast.args[1]!));
    return [{ ruleId: this.id, at: [], before: ast, after: result, result }];
  },
};

/** (x − a)·P / ((x − a)·Q) → P/Q: gemeinsamen Linearfaktor kürzen (bzw. Zähler durch Nenner teilen, wenn der Rest 0 ist). */
export const cancelFactor: RewriteRule = {
  id: fnRule('cancel-factor'),
  name: 'Gemeinsamen Faktor kürzen',
  law: asLatex('\\frac{x^2-9}{x-3}=x+3\\ (x\\neq 3)'),
  skills: [F18, F12],
  apply(ast) {
    if (!isOp(ast, 'Divide')) return [];
    const vars = [...variables(ast)];
    if (vars.length !== 1) return [];
    const x = vars[0]!;
    const p = toPoly(ast.args[0]!, x);
    const q = toPoly(ast.args[1]!, x);
    if (!p || !q || degree(q) < 1) return [];
    const r = polyDivide(p, q);
    if (!r || degree(r.rem) >= 0) return [];
    const result = fromPoly(r.quot, x);
    return [{ ruleId: this.id, at: [], before: ast, after: result, result }];
  },
};

export const RATIONAL_RULES: readonly RewriteRule[] = [cancelFactor, rationalDivide];

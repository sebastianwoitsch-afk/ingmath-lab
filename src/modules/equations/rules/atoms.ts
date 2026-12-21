/** Regeln auf einzelne Relationen einer Aussage anwenden (auch innerhalb von „oder“/„und“). */
import type { RewriteRule, RuleApplication } from '@core/cas/types';
import type { RuleId } from '@core/ids';
import { isNum, isOp, key, num, numR, op, sqrt } from '@core/math/ast';
import { tidy } from '@core/math/normalize';
import * as Q from '@core/math/rational';
import type { ExprNode, Latex, Rational } from '@core/math/types';
import type { SkillId } from '@core/ids';
import { isRel } from './poly';

type Rel = Extract<ExprNode, { kind: 'op' }>;

/** Ergebnis in die Aussage einsetzen; ein „oder“ im „oder“ wird flachgeklopft. */
function place(root: ExprNode, path: readonly number[], repl: ExprNode): ExprNode {
  if (path.length === 0) return repl;
  if (root.kind !== 'op') return root;
  const i = path[0]!;
  const args = root.args.flatMap((a, j) => (j === i ? (isOp(repl, root.op) ? repl.args : [repl]) : [a]));
  return { ...root, args };
}

/** Wendet f auf jede Relation an (Wurzel, bzw. Argumente von Or/And). */
export function atAtoms(ast: ExprNode, ruleId: RuleId, f: (rel: Rel) => ExprNode | undefined): RuleApplication[] {
  const out: RuleApplication[] = [];
  const visit = (n: ExprNode, path: number[]) => {
    if (isRel(n)) {
      const r = f(n as Rel);
      if (r && key(r) !== key(n)) out.push({ ruleId, at: path, before: n, after: r, result: place(ast, path, r) });
    } else if (isOp(n, 'Or') || isOp(n, 'And')) {
      n.args.forEach((a, i) => {
        if (path.length === 0) visit(a, [i]);
      });
    }
  };
  visit(ast, []);
  return out;
}

/** Ganze Aussage (für Regeln, die mehrere Relationen gemeinsam betrachten). */
export function atRoot(ast: ExprNode, ruleId: RuleId, f: (n: ExprNode) => ExprNode | undefined): RuleApplication[] {
  const r = f(ast);
  return r && key(r) !== key(ast) ? [{ ruleId, at: [], before: ast, after: r, result: r }] : [];
}

export const rel = (o: string, a: ExprNode, b: ExprNode): Rel => op(o as Rel['op'], tidy(a), tidy(b)) as Rel;

export function rule(id: RuleId, name: string, law: Latex, skills: readonly SkillId[], apply: (ast: ExprNode) => RuleApplication[]): RewriteRule {
  return { id, name, law, skills, apply };
}

/** √r exakt und vereinfacht: √(n/d) = √(n·d)/d = (k/d)·√m. */
export function surd(r: Rational): ExprNode {
  if (r.num < 0) throw new Error('negative Wurzel');
  const nd = r.num * r.den;
  let k = 1;
  for (let i = Math.floor(Math.sqrt(nd)); i >= 2; i--) {
    if (nd % (i * i) === 0) {
      k = i;
      break;
    }
  }
  const m = nd / (k * k);
  const coef = Q.rat(k, r.den);
  if (m === 1) return numR(coef);
  return Q.eq(coef, Q.ONE) ? sqrt(num(m)) : op('Multiply', numR(coef), sqrt(num(m)));
}

export const isNumber = (e: ExprNode): e is Extract<ExprNode, { kind: 'num' }> => isNum(e);

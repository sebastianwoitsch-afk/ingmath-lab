/** Rechenregeln für reine Zahlenterme in der üblichen Reihenfolge: Vorzeichen, Klammer, Hochzahl, Punkt, Strich. */
import { applyEverywhere } from '@core/cas/rules/helpers';
import type { RewriteRule } from '@core/cas/types';
import { isNum, isOp, numR, type OpNode } from '@core/math/ast';
import { evalExact } from '@core/math/evaluate';
import * as Q from '@core/math/rational';
import { asLatex, type ExprNode } from '@core/math/types';
import { grRule, grSkill } from '../ids';

const value = (n: ExprNode): ExprNode | undefined => {
  if (!isOp(n) || !n.args.every(isNum)) return undefined;
  const v = evalExact(n, {});
  return typeof v === 'string' ? undefined : numR(v);
};
type Local = (n: ExprNode) => ExprNode | undefined;
const rule = (slug: string, name: string, law: string, skills: readonly string[], local: Local, nested = false): RewriteRule => ({
  id: grRule(slug),
  name,
  law: asLatex(law),
  skills: skills.map(grSkill),
  apply: (ast) => applyEverywhere(ast, grRule(slug), local).filter((a) => !nested || a.at.length > 0),
});
const of = (...ops: readonly OpNode['op'][]): Local => (n) => (isOp(n) && ops.includes(n.op) ? value(n) : undefined);

export const signs = rule('signs', 'Zwei Minus werden plus', '-(-a)=+a', ['signed'], (n) => (isOp(n, 'Negate') && isNum(n.args[0]!) && n.args[0].value.num < 0 ? numR(Q.neg(n.args[0].value)) : undefined));
export const bracket = rule('bracket', 'Klammer zuerst', 'a\\cdot(b+c)', ['order'], of('Add'), true);
export const power = rule('power', 'Hochzahl vor Punkt', '3^2=9', ['order'], of('Power'));
export const times = rule('times', 'Punkt vor Strich', 'a+b\\cdot c=a+(b\\cdot c)', ['signed', 'order'], of('Multiply', 'Divide'));
export const addUp = rule('add', 'Zusammenrechnen', 'a-b=a+(-b)', ['signed', 'order'], of('Add', 'Negate'));

export const GR_RULES: readonly RewriteRule[] = [signs, bracket, power, times, addUp];

/**
 * Regeln für Funktionen: f(a) einsetzen, Zahlen ausrechnen, Scheitelpunktform herstellen,
 * Umkehrfunktion (nach x auflösen, x und y tauschen). Gleichungen und Ungleichungen
 * lösen die Generatoren mit den Strategien aus Modul 3.
 */
import { makeEvaluateAll } from '@core/cas/rules/common';
import { applyEverywhere } from '@core/cas/rules/helpers';
import type { RewriteRule, RuleApplication } from '@core/cas/types';
import { add, div, isNum, isOp, key, mul, neg, num, numR, op, pow, sym, substitute, variables } from '@core/math/ast';
import { tidy } from '@core/math/normalize';
import { degree, fromPoly, toPoly } from '../../equations/rules/poly';
import * as Q from '@core/math/rational';
import { asLatex, type ExprNode, type FunctionDef, type Rational } from '@core/math/types';
import { fnRule, fnSkill } from '../ids';
import { TRIG_EXP_RULES } from './trig-exp';
import { RATIONAL_RULES } from './rational';

const F1 = fnSkill('function-concept');
const F3 = fnSkill('quadratic');
const F6 = fnSkill('inverse');

/** f(a) → Term von f mit a statt x (braucht die Definitionen der Aufgabe). */
export function makeApply(defs: Readonly<Record<string, FunctionDef>> | undefined): RewriteRule {
  const id = fnRule('apply');
  return {
    id,
    name: 'Einsetzen: f(a) = Term mit a statt x',
    law: asLatex('f(x)=x^2+1\\implies f(3)=3^2+1'),
    skills: [F1],
    apply(ast) {
      return applyEverywhere(ast, id, (n) => {
        if (!isOp(n, 'Apply') || n.args[0]?.kind !== 'sym') return undefined;
        const d = defs?.[n.args[0].name];
        return d ? substitute(d.body, { [d.param]: n.args[1]! }) : undefined;
      });
    },
  };
}

export const applyStatic = makeApply(undefined);

/** Wie makeApply, aber von innen nach außen: f(g(2)) setzt zuerst g(2) ein. */
export function makeApplyInner(defs: Readonly<Record<string, FunctionDef>> | undefined): RewriteRule {
  const base = makeApply(defs);
  const nested = (n: ExprNode): boolean => n.kind === 'op' && (n.op === 'Apply' || n.args.some(nested));
  return { ...base, apply: (ast) => base.apply(ast).filter((a) => !(isOp(a.before, 'Apply') && nested(a.before.args[1]!))) };
}

export const evaluateFn = makeEvaluateAll(fnRule('evaluate'), asLatex('3^2+1=10'), [F1], { foldDivide: true });

/** Steht schon ein Quadrat (x + k)² im Term? Dann ist die Ergänzung erledigt. */
const hasShiftSquare = (n: ExprNode): boolean =>
  isOp(n, 'Power') && isNum(n.args[1]!) && n.args[1].value.num === 2 && isOp(n.args[0]!, 'Add') ? true : n.kind === 'op' && n.args.some(hasShiftSquare);

/**
 * a x² + b x + c → a(x − d)² − a·d² + c: quadratisch ergänzen, Ausgleichsglied sichtbar
 * („dazu und gleich wieder weg“). Das Zusammenfassen übernimmt danach „Zahlen ausrechnen“.
 */
export const vertexForm: RewriteRule = {
  id: fnRule('vertex-form'),
  name: 'Quadratisch ergänzen: Scheitelpunktform',
  law: asLatex('ax^2+bx+c=a\\left(x+\\frac{b}{2a}\\right)^2-a\\cdot\\left(\\frac{b}{2a}\\right)^2+c'),
  skills: [F3],
  apply(ast) {
    const vars = [...variables(ast)];
    if (vars.length !== 1 || isOp(ast, 'Equal') || hasShiftSquare(ast)) return [];
    const p = toPoly(ast, vars[0]!);
    if (!p || degree(p) !== 2 || Q.isZero(p[1] ?? Q.ZERO)) return [];
    const a = p[2]!;
    const b = p[1]!;
    const c = p[0] ?? Q.ZERO;
    const d = Q.div(Q.neg(b), Q.mul(Q.rat(2), a))!; // Scheitelstelle
    const x = sym(vars[0]!);
    const sq = pow(tidy(add(x, numR(Q.neg(d)))), num(2));
    const term = Q.eq(a, Q.ONE) ? sq : mul(numR(a), sq);
    const dd = pow(numR(Q.abs(d)), num(2));
    const pos = a.num > 0;
    const aa = Q.abs(a);
    const balance = pos ? neg(Q.eq(aa, Q.ONE) ? dd : mul(numR(aa), dd)) : Q.eq(aa, Q.ONE) ? dd : mul(numR(aa), dd);
    const parts: ExprNode[] = [term, balance];
    if (!Q.isZero(c)) parts.push(numR(c));
    const result = add(...parts);
    const app: RuleApplication = { ruleId: this.id, at: [], before: ast, after: result, result };
    return key(result) === key(ast) ? [] : [app];
  },
};

const numValue = (n: ExprNode): Rational | undefined => (isNum(n) ? n.value : isOp(n, 'Negate') && isNum(n.args[0]!) ? Q.neg(n.args[0].value) : undefined);

/** Zahlen einer Summe zusammenfassen: (x + 3)² − 9 + 5 → (x + 3)² − 4. */
export const combineConstants: RewriteRule = {
  id: fnRule('combine'),
  name: 'Zahlen zusammenfassen',
  law: asLatex('-9+5=-4'),
  skills: [F3],
  apply(ast) {
    return applyEverywhere(ast, this.id, (n) => {
      if (!isOp(n, 'Add')) return undefined;
      const nums = n.args.map(numValue);
      if (nums.filter((v) => v !== undefined).length < 2) return undefined;
      const rest = n.args.filter((_, i) => nums[i] === undefined);
      const total = nums.reduce<Rational>((acc, v) => (v ? Q.add(acc, v) : acc), Q.ZERO);
      if (!rest.length) return numR(total);
      return Q.isZero(total) ? (rest.length === 1 ? rest[0]! : add(...rest)) : add(...rest, numR(total));
    });
  },
};

/** y = Term in x → x = Term in y (lineare, Wurzel-, e- und ln-Funktionen). */
export const solveForX: RewriteRule = {
  id: fnRule('solve-for-x'),
  name: 'Nach x auflösen',
  law: asLatex('y=2x+4\\iff x=\\frac{y-4}{2}'),
  skills: [F6],
  apply(ast) {
    if (!isOp(ast, 'Equal')) return [];
    const [l, r] = ast.args as [ExprNode, ExprNode];
    if (l.kind !== 'sym' || l.name !== 'y' || variables(r).has('y') || !variables(r).has('x')) return [];
    const x = invert(r, sym('y'));
    if (!x) return [];
    const result = op('Equal', sym('x'), tidy(x));
    return [{ ruleId: this.id, at: [], before: ast, after: result, result }];
  },
};

/** Löst „Term(x) = y“ schrittweise von außen nach innen. */
function invert(t: ExprNode, y: ExprNode): ExprNode | undefined {
  if (t.kind === 'sym' && t.name === 'x') return y;
  const p = toPoly(t, 'x');
  if (p && degree(p) === 1) return div(add(y, numR(Q.neg(p[0] ?? Q.ZERO))), numR(p[1]!));
  if (isOp(t, 'Add')) {
    const withX = t.args.filter((a) => variables(a).has('x'));
    const rest = t.args.filter((a) => !variables(a).has('x'));
    if (withX.length !== 1) return undefined;
    return invert(withX[0]!, rest.length ? add(y, neg(rest.length === 1 ? rest[0]! : add(...rest))) : y);
  }
  if (isOp(t, 'Multiply')) {
    const withX = t.args.filter((a) => variables(a).has('x'));
    const rest = t.args.filter((a) => !variables(a).has('x'));
    if (withX.length !== 1 || !rest.every(isNum)) return undefined;
    return invert(withX[0]!, div(y, rest.length === 1 ? rest[0]! : mul(...rest)));
  }
  if (isOp(t, 'Sqrt')) return invert(t.args[0]!, pow(y, num(2)));
  if (isOp(t, 'Exp')) return invert(t.args[0]!, op('Ln', y));
  if (isOp(t, 'Power') && t.args[0]?.kind === 'const' && t.args[0].name === 'ExponentialE') return invert(t.args[1]!, op('Ln', y));
  if (isOp(t, 'Ln')) return invert(t.args[0]!, op('Power', { kind: 'const', name: 'ExponentialE' }, y));
  return undefined;
}

/** x = Term in y → y = Term in x (Variablen tauschen). */
export const swapXY: RewriteRule = {
  id: fnRule('swap-xy'),
  name: 'x und y tauschen',
  law: asLatex('x=\\frac{y-4}{2}\\implies y=\\frac{x-4}{2}'),
  skills: [F6],
  apply(ast) {
    if (!isOp(ast, 'Equal')) return [];
    const [l, r] = ast.args as [ExprNode, ExprNode];
    if (l.kind !== 'sym' || l.name !== 'x' || variables(r).has('x')) return [];
    const result = op('Equal', sym('y'), substitute(r, { y: sym('x') }));
    return [{ ruleId: this.id, at: [], before: ast, after: result, result }];
  },
};

export const FN_RULES: readonly RewriteRule[] = [applyStatic, evaluateFn, vertexForm, combineConstants, solveForX, swapXY, ...TRIG_EXP_RULES, ...RATIONAL_RULES];

export { additionTheorem, expOfLn, foldExactProducts, foldExactSums, hyperbolicDef, trigValue } from './trig-exp';

export { fromPoly };
export { cancelFactor, polyDivide, rationalDivide } from './rational';

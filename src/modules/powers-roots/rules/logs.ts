/**
 * Logarithmus-Regeln (Phase 8a, L1–L2). ln x wird als Logarithmus zur Basis e behandelt:
 * Alle Regeln lesen Ln(x) und Log(x, b) gleich und schreiben zur Basis e wieder Ln.
 */
import { applyEverywhere } from '@core/cas/rules/helpers';
import type { RewriteRule } from '@core/cas/types';
import { ruleId } from '@core/ids';
import { add, div, equals, isNum, isOp, mul, neg, num, numR, op, pow } from '@core/math/ast';
import { logExact } from '@core/math/evaluate';
import * as Q from '@core/math/rational';
import { asLatex, type ExprNode, type Rational } from '@core/math/types';
import { PR, prSkill as S } from '../ids';

export const E: ExprNode = { kind: 'const', name: 'ExponentialE' };
const isE = (n: ExprNode): boolean => n.kind === 'const' && n.name === 'ExponentialE';

/** Argument und Basis eines Logarithmus (ln x → Basis e). */
export function logParts(n: ExprNode): { arg: ExprNode; base: ExprNode } | undefined {
  if (isOp(n, 'Ln')) return { arg: n.args[0]!, base: E };
  if (isOp(n, 'Log')) return { arg: n.args[0]!, base: n.args[1]! };
  return undefined;
}

/** Logarithmus bauen: zur Basis e als ln. */
export const mkLog = (arg: ExprNode, base: ExprNode): ExprNode => (isE(base) ? op('Ln', arg) : op('Log', arg, base));

const rule = (slug: string, name: string, law: string, skills: string[], local: (n: ExprNode) => ExprNode | undefined): RewriteRule => {
  const id = ruleId(PR, slug);
  return { id, name, law: asLatex(law), skills: skills.map(S), apply: (ast) => applyEverywhere(ast, id, local) };
};

const numOf = (n: ExprNode): Rational | undefined => (isNum(n) ? n.value : undefined);

/** log_b(b^k) = k, log_b b = 1, log_b 1 = 0, ln √e = ½. */
export const logOfBasePower = rule('log-of-base-power', 'Logarithmus einer Potenz der Basis', '\\log_b\\left(b^k\\right)=k', ['log-definition'], (n) => {
  const l = logParts(n);
  if (!l) return undefined;
  if (equals(l.arg, l.base)) return num(1);
  if (isNum(l.arg) && Q.eq(l.arg.value, Q.ONE)) return num(0);
  if (isOp(l.arg, 'Power') && equals(l.arg.args[0]!, l.base) && isNum(l.arg.args[1]!)) return l.arg.args[1];
  if (isOp(l.arg, 'Sqrt') && equals(l.arg.args[0]!, l.base)) return numR(Q.rat(1, 2));
  return undefined;
});

/** log₂ 8 → log₂(2³): das Argument als Potenz der Basis schreiben. */
export const logAsPower = rule('log-as-power', 'Argument als Potenz der Basis schreiben', '\\log_2 8=\\log_2\\left(2^3\\right)', ['log-definition'], (n) => {
  const l = logParts(n);
  const a = l && numOf(l.arg);
  const b = l && numOf(l.base);
  if (!a || !b || Q.eq(a, b) || Q.eq(a, Q.ONE)) return undefined;
  const k = logExact(a, b);
  return typeof k === 'string' ? undefined : mkLog(pow(l.base, numR(k)), l.base);
});

/** Summe/Differenz zweier Logarithmen gleicher Basis → ein Logarithmus. */
export const logCombine = rule('log-combine', 'Logarithmen zusammenfassen', '\\log_b x+\\log_b y=\\log_b(xy),\\;\\log_b x-\\log_b y=\\log_b\\frac{x}{y}', ['log-laws'], (n) => {
  if (!isOp(n, 'Add')) return undefined;
  const terms = n.args.map((t) => (isOp(t, 'Negate') ? { neg: true, l: logParts(t.args[0]!) } : { neg: false, l: logParts(t) }));
  for (let i = 0; i < terms.length; i++) {
    for (let j = i + 1; j < terms.length; j++) {
      const a = terms[i]!;
      const b = terms[j]!;
      if (!a.l || !b.l || !equals(a.l.base, b.l.base)) continue;
      const base = a.l.base;
      let merged: ExprNode;
      if (!a.neg && !b.neg) merged = mkLog(mul(a.l.arg, b.l.arg), base);
      else if (!a.neg && b.neg) merged = mkLog(div(a.l.arg, b.l.arg), base);
      else if (a.neg && !b.neg) merged = mkLog(div(b.l.arg, a.l.arg), base);
      else merged = neg(mkLog(mul(a.l.arg, b.l.arg), base));
      const rest = n.args.filter((_, k) => k !== i && k !== j);
      return rest.length ? add(merged, ...rest) : merged;
    }
  }
  return undefined;
});

/** k · log_b x → log_b(x^k) für ganze k (Zahl im Argument). */
export const logPowerIn = rule('log-power-in', 'Faktor als Exponent ins Argument', 'k\\cdot\\log_b x=\\log_b\\left(x^k\\right)', ['log-laws'], (n) => {
  if (!isOp(n, 'Multiply') || n.args.length !== 2) return undefined;
  const [k, l0] = n.args as [ExprNode, ExprNode];
  const l = logParts(l0);
  if (!l || !isNum(k) || k.value.den !== 1 || Math.abs(k.value.num) > 4 || Math.abs(k.value.num) < 2) return undefined;
  return mkLog(pow(l.arg, k), l.base);
});

/** log_b(x^k) → k · log_b x (Basis ≠ x). */
export const logPowerOut = rule('log-power-out', 'Exponent vor den Logarithmus', '\\log_b\\left(x^k\\right)=k\\cdot\\log_b x', ['log-laws'], (n) => {
  const l = logParts(n);
  if (!l || !isOp(l.arg, 'Power') || equals(l.arg.args[0]!, l.base)) return undefined;
  return mul(l.arg.args[1]!, mkLog(l.arg.args[0]!, l.base));
});

/** log_b(x·y) → log_b x + log_b y; log_b(x/y) → log_b x − log_b y. */
export const logSplit = rule('log-split', 'Logarithmus zerlegen', '\\log_b(xy)=\\log_b x+\\log_b y', ['log-laws'], (n) => {
  const l = logParts(n);
  if (!l) return undefined;
  if (isOp(l.arg, 'Multiply')) return add(...l.arg.args.map((f) => mkLog(f, l.base)));
  if (isOp(l.arg, 'Divide')) return add(mkLog(l.arg.args[0]!, l.base), neg(mkLog(l.arg.args[1]!, l.base)));
  return undefined;
});

/** Basiswechsel: log₄ 8 = log₂ 8 / log₂ 4, wenn beide Zahlen Potenzen einer kleineren Basis sind. */
export const baseChange = rule('base-change', 'Basiswechsel', '\\log_b x=\\frac{\\log_c x}{\\log_c b}', ['log-laws'], (n) => {
  const l = logParts(n);
  const a = l && numOf(l.arg);
  const b = l && numOf(l.base);
  if (!a || !b || Q.eq(a, Q.ONE)) return undefined;
  const direct = logExact(a, b);
  if (typeof direct !== 'string' && direct.den === 1) return undefined; // geht direkt
  for (const c of [2, 3, 5]) {
    const ka = logExact(a, Q.rat(c));
    const kb = logExact(b, Q.rat(c));
    if (typeof ka === 'string' || typeof kb === 'string' || ka.den !== 1 || kb.den !== 1 || Q.eq(b, Q.rat(c))) continue;
    return div(mkLog(l.arg, num(c)), mkLog(l.base, num(c)));
  }
  return undefined;
});

export const LOG_RULES: readonly RewriteRule[] = [logOfBasePower, logAsPower, logCombine, logPowerIn, logPowerOut, logSplit, baseChange];

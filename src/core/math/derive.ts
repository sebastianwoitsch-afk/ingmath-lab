/**
 * Ableitung als Rechenzeichen: Derive(u) = (u)'.
 * Zum Prüfen wird der Strich durch die ausgerechnete Ableitung ersetzt (`resolveDerive`), danach vergleicht
 * die App zwei gewöhnliche Terme. So darf jeder Zwischenschritt stehen, auch wenn erst ein Teil abgeleitet ist.
 */
import { add, div, isNum, isOp, mul, neg, num, numR, op, pow, sqrt, sym, variables } from './ast';
import * as Q from './rational';
import type { ExprNode } from './types';

const E: ExprNode = { kind: 'const', name: 'ExponentialE' };
export const isE = (n: ExprNode | undefined): boolean => n?.kind === 'const' && n.name === 'ExponentialE';
/** Hochzahl u, wenn der Term e^u ist. */
export const expArg = (n: ExprNode): ExprNode | undefined => (isOp(n, 'Exp') ? n.args[0]! : isOp(n, 'Power') && isE(n.args[0]) ? n.args[1]! : undefined);
export const eTo = (u: ExprNode): ExprNode => pow(E, u);

/** Nach welcher Variablen wird abgeleitet? x, sonst die einzige vorhandene. */
export function deriveVar(n: ExprNode): string {
  const vars = variables(n);
  return vars.has('x') ? 'x' : vars.has('t') ? 't' : ([...vars][0] ?? 'x');
}
/** Zahl als Rational, auch −(3) und 1/2 als Quotient. */
export function numOf(n: ExprNode) {
  if (isNum(n)) return n.value;
  if (isOp(n, 'Negate') && isNum(n.args[0]!)) return Q.neg(n.args[0].value);
  if (isOp(n, 'Divide') && isNum(n.args[0]!) && isNum(n.args[1]!)) return Q.div(n.args[0].value, n.args[1].value);
  return undefined;
}
const product = (xs: readonly ExprNode[]): ExprNode => (xs.length === 0 ? num(1) : xs.length === 1 ? xs[0]! : mul(...xs));

/** Eigene Regel für einzelne Terme (Fehlermuster): undefined = richtig weiterrechnen. */
export type DeriveHook = (n: ExprNode, d: (u: ExprNode) => ExprNode, x: string) => ExprNode | undefined;

/** Ableitung nach x. Terme, die die App nicht ableiten kann, ergeben undefined. */
export function derivative(n: ExprNode, x: string, hook?: DeriveHook): ExprNode | undefined {
  try {
    return go(n, x, hook);
  } catch (e) {
    if (e instanceof NotDerivable) return undefined;
    throw e;
  }
}
class NotDerivable extends Error {}

function go(n: ExprNode, x: string, hook?: DeriveHook): ExprNode {
  const d = (u: ExprNode): ExprNode => go(u, x, hook);
  const own = hook?.(n, d, x);
  if (own) return own;
  if (!variables(n).has(x)) return num(0);
  if (n.kind === 'sym') return num(1);
  if (n.kind !== 'op') return num(0);
  const [a, b] = n.args as [ExprNode, ExprNode];
  const inner = (outer: ExprNode, u: ExprNode): ExprNode => (u.kind === 'sym' ? outer : mul(outer, d(u)));
  switch (n.op) {
    case 'Integral':
      // Ableiten macht das Integrieren rückgängig; bei ∫ w du kommt u′ als Faktor dazu
      return b.kind === 'sym' ? (b.name === x ? a : num(0)) : mul(a, d(b));
    case 'Abs':
      return mul(d(a), div(n, a));
    case 'Add':
      return add(...n.args.map(d));
    case 'Negate':
      return neg(d(a));
    case 'Multiply':
      // Faktoren ohne x sind Vorzahlen und bleiben stehen
      return add(...n.args.flatMap((f, i) => (hook || variables(f).has(x) ? [product([d(f), ...n.args.filter((_, j) => j !== i)])] : [])));
    case 'Divide':
      return variables(b).has(x) ? div(add(mul(d(a), b), neg(mul(a, d(b)))), pow(b, num(2))) : div(d(a), b);
    case 'Power': {
      if (!variables(b).has(x)) {
        const e = numOf(b);
        const lower = e ? numR(Q.sub(e, Q.ONE)) : add(b, num(-1));
        return inner(e && Q.eq(e, Q.rat(2)) ? mul(b, a) : mul(b, pow(a, lower)), a);
      }
      if (isE(a)) return inner(n, b);
      if (!variables(a).has(x)) return mul(n, op('Ln', a), d(b));
      return mul(n, d(mul(b, op('Ln', a))));
    }
    case 'Exp':
      return inner(n, a);
    case 'Sqrt':
      return div(d(a), mul(num(2), n));
    case 'Root': {
      const k = numOf(b);
      if (!k) throw new NotDerivable();
      return div(d(a), mul(b, pow(n, numR(Q.sub(k, Q.ONE)))));
    }
    case 'Ln':
      return div(d(a), a);
    case 'Log':
      if (variables(b).has(x)) throw new NotDerivable();
      return div(d(a), mul(a, op('Ln', b)));
    case 'Sin':
      return inner(op('Cos', a), a);
    case 'Cos':
      return neg(inner(op('Sin', a), a));
    case 'Tan':
      return div(d(a), pow(op('Cos', a), num(2)));
    case 'Sinh':
      return inner(op('Cosh', a), a);
    case 'Cosh':
      return inner(op('Sinh', a), a);
    case 'Tanh':
      return div(d(a), pow(op('Cosh', a), num(2)));
    case 'Arcsin':
      return div(d(a), sqrt(add(num(1), neg(pow(a, num(2))))));
    case 'Arccos':
      return neg(div(d(a), sqrt(add(num(1), neg(pow(a, num(2)))))));
    case 'Arctan':
      return div(d(a), add(num(1), pow(a, num(2))));
    default:
      throw new NotDerivable();
  }
}

export const hasDerive = (n: ExprNode): boolean => n.kind === 'op' && (n.op === 'Derive' || n.args.some(hasDerive));

/** Alle Ableitungsstriche ausrechnen, von innen nach außen. Was nicht geht, bleibt stehen (und ist dann undefiniert). */
export function resolveDerive(n: ExprNode): ExprNode {
  if (n.kind !== 'op' || !hasDerive(n)) return n;
  const args = n.args.map(resolveDerive);
  if (n.op !== 'Derive') return { ...n, args };
  return derivative(args[0]!, deriveVar(args[0]!)) ?? { ...n, args };
}

export const prime = (u: ExprNode): ExprNode => op('Derive', u);
export const X: ExprNode = sym('x');

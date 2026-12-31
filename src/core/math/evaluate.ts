/**
 * Auswertung von Ausdrücken: zuerst exakt rational, bei irrationalen
 * Zwischenwerten Rückfall auf Gleitkomma. Undefiniert (÷0, √negativ, ln 0)
 * ist klar von „irrational“ getrennt – wichtig für die Domain-Prüfung.
 */
import { hasLaplace, resolveLaplace } from './laplace';
import { trigRational } from './trig';
import { binomial, binomialFloat, factorial, factorialFloat } from './combinatorics';
import * as Q from './rational';
import { hasDerive, resolveDerive } from './derive';
import { antiderivative, boundsOf, quadrature } from './integrate';
import { phiFloat, phiValue } from './normal';
import type { ExprNode, Rational, VarName } from './types';

export type Value =
  | { readonly exact: true; readonly value: Rational }
  | { readonly exact: false; readonly value: number };

type ExactResult = Rational | 'inexact' | 'undefined';

const INEXACT = 'inexact' as const;
const UNDEF = 'undefined' as const;

function exactOrNot(fn: () => Rational | undefined): ExactResult {
  try {
    return fn() ?? UNDEF;
  } catch (e) {
    if (e instanceof Q.RationalOverflowError) return INEXACT;
    throw e;
  }
}

function rootExact(base: Rational, k: number): ExactResult {
  const r = Q.nthRoot(base, k);
  return r.kind === 'exact' ? r.value : r.kind === 'undefined' ? UNDEF : INEXACT;
}

/** log_b(a) exakt, wenn a eine rationale Potenz b^(p/q) mit q ≤ 3 ist (log₂ 8 = 3, log₄ 2 = 1/2). */
export function logExact(a: Rational, b: Rational): ExactResult {
  if (a.num <= 0 || b.num <= 0 || Q.eq(b, Q.ONE)) return UNDEF;
  if (Q.eq(a, Q.ONE)) return Q.ZERO;
  const k = Math.log(Q.toNumber(a)) / Math.log(Q.toNumber(b));
  if (!Number.isFinite(k)) return INEXACT;
  for (const q of [1, 2, 3]) {
    const p = Math.round(k * q);
    if (Math.abs(p / q - k) > 1e-9 || Math.abs(p) > 60) continue;
    try {
      // a^q = b^p prüfen (exakt)
      const bp = Q.powInt(b, p);
      if (bp && Q.eq(Q.powInt(a, q)!, bp)) return Q.rat(p, q);
    } catch {
      return INEXACT;
    }
  }
  return INEXACT;
}

const isE = (n: ExprNode): boolean => n.kind === 'const' && n.name === 'ExponentialE';

/** ln(e^r) = r, ln e = 1, e^(ln y) = y: exakte Sonderfälle mit der Konstanten e. */
function eSpecial(n: ExprNode, env: Readonly<Record<VarName, Rational>>): ExactResult | undefined {
  if (n.kind !== 'op') return undefined;
  const [a, b] = n.args;
  const lnOf = (x: ExprNode): ExactResult | undefined => {
    if (isE(x)) return Q.ONE;
    if (x.kind === 'op' && x.op === 'Sqrt' && isE(x.args[0]!)) return Q.rat(1, 2);
    if (x.kind === 'op' && x.op === 'Power' && isE(x.args[0]!)) return evalExact(x.args[1]!, env);
    if (x.kind === 'op' && x.op === 'Exp') return evalExact(x.args[0]!, env);
    return undefined;
  };
  if (n.op === 'Ln' && a) return lnOf(a);
  if (n.op === 'Log' && a && b && isE(b)) return lnOf(a);
  if (n.op === 'Power' && a && b && isE(a) && b.kind === 'op' && b.op === 'Ln') return evalExact(b.args[0]!, env);
  if (n.op === 'Exp' && a && a.kind === 'op' && a.op === 'Ln') return evalExact(a.args[0]!, env);
  return undefined;
}

function powerExact(b: Rational, e: Rational): ExactResult {
  if (e.den === 1) return exactOrNot(() => Q.powInt(b, e.num));
  // b^(p/q) = (q-te Wurzel von b)^p
  const r = rootExact(b, e.den);
  if (typeof r === 'string') return r;
  return exactOrNot(() => Q.powInt(r, e.num));
}

const natural = (n: ExprNode): boolean => n.kind === 'num' && n.value.den === 1 && n.value.num >= 0;
const nameOf = (n: ExprNode): string => (n.kind === 'sym' ? n.name : '');
/** Summe aus Zahl mal x-Potenz mit natürlicher Hochzahl. */
const isPolynomial = (n: ExprNode): boolean => {
  if (n.kind !== 'op') return n.kind !== 'const';
  if (n.op === 'Add' || n.op === 'Multiply' || n.op === 'Negate') return n.args.every(isPolynomial);
  if (n.op === 'Divide') return isPolynomial(n.args[0]!) && n.args[1]!.kind === 'num';
  return n.op === 'Power' && isPolynomial(n.args[0]!) && natural(n.args[1]!);
};

export function evalExact(n: ExprNode, env: Readonly<Record<VarName, Rational>>): ExactResult {
  switch (n.kind) {
    case 'num':
      return n.value;
    case 'sym':
      return env[n.name] ?? UNDEF;
    case 'const':
      return INEXACT;
    case 'op': {
      if (n.op === 'Derive') {
        const r = resolveDerive(n);
        return hasDerive(r) ? UNDEF : evalExact(r, env);
      }
      if (n.op === 'Integral') return UNDEF;
      if (n.op === 'Laplace' || n.op === 'InvLaplace') {
        const r = resolveLaplace(n);
        return hasLaplace(r) ? UNDEF : evalExact(r, env);
      }
      if (n.op === 'EvalAt') return evalExact(boundsOf(n.args[0]!, nameOf(n.args[1]!), n.args[2]!, n.args[3]!), env);
      if (n.op === 'DefInt') {
        // exakt nur bei Polynomen, sonst numerisch (evalFloat)
        const v = nameOf(n.args[1]!);
        const F = isPolynomial(n.args[0]!) ? antiderivative(n.args[0]!, v) : undefined;
        return F ? evalExact(boundsOf(F, v, n.args[2]!, n.args[3]!), env) : INEXACT;
      }
      const args = n.args.map((a) => evalExact(a, env));
      if (args.includes(UNDEF)) return UNDEF;
      const exactArgs = args.filter((a): a is Rational => typeof a !== 'string');
      // Funktionen mit exakten Sonderwerten
      const special = eSpecial(n, env);
      if (special !== undefined) return special;
      // sin, cos, tan an Vielfachen von π/6 und π/4: exakt, wenn der Wert rational ist
      if (n.op === 'Sin' || n.op === 'Cos' || n.op === 'Tan') {
        const t = trigRational(n.op, n.args[0]!);
        if (t) return t;
      }
      if ((n.op === 'Sinh' || n.op === 'Tanh' || n.op === 'Arcsin' || n.op === 'Arctan') && exactArgs.length === 1 && Q.isZero(exactArgs[0]!)) return Q.ZERO;
      if (n.op === 'Cosh' && exactArgs.length === 1 && Q.isZero(exactArgs[0]!)) return Q.ONE;
      // sinh(ln a) = (a − 1/a)/2, cosh(ln a) = (a + 1/a)/2, tanh(ln a) = (a² − 1)/(a² + 1)
      if ((n.op === 'Sinh' || n.op === 'Cosh' || n.op === 'Tanh') && n.args[0]?.kind === 'op' && n.args[0].op === 'Ln') {
        const a = evalExact(n.args[0].args[0]!, env);
        if (typeof a !== 'string' && a.num > 0) {
          const inv = Q.div(Q.ONE, a)!;
          if (n.op === 'Sinh') return Q.div(Q.sub(a, inv), Q.rat(2))!;
          if (n.op === 'Cosh') return Q.div(Q.add(a, inv), Q.rat(2))!;
          const a2 = Q.mul(a, a);
          return Q.div(Q.sub(a2, Q.ONE), Q.add(a2, Q.ONE))!;
        }
      }
      if (n.op === 'Arccos' && exactArgs.length === 1 && Q.eq(exactArgs[0]!, Q.ONE)) return Q.ZERO;
      if (n.op === 'Exp') return exactArgs.length === 1 && Q.isZero(exactArgs[0]!) ? Q.ONE : INEXACT;
      if (n.op === 'Ln') return exactArgs.length === 1 && Q.eq(exactArgs[0]!, Q.ONE) ? Q.ZERO : INEXACT;
      // Φ(z): exakt der Tafelwert, wenn z höchstens zwei Nachkommastellen hat
      if (n.op === 'Phi') return exactArgs.length === 1 ? (phiValue(exactArgs[0]!) ?? INEXACT) : INEXACT;
      if (exactArgs.length !== args.length) return INEXACT;
      const [a, b] = exactArgs as [Rational, Rational];
      switch (n.op) {
        case 'Add':
          return exactOrNot(() => exactArgs.reduce(Q.add, Q.ZERO));
        case 'Multiply':
          return exactOrNot(() => exactArgs.reduce(Q.mul, Q.ONE));
        case 'Divide':
          return exactOrNot(() => Q.div(a, b));
        case 'Negate':
          return Q.neg(a);
        case 'Abs':
          return Q.abs(a);
        case 'Power':
          return powerExact(a, b);
        case 'Sqrt':
          return rootExact(a, 2);
        case 'Root':
          return b.den === 1 && b.num >= 1 ? rootExact(a, b.num) : powerExact(a, Q.div(Q.ONE, b) ?? Q.ZERO);
        case 'Sin':
        case 'Tan':
          return Q.isZero(a) ? Q.ZERO : INEXACT;
        case 'Cos':
          return Q.isZero(a) ? Q.ONE : INEXACT;
        case 'Factorial': {
          if (a.den !== 1 || a.num < 0) return UNDEF;
          const f = factorial(a.num);
          return f === undefined ? INEXACT : Q.rat(f);
        }
        case 'InBase':
          return a;
        case 'Log':
          return logExact(a, b);
        case 'Binomial': {
          if (a.den !== 1 || b.den !== 1 || a.num < 0) return UNDEF;
          const c = binomial(a.num, b.num);
          return c === undefined ? INEXACT : Q.rat(c);
        }
        default:
          return UNDEF; // Relationen haben keinen Zahlenwert
      }
    }
  }
}

const finite = (x: number): number | undefined => (Number.isFinite(x) ? x : undefined);

/** Reelle Potenz; negative Basis nur bei rationalem Exponenten mit ungeradem Nenner. */
function realPow(b: number, e: number, exactExp: Rational | undefined): number | undefined {
  if (b >= 0) return finite(b === 0 && e < 0 ? Number.NaN : b ** e);
  if (Number.isInteger(e)) return finite(b ** e);
  if (exactExp && exactExp.den % 2 === 1) {
    const mag = Math.abs(b) ** e;
    return finite(exactExp.num % 2 === 0 ? mag : -mag);
  }
  return undefined;
}

export function evalFloat(n: ExprNode, env: Readonly<Record<VarName, number>>): number | undefined {
  switch (n.kind) {
    case 'num':
      return n.value.num / n.value.den;
    case 'sym':
      return env[n.name];
    case 'const':
      return n.name === 'Pi' ? Math.PI : Math.E;
    case 'op': {
      if (n.op === 'Derive') {
        const r = resolveDerive(n);
        return hasDerive(r) ? undefined : evalFloat(r, env);
      }
      if (n.op === 'Integral') return undefined;
      if (n.op === 'Laplace' || n.op === 'InvLaplace') {
        const r = resolveLaplace(n);
        return hasLaplace(r) ? undefined : evalFloat(r, env);
      }
      if (n.op === 'EvalAt') return evalFloat(boundsOf(n.args[0]!, nameOf(n.args[1]!), n.args[2]!, n.args[3]!), env);
      if (n.op === 'DefInt') {
        const [w, v, lo, hi] = n.args as [ExprNode, ExprNode, ExprNode, ExprNode];
        const [p, q] = [evalFloat(lo, env), evalFloat(hi, env)];
        return p === undefined || q === undefined ? undefined : quadrature((x) => evalFloat(w, { ...env, [nameOf(v)]: x }), p, q);
      }
      const xs = n.args.map((a) => evalFloat(a, env));
      if (xs.some((x) => x === undefined)) return undefined;
      const v = xs as number[];
      const [a = Number.NaN, b = Number.NaN] = v;
      switch (n.op) {
        case 'Add':
          return finite(v.reduce((s, x) => s + x, 0));
        case 'Multiply':
          return finite(v.reduce((s, x) => s * x, 1));
        case 'Divide':
          return b === 0 ? undefined : finite(a / b);
        case 'Negate':
          return -a;
        case 'Abs':
          return Math.abs(a);
        case 'Power': {
          const e = evalExact(n.args[1]!, {});
          return realPow(a, b, typeof e === 'string' ? undefined : e);
        }
        case 'Sqrt':
          return a < 0 ? undefined : Math.sqrt(a);
        case 'Root':
          if (!Number.isInteger(b) || b < 1) return undefined;
          return a < 0 ? (b % 2 === 1 ? -(Math.abs(a) ** (1 / b)) : undefined) : a ** (1 / b);
        case 'Exp':
          return finite(Math.exp(a));
        case 'Ln':
          return a <= 0 ? undefined : Math.log(a);
        case 'Log':
          return a <= 0 || b <= 0 || b === 1 ? undefined : finite(Math.log(a) / Math.log(b));
        case 'Sin':
          return Math.sin(a);
        case 'Cos':
          return Math.cos(a);
        case 'Tan':
          return Math.abs(Math.cos(a)) < 1e-12 ? undefined : Math.tan(a);
        case 'Sinh':
          return finite(Math.sinh(a));
        case 'Cosh':
          return finite(Math.cosh(a));
        case 'Tanh':
          return Math.tanh(a);
        case 'Arcsin':
          return a < -1 - 1e-12 || a > 1 + 1e-12 ? undefined : Math.asin(Math.max(-1, Math.min(1, a)));
        case 'Arccos':
          return a < -1 - 1e-12 || a > 1 + 1e-12 ? undefined : Math.acos(Math.max(-1, Math.min(1, a)));
        case 'Arctan':
          return Math.atan(a);
        case 'Factorial':
          return factorialFloat(a);
        case 'Phi':
          return phiFloat(a);
        case 'Binomial':
          return binomialFloat(a, b);
        case 'InBase':
          return a;
        default:
          return undefined;
      }
    }
  }
}

/** Exakt, wenn möglich – sonst Gleitkomma. `undefined` = an dieser Stelle nicht definiert. */
export function evaluate(n: ExprNode, env: Readonly<Record<VarName, Rational>>): Value | undefined {
  const exact = evalExact(n, env);
  if (exact === UNDEF) return undefined;
  if (exact !== INEXACT) return { exact: true, value: exact };
  const fenv: Record<VarName, number> = {};
  for (const [k, r] of Object.entries(env)) fenv[k] = Q.toNumber(r);
  const f = evalFloat(n, fenv);
  return f === undefined ? undefined : { exact: false, value: f };
}

export const valueToNumber = (v: Value): number => (v.exact ? Q.toNumber(v.value) : v.value);

export function valuesEqual(a: Value, b: Value, relTol = 1e-9): boolean {
  if (a.exact && b.exact) return Q.eq(a.value, b.value);
  const x = valueToNumber(a);
  const y = valueToNumber(b);
  return Math.abs(x - y) <= relTol * Math.max(1, Math.abs(x), Math.abs(y));
}

/** Polynome in einer Variablen: Koeffizienten lesen und schön ausgeben. */
import { add, isOp, mul, num, numR, pow, sym } from '@core/math/ast';
import * as Q from '@core/math/rational';
import type { ExprNode, Rational } from '@core/math/types';

/** Koeffizienten [c0, c1, …] eines Polynoms in x (rationale Koeffizienten), sonst undefined. */
export function toPoly(e: ExprNode, x: string): Rational[] | undefined {
  try {
    return toPolyInner(e, x);
  } catch {
    return undefined;
  }
}

function trim(p: Rational[]): Rational[] {
  const out = [...p];
  while (out.length > 1 && Q.isZero(out.at(-1)!)) out.pop();
  return out.length ? out : [Q.ZERO];
}

function addP(a: Rational[], b: Rational[]): Rational[] {
  const n = Math.max(a.length, b.length);
  return trim(Array.from({ length: n }, (_, i) => Q.add(a[i] ?? Q.ZERO, b[i] ?? Q.ZERO)));
}

function mulP(a: Rational[], b: Rational[]): Rational[] {
  const out: Rational[] = Array.from({ length: a.length + b.length - 1 }, () => Q.ZERO);
  a.forEach((ai, i) => b.forEach((bj, j) => (out[i + j] = Q.add(out[i + j]!, Q.mul(ai, bj)))));
  return trim(out);
}

function toPolyInner(e: ExprNode, x: string): Rational[] | undefined {
  switch (e.kind) {
    case 'num':
      return [e.value];
    case 'sym':
      return e.name === x ? [Q.ZERO, Q.ONE] : undefined;
    case 'const':
      return undefined;
    case 'op':
      switch (e.op) {
        case 'Add': {
          let acc: Rational[] = [Q.ZERO];
          for (const a of e.args) {
            const p = toPolyInner(a, x);
            if (!p) return undefined;
            acc = addP(acc, p);
          }
          return acc;
        }
        case 'Negate': {
          const p = toPolyInner(e.args[0]!, x);
          return p?.map(Q.neg);
        }
        case 'Multiply': {
          let acc: Rational[] = [Q.ONE];
          for (const a of e.args) {
            const p = toPolyInner(a, x);
            if (!p) return undefined;
            acc = mulP(acc, p);
          }
          return acc;
        }
        case 'Divide': {
          const n = toPolyInner(e.args[0]!, x);
          const d = toPolyInner(e.args[1]!, x);
          if (!n || !d || d.length !== 1 || Q.isZero(d[0]!)) return undefined;
          return n.map((c) => Q.div(c, d[0]!)!);
        }
        case 'Power': {
          const b = toPolyInner(e.args[0]!, x);
          const k = e.args[1]!;
          if (!b || k.kind !== 'num' || k.value.den !== 1 || k.value.num < 0 || k.value.num > 6) return undefined;
          let acc: Rational[] = [Q.ONE];
          for (let i = 0; i < k.value.num; i++) acc = mulP(acc, b);
          return acc;
        }
        default:
          return undefined;
      }
  }
}

export const degree = (p: readonly Rational[]): number => {
  for (let i = p.length - 1; i >= 0; i--) if (!Q.isZero(p[i]!)) return i;
  return -1; // Nullpolynom
};

/** Absteigend sortiertes Polynom als AST: 2x^2 - 3x + 1 */
export function fromPoly(p: readonly Rational[], x: string): ExprNode {
  const terms: ExprNode[] = [];
  for (let i = p.length - 1; i >= 0; i--) {
    const c = p[i]!;
    if (Q.isZero(c)) continue;
    const xp = i === 0 ? undefined : i === 1 ? sym(x) : pow(sym(x), num(i));
    if (!xp) terms.push(numR(c));
    else if (Q.eq(c, Q.ONE)) terms.push(xp);
    else if (Q.eq(c, Q.rat(-1))) terms.push({ kind: 'op', op: 'Negate', args: [xp] });
    else terms.push(mul(numR(c), xp));
  }
  if (terms.length === 0) return num(0);
  return terms.length === 1 ? terms[0]! : add(...terms);
}

export const isZeroPoly = (p: readonly Rational[]): boolean => degree(p) < 0;

/** Einzige Variable eines Terms/einer Relation (für Regeln, die pro Gleichung arbeiten). */
export function soleVar(e: ExprNode): string | undefined {
  const vs = new Set<string>();
  const walk = (n: ExprNode) => {
    if (n.kind === 'sym') vs.add(n.name);
    if (n.kind === 'op') n.args.forEach(walk);
  };
  walk(e);
  return vs.size === 1 ? [...vs][0] : undefined;
}

export const lcmInt = (a: number, b: number): number => Math.abs(a * b) / Q.gcd(a, b);

export const isRel = (e: ExprNode): boolean =>
  e.kind === 'op' && ['Equal', 'NotEqual', 'Less', 'LessEqual', 'Greater', 'GreaterEqual'].includes(e.op);

export const FLIP: Readonly<Record<string, string>> = { Less: 'Greater', LessEqual: 'GreaterEqual', Greater: 'Less', GreaterEqual: 'LessEqual', Equal: 'Equal', NotEqual: 'NotEqual' };

export const hasOp = (e: ExprNode, o: string): boolean => (e.kind === 'op' ? e.op === o || e.args.some((a) => hasOp(a, o)) : false);
export const isOpAny = isOp;

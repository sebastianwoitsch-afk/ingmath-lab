/**
 * Exakte Werte von sin, cos und tan an Vielfachen von π/6 und π/4 (Einheitskreis).
 * Ein Argument wird als r·π erkannt (r rational) – auch in Grad geschrieben (30° = 30·π/180).
 */
import { div, isNum, isOp, neg, num, numR, sqrt } from './ast';
import * as Q from './rational';
import type { ExprNode, Rational } from './types';

const isPi = (n: ExprNode): boolean => n.kind === 'const' && n.name === 'Pi';

/** r mit n = r·π, oder undefined. */
export function piMultiple(n: ExprNode): Rational | undefined {
  if (isPi(n)) return Q.ONE;
  if (isNum(n) && Q.isZero(n.value)) return Q.ZERO;
  if (n.kind !== 'op') return undefined;
  switch (n.op) {
    case 'Negate': {
      const r = piMultiple(n.args[0]!);
      return r && Q.neg(r);
    }
    case 'Multiply': {
      let r: Rational = Q.ONE;
      let pis = 0;
      for (const a of n.args) {
        if (isNum(a)) r = Q.mul(r, a.value);
        else {
          const m = piMultiple(a);
          if (!m || pis++ > 0) return undefined;
          r = Q.mul(r, m);
        }
      }
      return pis === 1 ? r : undefined;
    }
    case 'Divide': {
      const [a, b] = n.args as [ExprNode, ExprNode];
      const m = piMultiple(a);
      return m && isNum(b) && !Q.isZero(b.value) ? (Q.div(m, b.value) ?? undefined) : undefined;
    }
    case 'Add': {
      let r: Rational = Q.ZERO;
      for (const a of n.args) {
        const m = piMultiple(a);
        if (!m) return undefined;
        r = Q.add(r, m);
      }
      return r;
    }
  }
  return undefined;
}

/** Winkel auf [0; 2) · π bringen. */
const reduce = (r: Rational): Rational => Q.sub(r, Q.rat(2 * Math.floor(Q.toNumber(r) / 2)));

/** sin(r·π) exakt als Term, wenn r ein Vielfaches von 1/6 oder 1/4 ist. */
function sinExact(r0: Rational): ExprNode | undefined {
  const r = reduce(r0);
  // Quadranten: sin(π − x) = sin x, sin(π + x) = −sin x
  let sign = 1;
  let x = r;
  if (Q.toNumber(x) >= 1) {
    sign = -1;
    x = Q.sub(x, Q.ONE);
  }
  if (Q.toNumber(x) > 0.5) x = Q.sub(Q.ONE, x);
  const key = `${x.num}/${x.den}`;
  const base: Record<string, () => ExprNode> = {
    '0/1': () => num(0),
    '1/6': () => numR(Q.rat(1, 2)),
    '1/4': () => div(sqrt(num(2)), num(2)),
    '1/3': () => div(sqrt(num(3)), num(2)),
    '1/2': () => num(1),
  };
  const f = base[key];
  if (!f) return undefined;
  const v = f();
  if (sign === 1) return v;
  return isNum(v) ? numR(Q.neg(v.value)) : neg(v);
}

export function trigExact(op: 'Sin' | 'Cos' | 'Tan', arg: ExprNode): ExprNode | undefined {
  const r = piMultiple(arg);
  if (!r) return undefined;
  if (op === 'Sin') return sinExact(r);
  if (op === 'Cos') return sinExact(Q.add(r, Q.rat(1, 2)));
  const s = sinExact(r);
  const c = sinExact(Q.add(r, Q.rat(1, 2)));
  if (!s || !c) return undefined;
  if (isNum(c) && Q.isZero(c.value)) return undefined; // Polstelle von tan
  return tanQuotient(s, c);
}

/** tan = sin/cos, vereinfacht für die Tabellenwerte (0, ±√3/3, ±1, ±√3). */
function tanQuotient(s: ExprNode, c: ExprNode): ExprNode {
  const sv = valueOf(s);
  const cv = valueOf(c);
  const t = sv / cv;
  const sign = t < 0 ? -1 : 1;
  const a = Math.abs(t);
  const close = (x: number) => Math.abs(a - x) < 1e-12;
  let v: ExprNode;
  if (close(0)) v = num(0);
  else if (close(1)) v = num(1);
  else if (close(Math.sqrt(3))) v = sqrt(num(3));
  else v = div(sqrt(num(3)), num(3));
  return sign < 0 ? (isNum(v) ? numR(Q.neg(v.value)) : neg(v)) : v;
}

function valueOf(n: ExprNode): number {
  if (isNum(n)) return Q.toNumber(n.value);
  if (isOp(n, 'Negate')) return -valueOf(n.args[0]!);
  if (isOp(n, 'Sqrt')) return Math.sqrt(valueOf(n.args[0]!));
  if (isOp(n, 'Divide')) return valueOf(n.args[0]!) / valueOf(n.args[1]!);
  if (isOp(n, 'Add')) return n.args.reduce((s, a) => s + valueOf(a), 0);
  return NaN;
}

/** Rationaler Wert, wenn der exakte Trig-Wert rational ist (sin π/6 = 1/2). */
export function trigRational(op: 'Sin' | 'Cos' | 'Tan', arg: ExprNode): Rational | undefined {
  const v = trigExact(op, arg);
  return v && isNum(v) ? v.value : undefined;
}


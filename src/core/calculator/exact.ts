/**
 * Zahlen des Rechners: immer ein Dezimalwert, dazu wenn möglich die exakte Form
 * q₁ + q₂√n + … oder q·π. Schlüssel '1' ist der rationale Teil, 'pi' das Vielfache von π, sonst der Radikand (quadratfrei).
 */
import * as Q from '../math/rational';
import type { Rational } from '../math/types';

export type Terms = Readonly<Record<string, Rational>>;
export interface Num {
  readonly v: number;
  readonly x?: Terms;
}

export class CalcError extends Error {
  constructor(readonly kind: 'Math ERROR' | 'Syntax ERROR' | 'Argument ERROR') {
    super(kind);
  }
}
export const mathError = (): never => {
  throw new CalcError('Math ERROR');
};

const clean = (t: Record<string, Rational>): Terms => Object.fromEntries(Object.entries(t).filter(([, q]) => !Q.isZero(q)));
export const valueOf = (t: Terms): number => Object.entries(t).reduce((s, [k, q]) => s + Q.toNumber(q) * (k === '1' ? 1 : k === 'pi' ? Math.PI : Math.sqrt(Number(k))), 0);
/** Der Rechner reicht bis 9,999999999 · 10⁹⁹. */
const checked = (v: number): number => (Number.isFinite(v) && Math.abs(v) < 1e100 ? (Math.abs(v) < 1e-99 ? 0 : v) : mathError());
const exact = (t: Terms): Num => ({ v: checked(valueOf(t)), x: t });
/** Exakt rechnen; wird es zu groß oder geht es nicht auf, zählt nur der Dezimalwert. */
const both = (v: number, f: () => Terms | undefined): Num => {
  try {
    const t = f();
    if (t && Object.keys(t).length <= 4) return exact(clean({ ...t }));
  } catch (e) {
    if (!(e instanceof Q.RationalOverflowError)) throw e;
  }
  return { v: checked(v) };
};

export const rational = (q: Rational): Num => exact(clean({ '1': q }));
export const int = (n: number): Num => rational(Q.rat(n));
export const float = (v: number): Num => ({ v: checked(v) });
export const PI: Num = { v: Math.PI, x: { pi: Q.ONE } };
export const asRational = (a: Num): Rational | undefined => (a.x && Object.keys(a.x).every((k) => k === '1') ? (a.x['1'] ?? Q.ZERO) : undefined);
export const asInteger = (a: Num): number | undefined => {
  const q = asRational(a);
  return q ? (q.den === 1 ? q.num : undefined) : Number.isInteger(a.v) && Math.abs(a.v) < 1e15 ? a.v : undefined;
};

export function add(a: Num, b: Num): Num {
  const s = a.v + b.v;
  // Auslöschung: 0,1 + 0,2 − 0,3 zeigt der Rechner als 0
  const v = Math.abs(s) < 1e-14 * Math.max(Math.abs(a.v), Math.abs(b.v)) ? 0 : s;
  return both(v, () => {
    if (!a.x || !b.x) return undefined;
    const t: Record<string, Rational> = { ...a.x };
    for (const [k, q] of Object.entries(b.x)) t[k] = Q.add(t[k] ?? Q.ZERO, q);
    return t;
  });
}
export const neg = (a: Num): Num => ({ v: -a.v || 0, ...(a.x ? { x: Object.fromEntries(Object.entries(a.x).map(([k, q]) => [k, Q.neg(q)])) } : {}) });

/** n = s²·f mit quadratfreiem f. */
function squarePart(n: number): [s: number, f: number] {
  let [s, f, m] = [1, 1, n];
  for (let p = 2; p * p <= m && p < 200_000; p++) {
    let e = 0;
    while (m % p === 0) { m /= p; e++; }
    s *= p ** Math.floor(e / 2);
    if (e % 2) f *= p;
  }
  return [s, f * m];
}

function times(a: Terms, b: Terms): Terms | undefined {
  const t: Record<string, Rational> = {};
  for (const [i, p] of Object.entries(a))
    for (const [j, q] of Object.entries(b)) {
      if ((i === 'pi' && j !== '1') || (j === 'pi' && i !== '1')) return undefined;
      const pi = i === 'pi' || j === 'pi';
      const [s, f] = pi ? [1, 0] : squarePart(Number(i) * Number(j));
      const k = pi ? 'pi' : String(f);
      t[k] = Q.add(t[k] ?? Q.ZERO, Q.mul(Q.mul(p, q), Q.rat(s)));
    }
  return clean(t);
}
export const mul = (a: Num, b: Num): Num => both(a.v * b.v, () => (a.x && b.x ? times(a.x, b.x) : undefined));

export function div(a: Num, b: Num): Num {
  if (b.v === 0) return mathError();
  return both(a.v / b.v, () => {
    if (!a.x || !b.x) return undefined;
    const ks = Object.keys(b.x);
    if (ks.length === 0) return undefined;
    if (ks.length === 1) {
      const k = ks[0]!;
      const q = Q.div(Q.ONE, b.x[k]!)!;
      if (k === 'pi') return Object.keys(a.x).every((i) => i === 'pi') ? { '1': Q.mul(a.x.pi ?? Q.ZERO, q) } : undefined;
      return times(a.x, { [k]: k === '1' ? q : Q.div(q, Q.rat(Number(k)))! });
    }
    // Nenner mit zwei Wurzeltermen: mit dem anderen Vorzeichen erweitern
    if (ks.length !== 2 || ks.includes('pi')) return undefined;
    const conj: Terms = { [ks[0]!]: b.x[ks[0]!]!, [ks[1]!]: Q.neg(b.x[ks[1]!]!) };
    const [top, low] = [times(a.x, conj), times(b.x, conj)];
    const n = low?.['1'];
    return top && n && Object.keys(low!).length === 1 ? times(top, { '1': Q.div(Q.ONE, n)! }) : undefined;
  });
}

export function root(a: Num, k = 2): Num {
  if (!Number.isInteger(k) || k === 0) return pow(a, float(1 / k));
  if (k < 0) return div(int(1), root(a, -k));
  if (a.v < 0 && k % 2 === 0) return mathError();
  const v = a.v < 0 ? -((-a.v) ** (1 / k)) : k === 2 ? Math.sqrt(a.v) : k === 3 ? Math.cbrt(a.v) : a.v ** (1 / k);
  return both(v, () => {
    const q = asRational(a);
    if (!q) return undefined;
    const r = Q.nthRoot(q, k);
    if (r.kind === 'exact') return { '1': r.value };
    if (k !== 2) return undefined;
    const m = q.num * q.den;
    if (!Number.isSafeInteger(m)) return undefined;
    const [s, f] = squarePart(m);
    return { [String(f)]: Q.rat(s, q.den) };
  });
}

export function pow(a: Num, b: Num): Num {
  const n = asInteger(b);
  if (a.v === 0) return b.v > 0 ? int(0) : mathError();
  if (n !== undefined && a.x && Math.abs(n) <= 60) {
    let r = int(1);
    for (let i = 0; i < Math.abs(n) && r.x; i++) r = mul(r, a);
    if (r.x) return n < 0 ? div(int(1), r) : r;
  }
  const q = asRational(b);
  if (q && q.den > 1 && q.den <= 99) {
    if (a.v < 0 && q.den % 2 === 0) return mathError();
    return pow(root(a, q.den), int(q.num));
  }
  const v = a.v ** b.v;
  return Number.isNaN(v) ? mathError() : float(v);
}

export function factorial(a: Num): Num {
  const n = asInteger(a);
  if (n === undefined || n < 0 || n > 69) return mathError();
  let r = 1;
  for (let i = 2; i <= n; i++) r *= i;
  return Number.isSafeInteger(r) ? int(r) : float(r);
}
export function choose(a: Num, b: Num, ordered: boolean): Num {
  const [n, k] = [asInteger(a), asInteger(b)];
  if (n === undefined || k === undefined || k < 0 || k > n || n >= 1e10) return mathError();
  let r = 1;
  const m = ordered ? k : Math.min(k, n - k);
  for (let i = 1; i <= m; i++) {
    r = (r * (n - m + i)) / (ordered ? 1 : i);
    if (r > 1e100) return mathError();
  }
  return Number.isSafeInteger(r) ? int(r) : float(r);
}

/* ── Winkel ── */
export type AngleUnit = 'D' | 'R' | 'G';
/** Volle Halbdrehung in der eingestellten Einheit: 180°, π oder 200 gon. */
const HALF = { D: Q.rat(180), G: Q.rat(200) };
/** Winkel in Grad, exakt, wenn er ein glatter Teil der Drehung ist. */
function degrees(a: Num, u: AngleUnit): { v: number; q?: Rational } {
  const q = u === 'R' ? (a.x && Object.keys(a.x).every((k) => k === 'pi') ? (a.x.pi ?? Q.ZERO) : undefined) : asRational(a);
  try {
    if (q) return { v: 0, q: u === 'D' ? q : Q.mul(q, u === 'R' ? Q.rat(180) : Q.rat(9, 10)) };
  } catch { /* zu groß für exakt */ }
  return { v: u === 'R' ? (a.v * 180) / Math.PI : u === 'G' ? a.v * 0.9 : a.v };
}
const surd = (k: string, n: number, d: number): Terms => ({ [k]: Q.rat(n, d) });
/** Sinus der Vielfachen von 15° im ersten Viertel. */
const SIN: Readonly<Record<number, Terms>> = {
  0: {}, 15: { '6': Q.rat(1, 4), '2': Q.rat(-1, 4) }, 30: surd('1', 1, 2), 45: surd('2', 1, 2), 60: surd('3', 1, 2), 75: { '6': Q.rat(1, 4), '2': Q.rat(1, 4) }, 90: surd('1', 1, 1),
};
function sinDeg(deg: number): Num {
  const w = ((deg % 360) + 360) % 360;
  const [first, sign] = w > 180 ? [w - 180, -1] : [w, 1];
  const acute = first > 90 ? 180 - first : first;
  const t = SIN[acute];
  const s = t ? exact(t) : float(Math.sin((acute * Math.PI) / 180));
  return sign < 0 ? neg(s) : s;
}
export type TrigName = 'sin' | 'cos' | 'tan';
export function trig(f: TrigName, a: Num, u: AngleUnit): Num {
  const w = degrees(a, u);
  if (w.q && w.q.den === 1) {
    const d = w.q.num % 360;
    if (f === 'sin') return sinDeg(d);
    if (f === 'cos') return sinDeg(d + 90);
    const c = sinDeg(d + 90);
    return c.v === 0 ? mathError() : div(sinDeg(d), c);
  }
  const r = w.q ? ((Q.toNumber(w.q) % 360) * Math.PI) / 180 : u === 'R' ? a.v : ((w.v % 360) * Math.PI) / 180;
  if (Math.abs(a.v) >= (u === 'R' ? 157079632.7 : 1e10)) return mathError();
  return float(Math[f](r));
}
export function arc(f: TrigName, a: Num, u: AngleUnit): Num {
  if (f !== 'tan' && Math.abs(a.v) > 1) return mathError();
  const deg = (Math[`a${f}` as 'asin' | 'acos' | 'atan'](a.v) * 180) / Math.PI;
  const near = Math.round(deg / 15) * 15;
  if (a.x && Math.abs(deg - near) < 1e-10) return u === 'R' ? mul(rational(Q.rat(near, 180)), PI) : rational(u === 'D' ? Q.rat(near) : Q.div(Q.mul(Q.rat(near), HALF.G), HALF.D)!);
  return float(u === 'R' ? (deg * Math.PI) / 180 : u === 'G' ? deg / 0.9 : deg);
}
export function hyper(f: 'sinh' | 'cosh' | 'tanh' | 'asinh' | 'acosh' | 'atanh', a: Num): Num {
  const v = Math[f](a.v);
  return Number.isFinite(v) ? float(v) : mathError();
}
export function log(a: Num, base?: Num): Num {
  if (a.v <= 0 || (base && (base.v <= 0 || base.v === 1))) return mathError();
  if (!base) return float(Math.log(a.v));
  const v = base.v === 10 ? Math.log10(a.v) : base.v === 2 ? Math.log2(a.v) : Math.log(a.v) / Math.log(base.v);
  // 8 zur Basis 4 ist genau 3/2
  const [qa, qb] = [asRational(a), asRational(base)];
  if (qa && qb)
    for (const d of [1, 2, 3, 4, 5, 6]) {
      const n = Math.round(v * d);
      if (Math.abs(v * d - n) < 1e-11 && Math.abs(n) <= 60) {
        const [l, r] = [pow(a, int(d)), pow(base, int(n))];
        const [x, y] = [asRational(l), asRational(r)];
        if (x && y && Q.eq(x, y)) return rational(Q.rat(n, d));
      }
    }
  return float(v);
}
export const abs = (a: Num): Num => (a.v < 0 ? neg(a) : a);

/**
 * Phase 8a: Exponentialgleichungen (L3), Gauß-Verfahren für drei Variablen (E15),
 * Nullstelle abspalten mit Horner (E16) und Gleichungen mit mehreren Beträgen (E18).
 */
import { systemRows } from '@core/cas/solve/system';
import { add, and, div, equals, isNum, isOp, mul, neg, num, numR, op, or, pow, sym, variables } from '@core/math/ast';
import { logExact } from '@core/math/evaluate';
import { tidy } from '@core/math/normalize';
import * as Q from '@core/math/rational';
import { asLatex, type ExprNode, type Rational } from '@core/math/types';
import { eqRule, eqSkill } from '../ids';
import { atAtoms, atRoot, rel, rule } from './atoms';
import { degree, fromPoly, soleVar, toPoly } from './poly';

const EXP = eqSkill('exp-equations');
const GAUSS = eqSkill('gauss');
const POLY = eqSkill('poly-division');
const ABS2 = eqSkill('abs-multiple');

const E: ExprNode = { kind: 'const', name: 'ExponentialE' };
const isE = (n: ExprNode): boolean => n.kind === 'const' && n.name === 'ExponentialE';
const lnOf = (n: ExprNode): ExprNode => op('Ln', n);

/* ───────────── Hilfen: lineare Terme mit Konstanten wie ln 2 ───────────── */

const isZeroN = (e: ExprNode): boolean => isNum(e) && Q.isZero(e.value);
const isOneN = (e: ExprNode): boolean => isNum(e) && Q.eq(e.value, Q.ONE);
const sAdd = (...ts: ExprNode[]): ExprNode => {
  const keep = ts.filter((t) => !isZeroN(t));
  return keep.length === 0 ? num(0) : keep.length === 1 ? keep[0]! : add(...keep);
};
const sMul = (k: ExprNode, e: ExprNode): ExprNode => (isZeroN(k) || isZeroN(e) ? num(0) : isOneN(k) ? e : isOneN(e) ? k : mul(k, e));
const sNeg = (e: ExprNode): ExprNode => (isZeroN(e) ? e : isNum(e) ? numR(Q.neg(e.value)) : neg(e));

/** a·x + b mit beliebigen x-freien Termen a, b; undefined, wenn x nicht linear vorkommt. */
export function linearIn(e: ExprNode, x: string): { a: ExprNode; b: ExprNode } | undefined {
  if (!variables(e).has(x)) return { a: num(0), b: e };
  if (e.kind === 'sym') return e.name === x ? { a: num(1), b: num(0) } : undefined;
  if (isOp(e, 'Add')) {
    const parts = e.args.map((t) => linearIn(t, x));
    if (parts.some((p) => !p)) return undefined;
    return { a: sAdd(...parts.map((p) => p!.a)), b: sAdd(...parts.map((p) => p!.b)) };
  }
  if (isOp(e, 'Negate')) {
    const p = linearIn(e.args[0]!, x);
    return p && { a: sNeg(p.a), b: sNeg(p.b) };
  }
  if (isOp(e, 'Multiply')) {
    const withX = e.args.filter((t) => variables(t).has(x));
    if (withX.length !== 1) return undefined;
    const rest = e.args.filter((t) => !variables(t).has(x));
    const p = linearIn(withX[0]!, x);
    if (!p) return undefined;
    const k = rest.length === 1 ? rest[0]! : mul(...rest);
    return { a: sMul(k, p.a), b: sMul(k, p.b) };
  }
  if (isOp(e, 'Divide') && !variables(e.args[1]!).has(x)) {
    const p = linearIn(e.args[0]!, x);
    return p && { a: isZeroN(p.a) ? p.a : div(p.a, e.args[1]!), b: isZeroN(p.b) ? p.b : div(p.b, e.args[1]!) };
  }
  return undefined;
}

const hasConst = (e: ExprNode): boolean => e.kind === 'const' || (e.kind === 'op' && (e.op === 'Ln' || e.op === 'Log' || e.args.some(hasConst)));

/** Lineare Gleichung mit Konstanten wie ln 2 nach x auflösen: a·x + b = c ⇔ x = (c − b)/a. */
export const solveLinearSymbolic = rule(eqRule('solve-linear-symbolic'), 'Nach x auflösen', asLatex('2x=\\ln 4\\iff x=\\frac{\\ln 4}{2}'), [EXP], (ast) =>
  atAtoms(ast, eqRule('solve-linear-symbolic'), (r) => {
    if (r.op !== 'Equal') return undefined;
    const v = soleVar(r);
    if (!v || !hasConst(r)) return undefined;
    const [l, rr] = r.args as [ExprNode, ExprNode];
    if (l.kind === 'sym' && !variables(rr).has(v)) return undefined; // schon aufgelöst
    const pl = linearIn(l, v);
    const pr = linearIn(rr, v);
    if (!pl || !pr) return undefined;
    let a = tidy(sAdd(pl.a, sNeg(pr.a)));
    if (isNum(a) && Q.isZero(a.value)) return undefined;
    let c = tidy(sAdd(pr.b, sNeg(pl.b)));
    // Negative Vorzahl: beide Seiten mal −1, sonst stünde ein Minus im Nenner
    if (isNum(a) && a.value.num < 0) [a, c] = [numR(Q.neg(a.value)), tidy(sAdd(pl.b, sNeg(pr.b)))];
    return rel('Equal', sym(v), isNum(a) && Q.eq(a.value, Q.ONE) ? c : div(c, a));
  }),
);

/* ───────────── Exponentialgleichungen ───────────── */

/** k · b^A (b Zahl > 0 oder e, A enthält x). */
function expTerm(e: ExprNode): { k: Rational; base: ExprNode; A: ExprNode } | undefined {
  const isBase = (b: ExprNode) => isE(b) || (isNum(b) && b.value.num > 0 && !Q.eq(b.value, Q.ONE));
  if (isOp(e, 'Power') && isBase(e.args[0]!) && variables(e.args[1]!).size > 0) return { k: Q.ONE, base: e.args[0]!, A: e.args[1]! };
  if (isOp(e, 'Multiply') && e.args.length === 2 && isNum(e.args[0]!)) {
    const t = expTerm(e.args[1]!);
    return t && { ...t, k: Q.mul(t.k, e.args[0].value) };
  }
  if (isOp(e, 'Negate')) {
    const t = expTerm(e.args[0]!);
    return t && { ...t, k: Q.neg(t.k) };
  }
  return undefined;
}

/** k · b^A + m = c  →  b^A = (c − m)/k */
export const expIsolate = rule(eqRule('exp-isolate'), 'Potenz mit x allein stellen', asLatex('3e^{2x}=12\\iff e^{2x}=4'), [EXP], (ast) =>
  atAtoms(ast, eqRule('exp-isolate'), (r) => {
    if (r.op !== 'Equal') return undefined;
    const [l, c] = r.args as [ExprNode, ExprNode];
    if (!isNum(c)) return undefined;
    const terms = isOp(l, 'Add') ? l.args : [l];
    const exps = terms.map(expTerm);
    const idx = exps.findIndex((t) => !!t);
    if (idx < 0 || exps.filter((t) => !!t).length !== 1) return undefined;
    const others = terms.filter((_, i) => i !== idx);
    if (!others.every(isNum)) return undefined;
    const m = others.reduce((s, t) => Q.add(s, (t as { value: Rational }).value), Q.ZERO);
    const t = exps[idx]!;
    if (Q.eq(t.k, Q.ONE) && Q.isZero(m)) return undefined;
    return rel('Equal', pow(t.base, t.A), numR(Q.div(Q.sub(c.value, m), t.k)!));
  }),
);

/** b^A = b^k: gleiche Basis → Exponenten gleichsetzen (32 = 2⁵). */
export const expSameBase = rule(eqRule('exp-same-base'), 'Gleiche Basis: Exponenten gleichsetzen', asLatex('2^{x+1}=32=2^5\\iff x+1=5'), [EXP], (ast) =>
  atAtoms(ast, eqRule('exp-same-base'), (r) => {
    if (r.op !== 'Equal') return undefined;
    const [l, c] = r.args as [ExprNode, ExprNode];
    const t = expTerm(l);
    if (!t || !Q.eq(t.k, Q.ONE) || !isNum(c) || c.value.num <= 0) return undefined;
    if (Q.eq(c.value, Q.ONE)) return rel('Equal', t.A, num(0));
    if (isE(t.base) || !isNum(t.base)) return undefined;
    const k = logExact(c.value, t.base.value);
    return typeof k === 'string' ? undefined : rel('Equal', t.A, numR(k));
  }),
);

/** b^A = c → A = ln c / ln b (bzw. A = ln c bei Basis e). */
export const expTakeLog = rule(eqRule('exp-take-log'), 'Logarithmieren', asLatex('e^{2x}=4\\iff 2x=\\ln 4'), [EXP], (ast) =>
  atAtoms(ast, eqRule('exp-take-log'), (r) => {
    if (r.op !== 'Equal') return undefined;
    const [l, c] = r.args as [ExprNode, ExprNode];
    const t = expTerm(l);
    if (!t || !Q.eq(t.k, Q.ONE) || !isNum(c) || c.value.num <= 0 || Q.eq(c.value, Q.ONE)) return undefined;
    return rel('Equal', t.A, isE(t.base) ? lnOf(c) : div(lnOf(c), lnOf(t.base)));
  }),
);

/** b^A = d^B (verschiedene Basen) → A · ln b = B · ln d. */
export const expLogBoth = rule(eqRule('exp-log-both'), 'Beide Seiten logarithmieren', asLatex('2^x=3^{x+1}\\iff x\\ln 2=(x+1)\\ln 3'), [EXP], (ast) =>
  atAtoms(ast, eqRule('exp-log-both'), (r) => {
    if (r.op !== 'Equal') return undefined;
    const a = expTerm(r.args[0]!);
    const b = expTerm(r.args[1]!);
    if (!a || !b || !Q.eq(a.k, Q.ONE) || !Q.eq(b.k, Q.ONE) || equals(a.base, b.base)) return undefined;
    const side = (A: ExprNode, base: ExprNode) => (isE(base) ? A : mul(A, lnOf(base)));
    return op('Equal', side(a.A, a.base), side(b.A, b.base));
  }),
);

/** Polynom in t = b^x (Grad 2) → Linearfaktoren (b^x − u₁)(b^x − u₂) = 0. */
export const expFactor = rule(eqRule('exp-factor'), 'Substitution u = eˣ: faktorisieren', asLatex('e^{2x}-3e^x+2=0\\iff(e^x-1)(e^x-2)=0'), [EXP, eqSkill('substitution')], (ast) =>
  atAtoms(ast, eqRule('exp-factor'), (r) => {
    if (r.op !== 'Equal' || !isNum(r.args[1]!) || !Q.isZero(r.args[1].value)) return undefined;
    const v = soleVar(r);
    if (!v) return undefined;
    const terms = isOp(r.args[0]!, 'Add') ? r.args[0].args : [r.args[0]!];
    const c = [Q.ZERO, Q.ZERO, Q.ZERO];
    let base: ExprNode | undefined;
    for (const t of terms) {
      if (isNum(t)) {
        c[0] = Q.add(c[0]!, t.value);
        continue;
      }
      const e = expTerm(t);
      if (!e) return undefined;
      if (base && !equals(base, e.base)) return undefined;
      base = e.base;
      const p = toPoly(e.A, v);
      if (!p || degree(p) !== 1 || !Q.isZero(p[0] ?? Q.ZERO) || p[1]!.den !== 1 || p[1]!.num < 1 || p[1]!.num > 2) return undefined;
      c[p[1]!.num] = Q.add(c[p[1]!.num]!, e.k);
    }
    if (!base || Q.isZero(c[2]!) || !Q.eq(c[2]!, Q.ONE)) return undefined;
    const D = Q.sub(Q.mul(c[1]!, c[1]!), Q.mul(Q.rat(4), c[0]!));
    const s = D.num >= 0 ? Q.nthRoot(D, 2) : undefined;
    if (!s || s.kind !== 'exact') return undefined;
    const u1 = Q.div(Q.sub(Q.neg(c[1]!), s.value), Q.rat(2))!;
    const u2 = Q.div(Q.add(Q.neg(c[1]!), s.value), Q.rat(2))!;
    const t1 = pow(base, sym(v));
    const f = (u: Rational) => tidy(add(t1, numR(Q.neg(u))));
    return rel('Equal', Q.eq(u1, u2) ? pow(f(u1), num(2)) : mul(f(u1), f(u2)), num(0));
  }),
);

/* ───────────── Gauß für drei (und mehr) Variablen ───────────── */

/** Σ aᵢ·vᵢ = c als Gleichung. */
export function lineN(coeffs: readonly Rational[], vars: readonly string[], c: Rational): ExprNode {
  const ts: ExprNode[] = [];
  coeffs.forEach((a, i) => {
    if (Q.isZero(a)) return;
    const v = sym(vars[i]!);
    ts.push(Q.eq(a, Q.ONE) ? v : Q.eq(a, Q.rat(-1)) ? neg(v) : mul(numR(a), v));
  });
  return op('Equal', ts.length === 0 ? num(0) : ts.length === 1 ? ts[0]! : add(...ts), numR(c));
}

/** Gauß-Schritt: in einer Zeile unterhalb der Treppe eine Variable eliminieren. */
export const gaussStep = rule(eqRule('gauss-step'), 'Gauß: Variable in einer Zeile eliminieren', asLatex('\\text{(III)}\\to k_1\\cdot\\text{(I)}+k_2\\cdot\\text{(III)}'), [GAUSS], (ast) =>
  atRoot(ast, eqRule('gauss-step'), (n) => {
    if (!isOp(n, 'And') || n.args.length < 3) return undefined;
    const vars = [...variables(n)].sort();
    if (vars.length < 3) return undefined;
    const rows = systemRows(n, vars);
    if (!rows) return undefined;
    const nv = vars.length;
    for (let k = 0; k < Math.min(nv, rows.length); k++) {
      const piv = rows[k]!;
      if (Q.isZero(piv[k]!) || piv.slice(0, k).some((x) => !Q.isZero(x))) return undefined;
      for (let j = k + 1; j < rows.length; j++) {
        const r = rows[j]!;
        if (Q.isZero(r[k]!) || r.slice(0, k).some((x) => !Q.isZero(x))) continue;
        const p = piv[k]!;
        const q = r[k]!;
        if (p.den !== 1 || q.den !== 1) return undefined;
        const g = Q.gcd(p.num, q.num);
        const k1 = Q.rat(-q.num / g);
        const k2 = Q.rat(p.num / g);
        let nr = r.map((x, i) => Q.add(Q.mul(k1, piv[i]!), Q.mul(k2, x)));
        // ganze Zahlen klein halten: durch den ggT der Zeile teilen, führende Zahl positiv
        const ints = nr.filter((x) => !Q.isZero(x)).map((x) => Math.abs(x.num));
        const gg = ints.length ? ints.reduce((a, b) => Q.gcd(a, b)) : 1;
        const lead = nr.find((x) => !Q.isZero(x));
        const sgn = lead && lead.num < 0 ? -1 : 1;
        if (nr.every((x) => x.den === 1) && gg > 1) nr = nr.map((x) => Q.rat((x.num / gg) * sgn));
        else if (sgn < 0) nr = nr.map(Q.neg);
        const atoms = n.args.map((a, i) => (i === j ? lineN(nr.slice(0, nv), vars, nr[nv]!) : a));
        return and(...atoms);
      }
    }
    return undefined;
  }),
);

/* ───────────── Nullstelle abspalten (Horner) ───────────── */

/** Horner: p(x) = (x − r)·q(x) + rest; Koeffizienten aufsteigend. */
export function hornerDivide(p: readonly Rational[], r: Rational): { q: Rational[]; rest: Rational } {
  const n = p.length - 1;
  const desc: Rational[] = [];
  let acc = Q.ZERO;
  for (let i = n; i >= 0; i--) {
    acc = Q.add(p[i]!, Q.mul(acc, r));
    desc.push(acc);
  }
  const rest = desc.pop()!;
  return { q: desc.reverse(), rest };
}

/** Kleinste ganzzahlige Nullstelle (Teiler des Absolutglieds, betragsweise aufsteigend, positiv zuerst). */
export function guessRoot(p: readonly Rational[]): number | undefined {
  if (p.some((c) => c.den !== 1)) return undefined;
  const c0 = Math.abs(p[0]!.num);
  if (c0 === 0) return 0;
  for (let d = 1; d <= c0; d++) {
    if (c0 % d !== 0) continue;
    for (const r of [d, -d]) if (Q.isZero(hornerDivide(p, Q.rat(r)).rest)) return r;
  }
  return undefined;
}

/** p(x) = 0 mit Grad ≥ 3: Nullstelle raten, (x − r) abspalten. */
export const factorByRoot = rule(eqRule('factor-by-root'), 'Nullstelle raten und abspalten (Horner)', asLatex('x^3-2x^2-5x+6=(x-1)(x^2-x-6)'), [POLY], (ast) =>
  atAtoms(ast, eqRule('factor-by-root'), (r) => {
    if (r.op !== 'Equal' || !isNum(r.args[1]!) || !Q.isZero(r.args[1].value)) return undefined;
    const v = soleVar(r);
    if (!v || isOp(r.args[0]!, 'Multiply')) return undefined;
    const p = toPoly(r.args[0]!, v);
    if (!p || degree(p) < 3 || Q.isZero(p[0]!)) return undefined;
    const root = guessRoot(p);
    if (root === undefined) return undefined;
    const { q } = hornerDivide(p, Q.rat(root));
    return rel('Equal', mul(fromPoly([Q.rat(-root), Q.ONE], v), fromPoly(q, v)), num(0));
  }),
);

/* ───────────── Mehrere Beträge: Fallunterscheidung ───────────── */

/** Lineare Beträge |a x + b| mit ihren Knickstellen. */
function absKinks(e: ExprNode, v: string, out: Rational[]): boolean {
  if (isOp(e, 'Abs')) {
    const p = toPoly(e.args[0]!, v);
    if (!p || degree(p) !== 1) return false;
    out.push(Q.div(Q.neg(p[0] ?? Q.ZERO), p[1]!)!);
    return true;
  }
  if (e.kind === 'op') return e.args.every((a) => absKinks(a, v, out));
  return true;
}

/** Betrag durch ± ersetzen, je nach Vorzeichen des Inhalts an der Stelle t. */
function unAbs(e: ExprNode, v: string, t: Rational): ExprNode {
  if (isOp(e, 'Abs')) {
    const p = toPoly(e.args[0]!, v)!;
    const val = Q.add(p[0] ?? Q.ZERO, Q.mul(p[1]!, t));
    return val.num >= 0 ? e.args[0]! : neg(e.args[0]!);
  }
  return e.kind === 'op' ? { ...e, args: e.args.map((a) => unAbs(a, v, t)) } : e;
}

/** |…| + |…| = c: Bereiche zwischen den Knickstellen, in jedem eine Gleichung ohne Betrag. */
export const absRegions = rule(eqRule('abs-regions'), 'Fallunterscheidung an den Knickstellen', asLatex('|x-1|+|x+2|=5:\\;x<-2,\\;-2\\le x<1,\\;x\\ge 1'), [ABS2], (ast) =>
  atRoot(ast, eqRule('abs-regions'), (r) => {
    if (!isOp(r, 'Equal')) return undefined;
    const v = soleVar(r);
    if (!v) return undefined;
    const ks: Rational[] = [];
    if (!absKinks(r, v, ks) || ks.length < 2) return undefined;
    const kinks = [...new Map(ks.map((k) => [`${k.num}/${k.den}`, k])).values()].sort(Q.cmp);
    const x = sym(v);
    const cases: ExprNode[] = [];
    for (let i = 0; i <= kinks.length; i++) {
      const lo = kinks[i - 1];
      const hi = kinks[i];
      const probe = lo && hi ? Q.div(Q.add(lo, hi), Q.rat(2))! : lo ? Q.add(lo, Q.ONE) : Q.sub(hi!, Q.ONE);
      const conds = [...(lo ? [op('LessEqual', numR(lo), x)] : []), ...(hi ? [op('Less', x, numR(hi))] : [])];
      const eq = op('Equal', tidy(unAbs(r.args[0]!, v, probe)), tidy(unAbs(r.args[1]!, v, probe)));
      cases.push(and(...conds, eq));
    }
    return or(...cases);
  }),
);

/** In jedem Bereich die lineare Gleichung lösen und die Lösung mit der Bereichsbedingung prüfen. */
export const solveRegions = rule(eqRule('solve-regions'), 'In jedem Bereich lösen und prüfen', asLatex('x<-2\\land -2x-1=5\\iff x=-3'), [ABS2], (ast) =>
  atRoot(ast, eqRule('solve-regions'), (n) => {
    if (!isOp(n, 'Or') || !n.args.every((c) => isOp(c, 'And'))) return undefined;
    const sols: ExprNode[] = [];
    for (const c of n.args) {
      const atoms = (c as { args: readonly ExprNode[] }).args;
      const eq = atoms.find((a) => isOp(a, 'Equal'));
      const v = eq && soleVar(eq);
      if (!eq || !v || !isOp(eq, 'Equal')) return undefined;
      const pl = toPoly(eq.args[0]!, v);
      const pr = toPoly(eq.args[1]!, v);
      if (!pl || !pr) return undefined;
      const a = Q.sub(pl[1] ?? Q.ZERO, pr[1] ?? Q.ZERO);
      const b = Q.sub(pr[0] ?? Q.ZERO, pl[0] ?? Q.ZERO);
      if (Q.isZero(a)) {
        if (Q.isZero(b)) return undefined; // ganzer Bereich – nicht in Übungsaufgaben
        continue;
      }
      const x = Q.div(b, a)!;
      const ok = atoms.filter((t) => t !== eq).every((t) => {
        if (!isOp(t, 'LessEqual') && !isOp(t, 'Less')) return false;
        const [l, rr] = t.args as [ExprNode, ExprNode];
        const val = (e: ExprNode) => (isNum(e) ? e.value : x);
        const cmp = Q.cmp(val(l), val(rr));
        return t.op === 'Less' ? cmp < 0 : cmp <= 0;
      });
      if (ok) sols.push(op('Equal', sym(v), numR(x)));
    }
    if (sols.length === 0) return op('Equal', num(0), num(1));
    return sols.length === 1 ? sols[0]! : or(...sols);
  }),
);

export const ADVANCED_RULES = [solveLinearSymbolic, expIsolate, expSameBase, expTakeLog, expLogBoth, expFactor, gaussStep, factorByRoot, absRegions, solveRegions];

export { E as EULER };

/**
 * Regeln für Zeilen mit i. Ein Term in i wird als Polynom in i behandelt (`toPoly`): erst ausmultiplizieren,
 * dann i² = −1 einsetzen. Quadratische Gleichungen laufen über die pq-Formel bis zu zwei Lösungen.
 */
import type { RewriteRule } from '@core/cas/types';
import { add, div, equal, isOp, key, mul, neg, num, numR, op, pow, sym, variables, walk } from '@core/math/ast';
import { cx, evalComplex } from '@core/math/complex';
import { branches, hasPlusMinus } from '@core/math/plusminus';
import * as Q from '@core/math/rational';
import { asLatex, type DomainSpec, type ExprNode, type Rational } from '@core/math/types';
import { toPoly } from '../../equations/rules/poly';
import { cxRule, cxSkill } from '../ids';

export const I = sym('i');
export const Z = sym('z');
export const has = (n: ExprNode, v: string): boolean => variables(n).has(v);
const part = (q: Rational, unit: ExprNode): ExprNode => { const a = Q.abs(q); const t = Q.eq(a, Q.ONE) ? unit : mul(numR(a), unit); return q.num < 0 ? neg(t) : t; };
const real = (q: Rational): ExprNode => (q.num < 0 ? neg(numR(Q.abs(q))) : numR(q));
/** a + b·i, fehlende Teile fallen weg. */
export const cart = (a: Rational, b: Rational): ExprNode => (Q.isZero(b) ? real(a) : Q.isZero(a) ? part(b, I) : add(real(a), part(b, I)));
/** Polynom in i, aufsteigend geschrieben: 2 + i − 3i². */
const inI = (p: readonly Rational[]): ExprNode => { const ts = p.flatMap((q, k) => (Q.isZero(q) ? [] : [k === 0 ? real(q) : part(q, k === 1 ? I : pow(I, num(k)))])); return ts.length === 0 ? num(0) : ts.length === 1 ? ts[0]! : add(...ts); };
const deg = (p: readonly Rational[]): number => p.reduce((d, q, k) => (Q.isZero(q) ? d : k), 0);
/** i^k durch 1, i, −1, −i ersetzt. */
export const reduce = (p: readonly Rational[], square = -1): readonly [Rational, Rational] => {
  let [a, b]: [Rational, Rational] = [Q.ZERO, Q.ZERO];
  p.forEach((q, k) => { const s = Q.rat(square ** Math.floor(k / 2)); if (k % 2) b = Q.add(b, Q.mul(q, s)); else a = Q.add(a, Q.mul(q, s)); });
  return [a, b];
};
const nice = (v: number): Rational | undefined => { for (let d = 1; d <= 200; d++) if (Math.abs(v * d - Math.round(v * d)) < 1e-8) return Q.rat(Math.round(v * d), d); return undefined; };
/** Wert als a + b·i mit glatten Brüchen. */
export const valueOf = (n: ExprNode): readonly [Rational, Rational] | undefined => { const v = evalComplex(n); const [a, b] = [v && nice(v.re), v && nice(v.im)]; return a && b ? [a, b] : undefined; };
const polyI = (n: ExprNode): readonly Rational[] | undefined => { try { return toPoly(n, 'i'); } catch { return undefined; } };
/** Hoher Exponent an einem einzelnen i? */
const highPower = (n: ExprNode): boolean => [...walk(n)].some(([m]) => isOp(m, 'Power') && key(m.args[0]!) === key(I) && m.args[1]!.kind === 'num' && Q.isInteger(m.args[1]!.value) && Math.abs(m.args[1]!.value.num) >= 4);
const lowerPowers = (n: ExprNode): ExprNode => {
  if (n.kind !== 'op') return n;
  if (isOp(n, 'Power') && key(n.args[0]!) === key(I) && n.args[1]!.kind === 'num' && Q.isInteger(n.args[1]!.value) && Math.abs(n.args[1]!.value.num) >= 4) { const r = ((n.args[1]!.value.num % 4) + 4) % 4; return [num(1), I, neg(num(1)), neg(I)][r]!; }
  const args = n.args.map(lowerPowers);
  if (!isOp(n, 'Multiply')) return { ...n, args };
  // 1 · z und −1 · z gleich sauber schreiben
  const minus = args.filter((a) => isOp(a, 'Negate')).length % 2 === 1;
  const rest = args.map((a) => (isOp(a, 'Negate') ? a.args[0]! : a)).filter((a) => key(a) !== key(num(1)));
  const t = rest.length === 0 ? num(1) : rest.length === 1 ? rest[0]! : mul(...rest);
  return minus ? neg(t) : t;
};

type Step = (ast: ExprNode) => ExprNode | undefined;
const rule = (slug: string, name: string, law: string, skill: string, step: Step): RewriteRule => {
  const id = cxRule(slug);
  return { id, name, law: asLatex(law), skills: [cxSkill(skill)], apply(ast) { const result = step(ast); return !result || key(result) === key(ast) ? [] : [{ ruleId: id, at: [], before: ast, after: result, result }]; } };
};
const isTerm = (n: ExprNode): boolean => n.kind !== 'op' || !['Equal', 'Or', 'And'].includes(n.op);
const fraction = (n: ExprNode): readonly [ExprNode, ExprNode] | undefined => (isOp(n, 'Divide') ? (n.args as readonly [ExprNode, ExprNode]) : undefined);

const powerRule = rule('i-power', 'Hochzahl von i durch 4 teilen, der Rest zählt', 'i^{23}=i^{4\\cdot 5+3}=i^3=-i', 'arith', (n) => (isTerm(n) && highPower(n) ? lowerPowers(n) : undefined));
const extendRule = rule('extend', 'Mit dem Gegenstück des Nenners erweitern', '\\frac{z}{a+bi}=\\frac{z\\cdot(a-bi)}{(a+bi)(a-bi)}', 'divide', (n) => {
  const f = fraction(n);
  if (!f || !has(f[1], 'i') || isOp(f[1], 'Multiply')) return undefined;
  const p = polyI(f[1]);
  if (!p) return undefined;
  const [c, d] = reduce(p);
  if (Q.isZero(d)) return undefined;
  const by = Q.isZero(c) ? I : cart(c, Q.neg(d));
  return div(mul(f[0], by), mul(f[1], by));
});
const expandRule = rule('expand', 'Klammern ausmultiplizieren', '(a+bi)(c+di)=ac+adi+bci+bdi^2', 'arith', (n) => {
  if (!isTerm(n)) return undefined;
  const open = (x: ExprNode): ExprNode => { const p = polyI(x); return p && deg(p) >= 2 ? inI(p) : p ? cart(...reduce(p)) : x; };
  const f = fraction(n);
  if (f && has(f[1], 'i')) return isOp(f[1], 'Multiply') ? div(open(f[0]), open(f[1])) : undefined;
  if (f) return key(open(f[0])) === key(f[0]) ? undefined : div(open(f[0]), f[1]);
  const p = polyI(n);
  return p && deg(p) >= 2 && deg(p) <= 6 ? inI(p) : undefined;
});
const squareRule = rule('i-squared', 'i² = −1 einsetzen und zusammenfassen', 'i^2=-1', 'arith', (n) => {
  if (!isTerm(n)) return undefined;
  const close = (x: ExprNode): ExprNode => { const p = polyI(x); return p ? cart(...reduce(p)) : x; };
  const f = fraction(n);
  if (f && (has(f[0], 'i') || has(f[1], 'i'))) { const next = div(close(f[0]), close(f[1])); return isOp(f[1], 'Multiply') || (has(f[1], 'i') && deg(polyI(f[1]) ?? []) < 2) ? undefined : next; }
  const p = polyI(n);
  return p ? cart(...reduce(p)) : undefined;
});
const splitRule = rule('split', 'Beide Teile einzeln teilen', '\\frac{a+bi}{r}=\\frac{a}{r}+\\frac{b}{r}i', 'divide', (n) => {
  const f = fraction(n);
  if (!f || has(f[1], 'i') || !has(f[0], 'i')) return undefined;
  const v = valueOf(n);
  return v && cart(...v);
});
/** Eigene Zwischenzeilen, die keine Regel kennt: gleich zum Ergebnis. */
const finishRule = rule('finish', 'Ausrechnen und nach Real- und Imaginärteil sortieren', 'a+bi+c+di=(a+c)+(b+d)i', 'arith', (n) => { if (!isTerm(n) || hasLoose(n)) return undefined; const v = valueOf(n); return v && cart(...v); });
const hasLoose = (n: ExprNode): boolean => [...variables(n)].some((v) => v !== 'i');

/* ── Gleichungen ── */
interface Quad { readonly a: Rational; readonly p: Rational; readonly q: Rational; readonly tidy: boolean }
/** a·z² + b·z + c = 0 mit reellen Vorzahlen; `tidy`, wenn rechts schon 0 steht. */
export function quadOf(n: ExprNode): Quad | undefined {
  if (!isOp(n, 'Equal') || has(n, 'i')) return undefined;
  const [l, r] = n.args as [ExprNode, ExprNode];
  let c: readonly Rational[] | undefined;
  try { c = toPoly(add(l, neg(r)), 'z'); } catch { return undefined; }
  if (!c || c.length !== 3 || Q.isZero(c[2]!)) return undefined;
  const open = [...walk(l)].some(([m]) => isOp(m, 'Power') && isOp(m.args[0]!, 'Add')) || isOp(l, 'Multiply');
  return { a: c[2]!, p: Q.div(c[1]!, c[2]!)!, q: Q.div(c[0]!, c[2]!)!, tidy: r.kind === 'num' && Q.isZero(r.value) && !open };
}
const zPoly = (cs: readonly Rational[]): ExprNode => { const ts = cs.map((q, k) => [q, k] as const).reverse().flatMap(([q, k]) => (Q.isZero(q) ? [] : [k === 0 ? real(q) : part(q, k === 1 ? Z : pow(Z, num(2)))])); return ts.length === 1 ? ts[0]! : add(...ts); };
const sortRule = rule('sort', 'Alles auf eine Seite bringen', 'z^2=6z-13\\iff z^2-6z+13=0', 'quadratic', (n) => { const f = quadOf(n); return f && !f.tidy && !Q.isZero(f.p) ? equal(zPoly([Q.mul(f.q, f.a), Q.mul(f.p, f.a), f.a]), num(0)) : undefined; });
const normRule = rule('normalize', 'Durch die Zahl vor z² teilen', '2z^2+8z+26=0\\iff z^2+4z+13=0', 'quadratic', (n) => { const f = quadOf(n); return f && !Q.eq(f.a, Q.ONE) && !Q.isZero(f.p) ? equal(zPoly([f.q, f.p, Q.ONE]), num(0)) : undefined; });
const pm = (n: ExprNode): ExprNode => op('PlusMinus', n);
const pqRule = rule('pq', 'pq-Formel', 'z=-\\frac{p}{2}\\pm\\sqrt{\\left(\\frac{p}{2}\\right)^2-q}', 'quadratic', (n) => {
  const f = quadOf(n);
  if (!f) return undefined;
  if (Q.isZero(f.p)) return equal(Z, pm(op('Sqrt', real(Q.neg(f.q)))));
  const h = Q.div(f.p, Q.rat(2))!;
  return equal(Z, add(real(Q.neg(h)), pm(op('Sqrt', add(numR(Q.mul(h, h)), real(Q.neg(f.q)))))));
});
/** z = m ± √R zerlegen. */
export const rootLine = (n: ExprNode): { readonly m: Rational; readonly R: Rational; readonly plain: boolean } | undefined => {
  if (!isOp(n, 'Equal') || key(n.args[0]!) !== key(Z)) return undefined;
  const ts = isOp(n.args[1]!, 'Add') ? n.args[1]!.args : [n.args[1]!];
  const w = ts.find((t) => isOp(t, 'PlusMinus') && isOp(t.args[0]!, 'Sqrt')) as (ExprNode & { args: readonly ExprNode[] }) | undefined;
  if (!w) return undefined;
  const inside = (w.args[0] as ExprNode & { args: readonly ExprNode[] }).args[0]!;
  const rest = ts.filter((t) => t !== w);
  const [m, R] = [valueOf(rest.length ? add(...rest) : num(0)), valueOf(inside)];
  return m && R && Q.isZero(m[1]) && Q.isZero(R[1]) ? { m: m[0], R: R[0], plain: !isOp(inside, 'Add') } : undefined;
};
const around = (m: Rational, t: ExprNode): ExprNode => equal(Z, Q.isZero(m) ? t : add(real(m), t));
const underRule = rule('under', 'Unter der Wurzel ausrechnen', '\\sqrt{4-13}=\\sqrt{-9}', 'quadratic', (n) => { const r = rootLine(n); return r && !r.plain ? around(r.m, pm(op('Sqrt', real(r.R)))) : undefined; });
const rootRule = rule('root', 'Wurzel aus einer Minuszahl: i herausziehen', '\\sqrt{-9}=3i', 'quadratic', (n) => {
  const r = rootLine(n);
  if (!r || r.R.num === 0) return undefined;
  const w = Q.nthRoot(Q.abs(r.R), 2);
  if (w.kind !== 'exact') return undefined;
  return around(r.m, pm(r.R.num < 0 ? part(w.value, I) : numR(w.value)));
});
const twoRule = rule('two', 'Das ± in zwei Lösungen aufteilen', 'z=-2\\pm 3i\\iff z=-2+3i\\lor z=-2-3i', 'quadratic', (n) => {
  if (!isOp(n, 'Equal') || key(n.args[0]!) !== key(Z) || !hasPlusMinus(n.args[1]!)) return undefined;
  const [v, o] = branches(n.args[1]!).map(valueOf);
  return v && o ? op('Or', equal(Z, cart(...v)), equal(Z, cart(...o))) : undefined;
});

export const ARITH: readonly RewriteRule[] = [powerRule, extendRule, expandRule, squareRule, splitRule, finishRule];
export const QUADRATIC: readonly RewriteRule[] = [sortRule, normRule, pqRule, underRule, rootRule];
export const CX_RULES: readonly RewriteRule[] = [...ARITH, ...QUADRATIC, twoRule];
export const complexDomain = (unknown = false): DomainSpec => ({ variables: unknown ? [{ name: 'z', set: 'R', role: 'unknown' }] : [], complex: {} });
export { cx };

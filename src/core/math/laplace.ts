/**
 * Laplace-Transformation als Rechenzeichen:
 *   Laplace(u)    = ℒ{u}    macht aus einer Funktion von t eine Funktion von s
 *   InvLaplace(U) = ℒ⁻¹{U}  geht zurück, für Brüche aus Polynomen
 *
 * Zum Prüfen werden beide Zeichen ausgerechnet (`resolveLaplace`). So darf jede halbfertige Zeile stehen,
 * auch wenn erst ein Summand übersetzt ist. Bekannt sind nur Funktionen aus der Tafel:
 * Zahlen, tⁿ, e^(at), sin(ωt), cos(ωt) und Produkte daraus.
 */
import { add, div, isOp, mul, neg, num, numR, op, pow, substitute, sym, variables } from './ast';
import { derivative, eTo, expArg, numOf } from './derive';
import * as Q from './rational';
import type { ExprNode, Rational } from './types';

export const laplace = (u: ExprNode): ExprNode => op('Laplace', u);
export const inverseLaplace = (u: ExprNode): ExprNode => op('InvLaplace', u);
export const T: ExprNode = sym('t');
export const S: ExprNode = sym('s');
export const hasLaplace = (n: ExprNode): boolean => n.kind === 'op' && (n.op === 'Laplace' || n.op === 'InvLaplace' || n.args.some(hasLaplace));
const has = (n: ExprNode, v: string): boolean => variables(n).has(v);
const isOne = (r: Rational): boolean => Q.eq(r, Q.ONE);

/* ── Polynome mit rationalen Vorzahlen, niedrigste Potenz zuerst ── */
export type Poly = readonly Rational[];
const trim = (p: readonly Rational[]): Rational[] => { const o = [...p]; while (o.length && Q.isZero(o.at(-1)!)) o.pop(); return o; };
const plusP = (a: Poly, b: Poly): Rational[] => trim(Array.from({ length: Math.max(a.length, b.length) }, (_, i) => Q.add(a[i] ?? Q.ZERO, b[i] ?? Q.ZERO)));
export const timesP = (a: Poly, b: Poly): Rational[] => { const o = Array.from({ length: Math.max(0, a.length + b.length - 1) }, () => Q.ZERO); a.forEach((x, i) => b.forEach((y, j) => { o[i + j] = Q.add(o[i + j]!, Q.mul(x, y)); })); return trim(o); };
const powP = (a: Poly, n: number): Rational[] => Array.from({ length: n }).reduce<Rational[]>((p) => timesP(p, a), [Q.ONE]);
/** Term als Bruch zweier Polynome in v; undefined, wenn etwas anderes darin steckt. */
export function ratioOf(n: ExprNode, v: string): { top: Rational[]; low: Rational[] } | undefined {
  const r = numOf(n);
  if (r) return { top: trim([r]), low: [Q.ONE] };
  if (n.kind === 'sym') return n.name === v ? { top: [Q.ZERO, Q.ONE], low: [Q.ONE] } : undefined;
  if (n.kind !== 'op') return undefined;
  if (n.op === 'Power') {
    const [b, e] = [ratioOf(n.args[0]!, v), numOf(n.args[1]!)];
    if (!b || !e || e.den !== 1 || Math.abs(e.num) > 6) return undefined;
    const [p, q] = [powP(b.top, Math.abs(e.num)), powP(b.low, Math.abs(e.num))];
    return e.num >= 0 ? { top: p, low: q } : p.length ? { top: q, low: p } : undefined;
  }
  const xs = n.args.map((a) => ratioOf(a, v));
  if (xs.some((x) => !x)) return undefined;
  const fs = xs as { top: Rational[]; low: Rational[] }[];
  switch (n.op) {
    case 'Negate': return { top: timesP([Q.rat(-1)], fs[0]!.top), low: fs[0]!.low };
    case 'Multiply': return fs.reduce((a, b) => ({ top: timesP(a.top, b.top), low: timesP(a.low, b.low) }));
    case 'Divide': return fs[1]!.top.length ? { top: timesP(fs[0]!.top, fs[1]!.low), low: timesP(fs[0]!.low, fs[1]!.top) } : undefined;
    case 'Add': return fs.reduce((a, b) => ({ top: plusP(timesP(a.top, b.low), timesP(b.top, a.low)), low: timesP(a.low, b.low) }));
    default: return undefined;
  }
}

/* ── hin: t → s ── */
/** (p/q)/low als Bruch, Minus davor. */
const over = (c: Rational, top: ExprNode | undefined, low: ExprNode): ExprNode => {
  const a = Math.abs(c.num);
  const up = top ? (a === 1 ? top : mul(num(a), top)) : num(a);
  const f = div(up, c.den === 1 ? low : mul(num(c.den), low));
  return c.num < 0 ? neg(f) : f;
};
/** s − a, mit s + 3 für a = −3 */
export const shifted = (a: Rational, v: ExprNode = S): ExprNode => (Q.isZero(a) ? v : add(v, a.num < 0 ? numR(Q.neg(a)) : neg(numR(a))));
/** a, wenn u = a·t mit einer Zahl a. */
const rate = (u: ExprNode): Rational | undefined => { const r = ratioOf(u, 't'); return r && r.low.length === 1 && r.top.length === 2 && Q.isZero(r.top[0]!) ? Q.div(r.top[1]!, r.low[0]!) : undefined; };
const factorial = (n: number): number => (n < 2 ? 1 : n * factorial(n - 1));

export interface TableTerm { readonly c: Rational; readonly n: number; readonly a: Rational; readonly wave?: { readonly kind: 'Sin' | 'Cos'; readonly w: Rational } }
/** Summand als c · tⁿ · e^(at) · sin/cos(ωt); undefined, wenn er nicht in die Tafel passt. */
export function tableTerm(u: ExprNode): TableTerm | undefined {
  let [c, n, a] = [Q.ONE, 0, Q.ZERO];
  let wave: TableTerm['wave'];
  const go = (f: ExprNode, up: boolean): boolean => {
    const v = numOf(f);
    if (v) { if (!up && Q.isZero(v)) return false; c = up ? Q.mul(c, v) : Q.div(c, v)!; return true; }
    if (isOp(f, 'Negate')) { c = Q.neg(c); return go(f.args[0]!, up); }
    if (isOp(f, 'Multiply')) return f.args.every((x) => go(x, up));
    if (isOp(f, 'Divide')) return go(f.args[0]!, up) && go(f.args[1]!, !up);
    const e = expArg(f);
    if (e) { const r = rate(e); if (!r) return !!numOf(e) && Q.isZero(numOf(e)!); a = up ? Q.add(a, r) : Q.sub(a, r); return true; }
    if (!up) return false;
    if (f.kind === 'sym') { n += 1; return f.name === 't'; }
    if (isOp(f, 'Power') && f.args[0]!.kind === 'sym' && f.args[0]!.name === 't') { const k = numOf(f.args[1]!); if (!k || k.den !== 1 || k.num < 0 || k.num > 8) return false; n += k.num; return true; }
    if ((isOp(f, 'Sin') || isOp(f, 'Cos')) && !wave) { const w = rate(f.args[0]!); if (!w) return false; if (w.num < 0 && f.op === 'Sin') c = Q.neg(c); wave = { kind: f.op as 'Sin' | 'Cos', w: Q.rat(Math.abs(w.num), w.den) }; return true; }
    return false;
  };
  return go(u, true) ? { c, n, a, ...(wave ? { wave } : {}) } : undefined;
}
/** Bild eines Tafel-Terms, schon hübsch geschrieben. */
export function tableImage({ c, n, a, wave }: TableTerm): ExprNode {
  if (Q.isZero(c)) return num(0);
  const p = shifted(a);
  if (!wave) return over(Q.mul(c, Q.rat(factorial(n))), undefined, n === 0 ? p : pow(p, num(n + 1)));
  const low = add(pow(p, num(2)), numR(Q.mul(wave.w, wave.w)));
  const F = wave.kind === 'Sin' ? over(Q.mul(c, wave.w), undefined, low) : over(c, p, low);
  let r: ExprNode = F;
  // jedes t davor: einmal nach s ableiten, Vorzeichen wechseln
  for (let i = 0; i < n; i++) r = neg(derivative(r, 's') ?? op('Derive', r));
  return r;
}
const summands = (n: ExprNode): ExprNode[] => (isOp(n, 'Add') ? n.args.flatMap(summands) : isOp(n, 'Negate') && isOp(n.args[0]!, 'Add') ? n.args[0].args.flatMap((a) => summands(neg(a))) : [n]);
/** Klammern auflösen: e^(−t)(2 + t) → zwei Summanden. */
function spread(n: ExprNode): ExprNode[] {
  return summands(n).flatMap((s): ExprNode[] => {
    if (isOp(s, 'Negate')) return spread(s.args[0]!).map(neg);
    if (isOp(s, 'Divide') && isOp(s.args[0]!, 'Add')) return spread(s.args[0]!).map((x) => div(x, s.args[1]!));
    if (!isOp(s, 'Multiply')) return [s];
    const i = s.args.findIndex((f) => isOp(f, 'Add'));
    return i < 0 ? [s] : spread(s.args[i]!).flatMap((x) => spread(mul(...s.args.map((f, j) => (j === i ? x : f)))));
  });
}
/** ℒ{u}; undefined, wenn u nicht aus der Tafel zusammengesetzt ist. */
export function transform(u: ExprNode): ExprNode | undefined {
  const parts = spread(u).map(tableTerm);
  if (parts.some((p) => !p)) return undefined;
  const out = parts.map((p) => tableImage(p!));
  return out.length === 1 ? out[0]! : add(...out);
}

/* ── zurück: s → t ── */
export interface Piece { /** Pol */ readonly r: Rational; /** Potenz des Nenners */ readonly m: number; readonly A: Rational; /** (A(s − r) + B)/((s − r)² + ω²) */ readonly wave?: { readonly B: Rational; readonly w2: Rational } }
const evalP = (p: Poly, x: Rational): Rational => [...p].reverse().reduce((s, k) => Q.add(Q.mul(s, x), k), Q.ZERO);
/** Durch (s − r) teilen; der Rest ist 0. */
const deflate = (p: Poly, r: Rational): Rational[] => { const o: Rational[] = []; let k = Q.ZERO; for (let i = p.length - 1; i > 0; i--) { k = Q.add(Q.mul(k, r), p[i]!); o.unshift(k); } return trim(o); };
const CANDIDATES: readonly Rational[] = Array.from({ length: 121 }, (_, i) => i - 60).flatMap((i) => [Q.rat(i), ...(i % 2 ? [Q.rat(i, 2)] : []), ...(i % 5 && Math.abs(i) < 60 ? [Q.rat(i, 10), Q.rat(i, 5)] : []), ...(i % 3 ? [Q.rat(i, 3)] : [])]).sort((a, b) => Math.abs(a.num / a.den) - Math.abs(b.num / b.den));
const sqrtQ = (r: Rational): Rational | undefined => { const [a, b] = [Math.sqrt(r.num), Math.sqrt(r.den)]; return Number.isInteger(a) && Number.isInteger(b) ? Q.rat(a, b) : undefined; };

/** Partialbrüche mit rationalen Polen und höchstens einem Schwingungspaar; undefined, wenn das nicht aufgeht. */
export function partialFractions(top: Poly, low: Poly): Piece[] | undefined {
  if (!top.length) return [];
  if (top.length >= low.length) return undefined;
  const lead = low.at(-1)!;
  let rest: Rational[] = low.map((x) => Q.div(x, lead)!);
  const poles: { r: Rational; m: number }[] = [];
  while (rest.length > 1) {
    const r = CANDIDATES.find((x) => Q.isZero(evalP(rest, x)));
    if (!r) break;
    rest = deflate(rest, r);
    const old = poles.find((p) => Q.eq(p.r, r));
    if (old) old.m++;
    else poles.push({ r, m: 1 });
  }
  let wave: { p: Rational; w2: Rational } | undefined;
  if (rest.length === 3) {
    const p = Q.div(Q.neg(rest[1]!), Q.rat(2))!;
    const w2 = Q.sub(rest[0]!, Q.mul(p, p));
    if (w2.num <= 0) return undefined;
    wave = { p, w2 };
  } else if (rest.length !== 1) return undefined;
  // Zähler = Σ unbekannte Zahl · Nenner ohne diesen Faktor: lineares Gleichungssystem
  const full: Rational[] = low.map((x) => Q.div(x, lead)!);
  const without = (r: Rational, m: number): Rational[] => Array.from({ length: m }).reduce<Rational[]>((p) => deflate(p, r), full);
  const real = poles.flatMap(({ r, m }) => Array.from({ length: m }, (_, i) => ({ r, m: i + 1, col: without(r, i + 1) })));
  const other = poles.reduce<Rational[]>((p, { r, m }) => timesP(p, powP([Q.neg(r), Q.ONE], m)), [Q.ONE]);
  const cols = [...real.map((x) => x.col), ...(wave ? [timesP(other, [Q.neg(wave.p), Q.ONE]), other] : [])];
  const n = cols.length;
  const M = Array.from({ length: n }, (_, i) => [...cols.map((c) => c[i] ?? Q.ZERO), Q.div(top[i] ?? Q.ZERO, lead)!]);
  for (let i = 0; i < n; i++) {
    const k = M.findIndex((row, j) => j >= i && !Q.isZero(row[i]!));
    if (k < 0) return undefined;
    [M[i], M[k]] = [M[k]!, M[i]!];
    const d = M[i]![i]!;
    M[i] = M[i]!.map((x) => Q.div(x, d)!);
    for (let j = 0; j < n; j++) if (j !== i && !Q.isZero(M[j]![i]!)) { const f = M[j]![i]!; M[j] = M[j]!.map((x, c) => Q.sub(x, Q.mul(f, M[i]![c]!))); }
  }
  const x = M.map((row) => row[n]!);
  const out: Piece[] = real.map(({ r, m }, i) => ({ r, m, A: x[i]! }));
  if (wave) out.push({ r: wave.p, m: 1, A: x[n - 2]!, wave: { B: x[n - 1]!, w2: wave.w2 } });
  return out.filter((p) => !Q.isZero(p.A) || (p.wave && !Q.isZero(p.wave.B)));
}
/** Ein Partialbruch als Term in s; Kosinus- und Sinusteil getrennt. */
export function pieceTerms({ r, m, A, wave }: Piece): ExprNode[] {
  const p = shifted(r);
  if (!wave) return [over(A, undefined, m === 1 ? p : pow(p, num(m)))];
  const low = add(pow(p, num(2)), numR(wave.w2));
  return [...(Q.isZero(A) ? [] : [over(A, p, low)]), ...(Q.isZero(wave.B) ? [] : [over(wave.B, undefined, low)])];
}
/** Zahl vor einem Term in t: 1 fällt weg, Brüche bleiben als Vorzahl. */
const times = (c: Rational, ...fs: ExprNode[]): ExprNode => {
  if (!fs.length) return numR(c);
  const a = Q.rat(Math.abs(c.num), c.den);
  const body = isOne(a) ? (fs.length === 1 ? fs[0]! : mul(...fs)) : mul(numR(a), ...fs);
  return c.num < 0 ? neg(body) : body;
};
const linear = (a: Rational): ExprNode => times(a, T);
const growth = (a: Rational): ExprNode[] => (Q.isZero(a) ? [] : [eTo(linear(a))]);
/** Funktion von t zu einem Partialbruch; undefined, wenn ω keine rationale Zahl ist. */
export function pieceOriginal({ r, m, A, wave }: Piece): ExprNode[] | undefined {
  if (!wave) return [times(Q.div(A, Q.rat(factorial(m - 1)))!, ...(m === 1 ? [] : [m === 2 ? T : pow(T, num(m - 1))]), ...growth(r))];
  const w = sqrtQ(wave.w2);
  if (!w) return undefined;
  const osc = (k: 'Sin' | 'Cos') => op(k, linear(w));
  return [...(Q.isZero(A) ? [] : [times(A, ...growth(r), osc('Cos'))]), ...(Q.isZero(wave.B) ? [] : [times(Q.div(wave.B, w)!, ...growth(r), osc('Sin'))])];
}
/** Größter gemeinsamer Teiler zweier Polynome, führende Vorzahl 1. */
function gcdP(a: Poly, b: Poly): Rational[] {
  let [p, q] = [trim(a), trim(b)];
  while (q.length) {
    let r = p;
    while (r.length >= q.length) { const f = Q.div(r.at(-1)!, q.at(-1)!)!; const k = r.length - q.length; r = trim(r.slice(0, -1).map((x, i) => (i >= k ? Q.sub(x, Q.mul(f, q[i - k]!)) : x))); }
    [p, q] = [q, r];
  }
  return p.map((x) => Q.div(x, p.at(-1)!)!);
}
const divideP = (a: Poly, b: Poly): Rational[] => { let r = trim(a); const o: Rational[] = []; while (r.length >= b.length) { const f = Q.div(r.at(-1)!, b.at(-1)!)!; const k = r.length - b.length; o[k] = f; r = trim(r.slice(0, -1).map((x, i) => (i >= k ? Q.sub(x, Q.mul(f, b[i - k]!)) : x))); } return Array.from({ length: o.length }, (_, i) => o[i] ?? Q.ZERO); };
/** Bruch kürzen, damit derselbe Faktor nicht doppelt als Pol auftaucht. */
const reduced = (f: { top: Rational[]; low: Rational[] }): { top: Rational[]; low: Rational[] } => { if (!f.top.length) return f; const g = gcdP(f.low, f.top); return g.length > 1 ? { top: divideP(f.top, g), low: divideP(f.low, g) } : f; };

/** Partialbrüche eines Bruchs in s, vorher gekürzt. */
export const piecesOf = (U: ExprNode): Piece[] | undefined => { const r = ratioOf(U, 's'); const f = r && reduced(r); return f && partialFractions(f.top, f.low); };
/** ℒ⁻¹{U}; undefined, wenn U kein passender Bruch ist. */
export function original(U: ExprNode): ExprNode | undefined {
  const out = piecesOf(U)?.map(pieceOriginal);
  if (!out || out.some((x) => !x)) return undefined;
  const all = out.flatMap((x) => x!);
  return all.length === 0 ? num(0) : all.length === 1 ? all[0]! : add(...all);
}

/** Alle ℒ und ℒ⁻¹ ausrechnen. Was nicht geht, bleibt stehen und hat dann keinen Wert. */
export function resolveLaplace(n: ExprNode): ExprNode {
  if (n.kind !== 'op' || !hasLaplace(n)) return n;
  const args = n.args.map(resolveLaplace);
  if (n.op === 'Laplace') return (has(args[0]!, 's') ? undefined : transform(args[0]!)) ?? { ...n, args };
  if (n.op === 'InvLaplace') return (has(args[0]!, 't') ? undefined : original(args[0]!)) ?? { ...n, args };
  return { ...n, args };
}
/** s durch eine Zahl ersetzen, erst nach dem Ausrechnen der Zeichen. */
export const imageAt = (u: ExprNode, s: Rational): ExprNode | undefined => { const F = transform(u); return F && substitute(F, { s: numR(s) }); };

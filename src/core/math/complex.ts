/**
 * Komplexe Zahlen: Terme mit i auswerten und Zeilen vergleichen. Terme zählen als gleich, wenn ihr Wert gleich ist,
 * Gleichungen, wenn sie dieselben (auch komplexen) Lösungen haben. Die Lösungen findet das Durand-Kerner-Verfahren.
 */
import { variables } from './ast';
import { branches, expandStatement, hasPlusMinus } from './plusminus';
import type { ExprNode } from './types';

export interface Cx {
  readonly re: number;
  readonly im: number;
}
export const cx = (re: number, im = 0): Cx => ({ re, im });
export const cAdd = (a: Cx, b: Cx): Cx => cx(a.re + b.re, a.im + b.im);
export const cSub = (a: Cx, b: Cx): Cx => cx(a.re - b.re, a.im - b.im);
export const cMul = (a: Cx, b: Cx): Cx => cx(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re);
export const cAbs = (a: Cx): number => Math.hypot(a.re, a.im);
export const cDiv = (a: Cx, b: Cx): Cx => { const n = b.re ** 2 + b.im ** 2; return cx((a.re * b.re + a.im * b.im) / n, (a.im * b.re - a.re * b.im) / n); };
export const cExp = (a: Cx): Cx => cx(Math.exp(a.re) * Math.cos(a.im), Math.exp(a.re) * Math.sin(a.im));
export const cSqrt = (a: Cx): Cx => { const [r, p] = [Math.sqrt(cAbs(a)), Math.atan2(a.im, a.re) / 2]; return cx(r * Math.cos(p), r * Math.sin(p)); };
export const cNear = (a: Cx, b: Cx, tol = 1e-9): boolean => cAbs(cSub(a, b)) <= tol * Math.max(1, cAbs(a), cAbs(b));
const real = (a: Cx | undefined): number | undefined => (a && Math.abs(a.im) < 1e-12 ? a.re : undefined);

/** Wert eines Terms; i ist die imaginäre Einheit. `undefined`, wenn eine Variable fehlt oder die Rechnung nicht definiert ist. */
export function evalComplex(n: ExprNode, env: Readonly<Record<string, Cx>> = {}): Cx | undefined {
  if (n.kind === 'num') return cx(n.value.num / n.value.den);
  if (n.kind === 'const') return cx(n.name === 'Pi' ? Math.PI : Math.E);
  if (n.kind === 'sym') return env[n.name] ?? (n.name === 'i' ? cx(0, 1) : undefined);
  const v = n.args.map((a) => evalComplex(a, env));
  if (v.some((x) => !x)) return undefined;
  const xs = v as Cx[];
  const [a, b] = xs as [Cx, Cx];
  const [p, q] = [real(a), real(b)];
  switch (n.op) {
    case 'Add': return xs.reduce(cAdd, cx(0));
    case 'Multiply': return xs.reduce(cMul, cx(1));
    case 'Negate': return cx(-a.re, -a.im);
    case 'Divide': return cAbs(b) < 1e-12 ? undefined : cDiv(a, b);
    case 'Exp': return cExp(a);
    case 'Power': {
      if (n.args[0]!.kind === 'const' && n.args[0]!.name === 'ExponentialE') return cExp(b);
      if (q !== undefined && Number.isInteger(q) && Math.abs(q) <= 200) { let r = cx(1); for (let k = 0; k < Math.abs(q); k++) r = cMul(r, a); return q >= 0 ? r : cAbs(a) < 1e-12 ? undefined : cDiv(cx(1), r); }
      return p !== undefined && q !== undefined && p > 0 ? cx(p ** q) : q === 0.5 ? cSqrt(a) : undefined;
    }
    case 'Sqrt': return p !== undefined && p >= 0 ? cx(Math.sqrt(p)) : cSqrt(a);
    case 'Root': return p !== undefined && q !== undefined && p >= 0 ? cx(p ** (1 / q)) : undefined;
    case 'Abs': return cx(cAbs(a));
    case 'Sin': return p === undefined ? undefined : cx(Math.sin(p));
    case 'Cos': return p === undefined ? undefined : cx(Math.cos(p));
    case 'Tan': return p === undefined ? undefined : cx(Math.tan(p));
    case 'Arctan': return p === undefined ? undefined : cx(Math.atan(p));
    case 'Ln': return p === undefined || p <= 0 ? undefined : cx(Math.log(p));
    default: return undefined;
  }
}

/** Alle Nullstellen von c₀ + c₁z + … (Durand-Kerner), doppelte stehen zweimal da. */
export function polyRoots(c0: readonly Cx[]): Cx[] {
  const c = [...c0];
  const size = Math.max(...c.map(cAbs));
  while (c.length > 1 && cAbs(c.at(-1)!) < 1e-9 * size) c.pop();
  const n = c.length - 1;
  if (n < 1) return [];
  const monic = c.map((x) => cDiv(x, c[n]!));
  const R = 1 + Math.max(...monic.slice(0, n).map(cAbs));
  let z = Array.from({ length: n }, (_, k) => cx(R * Math.cos((2 * Math.PI * k) / n + 0.4), R * Math.sin((2 * Math.PI * k) / n + 0.4)));
  const at = (x: Cx): Cx => monic.reduceRight<Cx>((s, a) => cAdd(cMul(s, x), a), cx(0));
  for (let step = 0; step < 400; step++) {
    let moved = 0;
    z = z.map((x, i) => { const d = z.reduce<Cx>((s, y, j) => (i === j ? s : cMul(s, cSub(x, y))), cx(1)); if (cAbs(d) < 1e-300) return cAdd(x, cx(1e-6, 1e-6)); const e = cDiv(at(x), d); moved = Math.max(moved, cAbs(e)); return cSub(x, e); });
    if (moved < 1e-13) break;
  }
  return z;
}

const DEGREE = 8;
/** Lösungen einer Zeile nach der Unbekannten; `undefined`, wenn sie kein Polynom ist oder die Unbekannte fehlt. */
export function complexSolutions(line: ExprNode, unknown: string): readonly Cx[] | undefined {
  if (line.kind !== 'op') return undefined;
  if (hasPlusMinus(line)) return complexSolutions(expandStatement(line), unknown);
  if (line.op === 'Or') { const xs = line.args.map((a) => complexSolutions(a, unknown)); return xs.some((x) => !x) ? undefined : distinct(xs.flatMap((x) => x!)); }
  if (line.op !== 'Equal' || !variables(line).has(unknown)) return undefined;
  const [l, r] = line.args as [ExprNode, ExprNode];
  const f = (z: Cx): Cx | undefined => { const [a, b] = [evalComplex(l, { [unknown]: z }), evalComplex(r, { [unknown]: z })]; return a && b && cSub(a, b); };
  // Vorzahlen aus Werten auf dem Einheitskreis, danach an zwei anderen Stellen kontrollieren
  const m = DEGREE + 1;
  const on = Array.from({ length: m }, (_, k) => f(cx(Math.cos((2 * Math.PI * k) / m), Math.sin((2 * Math.PI * k) / m))));
  if (on.some((x) => !x)) return undefined;
  const c = Array.from({ length: m }, (_, j) => { const s = on.reduce<Cx>((t, y, k) => cAdd(t, cMul(y!, cx(Math.cos((2 * Math.PI * j * k) / m), -Math.sin((2 * Math.PI * j * k) / m)))), cx(0)); return cx(s.re / m, s.im / m); });
  const size = Math.max(1e-9, ...c.map(cAbs));
  const poly = c.map((x) => (cAbs(x) < 1e-10 * size ? cx(0) : x));
  for (const z of [cx(1.3, 0.4), cx(-0.7, 1.6)]) { const [y, p] = [f(z), poly.reduceRight<Cx>((s, a) => cAdd(cMul(s, z), a), cx(0))]; if (!y || !cNear(y, p, 1e-6)) return undefined; }
  if (cAbs(poly[0]!) === size && poly.slice(1).every((x) => cAbs(x) === 0)) return [];
  const roots = polyRoots(poly);
  return roots.length ? distinct(roots) : undefined;
}
const SAME = 1e-4;
const distinct = (xs: readonly Cx[]): Cx[] => xs.reduce<Cx[]>((out, x) => (out.some((y) => cNear(x, y, SAME)) ? out : [...out, x]), []);

export interface ComplexComparison {
  readonly relation: 'equivalent' | 'lost-solutions' | 'implied' | 'not-equivalent' | 'undecided';
  readonly note?: string;
}
const num = (x: number): string => String(Number(x.toFixed(2))).replace('-0', x > -0.005 ? '0' : '-0').replace('.', ',').replace('-', '−');
/** 3 − 2i als Text. */
export const showComplex = (z: Cx): string => {
  const [a, b] = [Number(z.re.toFixed(2)), Number(z.im.toFixed(2))];
  if (!b) return num(a);
  const i = `${Math.abs(b) === 1 ? '' : num(Math.abs(b))}i`;
  return a ? `${num(a)} ${b < 0 ? '−' : '+'} ${i}` : `${b < 0 ? '−' : ''}${i}`;
};
const POINTS: readonly number[] = [0.7, 1.9, -1.3, 2.6, 0.35];
/** Vergleicht zwei Zeilen, in denen i vorkommen darf. */
export function compareComplex(a: ExprNode, b: ExprNode, unknown = 'z'): ComplexComparison {
  const isLine = (n: ExprNode): boolean => n.kind === 'op' && ['Equal', 'Or'].includes(n.op);
  if (isLine(a) !== isLine(b)) return { relation: 'not-equivalent', note: isLine(a) ? 'Aus der Gleichung ist ein Term geworden.' : 'Aus dem Term ist eine Gleichung geworden.' };
  if (isLine(a)) {
    const [x, y] = [a, b].map((n) => complexSolutions(expandStatement(n), unknown));
    if (!x || !y) return { relation: 'undecided', note: 'Diese Zeile kann die App nicht prüfen. Schreib eine Gleichung, in der die Unbekannte vorkommt.' };
    const inside = (p: readonly Cx[], q: readonly Cx[]): boolean => p.every((z) => q.some((w) => cNear(z, w, SAME)));
    const [fwd, back] = [inside(x, y), inside(y, x)];
    if (fwd && back) return { relation: 'equivalent' };
    if (back && y.length) return { relation: 'lost-solutions', note: `Hier ist nur eine von mehreren Lösungen übrig. Es fehlt ${x.filter((z) => !y.some((w) => cNear(z, w, SAME))).length === 1 ? 'noch eine' : 'mehr als eine'}.` };
    if (fwd) return { relation: 'implied', note: 'Diese Zeile hat mehr Lösungen als die davor.' };
    const wrong = y.find((z) => !x.some((w) => cNear(z, w, SAME)))!;
    return { relation: 'not-equivalent', note: wrong && `Probe: Aus deiner Zeile folgt ${unknown} = ${showComplex(wrong)}. Setzt du das in die Zeile davor ein, geht sie nicht auf.` };
  }
  if (hasPlusMinus(a) || hasPlusMinus(b)) {
    const [[a1, a2], [b1, b2]] = [branches(a), branches(b)];
    const ok = (p: ExprNode, q: ExprNode) => compareComplex(p, q).relation === 'equivalent';
    return (ok(a1, b1) && ok(a2, b2)) || (ok(a1, b2) && ok(a2, b1)) ? { relation: 'equivalent' } : { relation: 'not-equivalent' };
  }
  const names = [...new Set([...variables(a), ...variables(b)])].filter((v) => v !== 'i');
  for (let k = 0; k < (names.length ? POINTS.length : 1); k++) {
    const env = Object.fromEntries(names.map((v, j) => [v, cx(POINTS[(k + 2 * j) % POINTS.length]! + j * 0.37)]));
    const [p, q] = [evalComplex(a, env), evalComplex(b, env)];
    if (!p || !q) return { relation: 'undecided', note: 'Diese Zeile kann die App nicht ausrechnen.' };
    if (cNear(p, q, 1e-8)) continue;
    const [re, im] = [Math.abs(p.re - q.re) < 1e-8 * Math.max(1, Math.abs(p.re)), Math.abs(p.im - q.im) < 1e-8 * Math.max(1, Math.abs(p.im))];
    return { relation: 'not-equivalent', ...(names.length ? {} : { note: `Deine Zeile hat den Wert ${showComplex(q)}. ${re ? 'Der Realteil stimmt, der Teil mit i nicht.' : im ? 'Der Teil mit i stimmt, der Realteil nicht.' : 'Beide Teile passen nicht zur Zeile davor.'}` }) };
  }
  return { relation: 'equivalent' };
}

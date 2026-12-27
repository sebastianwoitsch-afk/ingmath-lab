/**
 * Differenzialgleichungen 1. Ordnung vergleichen.
 *
 * Jede Zeile eines Lösungswegs, ob y' = x·y, ∫ 1/y dy = ∫ x dx, ln|y| = x²/2 + C oder y = C·e^(x²/2), legt an jedem Punkt
 * (x | y) eine Steigung fest. Zwei Zeilen sagen dasselbe, wenn ihre Richtungsfelder übereinstimmen:
 *   - Kommt y' vor, wird danach aufgelöst.
 *   - Sonst wird die Zeile F(x, y) = 0 entlang der Kurve abgeleitet: F_x + F_y · y' = 0. Ein C (oder der unbekannte Teil
 *     eines Integrals) wird vorher so gewählt, dass die Kurve durch den Punkt geht.
 * Eine Zeile ohne y', ohne Integral und ohne C ist eine einzelne Kurve: Dann zählt die Steigung auf der Kurve.
 */
import { add, isOp, mul, neg, num, op, sub as minus, substitute, sym, variables } from './ast';
import { derivative } from './derive';
import { evalFloat } from './evaluate';
import { expandStatement } from './plusminus';
import type { ExprNode } from './types';

export interface OdeSpec {
  /** Rechte Seite von y' = f(x, y). */
  readonly rhs: ExprNode;
  /** Anfangswert y(x0) = y0. */
  readonly at?: { readonly x: ExprNode; readonly y: ExprNode };
  /** Variation der Konstanten: C(x) steht für y mal diesem Term (LaTeX). */
  readonly vary?: string;
}
type Env = Record<string, number>;
const P = 'p_0';
const X = 'x';
const Y = 'y';
const near = (a: number, b: number, tol = 1e-6): boolean => Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b));

/** y_p und y_h sind Lösungen für sich: die spezielle und die der homogenen Gleichung. */
export type OdePart = 'y_p' | 'y_h';
export const odePart = (n: ExprNode): OdePart | undefined => { const v = variables(n); return v.has(Y) ? undefined : v.has('y_p') ? 'y_p' : v.has('y_h') ? 'y_h' : undefined; };

interface Curve {
  /** F(x, y, u) = 0 */
  readonly F: ExprNode;
  /** Unbekannte Zahl der Kurve: C oder der unbestimmte Teil eines Integrals. */
  readonly u?: string;
  /** Ableitung von F entlang der Kurve; p_0 steht für y'. */
  readonly G?: ExprNode;
  /** y' kommt in der Zeile selbst vor. */
  readonly direct: boolean;
}
export type OdeKind = 'field' | 'curve' | 'constant' | 'none';
export interface OdeLine {
  readonly kind: OdeKind;
  readonly branches: readonly Curve[];
  readonly constants: readonly string[];
}

const mapTree = (n: ExprNode, f: (m: ExprNode) => ExprNode | undefined): ExprNode => f(n) ?? (n.kind === 'op' ? { ...n, args: n.args.map((a) => mapTree(a, f)) } : n);
const contains = (n: ExprNode, o: string): boolean => n.kind === 'op' && (n.op === o || n.args.some((a) => contains(a, o)));

/** Ableitung entlang der Kurve; `ints` sind die herausgenommenen Integrale mit ihrem Integranden. */
function along(F: ExprNode, ints: readonly { readonly name: string; readonly w: ExprNode; readonly v: string }[]): ExprNode | undefined {
  const [fx, fy] = [derivative(F, X), derivative(F, Y)];
  if (!fx || !fy) return undefined;
  const parts = [fx, mul(fy, sym(P))];
  for (const i of ints) {
    const d = derivative(F, i.name);
    if (!d || (i.v !== X && i.v !== Y)) return undefined;
    parts.push(i.v === Y ? mul(d, i.w, sym(P)) : mul(d, i.w));
  }
  return add(...parts);
}

function curveOf(eq: ExprNode): Curve | undefined {
  if (!isOp(eq, 'Equal')) return undefined;
  const F0 = minus(eq.args[0]!, eq.args[1]!);
  const own = [...variables(F0)].filter((v) => v !== X && v !== Y);
  if (own.length > 1) return undefined;
  if (contains(F0, 'Derive')) {
    let bad = false;
    const F = mapTree(F0, (n) => {
      if (!isOp(n, 'Derive')) return undefined;
      const u = n.args[0]!;
      const d = contains(u, 'Derive') || contains(u, 'Integral') ? undefined : along(u, []);
      if (!d) bad = true;
      return d ?? num(0);
    });
    return bad || contains(F, 'Integral') || own.length ? undefined : { F, G: F, direct: true };
  }
  const ints: { name: string; w: ExprNode; v: string }[] = [];
  const F = mapTree(F0, (n) => {
    if (!isOp(n, 'Integral')) return undefined;
    const v = n.args[1]!;
    ints.push({ name: `I_${ints.length}`, w: n.args[0]!, v: v.kind === 'sym' ? v.name : '' });
    return sym(ints.at(-1)!.name);
  });
  const u = ints.at(-1)?.name ?? own[0];
  const G = along(F, ints);
  // Alle übrigen unbekannten Zahlen stecken schon in der einen
  const rest = Object.fromEntries([...own, ...ints.map((i) => i.name)].filter((k) => k !== u).map((k) => [k, num(0)]));
  return { F: substitute(F, rest), ...(u ? { u } : {}), ...(G ? { G: substitute(G, rest) } : {}), direct: false };
}

export function odeLine(n0: ExprNode): OdeLine {
  const part = odePart(n0);
  const n = expandStatement(part ? substitute(n0, { [part]: sym(Y) }) : n0);
  const branches = (isOp(n, 'Or') ? n.args : [n]).map(curveOf).filter((c): c is Curve => !!c);
  const vars = variables(n);
  const constants = [...vars].filter((v) => v !== X && v !== Y);
  if (!branches.length) return { kind: 'none', branches, constants };
  if (!vars.has(X) && !vars.has(Y) && constants.length === 1 && branches.every((b) => !b.direct)) return { kind: 'constant', branches, constants };
  const fields = branches.filter((b) => b.direct || b.u);
  if (fields.length) return { kind: 'field', branches: fields, constants };
  return { kind: vars.has(Y) ? 'curve' : 'none', branches, constants };
}

/** Nullstelle von f: gerade Funktionen sofort, sonst Newton von mehreren Startwerten aus. */
function rootOf(f: (u: number) => number | undefined): number | undefined {
  const [a, b, c] = [f(0), f(1), f(2)];
  if (a !== undefined && b !== undefined && c !== undefined && near(c - b, b - a, 1e-10)) return Math.abs(b - a) < 1e-7 * Math.abs(a) || b === a ? (Math.abs(a) < 1e-9 ? 0 : undefined) : a / (a - b);
  for (const s of [0.5, 1, -1, 2, -2, 0.1, -0.5, 4, -4, 10, -10]) {
    let u = s;
    for (let k = 0; k < 60; k++) {
      const y = f(u);
      if (y === undefined || !Number.isFinite(y)) break;
      if (Math.abs(y) < 1e-11) return u;
      const h = 1e-6 * Math.max(1, Math.abs(u));
      const [p, q] = [f(u + h), f(u - h)];
      if (p === undefined || q === undefined || p === q) break;
      const next = u - (y * 2 * h) / (p - q);
      if (Math.abs(next - u) < 1e-13 * Math.max(1, Math.abs(u))) return Math.abs(y) < 1e-7 ? next : undefined;
      u = next;
    }
  }
  return undefined;
}

/** Steigung, die diese Kurvenschar im Punkt (x | y) verlangt. */
function slopeIn(c: Curve, x: number, y: number): number | undefined {
  if (!c.G) return undefined;
  const env: Env = { [X]: x, [Y]: y };
  if (c.u && variables(c.F).has(c.u)) {
    const needs = variables(c.G).has(c.u);
    const u = needs ? rootOf((v) => evalFloat(c.F, { ...env, [c.u!]: v })) : 0;
    if (u === undefined) return undefined;
    env[c.u] = u;
  }
  const [a, b] = [evalFloat(c.G, { ...env, [P]: 0 }), evalFloat(c.G, { ...env, [P]: 1 })];
  if (a === undefined || b === undefined || Math.abs(b - a) < 1e-12) return undefined;
  const p = a / (a - b);
  return Number.isFinite(p) ? p : undefined;
}
export function slopeAt(l: OdeLine, x: number, y: number): number | undefined {
  for (const b of l.branches) {
    const p = slopeIn(b, x, y);
    if (p !== undefined) return p;
  }
  return undefined;
}

/** Steigung einer einzelnen Kurve in einem ihrer Punkte. */
export const slopeOnCurve = (l: OdeLine, x: number, y: number): number | undefined => l.branches.map((c) => slopeIn(c, x, y)).find((v) => v !== undefined);

/** Glatte Stellen zuerst: Daraus entsteht auch die Rückmeldung „Im Punkt (1 | 2) …“. */
export const ODE_POINTS: readonly (readonly [number, number])[] = [[1, 2], [2, 1], [1, -1], [2, 3], [-1, 2], [0.5, 1], [-2, -1], [1.3, 0.7], [0.37, 2.9], [1.71, -1.3], [-0.83, 0.61], [0.21, -2.3], [2.17, 1.9], [-1.4, -0.45], [0.9, 5.3], [1.1, 7.7]];
const STEPS = [0.31, 0.83, 1.27, 1.9, -0.47, -1.1, 0.05, 2.4] as const;

/** Punkte auf einer einzelnen Kurve. */
export function pointsOn(l: OdeLine): [number, number, Curve][] {
  return l.branches.flatMap((c) => STEPS.flatMap((x): [number, number, Curve][] => { const y = rootOf((v) => evalFloat(c.F, { [X]: x, [Y]: v })); return y === undefined ? [] : [[x, y, c]]; }));
}
const value = (n: ExprNode): number | undefined => evalFloat(n, {});
/** Geht die Kurve durch den Anfangspunkt? */
const through = (l: OdeLine, at: NonNullable<OdeSpec['at']>): boolean => {
  const [x, y] = [value(at.x)!, value(at.y)!];
  return l.branches.some((c) => { const f = evalFloat(c.F, { [X]: x, [Y]: y }); return f !== undefined && Math.abs(f) < 1e-7 * Math.max(1, Math.abs(y)); });
};

const isIdentity = (n: ExprNode): boolean =>
  isOp(n, 'Equal') && !contains(n, 'Derive') && !contains(n, 'Integral') && variables(n).has(Y) && ODE_POINTS.every(([x, y]) => { const f = evalFloat(minus(n.args[0]!, n.args[1]!), { [X]: x, [Y]: y }); return f !== undefined && Math.abs(f) < 1e-9; });

/** Welche Zahl C erfüllt diese Zeile (nur C darin)? */
export const constantOf = (n: ExprNode, name = 'C'): number | undefined => (isOp(n, 'Equal') ? rootOf((u) => evalFloat(minus(n.args[0]!, n.args[1]!), { [name]: u })) : undefined);

export type OdeRelation = 'equivalent' | 'one-solution' | 'wrong-start' | 'different' | 'unreadable' | 'no-general';
export interface OdeOutcome {
  readonly relation: OdeRelation;
  /** Punkt, an dem beide Zeilen verschiedene Steigungen verlangen: [x, y, vorher, jetzt]. */
  readonly witness?: readonly [number, number, number, number];
  readonly samples: number;
}

/** Folgt Zeile `b0` aus Zeile `a0`? Was in `a0` steht, darf auch falsch sein (Fehlersuche). */
export function compareOde(a0: ExprNode, b0: ExprNode, ode: OdeSpec): OdeOutcome {
  // „y = C(x)·e^(−x)“ ist der Ansatz: Mit C(x) = y·e^x gelesen steht da y = y
  if (ode.vary && isIdentity(b0)) return { relation: 'equivalent', samples: ODE_POINTS.length };
  if (ode.vary && isIdentity(a0)) return compareOde(op('Equal', op('Derive', sym(Y)), ode.rhs), b0, ode);
  const task = odeLine(op('Equal', op('Derive', sym(Y)), ode.rhs));
  const [a1, b] = [odeLine(a0), odeLine(b0)];
  const [pa, pb] = [odePart(a0), odePart(b0)];
  if (a1.kind === 'none' || b.kind === 'none') return { relation: 'unreadable', samples: 0 };
  // y_h gehört zur Gleichung ohne Störglied
  const forPart = (p: OdePart | undefined): OdeLine => (p === 'y_h' ? odeLine(op('Equal', op('Derive', sym(Y)), add(ode.rhs, neg(substitute(ode.rhs, { [Y]: num(0) }))))) : task);
  if (b.kind === 'constant' || (a1.kind === 'constant' && b.constants.length && b.kind !== 'field')) return constantStep(a1, b, ode);
  // Nach y_p, y_h, C = … oder einer einzelnen Kurve zählt wieder die Aufgabe selbst
  const a = pa !== pb ? forPart(pb) : a1.kind === 'constant' ? task : a1;
  if (b.kind === 'curve') {
    const pts = pointsOn(b);
    let n = 0;
    for (const [x, y, c] of pts) {
      if (a.kind === 'curve') {
        const f = a.branches.map((k) => evalFloat(k.F, { [X]: x, [Y]: y })).filter((v) => v !== undefined);
        if (f.length && !f.some((v) => Math.abs(v!) < 1e-6 * Math.max(1, Math.abs(y)))) return { relation: 'different', samples: n };
        n += f.length ? 1 : 0;
        continue;
      }
      const [s, t] = [slopeAt(a, x, y), slopeIn(c, x, y)];
      if (s === undefined || t === undefined) continue;
      n++;
      if (!near(s, t)) return { relation: 'different', witness: [x, y, s, t], samples: n };
    }
    if (n < 2) return { relation: 'unreadable', samples: n };
    if (a.kind === 'curve' || pb) return { relation: 'equivalent', samples: n };
    if (!ode.at) return { relation: 'one-solution', samples: n };
    return { relation: through(b, ode.at) ? 'equivalent' : 'wrong-start', samples: n };
  }
  const from = a.kind === 'curve' ? forPart(pb) : a;
  let n = 0;
  for (const [x, y] of ODE_POINTS) {
    const [s, t] = [slopeAt(from, x, y), slopeAt(b, x, y)];
    if (s === undefined || t === undefined) continue;
    n++;
    if (!near(s, t)) return { relation: 'different', witness: [x, y, s, t], samples: n };
  }
  return n < 3 ? { relation: 'unreadable', samples: n } : { relation: 'equivalent', samples: n };
}

/** Zeile nur mit C: Sie muss dieselbe Zahl liefern wie die allgemeine Lösung im Anfangspunkt. */
function constantStep(a: OdeLine, b: OdeLine, ode: OdeSpec): OdeOutcome {
  const [ca] = a.constants;
  if (!ode.at || !ca) return { relation: 'no-general', samples: 0 };
  const env: Env = a.kind === 'constant' ? {} : { [X]: value(ode.at.x)!, [Y]: value(ode.at.y)! };
  const zero = (c: Curve, v: number): number | undefined => evalFloat(c.F, { ...env, [ca]: v });
  if (a.branches.some((c) => c.direct || c.u !== ca)) return { relation: 'no-general', samples: 0 };
  for (const c of a.branches) {
    const v = rootOf((u) => zero(c, u));
    if (v === undefined) continue;
    const ok = b.constants[0] === ca && b.branches.some((k) => { const f = evalFloat(k.F, { [ca]: v }); return f !== undefined && Math.abs(f) < 1e-7 * Math.max(1, Math.abs(v)); });
    return { relation: ok ? 'equivalent' : 'different', samples: 1 };
  }
  return { relation: 'unreadable', samples: 0 };
}

/** Schreibweisen der Aufgabe in lesbare Zeilen übersetzen: C(x) und C'(x) bei der Variation der Konstanten, y(x) statt y. */
export function odeText(latex: string, ode: OdeSpec | undefined): string {
  if (!ode) return latex;
  const arg = String.raw`(?:\\left)?\(\s*x\s*(?:\\right)?\)`;
  let s = latex.replace(new RegExp(String.raw`y\s*((?:'|\^\{\\prime\}|\^\\prime)?)\s*${arg}`, 'g'), 'y$1');
  if (ode.vary) s = s.replace(new RegExp(String.raw`C\s*(?:'|\^\{\\prime\}|\^\\prime)\s*(?:${arg})?`, 'g'), `(y\\cdot ${ode.vary})'`).replace(new RegExp(String.raw`C\s*${arg}`, 'g'), `(y\\cdot ${ode.vary})`);
  return s;
}

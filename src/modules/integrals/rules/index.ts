/**
 * Integrationsregeln. Jede wirkt auf alle passenden Integrale einer Zeile zugleich.
 * Das + C kommt genau dann dazu, wenn das letzte Integralzeichen verschwindet.
 */
import type { RewriteRule } from '@core/cas/types';
import { add, div, isNum, isOp, key, mul, neg, num, numR, pow, substitute, variables } from '@core/math/ast';
import { derivative, expArg, numOf } from '@core/math/derive';
import { evalExact, evalFloat } from '@core/math/evaluate';
import { antiderivative, boundsOf, evalAt, hasIntegral, integral, slopeOf } from '@core/math/integrate';
import { flatten } from '@core/math/normalize';
import * as Q from '@core/math/rational';
import { asLatex, type DomainSpec, type ExprNode } from '@core/math/types';
import { product, split } from '../../derivatives/rules/tidy';
import { toPoly } from '../../equations/rules/poly';
import { factorsOf, fromFactors, neat } from './neat';
import { itRule, itSkill } from '../ids';

const has = (n: ExprNode, v: string): boolean => variables(n).has(v);
const nameOf = (v: ExprNode): string => (v.kind === 'sym' ? v.name : '');
const C: ExprNode = { kind: 'sym', name: 'C' };
/** Buchstaben, die nicht Integrationsvariable sind: das + C (oder c, K …). */
export const hasConstant = (n: ExprNode): boolean => [...variables(n)].some((x) => !['x', 't', 'u'].includes(x));

type Local = (w: ExprNode, v: string, x: ExprNode) => ExprNode | undefined;
function onIntegrals(n: ExprNode, f: Local, deep = true): { node: ExprNode; hit: boolean } {
  if (n.kind !== 'op') return { node: n, hit: false };
  if (n.op === 'Integral') {
    const r = f(n.args[0]!, nameOf(n.args[1]!), n.args[1]!);
    return r ? { node: r, hit: true } : { node: n, hit: false };
  }
  let hit = false;
  const args = n.args.map((a) => {
    if (hit && !deep) return a;
    const r = onIntegrals(a, f, deep);
    hit ||= r.hit;
    return r.node;
  });
  return { node: hit ? { ...n, args } : n, hit };
}
const rule = (slug: string, name: string, law: string, skill: string, apply: (n: ExprNode) => ExprNode | undefined): RewriteRule => {
  const id = itRule(slug);
  return {
    id,
    name,
    law: asLatex(law),
    skills: [itSkill(skill)],
    apply(ast) {
      const r = apply(ast);
      if (!r) return [];
      const result = flatten(r);
      return key(result) === key(flatten(ast)) ? [] : [{ ruleId: id, at: [], before: ast, after: result, result }];
    },
  };
};
const local = (slug: string, name: string, law: string, skill: string, f: Local): RewriteRule =>
  rule(slug, name, law, skill, (ast) => {
    const r = onIntegrals(ast, f);
    if (!r.hit) return undefined;
    return hasIntegral(r.node) || hasConstant(r.node) ? r.node : add(r.node, C);
  });

const terms = (n: ExprNode): readonly ExprNode[] => (isOp(n, 'Add') ? n.args : [n]);
const sumRule = local('sum', 'Summenregel: jeden Summanden einzeln integrieren', '\\int(u+v)\\,dx=\\int u\\,dx+\\int v\\,dx', 'powers', (w, _v, x) =>
  isOp(w, 'Add') ? add(...w.args.map((a) => (isOp(a, 'Negate') ? neg(integral(a.args[0]!, x)) : split(a).c.num < 0 ? neg(integral(isNum(a) ? numR(Q.neg(a.value)) : neat(neg(a)), x)) : integral(a, x)))) : undefined);
const factorRule = local('factor', 'Faktorregel: Die Zahl kommt vor das Integral', '\\int c\\cdot u\\,dx=c\\cdot\\int u\\,dx', 'powers', (w, v, x) => {
  if (isOp(w, 'Add') || !has(w, v)) return undefined;
  const f = factorsOf(w);
  if (Q.eq(f.c, Q.ONE) || !f.parts.size) return undefined;
  const inner = integral(fromFactors({ ...f, c: Q.ONE }), x);
  return Q.eq(f.c, Q.rat(-1)) ? neg(inner) : mul(numR(f.c), inner);
});
const asPower = local('as-power', 'Als Potenz schreiben', '\\frac{1}{x^n}=x^{-n}', 'powers', (w, _v, x) => {
  if (isOp(w, 'Sqrt') && w.args[0]!.kind === 'sym') return integral(pow(w.args[0]!, num(1, 2)), x);
  if (isOp(w, 'Divide') && isNum(w.args[0]!) && Q.eq(w.args[0].value, Q.ONE)) {
    const b = w.args[1]!;
    if (isOp(b, 'Power') && numOf(b.args[1]!)) return integral(pow(b.args[0]!, numR(Q.neg(numOf(b.args[1]!)!))), x);
    if (isOp(b, 'Sqrt') && slopeOf(b.args[0]!, nameOf(x))) return integral(pow(b.args[0]!, num(-1, 2)), x);
  }
  return undefined;
});
/** Grundintegral in der bloßen Variablen. */
const plain = (w: ExprNode, v: string): boolean => {
  if (!has(w, v) || w.kind === 'sym') return true;
  if (w.kind !== 'op') return false;
  const e = expArg(w);
  if (e) return e.kind === 'sym';
  if (w.op === 'Power') return w.args[0]!.kind === 'sym' && !!numOf(w.args[1]!);
  if (w.op === 'Divide') return !has(w.args[0]!, v) && w.args[1]!.kind === 'sym';
  return ['Sin', 'Cos', 'Sqrt'].includes(w.op) && w.args[0]!.kind === 'sym';
};
const isPower = (w: ExprNode, v: string): boolean => plain(w, v) && (!has(w, v) || w.kind === 'sym' || (isOp(w, 'Power') && !expArg(w)));
const powerRule = local('power', 'Potenzregel: Hochzahl um 1 größer, dann durch die neue Hochzahl teilen', '\\int x^n\\,dx=\\frac{x^{n+1}}{n+1}', 'powers', (w, v) => (isPower(w, v) ? antiderivative(w, v) : undefined));
const tableRule = local('table', 'Grundintegral aus der Tabelle', '\\int\\frac{1}{x}\\,dx=\\ln|x|', 'elementary', (w, v) => (plain(w, v) && !isPower(w, v) ? antiderivative(w, v) : undefined));
const linearRule = local('linear', 'Innen steht ax + b: Stammfunktion außen, dann durch a teilen', '\\int f(ax+b)\\,dx=\\frac{1}{a}F(ax+b)', 'linear', (w, v) => (!isOp(w, 'Add') && !isOp(w, 'Multiply') && !isOp(w, 'Negate') ? antiderivative(w, v) : undefined));
/** Summe ohne Umweg: alle Summanden in einem Zug. */
const directRule = local('direct', 'Summand für Summand integrieren', '\\int(x^2+3x)\\,dx=\\frac{x^3}{3}+\\frac{3x^2}{2}', 'powers', (w, v) => {
  const F = isOp(w, 'Add') ? antiderivative(w, v) : undefined;
  return F ? neat(F) : undefined;
});

const cleanRule = rule('numbers', 'Zahlen ausrechnen, Überflüssiges weglassen', '6\\cdot\\frac{x^3}{3}=2x^3', 'powers', neat);
/** Ausrechnen, wo eine Zahl vor einer Klammer aus einem weiteren Integral steht: −2·(x·eˣ − eˣ) */
const expandRule = rule('expand', 'Klammer auflösen', '-2(x\\cdot e^x-e^x)=-2x\\cdot e^x+2e^x', 'parts', (ast) => {
  let hit = false;
  const out = terms(ast).flatMap((t): ExprNode[] => {
    const { c, rest } = split(t);
    const sum = rest.filter((f) => isOp(f, 'Add'));
    const others = rest.filter((f) => !isOp(f, 'Add'));
    if (sum.length !== 1 || others.length || Q.eq(c, Q.ONE)) return [t];
    hit = true;
    return (sum[0] as { args: readonly ExprNode[] }).args.map((a) => neat(mul(numR(c), a)));
  });
  return hit ? add(...out) : undefined;
});
/** Partielle Integration: u ist das Polynom (bei ln der Logarithmus), v′ der Rest. */
export function partsOf(w: ExprNode, v: string): { u: ExprNode; dv: ExprNode } | undefined {
  if (isOp(w, 'Ln')) return { u: w, dv: num(1) };
  if (!isOp(w, 'Multiply')) return undefined;
  const ln = w.args.filter((f) => isOp(f, 'Ln'));
  const polyPart = w.args.filter((f) => !!toPoly(f, v) && has(f, v));
  const rest = w.args.filter((f) => !polyPart.includes(f));
  if (ln.length === 1) return { u: ln[0]!, dv: product(w.args.filter((f) => f !== ln[0])) };
  return polyPart.length && rest.length ? { u: product(polyPart), dv: product(rest) } : undefined;
}
const partsRule = local('parts', 'Partielle Integration', "\\int u\\cdot v'\\,dx=u\\cdot v-\\int u'\\cdot v\\,dx", 'parts', (w, v, x) => {
  const p = partsOf(w, v);
  const V = p && antiderivative(p.dv, v);
  const du = p && derivative(p.u, v);
  if (!p || !V || !du) return undefined;
  const [vc, d] = [neat(V), neat(du)];
  // Minus aus dem zweiten Integral gleich mitnehmen: −∫(−w) = +∫w
  const rest = factorsOf(mul(d, vc));
  const inner = integral(fromFactors({ ...rest, c: rest.c.num < 0 ? Q.neg(rest.c) : rest.c }), x);
  return add(neat(mul(p.u, vc)), rest.c.num < 0 ? inner : neg(inner));
});

/** (px + q)/((x − r)(x − s)) in zwei Brüche zerlegen. */
const partialRule = local('partial', 'In Partialbrüche zerlegen', '\\frac{1}{x^2-1}=\\frac{1}{2(x-1)}-\\frac{1}{2(x+1)}', 'partial', (w, v, x) => {
  if (!isOp(w, 'Divide')) return undefined;
  const [top, low] = [toPoly(w.args[0]!, v), toPoly(w.args[1]!, v)];
  if (!top || !low || low.length !== 3 || top.length > 2 || !Q.eq(low[2]!, Q.ONE)) return undefined;
  const [c, b] = [low[0]!, low[1]!];
  const disc = Q.sub(Q.mul(b, b), Q.mul(Q.rat(4), c));
  const s = Math.sqrt(disc.num / disc.den);
  if (!(s > 0) || !Number.isInteger(s)) return undefined;
  const [r1, r2] = [Q.div(Q.add(Q.neg(b), Q.rat(s)), Q.rat(2))!, Q.div(Q.sub(Q.neg(b), Q.rat(s)), Q.rat(2))!];
  const at = (r: typeof r1) => Q.add(top[0] ?? Q.ZERO, Q.mul(top[1] ?? Q.ZERO, r));
  const sym: ExprNode = { kind: 'sym', name: v };
  const part = (r: typeof r1, other: typeof r1): ExprNode => {
    const A = Q.div(at(r), Q.sub(r, other))!;
    return neat(mul(numR(A), div(num(1), Q.isZero(r) ? sym : add(sym, numR(Q.neg(r))))));
  };
  return integral(add(part(r1, r2), part(r2, r1)), x);
});

/** ∫ g′·f(g) dx mit u = g: braucht das u der Aufgabe. */
const substituteRule = (u: string, g: ExprNode): RewriteRule =>
  local('substitute', `Substitution: ${u} für das Innere, d${u} für seine Ableitung mal dx`, "\\int f(g(x))\\cdot g'(x)\\,dx=\\int f(u)\\,du", 'substitution', (w, v) => {
    if (v === u) return undefined;
    const du = derivative(g, v);
    if (!du) return undefined;
    const swap = (n: ExprNode): ExprNode => (key(n) === key(g) ? { kind: 'sym', name: u } : n.kind === 'op' ? { ...n, args: n.args.map(swap) } : n);
    // g′ aus dem Integranden herausteilen; was übrig bleibt, darf nur noch von g abhängen
    const [all, dg] = [factorsOf(w), factorsOf(neat(du))];
    const parts = new Map(all.parts);
    for (const [k, p] of dg.parts) {
      const e = Q.sub(parts.get(k)?.e ?? Q.ZERO, p.e);
      if (Q.isZero(e)) parts.delete(k);
      else parts.set(k, { base: p.base, e });
    }
    const inner = swap(fromFactors({ c: Q.ONE, parts }));
    if (has(inner, v)) return undefined;
    const c = Q.div(all.c, dg.c)!;
    const I = integral(inner, { kind: 'sym', name: u });
    return Q.eq(c, Q.ONE) ? I : mul(numR(c), I);
  });
const backRule = (u: string, g: ExprNode): RewriteRule => rule('back', `${u} wieder ersetzen`, 'e^u=e^{x^2}', 'substitution', (ast) => (hasIntegral(ast) || !has(ast, u) ? undefined : substitute(ast, { [u]: g })));

/* ── bestimmtes Integral ── */
const bracketRule = rule('bracket', 'Hauptsatz: Stammfunktion in die Klammer, Grenzen daran', '\\int_a^b f(x)\\,dx=\\left[F(x)\\right]_a^b', 'definite', function go(n: ExprNode): ExprNode | undefined {
  if (n.kind !== 'op') return undefined;
  if (n.op === 'DefInt') {
    const [w, v, a, b] = n.args as [ExprNode, ExprNode, ExprNode, ExprNode];
    const F = antiderivative(w, nameOf(v));
    return F ? evalAt(neat(F), v, a, b) : undefined;
  }
  const args = n.args.map((a) => go(a) ?? a);
  return args.some((a, i) => a !== n.args[i]) ? { ...n, args } : undefined;
});
const insertRule = rule('insert', 'Obere Grenze einsetzen, untere Grenze abziehen', '\\left[F(x)\\right]_a^b=F(b)-F(a)', 'definite', function go(n: ExprNode): ExprNode | undefined {
  if (n.kind !== 'op') return undefined;
  if (n.op === 'EvalAt') return boundsOf(n.args[0]!, nameOf(n.args[1]!), n.args[2]!, n.args[3]!);
  const args = n.args.map((a) => go(a) ?? a);
  return args.some((a, i) => a !== n.args[i]) ? { ...n, args } : undefined;
});
/** Jeden Teilterm mit rationalem Wert ausrechnen; e² und ln 3 bleiben stehen. */
export function valueOf(n: ExprNode): ExprNode {
  if (n.kind !== 'op') return n;
  const exact = (e: ExprNode): ExprNode | undefined => { const v = evalExact(e, {}); return typeof v === 'string' ? undefined : numR(v); };
  const own = exact(n);
  if (own) return own;
  const r: ExprNode = { ...n, args: n.args.map(valueOf) };
  // |e| und |2| sind einfach e und 2
  if (isOp(r, 'Abs') && (evalFloat(r.args[0]!, {}) ?? -1) > 0) return r.args[0]!;
  return exact(r) ?? neat(r);
}
const valueRule = rule('value', 'Ausrechnen', '\\frac{3^3}{3}-\\frac{0^3}{3}=9', 'definite', (ast) => (hasIntegral(ast) ? undefined : valueOf(flatten(ast))));
const spreadRule = rule('spread', 'Minusklammer auflösen', '(9-3)-(1-1)=9-3-1+1', 'definite', (ast) => {
  if (hasIntegral(ast) || !isOp(ast, 'Add')) return undefined;
  return ast.args.some((a) => isOp(a, 'Negate') && isOp(a.args[0]!, 'Add')) ? add(...ast.args.flatMap((a) => (isOp(a, 'Negate') && isOp(a.args[0]!, 'Add') ? a.args[0].args.map((t) => (isOp(t, 'Negate') ? t.args[0]! : neg(t))) : [a]))) : undefined;
});

/** Grundregeln einzeln. */
export const IT_BASIC: readonly RewriteRule[] = [sumRule, factorRule, asPower, powerRule, tableRule, cleanRule];
export const IT_LINEAR: readonly RewriteRule[] = [sumRule, factorRule, asPower, powerRule, tableRule, linearRule, cleanRule];
export const IT_PARTS: readonly RewriteRule[] = [cleanRule, partsRule, factorRule, powerRule, tableRule, linearRule, expandRule];
export const IT_PARTIAL: readonly RewriteRule[] = [partialRule, sumRule, factorRule, tableRule, linearRule, cleanRule];
export const IT_DEFINITE: readonly RewriteRule[] = [bracketRule, insertRule, valueRule, spreadRule];
export function substitutionStrategy(domain: DomainSpec): readonly RewriteRule[] {
  const s = domain.sub;
  return s ? [substituteRule(s.name, s.by), sumRule, factorRule, asPower, powerRule, tableRule, cleanRule, backRule(s.name, s.by)] : IT_LINEAR;
}
const U = { kind: 'sym', name: 'x' } as const;
export const IT_RULES: readonly RewriteRule[] = [sumRule, factorRule, asPower, powerRule, tableRule, linearRule, directRule, substituteRule('u', pow(U, num(2))), backRule('u', pow(U, num(2))), partsRule, partialRule, expandRule, cleanRule, bracketRule, insertRule, valueRule, spreadRule];

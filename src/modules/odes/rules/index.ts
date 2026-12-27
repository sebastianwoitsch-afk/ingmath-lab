/**
 * Lösungsregeln für Differenzialgleichungen 1. Ordnung. Jede macht aus einer Zeile die nächste:
 * trennen, integrieren, nach y auflösen; Variation der Konstanten; Anfangswert einsetzen.
 */
import type { RewriteRule } from '@core/cas/types';
import { add, div, equal, isOp, key, mul, neg, num, numR, op, pow, substitute, variables } from '@core/math/ast';
import { eTo, numOf } from '@core/math/derive';
import { antiderivative, integral } from '@core/math/integrate';
import { compareOde, constantOf, odeLine } from '@core/math/ode';
import * as Q from '@core/math/rational';
import { solvePath } from '@core/cas/rules/strategy';
import { asLatex, type DomainSpec, type ExprNode } from '@core/math/types';
import { factorsOf, fromFactors, neat } from '../../integrals/rules/neat';
import { toPoly } from '../../equations/rules/poly';
import { dgRule, dgSkill } from '../ids';
import { anti, C, collect, contains, flipSigns, DY, firstOrder, has, isZero, linearForm, polyTerm, terms, timesExp, total, X, Y } from './terms';
export { contains } from './terms';

type Step = (ast: ExprNode) => ExprNode | undefined;
const rule = (slug: string, name: string, law: string, skill: string, step: Step): RewriteRule => {
  const id = dgRule(slug);
  return {
    id, name, law: asLatex(law), skills: [dgSkill(skill)],
    apply(ast) {
      const result = isOp(ast, 'Equal') ? step(ast) : undefined;
      return !result || key(result) === key(ast) ? [] : [{ ruleId: id, at: [], before: ast, after: result, result }];
    },
  };
};
const sides = (n: ExprNode): readonly [ExprNode, ExprNode] => (n as unknown as { args: readonly [ExprNode, ExprNode] }).args;
const isPrime = (n: ExprNode): boolean => key(n) === key(DY);

/** Ein einziger Summand rechts: Der Bruch mit y und der mit x lassen sich trennen. */
function splitFactors(rhs: ExprNode): { readonly low: ExprNode; readonly g: ExprNode } | undefined {
  const f = factorsOf(rhs);
  const ys = [...f.parts].filter(([, p]) => has(p.base, 'y'));
  if (ys.some(([, p]) => has(p.base, 'x'))) return undefined;
  const low = fromFactors({ c: Q.ONE, parts: new Map(ys.map(([k, p]) => [k, { base: p.base, e: Q.neg(p.e) }])) });
  const g = fromFactors({ c: f.c, parts: new Map([...f.parts].filter(([k]) => !ys.some(([j]) => j === k))) });
  const p = toPoly(g, 'x');
  return { low, g: p ? polyTerm(p) : g };
}
const isolateRule = rule('isolate', 'Nach y′ auflösen', "y'+2y=0\\iff y'=-2y", 'homogeneous', (ast) => {
  const f = firstOrder(ast);
  if (!f || isPrime(sides(ast)[0]) || f.rest.length !== 1) return undefined;
  const rhs = neat(neg(div(f.rest[0]!, f.k)));
  const s = splitFactors(rhs);
  // −(16x − 12)·y : 4 gleich ausrechnen
  return s ? equal(DY, isOp(s.g, 'Add') ? neat(mul(s.g, neat(div(num(1), s.low)))) : rhs) : undefined;
});
const separateRule = rule('separate', 'Trennen: alles mit y zu dy, alles mit x zu dx', "y'=g(x)\\cdot h(y)\\Rightarrow\\int\\frac{1}{h(y)}\\,dy=\\int g(x)\\,dx", 'separate', (ast) => {
  const [l, r] = sides(ast);
  if (!isPrime(l) || contains(r, 'Derive') || (isOp(r, 'Add') && has(r, 'y'))) return undefined;
  const s = isOp(r, 'Add') ? { low: num(1), g: neat(r) } : splitFactors(r);
  return s ? equal(integral(s.low, Y), integral(s.g, X)) : undefined;
});
const integrateRule = rule('integrate', 'Beide Seiten integrieren, ein + C rechts', '\\int\\frac{1}{y}\\,dy=\\int x\\,dx\\Rightarrow\\ln|y|=\\frac{x^2}{2}+C', 'separate', (ast) => {
  const [l, r] = sides(ast);
  if (!isOp(r, 'Integral') || !isOp(l, 'Integral')) return undefined;
  const [F, G] = [antiderivative(l.args[0]!, 'y'), anti(r.args[0]!)];
  return F && G ? equal(neat(F), add(...terms(G), C)) : undefined;
});
/** R + C zerlegen */
const splitC = (r: ExprNode): ExprNode | undefined => {
  const ts = terms(r);
  const rest = ts.filter((t) => key(t) !== key(C));
  return rest.length === ts.length - 1 && !rest.some((t) => has(t, 'C')) ? total(rest) : undefined;
};
/** C·e^R; aus e^(k·ln|x|) wird x^k. */
export function expOf(R: ExprNode, c: ExprNode = C): ExprNode {
  const logs: ExprNode[] = [];
  const ups: ExprNode[] = [];
  for (const t of terms(R)) {
    const f = factorsOf(t);
    const only = [...f.parts.values()];
    const ln = only.length === 1 && isOp(only[0]!.base, 'Ln') && Q.eq(only[0]!.e, Q.ONE) ? only[0]!.base.args[0]! : undefined;
    if (ln) logs.push(pow(isOp(ln, 'Abs') ? ln.args[0]! : ln, numR(f.c)));
    else if (!isZero(t)) ups.push(t);
  }
  const u = neat(total(ups));
  const poly = toPoly(u, 'x');
  const xs = [c, ...logs, ...(ups.length ? [eTo(poly ? polyTerm(poly) : u)] : [])];
  return neat(xs.length === 1 ? c : mul(...xs));
}
const solveRule = rule('solve', 'Nach y auflösen', '\\ln|y|=\\frac{x^2}{2}+C\\Rightarrow y=C\\cdot e^{\\frac{x^2}{2}}', 'separate', (ast) => {
  const [l, r] = sides(ast);
  if (contains(ast, 'Derive') || contains(ast, 'Integral') || !has(l, 'y') || has(r, 'y')) return undefined;
  const R = splitC(r);
  if (!R) return undefined;
  if (isOp(l, 'Ln')) {
    const u = isOp(l.args[0]!, 'Abs') ? l.args[0].args[0]! : l.args[0]!;
    const shift = terms(u).filter((t) => key(t) !== key(Y));
    if (shift.length !== terms(u).length - 1 || shift.some((t) => !numOf(t))) return undefined;
    const main = expOf(R);
    return equal(Y, shift.length ? neat(add(main, ...shift.map(neg))) : main);
  }
  // −1/y = R + C
  const f = factorsOf(l);
  const p = f.parts.get(key(Y));
  return f.parts.size === 1 && p && Q.eq(p.e, Q.rat(-1)) ? equal(Y, neat(div(numR(f.c), add(...terms(R), C)))) : undefined;
});

/** Faktor K, mit dem die linke Seite eine fertige Ableitung wird: e^(∫a dx), bei a = n/x die Potenz xⁿ. */
export const factorK = (a: ExprNode): ExprNode | undefined => { const A = anti(a); return A && neat(expOf(A, num(1))); };
const varyRule = rule('vary', "Variation der Konstanten: C(x) = y · K ableiten, übrig bleibt C′(x) = Störglied · K", "y'+y=x\\Rightarrow\\left(y\\cdot e^x\\right)'=x\\cdot e^x", 'variation', (ast) => {
  const f = linearForm(ast);
  if (!f || isZero(f.s) || isZero(f.a)) return undefined;
  const K = factorK(f.a);
  if (!K) return undefined;
  const right = timesK(f.s, K);
  return equal(op('Derive', mul(Y, K)), right);
});
/** Term mal K, zusammengefasst. */
export const timesK = (s: ExprNode, K: ExprNode): ExprNode => {
  const u = isOp(K, 'Power') && K.args[0]!.kind === 'const' ? K.args[1]! : undefined;
  return u ? timesExp(s, u) : total(terms(s).map((t) => neat(mul(t, K))));
};
const undoRule = rule('undo', 'Den Strich durch Integrieren aufheben', "\\left(y\\cdot e^x\\right)'=x\\cdot e^x\\Rightarrow y\\cdot e^x=\\int x\\cdot e^x\\,dx", 'variation', (ast) => {
  const [l, r] = sides(ast);
  return isOp(l, 'Derive') && !isPrime(l) && !contains(r, 'Derive') && !has(r, 'y') ? equal(l.args[0]!, integral(r, X)) : undefined;
});
const integrateRightRule = rule('integrate-right', 'Rechts integrieren, + C dazu', '\\int x\\cdot e^x\\,dx=x\\cdot e^x-e^x+C', 'variation', (ast) => {
  const [l, r] = sides(ast);
  if (!isOp(r, 'Integral') || contains(l, 'Integral') || contains(l, 'Derive')) return undefined;
  const G = anti(r.args[0]!);
  return G ? equal(l, add(...terms(G), C)) : undefined;
});
const unwrapRule = rule('unwrap', 'Durch den Faktor teilen, auch das C', 'y\\cdot e^x=x\\cdot e^x-e^x+C\\Rightarrow y=x-1+C\\cdot e^{-x}', 'variation', (ast) => {
  const [l, r] = sides(ast);
  if (!isOp(l, 'Multiply') || contains(ast, 'Derive') || contains(ast, 'Integral') || has(r, 'y') || !has(r, 'C')) return undefined;
  const others = l.args.filter((a) => key(a) !== key(Y));
  if (others.length !== l.args.length - 1 || others.some((a) => has(a, 'y'))) return undefined;
  const K = others.length === 1 ? others[0]! : mul(...others);
  const u = isOp(K, 'Power') && K.args[0]!.kind === 'const' ? K.args[1]! : undefined;
  return equal(Y, u ? timesExp(r, neat(neg(u))) : collect(total(terms(r).map((t) => neat(div(t, K))))));
});

/** Steht y allein da, ohne y auf der anderen Seite? */
export const explicit = (n: ExprNode): ExprNode | undefined => {
  if (!isOp(n, 'Equal') || contains(n, 'Derive') || contains(n, 'Integral')) return undefined;
  const [l, r] = sides(n);
  return key(l) === key(Y) && !has(r, 'y') ? r : key(r) === key(Y) && !has(l, 'y') ? l : undefined;
};
const insertRule = (at: { readonly x: ExprNode; readonly y: ExprNode }, right: (ast: ExprNode) => boolean = () => true): RewriteRule => rule('insert', 'Anfangswert einsetzen', 'y(0)=5\\Rightarrow 5=C\\cdot e^0', 'initial', (ast) => {
  const g = explicit(ast);
  return g && has(g, 'C') && right(ast) ? equal(at.y, substitute(g, { x: at.x })) : undefined;
});
const niceNumber = (v: number): ExprNode | undefined => {
  for (let d = 1; d <= 60; d++) if (Math.abs(v * d - Math.round(v * d)) < 1e-7) return numR(Q.rat(Math.round(v * d), d));
  return undefined;
};
const constantRule = rule('constant', 'C ausrechnen', '5=C\\cdot e^0\\Rightarrow C=5', 'initial', (ast) => {
  if ([...variables(ast)].join() !== 'C') return undefined;
  const v = constantOf(ast);
  const n = v === undefined ? undefined : niceNumber(v);
  return n && key(sides(ast)[0]) !== key(C) ? equal(C, n) : undefined;
});
const particularRule = (general: ExprNode): RewriteRule => rule('particular', 'C in die allgemeine Lösung einsetzen', 'C=5\\Rightarrow y=5\\cdot e^x', 'initial', (ast) => {
  const [l, r] = sides(ast);
  return key(l) === key(C) && numOf(r) && explicit(general) ? equal(Y, flipSigns(collect(neat(substitute(explicit(general)!, { C: r }))))) : undefined;
});

/* ── Störansatz: homogene Lösung, spezielle Lösung, Summe ── */
const part = (name: 'y_h' | 'y_p'): ExprNode => ({ kind: 'sym', name });
const isPart = (n: ExprNode, name: string): boolean => { const l = sides(n)[0]; return l.kind === 'sym' && l.name === name; };
const pieces = (general: ExprNode): { readonly h: ExprNode; readonly p: ExprNode } => { const ts = terms(explicit(general)!); return { h: total(ts.filter((t) => has(t, 'C'))), p: total(ts.filter((t) => !has(t, 'C'))) }; };
const homogeneousRule = (general: ExprNode): RewriteRule => rule('part-homogeneous', 'Erst ohne Störglied lösen: y_h', "y'+2y=6\\Rightarrow y_h=C\\cdot e^{-2x}", 'ansatz', (ast) => (contains(ast, 'Derive') ? equal(part('y_h'), pieces(general).h) : undefined));
const specialRule = (general: ExprNode): RewriteRule => rule('part-special', 'Ansatz von derselben Art wie das Störglied: y_p', "y'+2y=6\\Rightarrow y_p=3", 'ansatz', (ast) => (isPart(ast, 'y_h') ? equal(part('y_p'), pieces(general).p) : undefined));
const sumRule = (general: ExprNode): RewriteRule => rule('part-sum', 'Beide Teile zusammenzählen', 'y=y_h+y_p', 'ansatz', (ast) => (isPart(ast, 'y_p') ? equal(Y, add(...terms(pieces(general).p), pieces(general).h)) : undefined));
/** Weg über den Störansatz statt über die Variation der Konstanten. */
export function ansatzStrategy(domain: DomainSpec): readonly RewriteRule[] {
  const general = domain.ode && generalOf(linearStart(domain.ode.rhs));
  return general ? [homogeneousRule(general), specialRule(general), sumRule(general), ...dgStrategy(domain)] : BASE;
}

const BASE: readonly RewriteRule[] = [isolateRule, separateRule, integrateRule, solveRule, varyRule, undoRule, integrateRightRule, unwrapRule];
/** Allgemeine Lösung einer Zeile, wenn die App sie findet. */
export function generalOf(start: ExprNode): ExprNode | undefined {
  const end = solvePath(start, BASE).at(-1)?.ast;
  return end && explicit(end) ? end : undefined;
}
/** Regeln zur Aufgabe: Bei einem Anfangswert geht es nach der allgemeinen Lösung weiter. */
export function dgStrategy(domain: DomainSpec): readonly RewriteRule[] {
  const ode = domain.ode;
  if (!ode) return BASE;
  const task = equal(DY, ode.rhs);
  const start = domain.params?.start ? undefined : task;
  const general = start && (generalOf(task) ?? generalOf(linearStart(ode.rhs)));
  if (!general) return BASE;
  // Eigene Zwischenzeilen, die keine Regel kennt: gleich zur allgemeinen Lösung, wenn die Zeile stimmt
  const finish = rule('solve', solveRule.name, solveRule.law, 'separate', (ast) => (odeLine(ast).kind === 'field' && !explicit(ast) && compareOde(task, ast, ode).relation === 'equivalent' ? general : undefined));
  return ode.at ? [...BASE, insertRule(ode.at, (ast) => compareOde(task, ast, ode).relation === 'equivalent'), constantRule, particularRule(general), finish] : [...BASE, finish];
}
/** y' = s − a·y als y' + a·y = s schreiben. */
export function linearStart(rhs: ExprNode): ExprNode {
  const ts = terms(neat(rhs));
  const [ys, s] = [ts.filter((t) => has(t, 'y')), ts.filter((t) => !has(t, 'y'))];
  return equal(add(DY, ...ys.map((t) => neat(neg(t)))), total(s));
}
/** Zum Nachschlagen und für „Welches Gesetz?“: Regeln, die ihre Aufgabe brauchen, stehen hier nur mit Namen und Formel. */
const inert = (r: RewriteRule): RewriteRule => ({ ...r, apply: () => [] });
const SAMPLE = equal(Y, add(num(3), mul(C, eTo(mul(num(-2), X)))));
export const DG_RULES: readonly RewriteRule[] = [...BASE, constantRule, ...[insertRule({ x: num(0), y: num(5) }), particularRule(SAMPLE), homogeneousRule(SAMPLE), specialRule(SAMPLE), sumRule(SAMPLE)].map(inert)];

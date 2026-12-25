/** Lineare Gleichungen und Ungleichungen: zusammenfassen, sortieren, durch den Koeffizienten teilen, Brüche beseitigen. */
import { frSkill } from '@modules/fractions-terms/ids';
import { key, mul, neg, num, numR, sym } from '@core/math/ast';
import { tidy } from '@core/math/normalize';
import * as Q from '@core/math/rational';
import { asLatex, type ExprNode } from '@core/math/types';
import { eqRule, eqSkill } from '../ids';
import { atAtoms, rel, rule } from './atoms';
import { degree, FLIP, fromPoly, lcmInt, soleVar, toPoly } from './poly';

const LIN = eqSkill('linear');
const IN = eqSkill('ineq-linear');

/** Beide Seiten zusammenfassen (Klammern auflösen, gleichartige Terme addieren). */
export const simplifySides = rule(eqRule('simplify-sides'), 'Seiten zusammenfassen', asLatex('3(x+1)+2x=5x+3'), [LIN, frSkill('distribute')], (ast) =>
  atAtoms(ast, eqRule('simplify-sides'), (r) => {
    const v = soleVar(r);
    if (!v) return undefined;
    const sides = r.args.map((s) => {
      const p = toPoly(s, v);
      return p && p.every((c) => c.den === 1) ? fromPoly(p, v) : s;
    });
    return rel(r.op, sides[0]!, sides[1]!);
  }),
);

/** Mit dem Hauptnenner multiplizieren, wenn Brüche als Koeffizienten vorkommen. */
export const clearFractions = rule(eqRule('clear-fractions'), 'Mit dem Hauptnenner multiplizieren', asLatex('\\frac{x}{2}+\\frac{1}{3}=1\\iff 3x+2=6'), [eqSkill('fractions')], (ast) =>
  atAtoms(ast, eqRule('clear-fractions'), (r) => {
    const v = soleVar(r);
    if (!v) return undefined;
    // x = ½ ist schon die Lösung, daraus wird nicht wieder 2x = 1
    if (r.args.some((s) => s.kind === 'sym') && r.args.some((s) => soleVar(s) === undefined)) return undefined;
    const ps = r.args.map((s) => toPoly(s, v));
    if (ps.some((p) => !p)) return undefined;
    const dens = ps.flatMap((p) => p!.map((c) => c.den));
    const L = dens.reduce(lcmInt, 1);
    if (L === 1) return undefined;
    const [l, rr] = ps.map((p) => fromPoly(p!.map((c) => Q.mul(c, Q.rat(L))), v));
    return rel(r.op, l!, rr!); // L > 0: Richtung bleibt
  }),
);

/** x-Terme nach links, Zahlen nach rechts (auf beiden Seiten dasselbe addieren). */
export const sortLinear = rule(eqRule('sort-linear'), 'x-Terme nach links, Zahlen nach rechts', asLatex('a=b\\iff a+c=b+c'), [LIN, IN], (ast) =>
  atAtoms(ast, eqRule('sort-linear'), (r) => {
    const v = soleVar(r);
    if (!v) return undefined;
    // schon aufgelöst (auch „3 < x“ in einer Doppelungleichung): nichts tun
    if (r.args.some((s) => s.kind === 'sym') && r.args.some((s) => soleVar(s) === undefined)) return undefined;
    const pl = toPoly(r.args[0]!, v);
    const pr = toPoly(r.args[1]!, v);
    if (!pl || !pr || degree(pl) > 1 || degree(pr) > 1) return undefined;
    const a = Q.sub(pl[1] ?? Q.ZERO, pr[1] ?? Q.ZERO);
    const c = Q.sub(pr[0] ?? Q.ZERO, pl[0] ?? Q.ZERO);
    if (Q.isZero(a)) return undefined;
    const done = degree(pr) <= 0 && Q.isZero(pl[0] ?? Q.ZERO);
    if (done) return undefined;
    return rel(r.op, fromPoly([Q.ZERO, a], v), numR(c));
  }),
);

/** a·x ? c → x ? c/a; bei a < 0 dreht sich das Ungleichheitszeichen. */
export const divideCoefficient = rule(eqRule('divide-coefficient'), 'Durch die Zahl vor x teilen', asLatex('c\\cdot a<c\\cdot b\\iff a<b\\quad(c>0)'), [LIN, IN], (ast) =>
  atAtoms(ast, eqRule('divide-coefficient'), (r) => {
    const v = soleVar(r);
    if (!v) return undefined;
    const pl = toPoly(r.args[0]!, v);
    const pr = toPoly(r.args[1]!, v);
    if (!pl || !pr || degree(pl) !== 1 || degree(pr) > 0 || !Q.isZero(pl[0] ?? Q.ZERO)) return undefined;
    const a = pl[1]!;
    if (Q.eq(a, Q.ONE)) return undefined;
    const c = Q.div(pr[0] ?? Q.ZERO, a)!;
    const o = a.num < 0 ? FLIP[r.op]! : r.op;
    return rel(o, sym(v), numR(c));
  }),
);

/** Zahl allein links (3 = x) → x = 3, damit die Lösung „x = …“ lautet. */
export const swapSides = rule(eqRule('swap-sides'), 'Seiten tauschen', asLatex('a<b\\iff b>a'), [LIN], (ast) =>
  atAtoms(ast, eqRule('swap-sides'), (r) => {
    const [l, rr] = r.args as [ExprNode, ExprNode];
    if (rr.kind === 'sym' && l.kind !== 'sym' && !keyHasSym(l, rr.name)) return rel(FLIP[r.op]!, rr, l);
    return undefined;
  }),
);

const keyHasSym = (e: ExprNode, name: string): boolean => key(e).includes(`$${name}`);

export const LINEAR_RULES = [clearFractions, simplifySides, sortLinear, divideCoefficient, swapSides];

/** Hilfen für andere Regeldateien. */
export const lin = (a: number, b: number, v = 'x'): ExprNode => tidy(fromPoly([Q.rat(b), Q.rat(a)], v));
export const negate = (e: ExprNode): ExprNode => tidy(neg(e));
export const times = (k: number, e: ExprNode): ExprNode => tidy(mul(num(k), e));

/** Quadratische Gleichungen und Ungleichungen: Nullform, Ausklammern, Vieta, Nullprodukt, Ergänzung, pq-Formel, Substitution, Vorzeichenregel. */
import { middleAid } from '@core/cas/hints/middle';
import type { RewriteRule } from '@core/cas/types';
import { frSkill } from '@modules/fractions-terms/ids';
import { add, and, isNum, isOp, key, mul, num, numR, op, or, pow, sym } from '@core/math/ast';
import { evalExact } from '@core/math/evaluate';
import { branches, hasPlusMinus } from '@core/math/plusminus';
import { tidy } from '@core/math/normalize';
import * as Q from '@core/math/rational';
import { asLatex, type ExprNode, type Rational } from '@core/math/types';
import { eqRule, eqSkill } from '../ids';
import { atAtoms, atRoot, rel, rule, surd } from './atoms';
import { degree, FLIP, fromPoly, soleVar, toPoly, isRel } from './poly';

const PQ = eqSkill('pq');
const PURE = eqSkill('pure-quadratic');

/** x − r */
const lin1 = (v: string, r: Rational): ExprNode => tidy(fromPoly([Q.neg(r), Q.ONE], v));

/** Ganzzahlige Nullstellen eines normierten bzw. ganzzahligen quadratischen Polynoms. */
function intRoots(p: readonly Rational[]): [number, number] | undefined {
  const [c, b, a] = p as [Rational, Rational, Rational];
  const D = Q.sub(Q.mul(b, b), Q.mul(Q.rat(4), Q.mul(a, c)));
  if (D.num < 0) return undefined;
  const s = Q.nthRoot(D, 2);
  if (s.kind !== 'exact') return undefined;
  const r1 = Q.div(Q.sub(Q.neg(b), s.value), Q.mul(Q.rat(2), a))!;
  const r2 = Q.div(Q.add(Q.neg(b), s.value), Q.mul(Q.rat(2), a))!;
  if (r1.den !== 1 || r2.den !== 1) return undefined;
  return [Math.min(r1.num, r2.num), Math.max(r1.num, r2.num)];
}

/** Alles auf eine Seite: (links − rechts) ? 0, Leitkoeffizient positiv. */
export const toZero = rule(eqRule('to-zero'), 'Alles auf eine Seite bringen', asLatex('a=b\\iff a-b=0'), [PURE, PQ], (ast) =>
  atAtoms(ast, eqRule('to-zero'), (r) => {
    const v = soleVar(r);
    if (!v) return undefined;
    // Faktorisierte Nullform nicht wieder ausmultiplizieren
    if (isZeroNode(r.args[1]!) && (isOp(r.args[0]!, 'Multiply') || isOp(r.args[0]!, 'Power'))) return undefined;
    const pl = toPoly(r.args[0]!, v);
    const pr = toPoly(r.args[1]!, v);
    if (!pl || !pr) return undefined;
    const d = pl.map((c, i) => Q.sub(c, pr[i] ?? Q.ZERO)).concat(pr.slice(pl.length).map(Q.neg));
    if (degree(d) < 2) return undefined;
    if (d.some((c) => c.den !== 1)) return undefined;
    const lead = d[degree(d)]!;
    const flip = lead.num < 0;
    // schon „Polynom = 0“ mit positivem Leitkoeffizienten: nichts zu tun (sonst Endlosschleife bei getippten Zeilen)
    if (!flip && isZeroNode(r.args[1]!)) return undefined;
    const poly = fromPoly(flip ? d.map(Q.neg) : d, v);
    return rel(flip ? FLIP[r.op]! : r.op, poly, num(0));
  }),
);

/** Gemeinsames x ausklammern statt durch x teilen. */
export const factorOutX = rule(eqRule('factor-out-x'), 'x ausklammern (nicht durch x teilen)', asLatex('x^2=3x\\iff x(x-3)=0'), [PURE], (ast) =>
  atAtoms(ast, eqRule('factor-out-x'), (r) => {
    const v = soleVar(r);
    if (!v || r.op !== 'Equal' || !isZeroNode(r.args[1]!)) return undefined;
    const p = toPoly(r.args[0]!, v);
    if (!p || degree(p) < 2 || !Q.isZero(p[0]!) || Q.isZero(p[1]!)) return undefined;
    const inner = fromPoly(p.slice(1), v);
    return rel('Equal', mul(sym(v), inner), num(0));
  }),
);

/** Quadratischen Term mit ganzzahligen Nullstellen in Linearfaktoren zerlegen (Vieta). */
export const factorVieta: RewriteRule = {
  ...rule(eqRule('factor-vieta'), 'Mit Vieta faktorisieren', asLatex('x^2-5x+6=(x-2)(x-3)'), [PURE, frSkill('factor-vieta')], (ast) =>
  atAtoms(ast, eqRule('factor-vieta'), (r) => {
    const v = soleVar(r);
    if (!v || !isZeroNode(r.args[1]!)) return undefined;
    const p = toPoly(r.args[0]!, v);
    if (!p || degree(p) !== 2 || Q.isZero(p[1]!) || Q.isZero(p[0]!)) return undefined;
    const roots = intRoots(p);
    if (!roots) return undefined;
    const a = p[2]!;
    const [r1, r2] = roots;
    const factors = r1 === r2 ? [pow(lin1(v, Q.rat(r1)), num(2))] : [lin1(v, Q.rat(r1)), lin1(v, Q.rat(r2))];
    const prod = Q.eq(a, Q.ONE) ? mul(...factors) : mul(numR(a), ...factors);
    return rel(r.op, factors.length === 1 && Q.eq(a, Q.ONE) ? factors[0]! : prod, num(0));
  }),
),
  aid(n) {
    const v = soleVar(n);
    const p = v && n.kind === 'op' && isRel(n) ? toPoly(n.args[0]!, v) : undefined;
    return p && degree(p) === 2 ? middleAid(Q.div(p[1]!, p[2]!)!, Q.div(p[0]!, p[2]!)!) : undefined;
  },
};

/** x² − k² mit der dritten binomischen Formel zerlegen. */
export const factorSquares = rule(eqRule('factor-squares'), 'Dritte binomische Formel', asLatex('x^2-a^2=(x-a)(x+a)'), [eqSkill('ineq-quadratic'), frSkill('factor-binomial')], (ast) =>
  atAtoms(ast, eqRule('factor-squares'), (r) => {
    const v = soleVar(r);
    if (!v || !isZeroNode(r.args[1]!) || isOp(r.args[0]!, 'Multiply')) return undefined;
    const p = toPoly(r.args[0]!, v);
    if (!p || degree(p) !== 2 || !Q.isZero(p[1]!) || !Q.eq(p[2]!, Q.ONE)) return undefined;
    const roots = intRoots(p);
    if (!roots || roots[0] === roots[1]) return undefined;
    return rel(r.op, mul(lin1(v, Q.rat(Math.max(...roots))), lin1(v, Q.rat(Math.min(...roots)))), num(0));
  }),
);

const isZeroNode = (e: ExprNode): boolean => isNum(e) && Q.isZero(e.value);

/** Ein Produkt ist genau dann null, wenn ein Faktor null ist. */
export const zeroProduct = rule(eqRule('zero-product'), 'Nullprodukt: jeden Faktor null setzen', asLatex('a\\cdot b=0\\iff a=0\\lor b=0'), [PURE], (ast) =>
  atAtoms(ast, eqRule('zero-product'), (r) => {
    if (r.op !== 'Equal' || !isZeroNode(r.args[1]!)) return undefined;
    const l = r.args[0]!;
    const base = (f: ExprNode) => (isOp(f, 'Power') && isNum(f.args[1]!) && f.args[1].value.num > 0 ? f.args[0]! : f);
    if (isOp(l, 'Power') && soleVar(l)) return rel('Equal', base(l), num(0));
    if (!isOp(l, 'Multiply')) return undefined;
    const factors = l.args.filter((f) => soleVar(f)).map(base);
    if (factors.length < 2) return factors.length === 1 && l.args.length > 1 ? rel('Equal', factors[0]!, num(0)) : undefined;
    return or(...factors.map((f) => rel('Equal', f, num(0))));
  }),
);

/** a·x² + c ? 0 (ohne x-Glied) → x² = −c/a */
export const isolateSquare = rule(eqRule('isolate-square'), 'x² allein stellen', asLatex('x^2-9=0\\iff x^2=9'), [PURE], (ast) =>
  atAtoms(ast, eqRule('isolate-square'), (r) => {
    const v = soleVar(r);
    if (!v || r.op !== 'Equal') return undefined;
    const pl = toPoly(r.args[0]!, v);
    const pr = toPoly(r.args[1]!, v);
    if (!pl || !pr) return undefined;
    const d = [0, 1, 2].map((i) => Q.sub(pl[i] ?? Q.ZERO, pr[i] ?? Q.ZERO));
    if (degree(pl) > 2 || degree(pr) > 2 || Q.isZero(d[2]!) || !Q.isZero(d[1]!)) return undefined;
    const already = degree(pr) <= 0 && Q.eq(pl[2] ?? Q.ZERO, Q.ONE) && Q.isZero(pl[0] ?? Q.ZERO) && degree(pl) === 2;
    if (already) return undefined;
    const c = Q.div(Q.neg(d[0]!), d[2]!)!;
    return rel('Equal', pow(sym(v), num(2)), numR(c));
  }),
);

/** B² = c → B = √c ∨ B = −√c (c ≥ 0); c = 0 → B = 0. */
export const sqrtBoth = rule(eqRule('sqrt-both'), 'Wurzel ziehen – plus und minus', asLatex('x^2=c\\iff x=\\pm\\sqrt{c}'), [PURE], (ast) =>
  atAtoms(ast, eqRule('sqrt-both'), (r) => {
    if (r.op !== 'Equal') return undefined;
    const [l, c] = r.args as [ExprNode, ExprNode];
    if (!isOp(l, 'Power') || !isNum(l.args[1]!) || !Q.eq(l.args[1].value, Q.rat(2)) || !isNum(c) || c.value.num < 0) return undefined;
    const b = l.args[0]!;
    if (Q.isZero(c.value)) return rel('Equal', b, num(0));
    return rel('Equal', b, op('PlusMinus', surd(c.value)));
  }),
);

/** x³ = c → x = ∛c: Bei ungerader Hochzahl gibt es genau eine Lösung (nur glatte Wurzeln). */
export const rootOdd = rule(eqRule('root-odd'), 'Dritte Wurzel ziehen – nur eine Lösung', asLatex('x^3=27\\iff x=\\sqrt[3]{27}'), [PURE], (ast) =>
  atAtoms(ast, eqRule('root-odd'), (r) => {
    if (r.op !== 'Equal') return undefined;
    const [l, c] = r.args as [ExprNode, ExprNode];
    if (!isOp(l, 'Power') || !isNum(l.args[1]!) || !isNum(c)) return undefined;
    const n = l.args[1].value;
    if (n.den !== 1 || n.num < 3 || n.num % 2 === 0) return undefined;
    const w = Q.nthRoot(c.value, n.num);
    return w.kind === 'exact' ? rel('Equal', l.args[0]!, numR(w.value)) : undefined;
  }),
);

/** x² = negative Zahl hat keine reelle Lösung: Zweig streichen. */
export const dropEmpty = rule(eqRule('drop-empty'), 'Zweig ohne reelle Lösung streichen', asLatex('x^2=-4\\implies\\text{keine Lösung}'), [eqSkill('substitution')], (ast) =>
  atRoot(ast, eqRule('drop-empty'), (n) => {
    if (!isOp(n, 'Or')) return undefined;
    const keep = n.args.filter((a) => !(isOp(a, 'Equal') && isOp(a.args[0]!, 'Power') && isNum(a.args[1]!) && a.args[1].value.num < 0));
    return keep.length && keep.length < n.args.length ? or(...keep) : undefined;
  }),
);

/** Durch den Leitkoeffizienten teilen: a x² + b x + c = 0 → x² + p x + q = 0. */
export const normalizeLead = rule(eqRule('normalize'), 'Normieren: durch die Zahl vor x² teilen', asLatex('2x^2+8x+6=0\\iff x^2+4x+3=0'), [PQ], (ast) =>
  atAtoms(ast, eqRule('normalize'), (r) => {
    const v = soleVar(r);
    if (!v || r.op !== 'Equal' || !isZeroNode(r.args[1]!)) return undefined;
    const p = toPoly(r.args[0]!, v);
    if (!p || degree(p) !== 2 || Q.eq(p[2]!, Q.ONE)) return undefined;
    return rel('Equal', fromPoly(p.map((c) => Q.div(c, p[2]!)!), v), num(0));
  }),
);

/** x² + p x + q = 0 → (x + p/2)² = (p/2)² − q */
export const completeSquare = rule(eqRule('complete-square'), 'Quadratisch ergänzen', asLatex('x^2+px=\\left(x+\\frac{p}{2}\\right)^2-\\left(\\frac{p}{2}\\right)^2'), [eqSkill('complete-square')], (ast) =>
  atAtoms(ast, eqRule('complete-square'), (r) => {
    const v = soleVar(r);
    if (!v || r.op !== 'Equal' || !isZeroNode(r.args[1]!)) return undefined;
    const p = toPoly(r.args[0]!, v);
    if (!p || degree(p) !== 2 || !Q.eq(p[2]!, Q.ONE) || Q.isZero(p[1]!)) return undefined;
    const half = Q.div(p[1]!, Q.rat(2))!;
    const rhs = Q.sub(Q.mul(half, half), p[0]!);
    return rel('Equal', pow(tidy(fromPoly([half, Q.ONE], v)), num(2)), numR(rhs));
  }),
);

/** pq-Formel: x² + p x + q = 0 → x = −p/2 ± √((p/2)² − q) */
export const pqFormula = rule(eqRule('pq'), 'pq-Formel', asLatex('x=-\\frac{p}{2}\\pm\\sqrt{\\left(\\frac{p}{2}\\right)^2-q}'), [PQ], (ast) =>
  atAtoms(ast, eqRule('pq'), (r) => {
    const v = soleVar(r);
    if (!v || r.op !== 'Equal' || !isZeroNode(r.args[1]!)) return undefined;
    const p = toPoly(r.args[0]!, v);
    if (!p || degree(p) !== 2 || !Q.eq(p[2]!, Q.ONE)) return undefined;
    const m = Q.neg(Q.div(p[1]!, Q.rat(2))!);
    const D = Q.sub(Q.mul(m, m), p[0]!);
    if (D.num < 0) return undefined;
    if (Q.isZero(D)) return rel('Equal', sym(v), numR(m));
    // x = −p/2 ± √D – aufgeteilt wird im nächsten Schritt (splitPlusMinus)
    const pm = op('PlusMinus', surd(D));
    return rel('Equal', sym(v), Q.isZero(m) ? pm : add(numR(m), pm));
  }),
);

/** Biquadratisch: x⁴ + p x² + q = 0 mit ganzzahligen z-Lösungen → (x² − z₁)(x² − z₂) = 0 */
export const substitute = rule(eqRule('substitute'), 'Substitution z = x²', asLatex('x^4-5x^2+4=0\\overset{z=x^2}{\\iff}z^2-5z+4=0'), [eqSkill('substitution')], (ast) =>
  atAtoms(ast, eqRule('substitute'), (r) => {
    const v = soleVar(r);
    if (!v || r.op !== 'Equal' || !isZeroNode(r.args[1]!)) return undefined;
    const p = toPoly(r.args[0]!, v);
    if (!p || degree(p) !== 4 || !Q.isZero(p[1]!) || !Q.isZero(p[3]!)) return undefined;
    const roots = intRoots([p[0]!, p[2]!, p[4]!]);
    if (!roots) return undefined;
    const x2 = pow(sym(v), num(2));
    const f = (z: number) => tidy(add(x2, num(-z)));
    const factors = roots[0] === roots[1] ? [pow(f(roots[0]), num(2))] : [f(roots[0]), f(roots[1])];
    const lead = Q.eq(p[4]!, Q.ONE) ? [] : [numR(p[4]!)];
    return rel('Equal', factors.length === 1 && !lead.length ? factors[0]! : mul(...lead, ...factors), num(0));
  }),
);

/** Vorzeichenregel: (x − r)(x − s) < 0 ⇔ r < x < s; > 0 ⇔ x < r ∨ x > s. */
export const signRule = rule(eqRule('sign-rule'), 'Vorzeichen der Faktoren', asLatex('a\\cdot b<0\\iff a,b\\text{ verschiedene Vorzeichen}'), [eqSkill('ineq-quadratic')], (ast) =>
  atAtoms(ast, eqRule('sign-rule'), (r) => {
    const v = soleVar(r);
    if (!v || r.op === 'Equal' || r.op === 'NotEqual' || !isZeroNode(r.args[1]!)) return undefined;
    const l = r.args[0]!;
    if (!isOp(l, 'Multiply')) return undefined;
    const p = toPoly(l, v);
    if (!p || degree(p) !== 2) return undefined;
    const roots = intRoots(p);
    if (!roots || roots[0] === roots[1]) return undefined;
    const o = p[2]!.num < 0 ? FLIP[r.op]! : r.op;
    const [a, b] = roots.map((n) => num(n)) as [ExprNode, ExprNode];
    const x = sym(v);
    if (o === 'Less' || o === 'LessEqual') return and(rel(o, a, x), rel(o, x, b));
    const out = o === 'Greater' ? 'Less' : 'LessEqual';
    return or(rel(out, x, a), rel(o, x, b));
  }),
);


/** Wert ausrechnen, wenn er exakt ist (1 + 3 → 4), sonst nur aufräumen (1 − √5 bleibt). */
const settle = (n: ExprNode): ExprNode => {
  const v = evalExact(n, {});
  return typeof v === 'string' ? tidy(n) : numR(v);
};

/** x = a ± b → x = a − b ∨ x = a + b (auch in einem Zweig einer „oder“-Zeile). */
export const splitPlusMinus = rule(eqRule('split-pm'), '± aufteilen: einmal minus, einmal plus', asLatex('x=a\\pm b\\iff x=a-b\\lor x=a+b'), [PQ, PURE], (ast) =>
  atRoot(ast, eqRule('split-pm'), (n) => {
    if (!hasPlusMinus(n)) return undefined;
    const parts = isOp(n, 'Or') ? n.args : [n];
    const out: ExprNode[] = [];
    for (const p of parts) {
      if (!hasPlusMinus(p) || p.kind !== 'op') {
        out.push(p);
        continue;
      }
      const [plus, minus] = branches(p);
      // x = ±s: erst plus (x = 3 ∨ x = −3); x = m ± s: erst minus (aufsteigend, wie bei der pq-Formel)
      const bare = p.args.some((a) => isOp(a, 'PlusMinus') || isOp(a, 'MinusPlus'));
      for (const b of bare ? [plus, minus] : [minus, plus]) {
        const r = b.kind === 'op' && b.args.length === 2 ? op(b.op, tidy(b.args[0]!), settle(b.args[1]!)) : b;
        if (!out.some((o) => key(o) === key(r))) out.push(r);
      }
    }
    return or(...out);
  }),
);

export const QUADRATIC_RULES = [rootOdd, toZero, factorOutX, factorVieta, factorSquares, zeroProduct, isolateSquare, sqrtBoth, splitPlusMinus, dropEmpty, normalizeLead, completeSquare, pqFormula, substitute, signRule];

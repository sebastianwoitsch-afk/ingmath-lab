/** Faktorisieren mit einer Zahl vor x²: mittleren Teil aufteilen, dann paarweise ausklammern. */
import { applyEverywhere } from '@core/cas/rules/helpers';
import type { RewriteRule } from '@core/cas/types';
import { add, isOp, mul, neg, num, pow, sym, variables } from '@core/math/ast';
import { polyCoeffs, simplifyProduct, sumOf, termsOf } from '@core/math/polynomial';
import * as Q from '@core/math/rational';
import { asLatex, type ExprNode } from '@core/math/types';
import { frRule, frSkill } from '../ids';

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));

/** Zwei ganze Zahlen mit Produkt P und Summe S, die kleinere zuerst. */
export function twoNumbers(P: number, S: number): [number, number] | undefined {
  const D = S * S - 4 * P;
  const d = Math.round(Math.sqrt(Math.max(D, 0)));
  return D >= 0 && d * d === D && (S - d) % 2 === 0 ? [(S - d) / 2, (S + d) / 2] : undefined;
}

/** Ganze Vorzahlen von ax² + bx + c mit |a| > 1, ohne gemeinsamen Faktor. */
function leading(n: ExprNode): { x: string; a: number; b: number; c: number } | undefined {
  if (!isOp(n, 'Add') || termsOf(n).length !== 3) return undefined;
  const vars = [...variables(n)];
  const p = vars.length === 1 ? polyCoeffs(n, vars[0]!) : undefined;
  if (p?.length !== 3 || p.some((k) => k.den !== 1 || Q.isZero(k))) return undefined;
  const [c, b, a] = p.map((k) => k.num) as [number, number, number];
  return Math.abs(a) > 1 && gcd(gcd(a, b), c) === 1 ? { x: vars[0]!, a, b, c } : undefined;
}

const term = (k: number, x: string, e: number): ExprNode => simplifyProduct(e === 0 ? num(k) : mul(num(k), e === 1 ? sym(x) : pow(sym(x), num(e))));

export const splitMiddle: RewriteRule = {
  id: frRule('split-middle'),
  name: 'Mittleren Teil aufteilen',
  law: asLatex('ax^2+bx+c=ax^2+mx+nx+c,\\ m\\cdot n=a\\cdot c,\\ m+n=b'),
  skills: [frSkill('factor-leading')],
  apply(ast) {
    return applyEverywhere(ast, this.id, (node) => {
      const q = leading(node);
      const pair = q && twoNumbers(q.a * q.c, q.b);
      if (!q || !pair) return undefined;
      const [n, m] = pair;
      return add(term(q.a, q.x, 2), term(m, q.x, 1), term(n, q.x, 1), term(q.c, q.x, 0));
    });
  },
  aid(node) {
    const q = leading(node);
    const show = (k: number) => String(k).replace('-', '−');
    return q && `Such zwei Zahlen: malgenommen ${show(q.a)} · ${q.c < 0 ? `(${show(q.c)})` : q.c} = ${show(q.a * q.c)}, zusammengezählt ${show(q.b)}. In diese zwei Teile zerlegst du ${show(q.b)}${q.x}.`;
  },
};

export const factorPairs: RewriteRule = {
  id: frRule('factor-pairs'),
  name: 'Paarweise ausklammern',
  law: asLatex('ax+bx+ay+by=x(a+b)+y(a+b)'),
  skills: [frSkill('factor-leading')],
  apply(ast) {
    return applyEverywhere(ast, this.id, (node) => {
      if (!isOp(node, 'Add')) return undefined;
      const ts = termsOf(node);
      const vars = [...variables(node)];
      if (ts.length !== 4 || vars.length !== 1) return undefined;
      const x = vars[0]!;
      const cs = ts.map((t) => polyCoeffs(t, x));
      if (cs.some((c) => !c || c.some((k) => k.den !== 1))) return undefined;
      const at = (deg: number) => cs.filter((c) => c!.length - 1 === deg).map((c) => c![deg]!.num);
      const [[a], [m, n], [c]] = [at(2), at(1), at(0)];
      if (a === undefined || m === undefined || n === undefined || c === undefined) return undefined;
      const g = gcd(a, m) * Math.sign(a);
      const [p, q] = [a / g, m / g];
      const h = n / p;
      if (!Number.isInteger(h) || h * q !== c) return undefined;
      const bracket = sumOf([term(p, x, 1), term(q, x, 0)]);
      const first = mul(term(g, x, 1), bracket);
      return add(first, h === 1 ? bracket : h === -1 ? neg(bracket) : h < 0 ? neg(mul(num(-h), bracket)) : mul(num(h), bracket));
    });
  },
};

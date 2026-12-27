/** Ableitungsregeln. Jede wirkt auf alle passenden Striche einer Zeile zugleich, damit der Lösungsweg kurz bleibt. */
import type { RewriteRule } from '@core/cas/types';
import { add, div, isNum, isOp, key, mul, neg, num, numR, op, pow, sqrt, variables } from '@core/math/ast';
import { deriveVar, expArg, eTo, numOf, prime } from '@core/math/derive';
import { flatten } from '@core/math/normalize';
import * as Q from '@core/math/rational';
import { asLatex, type ExprNode } from '@core/math/types';
import { dfRule, dfSkill } from '../ids';
import { toPoly } from '../../equations/rules/poly';
import { clean, collectFactor, collectPoly, fromPolyOr0, hasBracketPower, product, split } from './tidy';

/** Regel auf den Inhalt jedes Strichs anwenden; innere Striche zuerst (zweite Ableitung). */
function onPrimes(n: ExprNode, local: (u: ExprNode, x: string) => ExprNode | undefined): { node: ExprNode; hit: boolean } {
  if (n.kind !== 'op') return { node: n, hit: false };
  if (n.op === 'Derive') {
    const u = n.args[0]!;
    if (isOp(u, 'Derive') || hasPrimeInside(u)) {
      const r = onPrimes(u, local);
      return { node: r.hit ? prime(r.node) : n, hit: r.hit };
    }
    const r = local(u, deriveVar(u));
    return r ? { node: r, hit: true } : { node: n, hit: false };
  }
  let hit = false;
  const args = n.args.map((a) => {
    const r = onPrimes(a, local);
    hit ||= r.hit;
    return r.node;
  });
  return { node: hit ? { ...n, args } : n, hit };
}
const hasPrimeInside = (n: ExprNode): boolean => n.kind === 'op' && (n.op === 'Derive' || n.args.some(hasPrimeInside));

const rule = (slug: string, name: string, law: string, skill: string, local: (u: ExprNode, x: string) => ExprNode | undefined): RewriteRule => {
  const id = dfRule(slug);
  return {
    id,
    name,
    law: asLatex(law),
    skills: [dfSkill(skill)],
    apply(ast) {
      const r = onPrimes(ast, local);
      if (!r.hit) return [];
      const result = flatten(r.node);
      return [{ ruleId: id, at: [], before: ast, after: result, result }];
    },
  };
};
const whole = (slug: string, name: string, law: string, skill: string, f: (n: ExprNode) => ExprNode | undefined): RewriteRule => {
  const id = dfRule(slug);
  return {
    id,
    name,
    law: asLatex(law),
    skills: [dfSkill(skill)],
    apply(ast) {
      // Das Aufräumen kennt nur Potenzen einer Variablen. Bei a²·b³ sind andere Regeln zuständig.
      const r = variables(ast).size > 1 ? undefined : f(ast);
      return !r || key(flatten(r)) === key(flatten(ast)) ? [] : [{ ruleId: id, at: [], before: ast, after: r, result: flatten(r) }];
    },
  };
};
const has = (n: ExprNode, x: string): boolean => variables(n).has(x);
const isX = (n: ExprNode, x: string): boolean => n.kind === 'sym' && n.name === x;

export const sumRule = rule('sum', 'Summenregel: jeden Summanden einzeln ableiten', '(u+v)\'=u\'+v\'', 'sum', (u) => (isOp(u, 'Add') ? add(...u.args.map((a) => (isOp(a, 'Negate') ? neg(prime(a.args[0]!)) : split(a).c.num < 0 ? neg(prime(isNum(a) ? numR(Q.neg(a.value)) : clean(neg(a)))) : prime(a)))) : undefined));

export const factorRule = rule('factor', 'Faktorregel: Die Zahl bleibt stehen', "(c\\cdot u)'=c\\cdot u'", 'sum', (u, x) => {
  if (isOp(u, 'Negate')) return neg(prime(u.args[0]!));
  if (isOp(u, 'Multiply')) {
    const c = u.args.filter((f) => !has(f, x));
    const rest = u.args.filter((f) => has(f, x));
    return c.length && rest.length ? mul(...c, prime(product(rest))) : undefined;
  }
  if (isOp(u, 'Divide') && has(u.args[0]!, x) && !has(u.args[1]!, x)) {
    const v = numOf(u.args[1]!);
    return mul(v ? numR(Q.div(Q.ONE, v)!) : div(num(1), u.args[1]!), prime(u.args[0]!));
  }
  return undefined;
});

/** √x und c/xⁿ als Potenz schreiben. */
export const asPower = rule('as-power', 'Als Potenz schreiben', '\\frac{1}{x^n}=x^{-n}', 'power', (u, x) => {
  if (isOp(u, 'Sqrt') && isX(u.args[0]!, x)) return prime(pow(u.args[0]!, num(1, 2)));
  if (isOp(u, 'Root') && isX(u.args[0]!, x) && numOf(u.args[1]!)) return prime(pow(u.args[0]!, numR(Q.div(Q.ONE, numOf(u.args[1]!)!)!)));
  if (isOp(u, 'Divide') && !has(u.args[0]!, x)) {
    const low = u.args[1]!;
    const n = isX(low, x) ? Q.ONE : isOp(low, 'Power') && isX(low.args[0]!, x) ? numOf(low.args[1]!) : undefined;
    if (!n) return undefined;
    const p = pow(isX(low, x) ? low : (low as { args: readonly ExprNode[] }).args[0]!, numR(Q.neg(n)));
    return prime(numOf(u.args[0]!) && Q.eq(numOf(u.args[0]!)!, Q.ONE) ? p : mul(u.args[0]!, p));
  }
  return undefined;
});

export const powerRule = rule('power', 'Potenzregel: Hochzahl nach vorn, dann um 1 kleiner', "(x^n)'=n\\cdot x^{n-1}", 'power', (u, x) => {
  if (!has(u, x)) return num(0);
  if (isX(u, x)) return num(1);
  if (!isOp(u, 'Power') || !isX(u.args[0]!, x)) return undefined;
  const n = numOf(u.args[1]!);
  if (!n) return undefined;
  const e = Q.sub(n, Q.ONE);
  return mul(numR(n), Q.eq(e, Q.ONE) ? u.args[0]! : pow(u.args[0]!, numR(e)));
});

export const elementaryRule = rule('elementary', 'Grundableitung aus der Tabelle', "(e^x)'=e^x", 'elementary', (u, x) => {
  const e = expArg(u);
  if (e && isX(e, x)) return u;
  if (!(u.kind === 'op' && u.args.length === 1 && isX(u.args[0]!, x))) return undefined;
  const a = u.args[0]!;
  if (u.op === 'Sin') return op('Cos', a);
  if (u.op === 'Cos') return neg(op('Sin', a));
  if (u.op === 'Ln') return div(num(1), a);
  if (u.op === 'Tan') return div(num(1), pow(op('Cos', a), num(2)));
  return undefined;
});

export const productRule = rule('product', 'Produktregel', "(u\\cdot v)'=u'\\cdot v+u\\cdot v'", 'product', (u, x) => {
  if (!isOp(u, 'Multiply')) return undefined;
  const [a, ...rest] = u.args;
  if (!a || !u.args.every((f) => has(f, x))) return undefined;
  const b = product(rest);
  return add(mul(prime(a), b), mul(a, prime(b)));
});

export const quotientRule = rule('quotient', 'Quotientenregel', "\\left(\\frac{u}{v}\\right)'=\\frac{u'\\cdot v-u\\cdot v'}{v^2}", 'quotient', (u, x) => {
  if (!isOp(u, 'Divide') || !has(u.args[1]!, x)) return undefined;
  const [a, b] = u.args as [ExprNode, ExprNode];
  return div(add(mul(prime(a), b), neg(mul(a, prime(b)))), pow(b, num(2)));
});

export const chainRule = rule('chain', 'Kettenregel: äußere Ableitung mal innere Ableitung', "\\left(f(u)\\right)'=f'(u)\\cdot u'", 'chain', (u, x) => {
  const e = expArg(u);
  if (e && !isX(e, x) && has(e, x)) return mul(eTo(e), prime(e));
  if (isOp(u, 'Power') && !isX(u.args[0]!, x) && !has(u.args[1]!, x)) {
    const n = numOf(u.args[1]!);
    if (!n) return undefined;
    const k = Q.sub(n, Q.ONE);
    return mul(numR(n), Q.eq(k, Q.ONE) ? u.args[0]! : pow(u.args[0]!, numR(k)), prime(u.args[0]!));
  }
  if (u.kind !== 'op' || u.args.length !== 1 || isX(u.args[0]!, x) || !has(u.args[0]!, x)) return undefined;
  const a = u.args[0]!;
  if (u.op === 'Sin') return mul(op('Cos', a), prime(a));
  if (u.op === 'Cos') return neg(mul(op('Sin', a), prime(a)));
  if (u.op === 'Ln') return mul(div(num(1), a), prime(a));
  if (u.op === 'Sqrt') return mul(div(num(1), mul(num(2), sqrt(a))), prime(a));
  return undefined;
});

export const numbersRule = whole('numbers', 'Zahlen ausrechnen, Überflüssiges weglassen', '3\\cdot 4x^3=12x^3', 'sum', clean);
export const collectRule = whole('collect', 'Ausmultiplizieren und zusammenfassen', '(x^2+1)-x\\cdot 2x=1-x^2', 'quotient', collectPoly);
export const factorOutRule = whole('factor-out', 'Gemeinsamen Faktor ausklammern', '2x\\cdot e^x+x^2\\cdot e^x=(x^2+2x)\\cdot e^x', 'product', collectFactor);

/** x^{-3} → 1/x³, x^{-1/2} → 1/√x: zurück zur Schreibweise der Aufgabe. */
export const fromPowerRule = whole('from-power', 'Negative Hochzahl als Bruch schreiben', 'x^{-n}=\\frac{1}{x^n}', 'power', (ast) => {
  const down = (f: ExprNode): ExprNode | undefined => {
    if (!isOp(f, 'Power') || f.args[0]!.kind !== 'sym') return undefined;
    const e = numOf(f.args[1]!);
    if (!e || e.num >= 0) return undefined;
    const [k, x] = [Q.neg(e), f.args[0]!];
    if (k.den === 2) return k.num === 1 ? sqrt(x) : mul(...((k.num - 1) / 2 === 1 ? [x] : [pow(x, num((k.num - 1) / 2))]), sqrt(x));
    return k.den === 1 && k.num === 1 ? x : pow(x, numR(k));
  };
  const go = (n: ExprNode): ExprNode => {
    if (n.kind !== 'op' || n.op === 'Derive') return n;
    if (isOp(n, 'Multiply') && n.args.some(down)) return div(product(n.args.filter((f) => !down(f))), product(n.args.map(down).filter((f): f is ExprNode => !!f)));
    const alone = down(n);
    return alone ? div(num(1), alone) : { ...n, args: n.args.map(go) };
  };
  const r = go(ast);
  return key(r) === key(ast) ? undefined : clean(r);
});

/** Ein Polynom in einem Zug ableiten: Bei Produkt, Quotient und Kette ist das nur noch ein Teilschritt. */
export const polyRule = rule('polynomial', 'Potenz-, Faktor- und Summenregel in einem Zug', "(x^2+3x)'=2x+3", 'sum', (u, x) => {
  if (hasBracketPower(u) || (!isX(u, x) && isOp(u, 'Multiply') && u.args.filter((f) => has(f, x)).length > 1)) return undefined;
  const p = toPoly(u, x);
  return p ? fromPolyOr0(p.length > 1 ? p.slice(1).map((c, i) => Q.mul(c, Q.rat(i + 1))) : [Q.ZERO], x) : undefined;
});

/** Zweite Ableitung: Die erste wird unter dem Strich zuerst aufgeräumt. */
export const insideRule = whole('inside', 'Erste Ableitung zusammenfassen', "(e^{-x}-x\\cdot e^{-x})'=((1-x)\\cdot e^{-x})'", 'combined', function tidyInside(n: ExprNode): ExprNode | undefined {
  if (n.kind !== 'op') return undefined;
  if (n.op === 'Derive' && !hasPrimeInside(n.args[0]!)) {
    const u = n.args[0]!;
    const c = clean(u);
    const next = key(flatten(c)) !== key(flatten(u)) ? c : (collectPoly(u) ?? collectFactor(u));
    return next && key(flatten(next)) !== key(flatten(u)) ? prime(next) : undefined;
  }
  const args = n.args.map((a) => tidyInside(a) ?? a);
  return args.some((a, i) => a !== n.args[i]) ? { ...n, args } : undefined;
});

/** Reihenfolge = Lösungsweg: erst zerlegen, dann ableiten, dann aufräumen. */
export const DF_STRATEGY: readonly RewriteRule[] = [sumRule, factorRule, asPower, quotientRule, productRule, chainRule, powerRule, elementaryRule, numbersRule, fromPowerRule, collectRule, factorOutRule];
/** Ab der Produktregel: Polynome in einem Zug. */
export const DF_ADVANCED: readonly RewriteRule[] = [polyRule, sumRule, factorRule, quotientRule, productRule, asPower, chainRule, powerRule, elementaryRule, numbersRule, fromPowerRule, collectRule, factorOutRule];
/** Zweite Ableitung: dazwischen aufräumen. */
export const DF_HIGHER: readonly RewriteRule[] = [insideRule, ...DF_ADVANCED];
export const DF_RULES: readonly RewriteRule[] = DF_HIGHER;

/**
 * Rechenvorteile (Skill „Rechenvorteile“): Jede Regel greift nur an der Zahlenform, für die
 * der Trick gedacht ist, und schreibt den Trick-Schritt hin. Danach rechnet `evaluateMental`.
 */
import { applyEverywhere } from '@core/cas/rules/helpers';
import { makeEvaluateAll } from '@core/cas/rules/common';
import type { RewriteRule } from '@core/cas/types';
import { add, div, isNum, isOp, mul, neg, num, pow } from '@core/math/ast';
import { asLatex, type ExprNode } from '@core/math/types';
import { frRule, frSkill } from '../ids';

const SKILL = [frSkill('mental-tricks')];

/** Ganze positive Zahl oder undefined. */
const int = (n: ExprNode | undefined): number | undefined => (n && isNum(n) && n.value.den === 1 && n.value.num > 0 ? n.value.num : undefined);
const squareBase = (n: ExprNode): number | undefined => (isOp(n, 'Power') && int(n.args[1]) === 2 ? int(n.args[0]) : undefined);
const twoFactors = (n: ExprNode): [number, number] | undefined => {
  if (!isOp(n, 'Multiply') || n.args.length !== 2) return undefined;
  const a = int(n.args[0]);
  const b = int(n.args[1]);
  return a !== undefined && b !== undefined ? [a, b] : undefined;
};

/** Runde Bezugszahl für Quadrate und konjugierte Produkte: Vielfaches von 10. */
const roundTen = (n: number): number => Math.round(n / 10) * 10;

export const squareFive: RewriteRule = {
  id: frRule('mental-square-five'),
  name: 'Quadrat einer Zahl mit Endziffer 5',
  law: asLatex('(10a+5)^2=a\\cdot(a+1)\\cdot 100+25'),
  skills: SKILL,
  apply(ast) {
    return applyEverywhere(ast, this.id, (n) => {
      const b = squareBase(n);
      if (b === undefined || b % 10 !== 5 || b < 15) return undefined;
      const a = (b - 5) / 10;
      return add(mul(num(a), num(a + 1), num(100)), num(25));
    });
  },
};

export const nearSquare: RewriteRule = {
  id: frRule('mental-near-square'),
  name: 'Quadrat über die runde Nachbarzahl',
  law: asLatex('(a\\pm b)^2=a^2\\pm 2ab+b^2'),
  skills: SKILL,
  apply(ast) {
    return applyEverywhere(ast, this.id, (n) => {
      const x = squareBase(n);
      if (x === undefined || x % 10 === 0 || x % 10 === 5 || x < 8) return undefined;
      const a = roundTen(x);
      const b = x - a;
      if (Math.abs(b) > 3) return undefined;
      const middle = mul(num(2), num(a), num(Math.abs(b)));
      return add(pow(num(a), num(2)), b > 0 ? middle : neg(middle), pow(num(Math.abs(b)), num(2)));
    });
  },
};

export const conjugateProduct: RewriteRule = {
  id: frRule('mental-conjugate'),
  name: 'Produkt um eine Mitte: 3. binomische Formel',
  law: asLatex('(a-b)\\cdot(a+b)=a^2-b^2'),
  skills: SKILL,
  apply(ast) {
    return applyEverywhere(ast, this.id, (n) => {
      const f = twoFactors(n);
      if (!f || f[0] === f[1] || (f[0] + f[1]) % 2 !== 0) return undefined;
      const m = (f[0] + f[1]) / 2;
      const b = Math.abs(f[0] - m);
      if (m % 10 !== 0 || b > 9) return undefined;
      return add(pow(num(m), num(2)), neg(pow(num(b), num(2))));
    });
  },
};

export const times25: RewriteRule = {
  id: frRule('mental-times-25'),
  name: 'Mal 25 als mal 100 durch 4',
  law: asLatex('25\\cdot n=\\frac{100\\cdot n}{4}'),
  skills: SKILL,
  apply(ast) {
    return applyEverywhere(ast, this.id, (n) => {
      const f = twoFactors(n);
      if (!f) return undefined;
      const [k, other] = f[0] === 25 || f[0] === 125 ? f : f[1] === 25 || f[1] === 125 ? [f[1], f[0]] : [0, 0];
      if (!k || other === 25 || other === 125) return undefined;
      return k === 25 ? div(mul(num(other), num(100)), num(4)) : div(mul(num(other), num(1000)), num(8));
    });
  },
};

const NEAR = new Map([
  [99, 100],
  [101, 100],
  [98, 100],
  [102, 100],
  [999, 1000],
  [1001, 1000],
]);

export const timesNear100: RewriteRule = {
  id: frRule('mental-near-100'),
  name: 'Mal 99, 101 … über die runde Zahl',
  law: asLatex('99\\cdot n=100\\cdot n-n'),
  skills: SKILL,
  apply(ast) {
    return applyEverywhere(ast, this.id, (n) => {
      const f = twoFactors(n);
      if (!f) return undefined;
      const [k, other] = NEAR.has(f[0]) ? f : NEAR.has(f[1]) ? [f[1], f[0]] : [0, 0];
      if (!k || NEAR.has(other)) return undefined;
      const round = NEAR.get(k)!;
      const diff = Math.abs(round - k);
      const correction = diff === 1 ? num(other) : mul(num(diff), num(other));
      return k < round ? add(mul(num(round), num(other)), neg(correction)) : add(mul(num(round), num(other)), correction);
    });
  },
};

/** Grundwerte, von denen sich Prozente leicht im Kopf nehmen lassen. */
const NICE_PERCENT = new Set([10, 20, 25, 50, 100, 200]);

export const percentSwap: RewriteRule = {
  id: frRule('mental-percent-swap'),
  name: 'Prozentsatz und Grundwert tauschen',
  law: asLatex('\\frac{p}{100}\\cdot G=\\frac{G}{100}\\cdot p'),
  skills: SKILL,
  apply(ast) {
    return applyEverywhere(ast, this.id, (n) => {
      if (!isOp(n, 'Multiply') || n.args.length !== 2) return undefined;
      const [f, g] = n.args as [ExprNode, ExprNode];
      if (!isOp(f, 'Divide') || int(f.args[1]) !== 100) return undefined;
      const p = int(f.args[0]);
      const G = int(g);
      if (p === undefined || G === undefined || NICE_PERCENT.has(p) || !NICE_PERCENT.has(G)) return undefined;
      return mul(div(num(G), num(100)), num(p));
    });
  },
};

const evaluateRaw = makeEvaluateAll(frRule('evaluate-mental'), asLatex('3\\cdot 4\\cdot 100+25=1225'), SKILL, { foldDivide: true });

/** −(Zahl) gleich mit ausrechnen, damit keine Zeile entsteht, die genauso aussieht wie die vorige. */
const foldNegations = (n: ExprNode): ExprNode => {
  if (n.kind !== 'op') return n;
  const args = n.args.map(foldNegations);
  if (n.op === 'Negate' && args[0] && isNum(args[0])) return num(-args[0].value.num, args[0].value.den);
  return { ...n, args };
};

export const evaluateMental: RewriteRule = {
  ...evaluateRaw,
  apply(ast) {
    return evaluateRaw.apply(ast).map((a) => {
      const r = foldNegations(a.result);
      return { ...a, after: r, result: r };
    });
  },
};

export const MENTAL_RULES: readonly RewriteRule[] = [squareFive, nearSquare, conjugateProduct, times25, timesNear100, percentSwap, evaluateMental];

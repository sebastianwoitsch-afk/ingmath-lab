/** Weitere Fehlermuster zu Brüchen und Termen (Nebelwesen, p15). */
import { mutateEverywhere } from '@core/cas/bugs/helpers';
import type { BugPattern } from '@core/cas/types';
import { add, div, isNum, isOp, mul, neg, num, numR, pow, sym, variables } from '@core/math/ast';
import { polyCoeffs, simplifyProduct, sumOf, termsOf } from '@core/math/polynomial';
import * as Q from '@core/math/rational';
import { asLatex, type ExprNode, type Rational } from '@core/math/types';
import { frBug, frSkill } from '../ids';
import { productOf } from '../rules/util';

const expr = ['expression', 'equation'] as const;

/** Summe c₀ + c₁x + … aus Koeffizienten. */
const polyOf = (c: readonly Rational[], x: string): ExprNode => {
  const terms = c.map((k, i) => ({ k, i })).filter(({ k }) => !Q.isZero(k)).reverse();
  return sumOf(terms.map(({ k, i }) => (i === 0 ? numR(k) : simplifyProduct(productOf([numR(k), i === 1 ? sym(x) : pow(sym(x), num(i))])))));
};

export const minusBeforeFraction: BugPattern = {
  id: frBug('minus-before-fraction'),
  title: 'Minus vor dem Bruch nur beim ersten Summanden',
  category: 'sign',
  misconception: 'Der Bruchstrich hält den ganzen Zähler zusammen wie eine Klammer. Ein Minus davor dreht deshalb jedes Vorzeichen im Zähler um.',
  wrongLaw: asLatex('-\\frac{x-2}{3}=\\frac{-x-2}{3}'),
  correctLaw: asLatex('-\\frac{x-2}{3}=\\frac{-x+2}{3}'),
  applicableTo: expr,
  remediationSkills: [frSkill('rational-add')],
  mutate: (ast) =>
    mutateEverywhere(ast, frBug('minus-before-fraction'), (n) => {
      if (!isOp(n, 'Negate') || !isOp(n.args[0]!, 'Divide')) return [];
      const [t, b] = n.args[0].args as [ExprNode, ExprNode];
      const ts = termsOf(t);
      return ts.length < 2 ? [] : [{ buggy: div(sumOf([simplifyProduct(neg(ts[0]!)), ...ts.slice(1)]), b), correct: div(sumOf(ts.map((x) => simplifyProduct(neg(x)))), b) }];
    }),
};

export const integerTimesBoth: BugPattern = {
  id: frBug('integer-times-both'),
  title: 'Ganze Zahl mit Zähler und Nenner malgenommen',
  category: 'fractions',
  misconception: '3 ist der Bruch 3/1. Beim Malnehmen geht die 3 also nur in den Zähler. Oben und unten mal 3 wäre bloß erweitert, der Wert bliebe gleich.',
  wrongLaw: asLatex('k\\cdot\\frac{a}{b}=\\frac{k\\cdot a}{k\\cdot b}'),
  correctLaw: asLatex('k\\cdot\\frac{a}{b}=\\frac{k\\cdot a}{b}'),
  applicableTo: expr,
  remediationSkills: [frSkill('fraction-multiply')],
  mutate: (ast) =>
    mutateEverywhere(ast, frBug('integer-times-both'), (n) => {
      if (!isOp(n, 'Multiply')) return [];
      const k = n.args.find((a) => isNum(a) && a.value.den === 1 && Math.abs(a.value.num) > 1);
      // 2/5 kann als Zahl oder als Bruchterm im Baum stehen
      const f = n.args.find((a) => a !== k && (isOp(a, 'Divide') || (isNum(a) && a.value.den !== 1)));
      if (!k || !f) return [];
      const [t, b] = isOp(f, 'Divide') ? [f.args[0]!, f.args[1]!] : [num((f as { value: Rational }).value.num), num((f as { value: Rational }).value.den)];
      const rest = n.args.filter((a) => a !== k && a !== f);
      return [{ buggy: productOf([div(mul(k, t), mul(k, b)), ...rest]), correct: productOf([div(mul(k, t), b), ...rest]) }];
    }),
};

export const factorMissingOne: BugPattern = {
  id: frBug('factor-missing-one'),
  title: 'Beim Ausklammern die 1 vergessen',
  category: 'distribution',
  misconception: 'Klammerst du einen Summanden ganz aus, bleibt an seiner Stelle eine 1 stehen: x² + x = x · (x + 1). Probe: Wieder ausmultiplizieren muss den Anfang ergeben.',
  wrongLaw: asLatex('x^2+x=x\\cdot(x)'),
  correctLaw: asLatex('x^2+x=x\\cdot(x+1)'),
  applicableTo: expr,
  remediationSkills: [frSkill('factor-common')],
  mutate: (ast) =>
    mutateEverywhere(ast, frBug('factor-missing-one'), (n) => {
      if (!isOp(n, 'Add')) return [];
      const vars = [...variables(n)];
      if (vars.length !== 1) return [];
      const x = vars[0]!;
      const c = polyCoeffs(n, x);
      if (!c || c.some((k) => k.den !== 1)) return [];
      const low = c.findIndex((k) => !Q.isZero(k));
      if (low < 0) return [];
      const m = c[low]!;
      const others = c.slice(low + 1).map((k) => Q.div(k, m)!);
      if (others.every((k) => Q.isZero(k)) || others.some((k) => k.den !== 1) || (low === 0 && Math.abs(m.num) === 1)) return [];
      const f = polyOf([...Array.from({ length: low }, () => Q.ZERO), m], x);
      return [{ buggy: productOf([f, polyOf([Q.ZERO, ...others], x)]), correct: productOf([f, polyOf([Q.ONE, ...others], x)]) }];
    }),
};

export const binomialLastSign: BugPattern = {
  id: frBug('binomial-last-sign'),
  title: '2. Binom: Minus am letzten Glied',
  category: 'binomial',
  misconception: 'Das letzte Glied ist ein Quadrat: (−b) · (−b) = +b². Nur das Mittelglied bekommt das Minus.',
  wrongLaw: asLatex('(a-b)^2=a^2-2ab-b^2'),
  correctLaw: asLatex('(a-b)^2=a^2-2ab+b^2'),
  applicableTo: expr,
  remediationSkills: [frSkill('binomial')],
  mutate: (ast) =>
    mutateEverywhere(ast, frBug('binomial-last-sign'), (n) => {
      if (!isOp(n, 'Power') || !isNum(n.args[1]!) || n.args[1].value.num !== 2 || n.args[1].value.den !== 1 || !isOp(n.args[0]!, 'Add') || n.args[0].args.length !== 2) return [];
      const [a, second] = n.args[0].args as [ExprNode, ExprNode];
      const b = isOp(second, 'Negate') ? second.args[0]! : isNum(second) && second.value.num < 0 ? numR(Q.neg(second.value)) : undefined;
      if (!b) return [];
      const sq = (e: ExprNode) => simplifyProduct(productOf([e, e]));
      const mid = simplifyProduct(neg(productOf([num(2), a, b])));
      return [{ buggy: add(sq(a), mid, neg(sq(b))), correct: add(sq(a), mid, sq(b)) }];
    }),
};

export const pairwiseProduct: BugPattern = {
  id: frBug('pairwise-product'),
  title: 'Klammern nur paarweise multipliziert',
  category: 'distribution',
  misconception: 'Jeder Summand der ersten Klammer trifft jeden der zweiten. Zwei mal zwei Summanden geben vier Produkte, nicht zwei.',
  wrongLaw: asLatex('(a+b)(c+d)=ac+bd'),
  correctLaw: asLatex('(a+b)(c+d)=ac+ad+bc+bd'),
  applicableTo: expr,
  remediationSkills: [frSkill('distribute')],
  mutate: (ast) =>
    mutateEverywhere(ast, frBug('pairwise-product'), (n) => {
      if (!isOp(n, 'Multiply')) return [];
      const sums = n.args.filter((a) => isOp(a, 'Add') && a.args.length === 2);
      if (sums.length !== 2) return [];
      const [p, q] = sums.map((s) => termsOf(s)) as [ExprNode[], ExprNode[]];
      const wrong = add(simplifyProduct(productOf([p[0]!, q[0]!])), simplifyProduct(productOf([p[1]!, q[1]!])));
      const rest = n.args.filter((a) => !sums.includes(a));
      return [{ buggy: rest.length ? productOf([...rest, wrong]) : wrong }];
    }),
};

export const leftToRight: BugPattern = {
  id: frBug('left-to-right'),
  title: 'Punkt vor Strich missachtet',
  category: 'order-of-operations',
  misconception: 'Mal und Geteilt kommen vor Plus und Minus, egal was zuerst dasteht. Bei 2 + 3 · 4 rechnest du also erst 3 · 4.',
  wrongLaw: asLatex('2+3\\cdot 4=5\\cdot 4'),
  correctLaw: asLatex('2+3\\cdot 4=2+12'),
  applicableTo: expr,
  remediationSkills: [frSkill('mental-tricks')],
  mutate: (ast) =>
    mutateEverywhere(ast, frBug('left-to-right'), (n) => {
      if (!isOp(n, 'Add')) return [];
      return n.args.flatMap((t, i) => {
        const before = n.args[i - 1];
        const minus = isOp(t, 'Negate');
        const p = isOp(t, 'Negate') ? t.args[0]! : t;
        if (!before || !isNum(before) || !isOp(p, 'Multiply') || !p.args.every((a) => isNum(a))) return [];
        const first = p.args[0] as Extract<ExprNode, { kind: 'num' }>;
        const joined = productOf([numR(minus ? Q.sub(before.value, first.value) : Q.add(before.value, first.value)), ...p.args.slice(1)]);
        return [{ buggy: sumOf([...n.args.slice(0, i - 1), joined, ...n.args.slice(i + 1)]) }];
      });
    }),
};

export const FR_EXTRA_PATTERNS: readonly BugPattern[] = [minusBeforeFraction, integerTimesBoth, factorMissingOne, binomialLastSign, pairwiseProduct, leftToRight];

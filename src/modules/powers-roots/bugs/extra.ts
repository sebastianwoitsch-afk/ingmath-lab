/** Weitere Fehlermuster zu Potenzen und Logarithmen (Nebelwesen, p15). */
import { mutateEverywhere } from '@core/cas/bugs/helpers';
import type { BugPattern } from '@core/cas/types';
import { add, equals, isNum, isOp, num, pow } from '@core/math/ast';
import { tidy } from '@core/math/normalize';
import { asLatex, type ExprNode } from '@core/math/types';
import { prBug, prSkill } from '../ids';
import { baseOf, expOf, productOf } from '../rules/util';

const expr = ['expression', 'equation'] as const;
const isInt = (n: ExprNode, v: number): boolean => isNum(n) && n.value.den === 1 && n.value.num === v;

export const zeroExponentZero: BugPattern = {
  id: prBug('zero-exponent-zero'),
  title: 'Hoch 0 als 0 gerechnet',
  category: 'power-laws',
  misconception: 'a⁰ ist 1, nicht 0. Denn a³ : a³ ist einmal 1 und nach der Regel a³⁻³ = a⁰.',
  wrongLaw: asLatex('a^0=0'),
  correctLaw: asLatex('a^0=1'),
  applicableTo: expr,
  remediationSkills: [prSkill('zero-negative-exponent')],
  mutate: (ast) => mutateEverywhere(ast, prBug('zero-exponent-zero'), (n) => (isOp(n, 'Power') && isInt(n.args[1]!, 0) ? [{ buggy: num(0), correct: num(1) }] : [])),
};

export const coefficientNotPowered: BugPattern = {
  id: prBug('coefficient-not-powered'),
  title: 'Zahl in der Klammer nicht mit potenziert',
  category: 'power-laws',
  misconception: 'Die Hochzahl gilt für jeden Faktor in der Klammer: (2x)³ = 2³ · x³ = 8x³. Die Zahl vorn gehört dazu.',
  wrongLaw: asLatex('(2x)^3=2x^3'),
  correctLaw: asLatex('(2x)^3=2^3\\cdot x^3'),
  applicableTo: expr,
  remediationSkills: [prSkill('same-exponent')],
  mutate: (ast) =>
    mutateEverywhere(ast, prBug('coefficient-not-powered'), (n) => {
      if (!isOp(n, 'Power') || !isOp(n.args[0]!, 'Multiply')) return [];
      const fs = n.args[0].args;
      const nums = fs.filter((f) => isNum(f) && !isInt(f, 1));
      const rest = fs.filter((f) => !isNum(f));
      if (!nums.length || !rest.length) return [];
      return [{ buggy: productOf([...nums, ...rest.map((f) => pow(f, n.args[1]!))]), correct: productOf(fs.map((f) => pow(f, n.args[1]!))) }];
    }),
};

export const addExponentsOnSum: BugPattern = {
  id: prBug('add-exponents-on-sum'),
  title: 'Hochzahlen bei Plus addiert',
  category: 'power-laws',
  misconception: 'Hochzahlen addierst du nur, wenn zwischen den Potenzen ein Mal steht. x² + x³ lässt sich nicht zusammenfassen. Probe mit x = 2: 4 + 8 = 12, aber 2⁵ = 32.',
  wrongLaw: asLatex('a^m+a^n=a^{m+n}'),
  correctLaw: asLatex('a^m\\cdot a^n=a^{m+n}'),
  applicableTo: expr,
  remediationSkills: [prSkill('product-same-base')],
  mutate: (ast) =>
    mutateEverywhere(ast, prBug('add-exponents-on-sum'), (n) => {
      if (!isOp(n, 'Add')) return [];
      const out: { buggy: ExprNode }[] = [];
      for (let i = 0; i < n.args.length; i++)
        for (let j = i + 1; j < n.args.length; j++) {
          const [a, b] = [n.args[i]!, n.args[j]!];
          if (!(isOp(a, 'Power') || isOp(b, 'Power')) || !equals(baseOf(a), baseOf(b)) || (isNum(a) && isNum(b))) continue;
          const joined = pow(baseOf(a), tidy(add(expOf(a), expOf(b))));
          const rest = n.args.filter((_, k) => k !== i && k !== j);
          out.push({ buggy: rest.length ? add(joined, ...rest) : joined });
        }
      return out;
    }),
};

export const logOfOne: BugPattern = {
  id: prBug('log-of-one'),
  title: 'Logarithmus von 1 oder 0 falsch',
  category: 'power-laws',
  misconception: 'ln 1 = 0, weil e⁰ = 1 ist. Das gilt für jede Basis: Hoch 0 ergibt immer 1. Den Logarithmus von 0 gibt es nicht.',
  wrongLaw: asLatex('\\ln 1=1'),
  correctLaw: asLatex('\\ln 1=0'),
  applicableTo: expr,
  remediationSkills: [prSkill('log-laws')],
  mutate: (ast) => mutateEverywhere(ast, prBug('log-of-one'), (n) => ((isOp(n, 'Ln') || isOp(n, 'Log')) && isInt(n.args[0]!, 1) ? [{ buggy: num(1), correct: num(0) }] : [])),
};

export const PR_EXTRA_PATTERNS: readonly BugPattern[] = [zeroExponentZero, coefficientNotPowered, addExponentsOnSum, logOfOne];

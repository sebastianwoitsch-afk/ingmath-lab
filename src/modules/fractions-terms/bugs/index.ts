/** Modulspezifische Fehlermuster (Namespace "fr"). */
import { mutateEverywhere } from '@core/cas/bugs/helpers';
import type { BugPattern } from '@core/cas/types';
import { add, div, isOp, mul, num, sym, variables } from '@core/math/ast';
import { polyCoeffs, simplifyProduct, sumOf, termsOf } from '@core/math/polynomial';
import * as Q from '@core/math/rational';
import { asLatex, type ExprNode } from '@core/math/types';
import { frBug, frSkill } from '../ids';
import { FR_EXTRA_PATTERNS } from './extra';
import { MENTAL_BUG_PATTERNS } from './mental';
import { FR_NAMED_PATTERNS } from './named';
import { integerRoots } from '../rules/factor';
import { productOf } from '../rules/util';

const expr = ['expression', 'equation'] as const;

export const distributePartial: BugPattern = {
  id: frBug('distribute-partial'),
  title: 'Nur den ersten Summanden ausmultipliziert',
  category: 'distribution',
  misconception: 'Der Faktor vor der Klammer wird mit JEDEM Summanden multipliziert – nicht nur mit dem ersten.',
  wrongLaw: asLatex('a\\cdot(b+c)=a\\cdot b+c'),
  correctLaw: asLatex('a\\cdot(b+c)=a\\cdot b+a\\cdot c'),
  applicableTo: expr,
  remediationSkills: [frSkill('distribute')],
  mutate: (ast) =>
    mutateEverywhere(ast, frBug('distribute-partial'), (n) => {
      if (!isOp(n, 'Multiply')) return [];
      const adds = n.args.filter((a) => isOp(a, 'Add'));
      if (adds.length !== 1) return [];
      const A = adds[0]!;
      const others = n.args.filter((a) => a !== A);
      const ts = termsOf(A);
      if (ts.length < 2) return [];
      return [{ buggy: sumOf([simplifyProduct(productOf([...others, ts[0]!])), ...ts.slice(1)]) }];
    }),
};

export const vietaSign: BugPattern = {
  id: frBug('vieta-sign'),
  title: 'Vieta: Vorzeichen der Nullstellen vertauscht',
  category: 'sign',
  misconception: 'Bei (x − x₁)(x − x₂) stehen die Nullstellen mit MINUS in der Klammer: Nullstelle 2 ergibt den Faktor (x − 2).',
  wrongLaw: asLatex('x^2-(r+s)x+rs=(x+r)(x+s)'),
  correctLaw: asLatex('x^2-(r+s)x+rs=(x-r)(x-s)'),
  applicableTo: expr,
  remediationSkills: [frSkill('factor-vieta')],
  mutate: (ast) =>
    mutateEverywhere(ast, frBug('vieta-sign'), (n) => {
      if (!isOp(n, 'Add')) return [];
      const vars = [...variables(n)];
      if (vars.length !== 1) return [];
      const x = vars[0]!;
      const c = polyCoeffs(n, x);
      if (!c || c.length !== 3 || !Q.eq(c[2]!, Q.ONE) || c[1]!.den !== 1 || c[0]!.den !== 1 || c[1]!.num === 0) return [];
      const roots = integerRoots(c[1]!.num, c[0]!.num);
      if (!roots || roots.includes(0)) return [];
      const [r, s] = roots;
      return [{ buggy: productOf([add(sym(x), num(r)), add(sym(x), num(s))]), correct: productOf([add(sym(x), num(-r)), add(sym(x), num(-s))]) }];
    }),
};

export const divideWithoutReciprocal: BugPattern = {
  id: frBug('divide-without-reciprocal'),
  title: 'Durch Bruch geteilt ohne Kehrwert',
  category: 'fractions',
  misconception: 'Durch einen Bruch teilt man, indem man mit seinem KEHRWERT multipliziert – nicht Zähler durch Zähler mal …',
  wrongLaw: asLatex('\\frac{a}{b}:\\frac{c}{d}=\\frac{a\\cdot c}{b\\cdot d}'),
  correctLaw: asLatex('\\frac{a}{b}:\\frac{c}{d}=\\frac{a\\cdot d}{b\\cdot c}'),
  applicableTo: expr,
  remediationSkills: [frSkill('nested-fraction')],
  mutate: (ast) =>
    mutateEverywhere(ast, frBug('divide-without-reciprocal'), (n) => {
      if (!isOp(n, 'Divide') || !isOp(n.args[0]!, 'Divide') || !isOp(n.args[1]!, 'Divide')) return [];
      const [t, b] = n.args as [Extract<ExprNode, { kind: 'op' }>, Extract<ExprNode, { kind: 'op' }>];
      return [{ buggy: div(mul(t.args[0]!, b.args[0]!), mul(t.args[1]!, b.args[1]!)) }];
    }),
};

/** Ganze Zahlen, bei denen die erste Division aufgeht. */
const isChain = (t: ExprNode, c: ExprNode): boolean => {
  const xs = t.kind === 'op' ? [...t.args, c] : [];
  if (!xs.every((x) => x.kind === 'num' && x.value.den === 1)) return false;
  const [p, q] = xs.map((x) => (x as { value: { num: number } }).value.num) as [number, number];
  return q !== 0 && p % q === 0;
};

export const nestedFractionFlip: BugPattern = {
  id: frBug('nested-fraction-flip'),
  title: 'Doppelbruch falsch aufgelöst',
  category: 'fractions',
  misconception: 'Bei (a/b)/c rutscht c in den NENNER: (a/b)/c = a/(b·c). Bei a/(c/d) rutscht d in den Zähler.',
  wrongLaw: asLatex('\\frac{\\frac{a}{b}}{c}=\\frac{a\\cdot c}{b}'),
  correctLaw: asLatex('\\frac{\\frac{a}{b}}{c}=\\frac{a}{b\\cdot c}'),
  applicableTo: expr,
  remediationSkills: [frSkill('nested-fraction')],
  mutate: (ast) =>
    mutateEverywhere(ast, frBug('nested-fraction-flip'), (n) => {
      if (!isOp(n, 'Divide')) return [];
      const [t, b] = n.args as [ExprNode, ExprNode];
      // 24 : 6 : 2 ist eine Kette von Divisionen, kein Doppelbruch: Dafür gibt es ein eigenes Muster (gr/right-to-left)
      if (isOp(t, 'Divide') && isChain(t, b)) return [];
      if (isOp(t, 'Divide') && !isOp(b, 'Divide')) return [{ buggy: div(mul(t.args[0]!, b), t.args[1]!) }];
      if (!isOp(t, 'Divide') && isOp(b, 'Divide')) return [{ buggy: div(mul(t, b.args[0]!), b.args[1]!) }, { buggy: div(t, mul(b.args[0]!, b.args[1]!)) }];
      return [];
    }),
};

export const reduceOneSide: BugPattern = {
  id: frBug('reduce-one-side'),
  title: 'Nur Zähler oder nur Nenner gekürzt',
  category: 'fractions',
  misconception: 'Kürzen heißt: Zähler UND Nenner durch dieselbe Zahl teilen. Nur eine Seite zu teilen ändert den Wert.',
  wrongLaw: asLatex('\\frac{a\\cdot k}{b\\cdot k}=\\frac{a}{b\\cdot k}'),
  correctLaw: asLatex('\\frac{a\\cdot k}{b\\cdot k}=\\frac{a}{b}'),
  applicableTo: expr,
  remediationSkills: [frSkill('fraction-reduce')],
  mutate: (ast) =>
    mutateEverywhere(ast, frBug('reduce-one-side'), (n) => {
      if (!isOp(n, 'Divide')) return [];
      const [t, b] = n.args as [ExprNode, ExprNode];
      if (t.kind !== 'num' || b.kind !== 'num' || t.value.den !== 1 || b.value.den !== 1) return [];
      const g = Q.gcd(t.value.num, b.value.num);
      if (g <= 1) return [];
      return [
        { buggy: div(num(t.value.num / g), b), correct: div(num(t.value.num / g), num(b.value.num / g)) },
        { buggy: div(t, num(b.value.num / g)), correct: div(num(t.value.num / g), num(b.value.num / g)) },
      ];
    }),
};

/** Partialbrüche bei doppelter Nullstelle ohne den Term mit (x − a)² (erkannt über die Auswahlaufgabe zum Ansatz). */
export const pbzMissingSquare: BugPattern = {
  id: frBug('pbz-missing-square'),
  title: 'Partialbrüche: Term mit (x − a)² vergessen',
  category: 'distribution',
  misconception: 'Bei einer doppelten Nullstelle reicht ein Bruch nicht: Der Ansatz braucht A/(x − a) UND B/(x − a)².',
  wrongLaw: asLatex('\\frac{x+3}{(x-1)^2}=\\frac{A}{x-1}'),
  correctLaw: asLatex('\\frac{x+3}{(x-1)^2}=\\frac{A}{x-1}+\\frac{B}{(x-1)^2}'),
  applicableTo: expr,
  remediationSkills: [frSkill('partial-fractions-double')],
  mutate: () => [],
};

/** Sonderfälle: nur eine Zahl über x² + e, oder Ansatz trotz zu großem Zählergrad (Tabelle und Auswahl). */
export const pbzSpecialAnsatz: BugPattern = {
  id: frBug('pbz-special-ansatz'),
  title: 'Partialbrüche: Ansatz im Sonderfall falsch',
  category: 'distribution',
  misconception: 'Über x² + e reicht eine Zahl nicht, dort steht Bx + C. Und ist der Zählergrad nicht kleiner als der Nennergrad, kommt erst die Polynomdivision.',
  wrongLaw: asLatex('\\frac{3x}{(x-1)(x^2+1)}=\\frac{A}{x-1}+\\frac{B}{x^2+1}'),
  correctLaw: asLatex('\\frac{3x}{(x-1)(x^2+1)}=\\frac{A}{x-1}+\\frac{Bx+C}{x^2+1}'),
  applicableTo: expr,
  remediationSkills: [frSkill('partial-fractions-special')],
  mutate: () => [],
};

export const FR_BUG_PATTERNS: readonly BugPattern[] = [distributePartial, vietaSign, divideWithoutReciprocal, nestedFractionFlip, reduceOneSide, pbzMissingSquare, pbzSpecialAnsatz, ...MENTAL_BUG_PATTERNS, ...FR_EXTRA_PATTERNS, ...FR_NAMED_PATTERNS];

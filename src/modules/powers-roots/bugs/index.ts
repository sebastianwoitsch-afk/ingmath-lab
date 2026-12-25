/** Modulspezifische Fehlermuster (Namespace "pr"). */
import { mutateEverywhere } from '@core/cas/bugs/helpers';
import type { BugPattern } from '@core/cas/types';
import { add, div, equals, isNum, isOp, mul, neg, num, numR, op, pow, root, sqrt } from '@core/math/ast';
import { tidy } from '@core/math/normalize';
import * as Q from '@core/math/rational';
import { asLatex, type ExprNode } from '@core/math/types';
import { PR_EXTRA_PATTERNS } from './extra';
import { PR_NAMED_PATTERNS } from './named';
import { prBug, prSkill } from '../ids';
import { baseOf, expOf, factorsOf, fraction, productOf } from '../rules/util';

const expr = ['expression', 'equation'] as const;

export const powerOfPowerAdds: BugPattern = {
  id: prBug('power-of-power-adds'),
  title: 'Potenz einer Potenz: Exponenten addiert',
  category: 'power-laws',
  misconception: 'Bei (aᵐ)ⁿ steht aᵐ n-mal als Faktor da – die Exponenten werden MULTIPLIZIERT.',
  wrongLaw: asLatex('\\left(a^m\\right)^n=a^{m+n}'),
  correctLaw: asLatex('\\left(a^m\\right)^n=a^{m\\cdot n}'),
  applicableTo: expr,
  remediationSkills: [prSkill('power-of-power')],
  mutate: (ast) =>
    mutateEverywhere(ast, prBug('power-of-power-adds'), (n) =>
      isOp(n, 'Power') && isOp(n.args[0]!, 'Power')
        ? [{ buggy: pow(n.args[0].args[0]!, tidy(add(n.args[0].args[1]!, n.args[1]!))), correct: pow(n.args[0].args[0]!, tidy(mul(n.args[0].args[1]!, n.args[1]!))) }]
        : [],
    ),
};

export const quotientDividesExponents: BugPattern = {
  id: prBug('quotient-divides-exponents'),
  title: 'Quotient: Exponenten dividiert',
  category: 'power-laws',
  misconception: 'Beim Dividieren gleicher Basen werden Exponenten SUBTRAHIERT – man kürzt n Faktoren weg.',
  wrongLaw: asLatex('\\frac{a^m}{a^n}=a^{\\frac{m}{n}}'),
  correctLaw: asLatex('\\frac{a^m}{a^n}=a^{m-n}'),
  applicableTo: expr,
  remediationSkills: [prSkill('quotient-same-base')],
  mutate: (ast) =>
    mutateEverywhere(ast, prBug('quotient-divides-exponents'), (n) => {
      if (!isOp(n, 'Divide')) return [];
      const top = factorsOf(n.args[0]!);
      const bottom = factorsOf(n.args[1]!);
      for (let i = 0; i < top.length; i++)
        for (let j = 0; j < bottom.length; j++) {
          const f = top[i]!;
          const g = bottom[j]!;
          if (isNum(f) || !isOp(g, 'Power') || !equals(baseOf(f), baseOf(g))) continue;
          const wrong = pow(baseOf(f), tidy(div(expOf(f), expOf(g))));
          return [{ buggy: fraction(productOf(top.map((x, k) => (k === i ? wrong : x))), productOf(bottom.filter((_, k) => k !== j))) }];
        }
      return [];
    }),
};

export const baseTimesExponent: BugPattern = {
  id: prBug('base-times-exponent'),
  title: 'Potenz als „Basis mal Exponent“',
  category: 'power-laws',
  misconception: 'aⁿ bedeutet a·a·…·a (n Faktoren), nicht a·n. Beispiel: 2³ = 8, nicht 6.',
  wrongLaw: asLatex('a^n=n\\cdot a'),
  correctLaw: asLatex('a^n=\\underbrace{a\\cdots a}_{n}'),
  applicableTo: expr,
  remediationSkills: [prSkill('power-definition')],
  mutate: (ast) =>
    mutateEverywhere(ast, prBug('base-times-exponent'), (n) => {
      if (!isOp(n, 'Power')) return [];
      const b = n.args[0]!;
      const e = n.args[1]!;
      if (!isNum(e) || e.value.den !== 1 || e.value.num < 2) return [];
      if (isNum(b)) return [{ buggy: numR(Q.mul(b.value, e.value)) }];
      return [{ buggy: mul(e, b) }];
    }),
};

export const rationalExponentInverted: BugPattern = {
  id: prBug('rational-exponent-inverted'),
  title: 'Wurzel ↔ Potenz: Bruch verkehrt herum',
  category: 'roots',
  misconception: 'Der Wurzelexponent wandert in den NENNER: ⁿ√(aᵐ) = a^(m/n).',
  wrongLaw: asLatex('\\sqrt[n]{a^m}=a^{\\frac{n}{m}}'),
  correctLaw: asLatex('\\sqrt[n]{a^m}=a^{\\frac{m}{n}}'),
  applicableTo: expr,
  remediationSkills: [prSkill('rational-exponent')],
  mutate: (ast) =>
    mutateEverywhere(ast, prBug('rational-exponent-inverted'), (n) => {
      const k = isOp(n, 'Sqrt') ? 2 : isOp(n, 'Root') && isNum(n.args[1]!) ? n.args[1].value.num : 0;
      if (k >= 2 && isOp(n)) {
        const rad = n.args[0]!;
        const m = isOp(rad, 'Power') && isNum(rad.args[1]!) ? rad.args[1].value.num : 1;
        if (m === k) return [];
        return [{ buggy: pow(baseOf(rad), num(k, m)), correct: pow(baseOf(rad), num(m, k)) }];
      }
      if (isOp(n, 'Power') && isNum(n.args[1]!) && n.args[1].value.den > 1 && n.args[1].value.num > 1) {
        const { num: p, den: q } = n.args[1].value;
        const b = n.args[0]!;
        return [{ buggy: p === 2 ? sqrt(pow(b, num(q))) : root(pow(b, num(q)), num(p)) }];
      }
      return [];
    }),
};

const evenInt = (n: ExprNode): number | undefined =>
  isNum(n) && n.value.den === 1 && n.value.num >= 2 && n.value.num % 2 === 0 ? n.value.num : undefined;

export const missingAbsolute: BugPattern = {
  id: prBug('missing-absolute'),
  title: 'Betrag vergessen bei gerader Wurzel',
  category: 'roots',
  misconception: 'Eine gerade Wurzel ist nie negativ, das Quadrat „vergisst“ das Vorzeichen: √(x²) = |x|, nicht x.',
  wrongLaw: asLatex('\\sqrt{a^2}=a'),
  correctLaw: asLatex('\\sqrt{a^2}=\\left|a\\right|'),
  applicableTo: expr,
  remediationSkills: [prSkill('root-definition')],
  mutate: (ast) =>
    mutateEverywhere(ast, prBug('missing-absolute'), (n) => {
      const k = isOp(n, 'Sqrt') ? 2 : isOp(n, 'Root') ? evenInt(n.args[1]!) : undefined;
      if (!k || !isOp(n)) return [];
      const rad = n.args[0]!;
      if (!isOp(rad, 'Power') || !isNum(rad.args[1]!) || rad.args[1].value.den !== 1) return [];
      const e = rad.args[1].value.num;
      if (e % k !== 0 || (e / k) % 2 === 0) return []; // nur wenn das Ergebnis ungerade Potenz ist (sonst kein Vorzeichenproblem)
      const base = rad.args[0]!;
      const q = e / k;
      return [{ buggy: q === 1 ? base : pow(base, num(q)), correct: op('Abs', q === 1 ? base : pow(base, num(q))) }];
    }),
};

export const minusBinding: BugPattern = {
  id: prBug('minus-binding'),
  title: 'Minuszeichen und Potenz falsch gebunden',
  category: 'order-of-operations',
  misconception: 'Die Potenz bindet stärker als das Minus: −2² = −(2²) = −4. Nur (−2)² = 4.',
  wrongLaw: asLatex('-a^2=\\left(-a\\right)^2'),
  correctLaw: asLatex('-a^2=-\\left(a^2\\right)'),
  applicableTo: expr,
  remediationSkills: [prSkill('power-definition')],
  mutate: (ast) =>
    mutateEverywhere(ast, prBug('minus-binding'), (n) => {
      // −b^e  →  (−b)^e
      if (isOp(n, 'Negate') && isOp(n.args[0]!, 'Power') && evenInt(n.args[0].args[1]!)) {
        const [b, e] = n.args[0].args as [ExprNode, ExprNode];
        return [{ buggy: pow(isNum(b) ? numR(Q.neg(b.value)) : neg(b), e), correct: n }];
      }
      // (−b)^e  →  −b^e
      if (isOp(n, 'Power') && evenInt(n.args[1]!)) {
        const b = n.args[0]!;
        if (isNum(b) && b.value.num < 0) return [{ buggy: neg(pow(numR(Q.neg(b.value)), n.args[1]!)), correct: n }];
        if (isOp(b, 'Negate')) return [{ buggy: neg(pow(b.args[0]!, n.args[1]!)), correct: n }];
      }
      return [];
    }),
};

/* ───────────── Phase 8a: Logarithmen ───────────── */

const logArg = (n: ExprNode): { arg: ExprNode; base: ExprNode } | undefined =>
  isOp(n, 'Ln') ? { arg: n.args[0]!, base: { kind: 'const', name: 'ExponentialE' } } : isOp(n, 'Log') ? { arg: n.args[0]!, base: n.args[1]! } : undefined;
const mkL = (arg: ExprNode, base: ExprNode): ExprNode => (base.kind === 'const' ? op('Ln', arg) : op('Log', arg, base));

export const logWrongDefinition: BugPattern = {
  id: prBug('log-wrong-definition'),
  title: 'Logarithmus als Division gerechnet',
  category: 'power-laws',
  misconception: 'log_b(x) ist kein „x geteilt durch b“. Gefragt ist der Exponent: Mit welcher Hochzahl wird b zu x? log₂ 8 = 3, weil 2³ = 8.',
  wrongLaw: asLatex('\\log_2 8=\\frac{8}{2}'),
  correctLaw: asLatex('\\log_2 8=3\\;\\text{, weil }2^3=8'),
  applicableTo: expr,
  remediationSkills: [prSkill('log-definition')],
  mutate: (ast) =>
    mutateEverywhere(ast, prBug('log-wrong-definition'), (n) => {
      const l = logArg(n);
      return l && isNum(l.arg) && isNum(l.base) && !Q.isZero(l.base.value) ? [{ buggy: numR(Q.div(l.arg.value, l.base.value)!), correct: n }] : [];
    }),
};

export const logSumOfArguments: BugPattern = {
  id: prBug('log-sum-of-arguments'),
  title: 'Summe von Logarithmen als Logarithmus der Summe',
  category: 'power-laws',
  misconception: 'Nur Produkte zerfallen in Summen: log(a·b) = log a + log b. Für eine Summe im Argument gibt es kein Gesetz – lg(10 + 90) = 2, aber lg 10 + lg 90 ≈ 2,95.',
  wrongLaw: asLatex('\\lg a+\\lg b=\\lg(a+b)'),
  correctLaw: asLatex('\\lg a+\\lg b=\\lg(a\\cdot b)'),
  applicableTo: expr,
  remediationSkills: [prSkill('log-laws')],
  mutate: (ast) =>
    mutateEverywhere(ast, prBug('log-sum-of-arguments'), (n) => {
      // Umgekehrt genauso falsch: ln(a + b) → ln a + ln b
      const whole = logArg(n);
      if (whole && isOp(whole.arg, 'Add')) return [{ buggy: add(...whole.arg.args.map((t) => mkL(t, whole.base))) }];
      if (!isOp(n, 'Add') || n.args.length !== 2) return [];
      const a = logArg(n.args[0]!);
      const b = logArg(n.args[1]!);
      return a && b && equals(a.base, b.base) ? [{ buggy: mkL(add(a.arg, b.arg), a.base), correct: n }] : [];
    }),
};

export const logPowerOutside: BugPattern = {
  id: prBug('log-power-outside'),
  title: 'Exponent hinter den Logarithmus gezogen',
  category: 'power-laws',
  misconception: 'Der Exponent im Argument wird zum Faktor VOR dem Logarithmus: ln(x³) = 3 · ln x. (ln x)³ ist etwas ganz anderes – Probe mit x = e: 3 gegen 1.',
  wrongLaw: asLatex('\\ln\\left(x^3\\right)=(\\ln x)^3'),
  correctLaw: asLatex('\\ln\\left(x^3\\right)=3\\cdot\\ln x'),
  applicableTo: expr,
  remediationSkills: [prSkill('log-laws')],
  mutate: (ast) =>
    mutateEverywhere(ast, prBug('log-power-outside'), (n) => {
      const l = logArg(n);
      if (l && isOp(l.arg, 'Power') && !equals(l.arg.args[0]!, l.base)) return [{ buggy: pow(mkL(l.arg.args[0]!, l.base), l.arg.args[1]!), correct: n }];
      if (isOp(n, 'Multiply') && n.args.length === 2 && isNum(n.args[0]!)) {
        const m = logArg(n.args[1]!);
        if (m) return [{ buggy: pow(n.args[1]!, n.args[0]), correct: n }];
      }
      return [];
    }),
};

export const logQuotientAsDifference: BugPattern = {
  id: prBug('log-quotient-as-difference'),
  title: 'Quotient zweier Logarithmen als Differenz',
  category: 'power-laws',
  misconception: 'Das Gesetz gilt für den Logarithmus EINES Quotienten: log(a/b) = log a − log b. Ein Bruch aus zwei Logarithmen (Basiswechsel) bleibt ein Bruch: ln 8 / ln 2 = 3.',
  wrongLaw: asLatex('\\frac{\\ln 8}{\\ln 2}=\\ln 8-\\ln 2'),
  correctLaw: asLatex('\\frac{\\ln 8}{\\ln 2}=\\log_2 8=3'),
  applicableTo: expr,
  remediationSkills: [prSkill('log-laws')],
  mutate: (ast) =>
    mutateEverywhere(ast, prBug('log-quotient-as-difference'), (n) => {
      if (!isOp(n, 'Divide')) return [];
      const a = logArg(n.args[0]!);
      const b = logArg(n.args[1]!);
      return a && b && equals(a.base, b.base) ? [{ buggy: add(n.args[0]!, neg(n.args[1]!)), correct: n }] : [];
    }),
};

export const PR_BUG_PATTERNS: readonly BugPattern[] = [
  logWrongDefinition,
  logSumOfArguments,
  logPowerOutside,
  logQuotientAsDifference,
  powerOfPowerAdds,
  quotientDividesExponents,
  baseTimesExponent,
  rationalExponentInverted,
  missingAbsolute,
  minusBinding,
  ...PR_EXTRA_PATTERNS,
  ...PR_NAMED_PATTERNS,
];

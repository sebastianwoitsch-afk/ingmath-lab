/** Fehlermuster der Rechenvorteile: typische Kurzschlüsse beim Kopfrechnen mit Tricks. */
import { mutateEverywhere } from '@core/cas/bugs/helpers';
import type { BugPattern } from '@core/cas/types';
import { add, div, isNum, isOp, mul, num, pow } from '@core/math/ast';
import { asLatex, type ExprNode } from '@core/math/types';
import { frBug, frSkill } from '../ids';

const SKILL = [frSkill('mental-tricks')];
const expr = ['expression'] as const;
const int = (n: ExprNode | undefined): number | undefined => (n && isNum(n) && n.value.den === 1 && n.value.num > 0 ? n.value.num : undefined);
const squareBase = (n: ExprNode): number | undefined => (isOp(n, 'Power') && int(n.args[1]) === 2 ? int(n.args[0]) : undefined);
const twoFactors = (n: ExprNode): [number, number] | undefined => {
  if (!isOp(n, 'Multiply') || n.args.length !== 2) return undefined;
  const a = int(n.args[0]);
  const b = int(n.args[1]);
  return a !== undefined && b !== undefined ? [a, b] : undefined;
};

export const squareSumSplit: BugPattern = {
  id: frBug('square-sum-split'),
  title: 'Quadrat zerlegt ohne Mittelglied',
  category: 'binomial',
  misconception: '41² ist nicht 40² + 1²: Beim Quadrieren einer Summe fehlt sonst das Mittelglied 2 · 40 · 1.',
  wrongLaw: asLatex('(a+b)^2=a^2+b^2'),
  correctLaw: asLatex('(a+b)^2=a^2+2ab+b^2'),
  applicableTo: expr,
  remediationSkills: SKILL,
  mutate: (ast) =>
    mutateEverywhere(ast, frBug('square-sum-split'), (n) => {
      const x = squareBase(n);
      if (x === undefined || x % 10 === 0 || x < 8) return [];
      const a = Math.round(x / 10) * 10;
      const b = x - a;
      if (b <= 0 || b > 3) return [];
      return [{ buggy: add(pow(num(a), num(2)), pow(num(b), num(2))) }];
    }),
};

export const squareFiveCarry: BugPattern = {
  id: frBug('square-five-carry'),
  title: 'Endziffer-5-Trick: Zehner mit sich selbst statt mit dem Nachfolger',
  category: 'binomial',
  misconception: 'Bei 35² rechnet man 3 · 4 = 12 (Zehnerziffer mal ihr Nachfolger), nicht 3 · 3 – dann 25 anhängen: 1225.',
  wrongLaw: asLatex('(10a+5)^2=a\\cdot a\\cdot 100+25'),
  correctLaw: asLatex('(10a+5)^2=a\\cdot(a+1)\\cdot 100+25'),
  applicableTo: expr,
  remediationSkills: SKILL,
  mutate: (ast) =>
    mutateEverywhere(ast, frBug('square-five-carry'), (n) => {
      const x = squareBase(n);
      if (x === undefined || x % 10 !== 5 || x < 15) return [];
      const a = (x - 5) / 10;
      return [{ buggy: add(mul(num(a), num(a), num(100)), num(25)) }];
    }),
};

export const times25WrongDivisor: BugPattern = {
  id: frBug('times-25-wrong-divisor'),
  title: 'Mal 25: durch 5 statt durch 4 geteilt',
  category: 'order-of-operations',
  misconception: '25 = 100 : 4. Wer mal 25 rechnen will, rechnet mal 100 und teilt durch 4 – nicht durch 5.',
  wrongLaw: asLatex('25\\cdot n=\\frac{100\\cdot n}{5}'),
  correctLaw: asLatex('25\\cdot n=\\frac{100\\cdot n}{4}'),
  applicableTo: expr,
  remediationSkills: SKILL,
  mutate: (ast) =>
    mutateEverywhere(ast, frBug('times-25-wrong-divisor'), (n) => {
      const f = twoFactors(n);
      if (!f || (f[0] !== 25 && f[1] !== 25) || f[0] === f[1]) return [];
      const other = f[0] === 25 ? f[1] : f[0];
      return [{ buggy: div(mul(num(other), num(100)), num(5)) }];
    }),
};

export const near100WrongSign: BugPattern = {
  id: frBug('near-100-wrong-sign'),
  title: 'Mal 99: Korrektur mit falschem Vorzeichen',
  category: 'sign',
  misconception: '99 ist eins WENIGER als 100 – also einmal die Zahl abziehen: 99 · 37 = 3700 − 37. Bei 101 kommt sie dazu.',
  wrongLaw: asLatex('99\\cdot n=100\\cdot n+n'),
  correctLaw: asLatex('99\\cdot n=100\\cdot n-n'),
  applicableTo: expr,
  remediationSkills: SKILL,
  mutate: (ast) =>
    mutateEverywhere(ast, frBug('near-100-wrong-sign'), (n) => {
      const f = twoFactors(n);
      if (!f) return [];
      const k = [99, 101, 999, 1001].find((v) => f.includes(v));
      if (!k) return [];
      const other = f[0] === k ? f[1] : f[0];
      if (other === k) return [];
      const round = k < 500 ? 100 : 1000;
      const buggy = k < round ? add(mul(num(round), num(other)), num(other)) : add(mul(num(round), num(other)), mul(num(-1), num(other)));
      return [{ buggy }];
    }),
};

export const MENTAL_BUG_PATTERNS: readonly BugPattern[] = [squareSumSplit, squareFiveCarry, times25WrongDivisor, near100WrongSign];

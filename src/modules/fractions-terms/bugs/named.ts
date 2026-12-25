/** Denkfehler aus Lieferung 1 „Grundlagen“ (p29): erweitern, wegkürzen, gedrehte Differenz, Minus ausklammern. */
import { mutateEverywhere } from '@core/cas/bugs/helpers';
import type { BugPattern } from '@core/cas/types';
import { add, div, isNum, isOp, mul, neg, num, numR, pow, sym, variables } from '@core/math/ast';
import { polyCoeffs, simplifyProduct } from '@core/math/polynomial';
import * as Q from '@core/math/rational';
import { asLatex, type ExprNode, type Rational } from '@core/math/types';
import { frBug, frSkill } from '../ids';
import { factorsOf, isIntNum, productOf, sameExpr } from '../rules/util';

const expr = ['expression', 'equation'] as const;
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
const sum = (ts: readonly ExprNode[]): ExprNode => (ts.length === 1 ? ts[0]! : add(...ts));

interface Frac { readonly sign: 1 | -1; readonly top: ExprNode; readonly bottom: ExprNode }
/** Bruchsummand, egal ob als Zahl 1/3 oder als Bruchterm im Baum. */
const asFrac = (t: ExprNode): Frac | undefined => {
  if (isOp(t, 'Negate')) {
    const f = asFrac(t.args[0]!);
    return f && { ...f, sign: f.sign === 1 ? -1 : 1 };
  }
  if (isNum(t)) return t.value.den === 1 ? undefined : { sign: t.value.num < 0 ? -1 : 1, top: num(Math.abs(t.value.num)), bottom: num(t.value.den) };
  return isOp(t, 'Divide') ? { sign: 1, top: t.args[0]!, bottom: t.args[1]! } : undefined;
};
const put = (f: Frac, top: ExprNode, bottom: ExprNode): ExprNode => (f.sign === 1 ? div(top, bottom) : neg(div(top, bottom)));

export const numeratorForgotten: BugPattern = {
  id: frBug('numerator-forgotten'),
  title: 'Nur den Nenner erweitert',
  category: 'fractions',
  misconception: 'Du hast den Nenner erweitert, der Zähler ist stehen geblieben. Stell dir eine halbe Pizza vor. Schneidest du die ganze Pizza in sechs Stücke statt in zwei, liegen auf deiner Hälfte drei Stücke und nicht eins. Aus 1/2 wird 3/6: Zähler und Nenner werden mit derselben Zahl malgenommen.',
  wrongLaw: asLatex('\\frac{a}{b}=\\frac{a}{b\\cdot k}'),
  correctLaw: asLatex('\\frac{a}{b}=\\frac{a\\cdot k}{b\\cdot k}'),
  applicableTo: expr,
  remediationSkills: [frSkill('fraction-add')],
  mutate: (ast) =>
    mutateEverywhere(ast, frBug('numerator-forgotten'), (n) => {
      if (!isOp(n, 'Add')) return [];
      const fs = n.args.map(asFrac);
      const at = fs.flatMap((f, i) => (f ? [i] : []));
      if (at.length < 2 || at.length > 3) return [];
      const bottoms = at.map((i) => fs[i]!.bottom);
      if (bottoms.every((b) => sameExpr(b, bottoms[0]!))) return [];
      const ints = bottoms.every(isIntNum);
      const lcm = ints ? bottoms.reduce((s, b) => { const v = (b as { value: Rational }).value.num; return (s * v) / gcd(s, v); }, 1) : undefined;
      const all: { common: ExprNode; k: (i: number) => ExprNode }[] = ints
        ? [...new Set([lcm!, bottoms.reduce((s, b) => s * (b as { value: Rational }).value.num, 1)])].map((L) => ({ common: num(L), k: (i) => num(L / (fs[i]!.bottom as { value: Rational }).value.num) }))
        : [{ common: productOf(bottoms.flatMap((b) => [...factorsOf(b)])), k: (i) => productOf(at.filter((j) => j !== i).flatMap((j) => [...factorsOf(fs[j]!.bottom)])) }];
      return all.flatMap(({ common, k }) => {
        const right = (i: number) => put(fs[i]!, productOf([fs[i]!.top, k(i)]), common);
        const grown = at.filter((i) => !sameExpr(k(i), num(1)));
        const forgot = grown.length > 1 ? [grown, ...grown.map((i) => [i])] : [grown];
        return forgot.map((set) => ({
          buggy: sum(n.args.map((t, i) => (!fs[i] ? t : set.includes(i) ? put(fs[i]!, fs[i]!.top, common) : right(i)))),
          correct: sum(n.args.map((t, i) => (fs[i] ? right(i) : t))),
        }));
      });
    }),
};

export const cancelToZero: BugPattern = {
  id: frBug('cancel-to-zero'),
  title: 'Alles weggekürzt und nichts übrig gelassen',
  category: 'cancellation',
  misconception: 'Kürzen heißt teilen, und eine Zahl durch sich selbst ist 1, nicht 0. Verteilst du 5 Schrauben auf 5 Bohrungen, bekommt jede Bohrung genau eine Schraube. Kürzt sich der Zähler ganz weg, bleibt oben also eine 1 stehen, und der Nenner bleibt unten.',
  wrongLaw: asLatex('\\frac{a}{a}=0'),
  correctLaw: asLatex('\\frac{a}{a}=1'),
  applicableTo: expr,
  remediationSkills: [frSkill('rational-reduce')],
  mutate: (ast) =>
    mutateEverywhere(ast, frBug('cancel-to-zero'), (n) => {
      if (!isOp(n, 'Divide')) return [];
      const [t, b] = n.args as [ExprNode, ExprNode];
      if (isIntNum(t) && isIntNum(b)) {
        const [p, q] = [t.value.num, b.value.num];
        if (p <= 0 || q % p !== 0) return [];
        if (p === q) return [{ buggy: num(0), correct: num(1) }];
        return p > 1 ? [{ buggy: num(q / p), correct: num(1, q / p) }, { buggy: num(0), correct: num(1, q / p) }] : [];
      }
      const rest = [...factorsOf(b)];
      for (const f of factorsOf(t)) {
        const i = rest.findIndex((g) => sameExpr(f, g));
        if (i < 0) return [];
        rest.splice(i, 1);
      }
      if (!rest.length) return [{ buggy: num(0), correct: num(1) }];
      const left = productOf(rest);
      return [{ buggy: left, correct: div(num(1), left) }, { buggy: num(0), correct: div(num(1), left) }];
    }),
};

const opposite = (a: ExprNode, b: ExprNode): boolean => {
  if (!isOp(a, 'Add') || !isOp(b, 'Add')) return false;
  return sameExpr(add(...a.args.map((x) => (isNum(x) ? numR(Q.neg(x.value)) : isOp(x, 'Negate') ? x.args[0]! : simplifyProduct(neg(x))))), b);
};

export const swappedDifference: BugPattern = {
  id: frBug('swapped-difference'),
  title: 'Gedrehte Differenz zu 1 gekürzt',
  category: 'cancellation',
  misconception: '3 − x und x − 3 sehen gleich aus, haben aber verschiedene Vorzeichen. Ein Thermometer zeigt es: Von 3 Grad auf 5 Grad sind es +2, von 5 Grad auf 3 Grad sind es −2. Gleiche Strecke, andere Richtung. Deshalb bleibt beim Kürzen −1 übrig.',
  wrongLaw: asLatex('\\frac{a-b}{b-a}=1'),
  correctLaw: asLatex('\\frac{a-b}{b-a}=-1'),
  applicableTo: expr,
  remediationSkills: [frSkill('rational-reduce')],
  mutate: (ast) =>
    mutateEverywhere(ast, frBug('swapped-difference'), (n) => {
      if (!isOp(n, 'Divide')) return [];
      const [ts, bs] = [factorsOf(n.args[0]!), factorsOf(n.args[1]!)];
      for (let i = 0; i < ts.length; i++) {
        const j = bs.findIndex((b) => opposite(ts[i]!, b));
        if (j < 0) continue;
        const [t, b] = [productOf(ts.filter((_, k) => k !== i)), productOf(bs.filter((_, k) => k !== j))];
        const left = bs.length === 1 ? t : div(t, b);
        return [{ buggy: left, correct: neg(left) }];
      }
      return [];
    }),
};

export const minusFactorPartial: BugPattern = {
  id: frBug('minus-factor-partial'),
  title: 'Minus nur aus dem ersten Summanden ausgeklammert',
  category: 'sign',
  misconception: 'Klammerst du eine negative Zahl aus, dreht sich jedes Vorzeichen in der Klammer um, nicht nur das erste. Denk an einen Kontoauszug mit −2 € und +6 €: Schreibst du „Minus“ davor, musst du aus der Gutschrift eine −6 machen, sonst stimmt der Stand nicht mehr. Probe: Wieder ausmultiplizieren.',
  wrongLaw: asLatex('-2x+6=-2(x+3)'),
  correctLaw: asLatex('-2x+6=-2(x-3)'),
  applicableTo: expr,
  remediationSkills: [frSkill('factor-common')],
  mutate: (ast) =>
    mutateEverywhere(ast, frBug('minus-factor-partial'), (n) => {
      if (!isOp(n, 'Add')) return [];
      const vars = [...variables(n)];
      if (vars.length !== 1) return [];
      const x = vars[0]!;
      const c = polyCoeffs(n, x);
      if (!c || c.some((k) => k.den !== 1)) return [];
      const lead = c.at(-1)!;
      const used = c.map((k, i) => ({ k: k.num, i })).filter(({ k }) => k !== 0);
      if (lead.num >= 0 || used.length < 2) return [];
      const g = used.reduce((s, { k }) => gcd(s, k), 0);
      const low = used[0]!.i;
      const part = (i: number, v: number): ExprNode => (i === 0 ? num(v) : simplifyProduct(productOf([num(v), i === 1 ? sym(x) : pow(sym(x), num(i))])));
      const poly = (shift: number, flip: boolean) => sum([...used].reverse().map(({ k, i }, at) => part(i - shift, (k / g) * (flip && at > 0 ? 1 : -1))));
      return [...new Set([0, low])].flatMap((shift) => {
        const front = shift ? [num(-g), shift === 1 ? sym(x) : pow(sym(x), num(shift))] : [num(-g)];
        return [{ buggy: mul(...front, poly(shift, true)), correct: mul(...front, poly(shift, false)) }];
      });
    }),
};

export const FR_NAMED_PATTERNS: readonly BugPattern[] = [numeratorForgotten, cancelToZero, swappedDifference, minusFactorPartial];

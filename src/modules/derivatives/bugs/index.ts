/**
 * Fehlermuster Ableiten. Die Regel-Fehler sind falsche Ableitungsregeln: Der ganze Strich wird mit genau
 * einer falschen Regel ausgerechnet. So erkennt die App sie auch, wenn jemand mehrere Schritte auf einmal macht.
 */
import type { BugPattern } from '@core/cas/types';
import { mutateEverywhere } from '@core/cas/bugs/helpers';
import { add, div, isOp, key, mul, neg, num, numR, op, pow, variables } from '@core/math/ast';
import { derivative, deriveVar, expArg, numOf, type DeriveHook } from '@core/math/derive';
import * as Q from '@core/math/rational';
import { asLatex, type ExprNode, type Rational } from '@core/math/types';
import { CURVE_BUG_PATTERNS } from '../curves/bugs';
import { dfBug, dfSkill } from '../ids';
import { clean } from '../rules/tidy';

const none = (): readonly never[] => [];
const has = (n: ExprNode, x: string): boolean => variables(n).has(x);
/** Alle Striche einer Zeile mit der falschen Regel ausrechnen; nur, wenn sie wirklich greift. */
const flawed = (slug: string, hook: DeriveHook): BugPattern['mutate'] => (ast) =>
  mutateEverywhere(ast, dfBug(slug), (n) => {
    if (!isOp(n, 'Derive') || isOp(n.args[0]!, 'Derive')) return [];
    const u = n.args[0]!;
    const x = deriveVar(u);
    const right = derivative(u, x);
    const bad = derivative(u, x, hook);
    if (!right || !bad) return [];
    const [buggy, correct] = [clean(bad), clean(right)];
    return key(buggy) === key(correct) ? [] : [{ buggy, correct }];
  });

const pattern = (slug: string, title: string, misconception: string, wrong: string, right: string, skill: string, hook?: DeriveHook): BugPattern => ({
  id: dfBug(slug),
  title,
  category: 'functions',
  misconception,
  wrongLaw: asLatex(wrong),
  correctLaw: asLatex(right),
  applicableTo: ['expression'],
  remediationSkills: [dfSkill(skill)],
  mutate: hook ? flawed(slug, hook) : none,
});

/** xⁿ mit Zahl n: Basis und Hochzahl; √x ist x hoch ½, c/xⁿ ist c·x⁻ⁿ. */
const xPow = (n: ExprNode, x: string): { b: ExprNode; e: Rational; c?: ExprNode } | undefined => {
  if (isOp(n, 'Sqrt') && n.args[0]!.kind === 'sym' && has(n, x)) return { b: n.args[0]!, e: Q.rat(1, 2) };
  if (isOp(n, 'Divide') && !has(n.args[0]!, x)) {
    const low = n.args[1]!.kind === 'sym' && has(n, x) ? { b: n.args[1]!, e: Q.ONE } : xPow(n.args[1]!, x);
    return low && low.e.num > 0 && !('c' in low) ? { b: low.b, e: Q.neg(low.e), c: n.args[0]! } : undefined;
  }
  if (!isOp(n, 'Power') || n.args[0]!.kind !== 'sym' || !has(n.args[0]!, x)) return undefined;
  const e = numOf(n.args[1]!);
  return e ? { b: n.args[0]!, e } : undefined;
};
/** Kommt der Teilterm k irgendwo in n vor? */
const contains = (n: ExprNode, k: string): boolean => key(n) === k || (n.kind === 'op' && n.args.some((a) => contains(a, k)));
/** Halbfertige Kettenregel 5(3x+1)⁴·(3x+1)': Der Strich-Faktor wird einfach weggelassen. */
const innerDropped: BugPattern['mutate'] = (ast) =>
  mutateEverywhere(ast, dfBug('inner-missing'), (n) => {
    if (!isOp(n, 'Multiply')) return [];
    return n.args.flatMap((f, i) => {
      if (!isOp(f, 'Derive') || f.args[0]!.kind === 'sym') return [];
      const rest = n.args.filter((_, j) => j !== i);
      return rest.some((r) => contains(r, key(f.args[0]!))) ? [{ buggy: product(rest), correct: n }] : [];
    });
  });
const times = (c: ExprNode | undefined, n: ExprNode): ExprNode => (c ? mul(c, n) : n);
const product = (xs: readonly ExprNode[]): ExprNode => (xs.length === 1 ? xs[0]! : mul(...xs));

const PATTERNS: readonly BugPattern[] = [
  pattern('rate-no-divide', 'Steigung ohne Teilen', 'Wie viel sich der Wert ändert, ist noch keine Steigung. Teile durch die Strecke auf der x-Achse: Höhe durch Weite.', 'm=f(3)-f(1)', 'm=\\frac{f(3)-f(1)}{3-1}', 'rate'),
  pattern('rate-is-value', 'Funktionswert statt Steigung', 'f sagt, wie hoch der Punkt liegt. Die Ableitung f′ sagt, wie steil es dort ist. Das sind zwei verschiedene Fragen.', "f'(2)=f(2)", "f'(2)=\\lim_{h\\to 0}\\frac{f(2+h)-f(2)}{h}", 'rate'),
  pattern('exponent-kept', 'Hochzahl nicht verkleinert', 'Die Hochzahl kommt als Faktor nach vorn, und danach wird sie um 1 kleiner. Der zweite Teil fehlt.', "(x^5)'=5x^5", "(x^5)'=5x^4", 'power', (n, _d, x) => {
    const p = xPow(n, x);
    return p ? times(p.c, mul(numR(p.e), pow(p.b, numR(p.e)))) : undefined;
  }),
  pattern('exponent-not-multiplied', 'Hochzahl nicht nach vorn geholt', 'Bevor die Hochzahl kleiner wird, kommt sie als Faktor nach vorn: Aus x⁵ wird 5x⁴, nicht x⁴.', "(x^5)'=x^4", "(x^5)'=5x^4", 'power', (n, _d, x) => {
    const p = xPow(n, x);
    return p ? times(p.c, pow(p.b, numR(Q.sub(p.e, Q.ONE)))) : undefined;
  }),
  pattern('negative-exponent', 'Negative Hochzahl in die falsche Richtung', 'Um 1 kleiner heißt bei −2: weiter ins Minus, also −3. Auf der Zahlengeraden liegt −3 links von −2.', "(x^{-2})'=-2x^{-1}", "(x^{-2})'=-2x^{-3}", 'power', (n, _d, x) => {
    const p = xPow(n, x);
    return p && p.e.num < 0 ? times(p.c, mul(numR(p.e), pow(p.b, numR(Q.add(p.e, Q.ONE))))) : undefined;
  }),
  pattern('constant-kept', 'Zahl ohne x stehen gelassen', 'Eine Zahl ohne x ändert sich nie, ihre Steigung ist 0. Beim Ableiten fällt sie weg.', "(x^2+7)'=2x+7", "(x^2+7)'=2x", 'sum', (n, d, x) => {
    if (!isOp(n, 'Add') || !n.args.some((a) => numOf(a)) || !n.args.some((a) => has(a, x))) return undefined;
    return add(...n.args.map((a) => (numOf(a) ? a : d(a))));
  }),
  pattern('exp-as-power', 'eˣ wie xⁿ abgeleitet', 'Die Potenzregel gilt, wenn x unten steht, wie bei x². Bei eˣ steht x oben, und eˣ bleibt beim Ableiten einfach eˣ.', "(e^x)'=x\\cdot e^{x-1}", "(e^x)'=e^x", 'elementary', (n) => {
    const e = expArg(n);
    return e && !numOf(e) ? mul(e, pow({ kind: 'const', name: 'ExponentialE' }, add(e, num(-1)))) : undefined;
  }),
  pattern('cos-sign', 'Vorzeichen bei sin und cos vertauscht', 'Aus sin wird cos, und aus cos wird minus sin. Das Minus gehört nur zur Ableitung von cos.', "(\\cos x)'=\\sin x", "(\\cos x)'=-\\sin x", 'elementary', (n, d) => {
    if (!(isOp(n, 'Cos') || isOp(n, 'Sin'))) return undefined;
    const a = n.args[0]!;
    const inner = a.kind === 'sym' ? [] : [d(a)];
    return isOp(n, 'Cos') ? product([op('Sin', a), ...inner]) : neg(product([op('Cos', a), ...inner]));
  }),
  pattern('product-termwise', 'Produkt Faktor für Faktor abgeleitet', 'Bei einem Produkt ändern sich beide Faktoren. Du brauchst zwei Summanden: einmal den ersten abgeleitet, einmal den zweiten.', "(x^2\\cdot e^x)'=2x\\cdot e^x", "(x^2\\cdot e^x)'=2x\\cdot e^x+x^2\\cdot e^x", 'product', (n, d, x) => {
    if (!isOp(n, 'Multiply') || n.args.filter((a) => has(a, x)).length < 2) return undefined;
    return mul(...n.args.map((a) => (has(a, x) ? d(a) : a)));
  }),
  pattern('quotient-termwise', 'Bruch oben und unten einzeln abgeleitet', 'Zähler und Nenner einzeln abzuleiten ergibt nicht die Ableitung des Bruchs. Nimm die Quotientenregel mit dem Quadrat des Nenners.', "\\left(\\frac{x}{x^2+1}\\right)'=\\frac{1}{2x}", "\\left(\\frac{x}{x^2+1}\\right)'=\\frac{1-x^2}{(x^2+1)^2}", 'quotient', (n, d, x) => (isOp(n, 'Divide') && has(n.args[1]!, x) && has(n.args[0]!, x) ? div(d(n.args[0]!), d(n.args[1]!)) : undefined)),
  pattern('quotient-order', 'Reihenfolge im Zähler vertauscht', 'Im Zähler steht zuerst „Zähler abgeleitet mal Nenner“, davon wird abgezogen. Vertauschst du es, stimmt das Vorzeichen nicht.', "\\left(\\frac{u}{v}\\right)'=\\frac{u\\cdot v'-u'\\cdot v}{v^2}", "\\left(\\frac{u}{v}\\right)'=\\frac{u'\\cdot v-u\\cdot v'}{v^2}", 'quotient', (n, d, x) => {
    if (!isOp(n, 'Divide') || !has(n.args[1]!, x) || !has(n.args[0]!, x)) return undefined;
    const [u, v] = n.args as [ExprNode, ExprNode];
    return div(add(mul(u, d(v)), neg(mul(d(u), v))), pow(v, num(2)));
  }),
  pattern('inner-missing', 'Innere Ableitung vergessen', 'Leitest du etwas mit einer Klammer ab, nimmst du am Ende noch mal mit der Ableitung der Klammer. Aus (3x + 1)⁵ wird 5(3x + 1)⁴ mal 3.', "((3x+1)^5)'=5(3x+1)^4", "((3x+1)^5)'=15(3x+1)^4", 'chain', (n, _d, x) => {
    const inside = (u: ExprNode | undefined): boolean => !!u && has(u, x) && u.kind !== 'sym';
    const e = expArg(n);
    if (e && inside(e)) return n;
    if (isOp(n, 'Power') && inside(n.args[0]!)) {
      const k = numOf(n.args[1]!);
      return k ? mul(numR(k), pow(n.args[0]!, numR(Q.sub(k, Q.ONE)))) : undefined;
    }
    if (n.kind !== 'op' || n.args.length !== 1 || !inside(n.args[0])) return undefined;
    const a = n.args[0]!;
    if (n.op === 'Sin') return op('Cos', a);
    if (n.op === 'Cos') return neg(op('Sin', a));
    if (n.op === 'Ln') return div(num(1), a);
    if (n.op === 'Sqrt') return div(num(1), mul(num(2), n));
    return undefined;
  }),
  pattern('value-as-slope', 'Höhe statt Steigung in der Tangente', 'Die Steigung der Tangente kommt aus der Ableitung, nicht aus der Funktion. f(3) brauchst du erst danach, für den Punkt.', 'm=f(3)', "m=f'(3)", 'tangent'),
  pattern('normal-slope', 'Normale nur mit umgedrehtem Vorzeichen', 'Senkrecht heißt: Kehrwert nehmen und das Vorzeichen drehen. Beides zusammen, dann ergeben die Steigungen malgenommen −1.', 'm_n=-m_t', 'm_n=-\\frac{1}{m_t}', 'tangent'),
  pattern('hospital-quotient', 'L’Hospital mit der Quotientenregel gerechnet', 'Bei l’Hospital leitest du Zähler und Nenner getrennt ab. Es geht ja nicht um die Ableitung des Bruchs, sondern um seinen Grenzwert.', "\\lim\\frac{u}{v}=\\lim\\frac{u'v-uv'}{v^2}", "\\lim\\frac{u}{v}=\\lim\\frac{u'}{v'}", 'hospital'),
  pattern('hospital-unchecked', 'L’Hospital ohne 0/0 benutzt', 'Die Regel gilt nur, wenn beim Einsetzen 0/0 oder ∞/∞ herauskommt. Setz deshalb immer zuerst ein.', '\\lim_{x\\to 0}\\frac{x+2}{x+1}=1', '\\lim_{x\\to 0}\\frac{x+2}{x+1}=2', 'hospital'),
];
export const DF_BUG_PATTERNS: readonly BugPattern[] = [...PATTERNS, ...CURVE_BUG_PATTERNS].map((p) => (p.id === dfBug('inner-missing') ? { ...p, mutate: (ast) => [...p.mutate(ast), ...innerDropped(ast)] } : p));

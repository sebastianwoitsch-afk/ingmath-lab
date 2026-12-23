/**
 * Fehlermuster Funktionen (Schritt 2). Wo der Fehler in einer Zeile sichtbar ist (Scheitelform,
 * Steigung), erzeugt `mutate` die falsche Zeile; Ablese- und Deutungsfehler entstehen als
 * falsche Antwortmöglichkeiten in Auswahl- und Tabellenaufgaben.
 */
import { mutateEverywhere } from '@core/cas/bugs/helpers';
import type { BugPattern } from '@core/cas/types';
import { add, div, isNum, isOp, mul, neg, num, numR, op, pow, sym, variables } from '@core/math/ast';
import { tidy } from '@core/math/normalize';
import { degree, toPoly } from '../../equations/rules/poly';
import * as Q from '@core/math/rational';
import { asLatex, type ExprNode, type Rational } from '@core/math/types';
import { FN_EXTRA_PATTERNS } from './extra';
import { fnBug, fnSkill } from '../ids';

const expr = ['expression'] as const;

/** Quadratischer Term a x² + b x + c ohne Klammerquadrat → (a, Scheitelstelle d, c, e, x). */
function quadParts(ast: ExprNode) {
  if (isOp(ast, 'Equal')) return undefined;
  const vars = [...variables(ast)];
  if (vars.length !== 1) return undefined;
  const p = toPoly(ast, vars[0]!);
  if (!p || degree(p) !== 2 || Q.isZero(p[1] ?? Q.ZERO)) return undefined;
  const a = p[2]!;
  const c = p[0] ?? Q.ZERO;
  const d = Q.div(Q.neg(p[1]!), Q.mul(Q.rat(2), a))!;
  return { a, c, d, e: Q.sub(c, Q.mul(a, Q.mul(d, d))), x: sym(vars[0]!) };
}

/** a(x − d)² + k als Baum. */
function vertexTerm(a: Rational, x: ExprNode, d: Rational, k: Rational): ExprNode {
  const sq = pow(tidy(add(x, numR(Q.neg(d)))), num(2));
  const t = Q.eq(a, Q.ONE) ? sq : mul(numR(a), sq);
  return Q.isZero(k) ? t : add(t, numR(k));
}
const none = () => [];

/** (x + k)² → (x − k)²: Vorzeichen der Scheitelstelle gedreht. */
export const vertexSign: BugPattern = {
  id: fnBug('vertex-sign'),
  title: 'Scheitel mit falschem Vorzeichen',
  category: 'functions',
  misconception: 'In f(x) = (x − 2)² + 1 liegt der Scheitel bei x = 2, nicht bei −2: Die Klammer wird 0 für x = 2.',
  wrongLaw: asLatex('(x-d)^2+e\\implies S(-d\\mid e)'),
  correctLaw: asLatex('(x-d)^2+e\\implies S(d\\mid e)'),
  applicableTo: expr,
  remediationSkills: [fnSkill('quadratic')],
  mutate: (ast) => {
    const q = quadParts(ast);
    if (q) {
      const buggy = vertexTerm(q.a, q.x, Q.neg(q.d), q.e);
      return [{ patternId: fnBug('vertex-sign'), at: [], before: ast, buggy, correct: vertexTerm(q.a, q.x, q.d, q.e), result: buggy }];
    }
    return mutateEverywhere(ast, fnBug('vertex-sign'), (n) => {
      if (!isOp(n, 'Power') || !isNum(n.args[1]!) || n.args[1].value.num !== 2) return [];
      const b = n.args[0]!;
      if (!isOp(b, 'Add') || b.args.length !== 2 || b.args[0]?.kind !== 'sym' || !isNum(b.args[1]!)) return [];
      return [{ buggy: pow(add(b.args[0], numR(Q.neg(b.args[1].value))), num(2)) }];
    });
  },
};

/** a(x + k)² − a·k² + c → a(x + k)² + c: Ausgleichsglied vergessen. */
export const squareNoBalance: BugPattern = {
  id: fnBug('square-no-balance'),
  title: 'Quadratische Ergänzung ohne Ausgleich',
  category: 'functions',
  misconception: 'Wer (p/2)² ergänzt, muss es auch wieder abziehen: x² + 6x + 2 = (x + 3)² − 9 + 2, nicht (x + 3)² + 2.',
  wrongLaw: asLatex('x^2+6x+2=(x+3)^2+2'),
  correctLaw: asLatex('x^2+6x+2=(x+3)^2-9+2'),
  applicableTo: expr,
  remediationSkills: [fnSkill('quadratic')],
  mutate: (ast) => {
    const q = quadParts(ast);
    if (q && !Q.isZero(q.d)) {
      const buggy = vertexTerm(q.a, q.x, q.d, q.c);
      return [{ patternId: fnBug('square-no-balance'), at: [], before: ast, buggy, correct: vertexTerm(q.a, q.x, q.d, q.e), result: buggy }];
    }
    return mutateEverywhere(ast, fnBug('square-no-balance'), (n) => {
      if (!isOp(n, 'Add') || n.args.length !== 3) return [];
      const [sq, k, c] = n.args as [ExprNode, ExprNode, ExprNode];
      const hasSquare = isOp(sq, 'Power') || (isOp(sq, 'Multiply') && sq.args.some((a) => isOp(a, 'Power')));
      const isConst = (e: ExprNode) => isNum(e) || (e.kind === 'op' && e.args.every((a) => isNum(a) || (a.kind === 'op' && a.args.every(isNum))));
      return hasSquare && isConst(k) && isNum(c) ? [{ buggy: add(sq, c) }] : [];
    });
  },
};

/** (y₂ − y₁)/(x₂ − x₁) → (x₂ − x₁)/(y₂ − y₁). */
export const slopeInverted: BugPattern = {
  id: fnBug('slope-inverted'),
  title: 'Steigung als Δx/Δy',
  category: 'functions',
  misconception: 'Die Steigung ist „hoch durch rüber“: m = Δy/Δx = (y₂ − y₁)/(x₂ − x₁), nicht umgekehrt.',
  wrongLaw: asLatex('m=\\frac{x_2-x_1}{y_2-y_1}'),
  correctLaw: asLatex('m=\\frac{y_2-y_1}{x_2-x_1}'),
  applicableTo: expr,
  remediationSkills: [fnSkill('linear')],
  mutate: (ast) =>
    mutateEverywhere(ast, fnBug('slope-inverted'), (n) => {
      if (!isOp(n, 'Divide')) return [];
      const [a, b] = n.args as [ExprNode, ExprNode];
      const diff = (e: ExprNode) => isOp(e, 'Add') && e.args.length === 2 && e.args.every(isNum);
      return diff(a) && diff(b) ? [{ buggy: div(b, a) }] : [];
    }),
};

const choiceBug = (slug: string, title: string, misconception: string, wrong: string, right: string, skill: string): BugPattern => ({
  id: fnBug(slug),
  title,
  category: 'functions',
  misconception,
  wrongLaw: asLatex(wrong),
  correctLaw: asLatex(right),
  applicableTo: expr,
  remediationSkills: [fnSkill(skill)],
  mutate: none,
});

/** sin(α + β) → sin α + sin β (auch cos und Differenzen). */
export const sinAdditive: BugPattern = {
  id: fnBug('sin-additive'),
  title: 'sin(α + β) = sin α + sin β',
  category: 'functions',
  misconception: 'sin ist nicht linear: sin(45° + 30°) ≠ sin 45° + sin 30° (das wäre größer als 1). Richtig ist das Additionstheorem sin α cos β + cos α sin β.',
  wrongLaw: asLatex('\\sin\\left(\\alpha+\\beta\\right)=\\sin\\alpha+\\sin\\beta'),
  correctLaw: asLatex('\\sin\\left(\\alpha+\\beta\\right)=\\sin\\alpha\\cos\\beta+\\cos\\alpha\\sin\\beta'),
  applicableTo: expr,
  remediationSkills: [fnSkill('addition')],
  mutate: (ast) =>
    mutateEverywhere(ast, fnBug('sin-additive'), (n) => {
      if (!(isOp(n, 'Sin') || isOp(n, 'Cos'))) return [];
      const a = n.args[0]!;
      if (!isOp(a, 'Add') || a.args.length !== 2) return [];
      return [{ buggy: add(...a.args.map((x) => (isOp(x, 'Negate') ? neg(op(n.op, x.args[0]!)) : op(n.op, x)))) }];
    }),
};

export const FN_BUG_PATTERNS: readonly BugPattern[] = [
  ...FN_EXTRA_PATTERNS,
  sinAdditive,
  vertexSign,
  squareNoBalance,
  slopeInverted,
  choiceBug('shift-direction', 'Verschiebung in die falsche Richtung', 'f(x − 3) ist um 3 nach RECHTS verschoben: Der Graph erreicht denselben Wert erst 3 Einheiten später.', 'f(x-3)\\text{: 3 nach links}', 'f(x-3)\\text{: 3 nach rechts}', 'transformations'),
  choiceBug('stretch-x-confused', 'Streckung in x-Richtung verwechselt', 'f(2x) ist in x-Richtung mit dem Faktor ½ gestaucht – alles passiert doppelt so schnell.', 'f(2x)\\text{: Streckung um 2}', 'f(2x)\\text{: Stauchung um }\\tfrac12', 'transformations'),
  choiceBug('multiplicity-ignored', 'Vielfachheit ignoriert', 'Bei einer doppelten Nullstelle berührt der Graph die x-Achse nur – kein Vorzeichenwechsel. Bei einfacher und dreifacher schneidet er sie.', '(x-1)^2\\text{: Vorzeichenwechsel}', '(x-1)^2\\text{: Berührpunkt}', 'polynomials'),
  choiceBug('inverse-reciprocal', 'Umkehrfunktion als Kehrwert', 'f⁻¹ ist die Umkehrfunktion (Zuordnung rückwärts), nicht 1/f – das Hoch −1 ist hier kein Exponent.', 'f^{-1}(x)=\\frac{1}{f(x)}', 'f(f^{-1}(x))=x', 'inverse'),
  choiceBug('inverse-not-swapped', 'Variablen nicht getauscht', 'Nach x aufgelöst ist erst der halbe Weg – danach x und y tauschen, damit die Umkehrfunktion wieder von x abhängt.', 'f^{-1}:\\ x=\\frac{y-4}{2}', 'f^{-1}(x)=\\frac{x-4}{2}', 'inverse'),
  choiceBug('factor-k-confused', 'Wachstumsfaktor und k verwechselt', 'Bei f(t) = a·eᵏᵗ ist k = ln q, nicht der Faktor q selbst: 10 % Wachstum heißt q = 1,1 und k = ln 1,1.', 'f(t)=100\\cdot e^{1{,}1t}', 'f(t)=100\\cdot e^{\\ln(1{,}1)\\cdot t}', 'growth'),
  choiceBug('half-life-inverted', 'Halbwertszeit umgedreht', 'Aus e^{−kT} = ½ folgt kT = ln 2, also T = ln 2 / k – je größer k, desto kürzer die Halbwertszeit.', 'T=\\frac{k}{\\ln 2}', 'T=\\frac{\\ln 2}{k}', 'growth'),
  choiceBug('deg-rad-mixed', 'Grad und Bogenmaß gemischt', 'sin 30 ohne Gradzeichen meint 30 im Bogenmaß (knapp 5 Umläufe), nicht 30°. Umrechnen: 30° = π/6.', '\\sin 30=\\frac{1}{2}', '\\sin 30^{\\circ}=\\sin\\frac{\\pi}{6}=\\frac{1}{2}', 'trig-basics'),
  choiceBug('period-times-b', 'Periode als 2π·b', 'Ein Faktor b vor x lässt die Kurve b-mal so schnell schwingen – die Periode wird kürzer: p = 2π/b.', '\\sin(2x)\\text{: Periode }4\\pi', '\\sin(2x)\\text{: Periode }\\pi', 'sinusoid'),
  choiceBug('phase-c-not-cb', 'Verschiebung c statt c/b', 'sin(2x − π) erst ausklammern: sin(2(x − π/2)) – verschoben um π/2, nicht um π.', '\\sin(2x-\\pi)\\text{: um }\\pi', '\\sin(2x-\\pi)\\text{: um }\\tfrac{\\pi}{2}', 'sinusoid'),
  choiceBug('cosh-trig-identity', 'Trig-Identität auf cosh übertragen', 'Für Hyperbelfunktionen gilt cosh² − sinh² = 1 (Minus!), nicht cosh² + sinh² = 1.', '\\cosh^{2}x+\\sinh^{2}x=1', '\\cosh^{2}x-\\sinh^{2}x=1', 'hyperbolic'),
  choiceBug('removable-as-pole', 'Hebbare Lücke als Polstelle', 'Kürzt sich der Faktor (x − a) aus Zähler und Nenner heraus, ist x = a eine hebbare Lücke – kein Pol, keine senkrechte Asymptote.', '\\frac{x^2-1}{x-1}\\text{: Pol bei }1', '\\frac{x^2-1}{x-1}=x+1\\ (x\\neq 1)\\text{: Lücke}', 'rational'),
  choiceBug('horizontal-asymptote-degree', 'Waagerechte Asymptote falsch aus den Graden', 'Gleicher Grad: y = Quotient der Leitkoeffizienten. Zählergrad kleiner: y = 0. Zählergrad um 1 größer: schiefe Asymptote.', '\\frac{3x^2+1}{x^2-4}\\text{: }y=0', '\\frac{3x^2+1}{x^2-4}\\text{: }y=3', 'rational'),
  choiceBug('one-sided-sign', 'Einseitiger Grenzwert mit falschem Vorzeichen', 'Links vom Pol ist x − c negativ: 1/(x − 2) geht für x → 2⁻ gegen −∞, für x → 2⁺ gegen +∞.', '\\lim_{x\\to 2^-}\\frac{1}{x-2}=+\\infty', '\\lim_{x\\to 2^-}\\frac{1}{x-2}=-\\infty', 'limits'),
  choiceBug('delta-epsilon-swapped', 'δ und ε vertauscht', 'Bei f(x) = m·x gilt |f(x) − f(x₀)| = |m|·|x − x₀| < ε, also δ = ε/|m| – nicht m·ε.', '\\delta=3\\varepsilon', '\\delta=\\frac{\\varepsilon}{3}', 'epsilon-delta'),
  choiceBug('domain-forgotten', 'Bedingung für D vergessen', 'Alle Bedingungen sammeln: Nenner ≠ 0, Radikand ≥ 0, Argument des ln > 0 – und dann gemeinsam erfüllen.', 'f(x)=\\frac{\\sqrt{x}}{x-2}:\\ D=[0;\\infty[', 'D=[0;2[\\cup]2;\\infty[', 'max-domain'),
];

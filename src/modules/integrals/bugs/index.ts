/**
 * Fehlermuster Integrieren. Die Regel-Fehler sind falsche Integrationsregeln: Das ganze Integral wird mit genau
 * einer falschen Regel ausgerechnet. So erkennt die App sie auch, wenn jemand mehrere Schritte auf einmal macht.
 */
import type { BugPattern } from '@core/cas/types';
import { mutateEverywhere } from '@core/cas/bugs/helpers';
import { add, div, isOp, key, mul, neg, num, numR, op, pow, substitute, variables } from '@core/math/ast';
import { derivative, eTo, expArg, numOf } from '@core/math/derive';
import { antiderivative, boundsOf, evalAt, integral, slopeOf, type IntegrateHook } from '@core/math/integrate';
import * as Q from '@core/math/rational';
import { asLatex, type ExprNode, type Rational } from '@core/math/types';
import { itBug, itSkill } from '../ids';
import { partsOf } from '../rules';
import { factorsOf, neat } from '../rules/neat';
import { toPoly } from '../../equations/rules/poly';

type Mutate = BugPattern['mutate'];
const none: Mutate = () => [];
const has = (n: ExprNode, v: string): boolean => variables(n).has(v);
const nameOf = (v: ExprNode): string => (v.kind === 'sym' ? v.name : '');
const product = (xs: readonly ExprNode[]): ExprNode => (xs.length === 0 ? num(1) : xs.length === 1 ? xs[0]! : mul(...xs));

type Pair = { readonly buggy: ExprNode; readonly correct?: ExprNode } | undefined;
/** Jedes unbestimmte Integral einer Zeile einmal falsch ausrechnen. */
const onIntegral = (slug: string, f: (w: ExprNode, v: string, x: ExprNode) => Pair): Mutate => (ast) =>
  mutateEverywhere(ast, itBug(slug), (n) => {
    if (!isOp(n, 'Integral')) return [];
    const r = f(n.args[0]!, nameOf(n.args[1]!), n.args[1]!);
    return r && (!r.correct || key(r.buggy) !== key(r.correct)) ? [r] : [];
  });
/** Falsche Stammfunktion in unbestimmten und in bestimmten Integralen. */
const flawed = (slug: string, hook: IntegrateHook): Mutate => (ast) =>
  mutateEverywhere(ast, itBug(slug), (n) => {
    if (!(isOp(n, 'Integral') || isOp(n, 'DefInt'))) return [];
    const [w, x, a, b] = n.args as [ExprNode, ExprNode, ExprNode?, ExprNode?];
    const [right, bad] = [antiderivative(w, nameOf(x)), antiderivative(w, nameOf(x), hook)];
    if (!right || !bad) return [];
    const [buggy, correct] = [neat(bad), neat(right)];
    if (key(buggy) === key(correct)) return [];
    return [a && b ? { buggy: evalAt(buggy, x, a, b), correct: evalAt(correct, x, a, b) } : { buggy, correct }];
  });
/** Grenzen falsch eingesetzt. */
const bounds = (slug: string, f: (F: ExprNode, v: string, a: ExprNode, b: ExprNode) => ExprNode): Mutate => (ast) =>
  mutateEverywhere(ast, itBug(slug), (n) => {
    if (!(isOp(n, 'EvalAt') || isOp(n, 'DefInt'))) return [];
    const [w, x, a, b] = n.args as [ExprNode, ExprNode, ExprNode, ExprNode];
    const F = isOp(n, 'EvalAt') ? w : antiderivative(w, nameOf(x));
    return F ? [{ buggy: f(neat(F), nameOf(x), a, b), correct: boundsOf(neat(F), nameOf(x), a, b) }] : [];
  });

const pattern = (slug: string, title: string, misconception: string, wrong: string, right: string, skill: string, mutate: Mutate = none): BugPattern => ({
  id: itBug(slug),
  title,
  category: 'functions',
  misconception,
  wrongLaw: asLatex(wrong),
  correctLaw: asLatex(right),
  applicableTo: ['expression'],
  remediationSkills: [itSkill(skill)],
  mutate,
});

/** u^e mit Zahl e, auch √u; der Nenner von 1/uⁿ zählt hier nicht. */
const powerOf = (n: ExprNode, v: string): { u: ExprNode; e: Rational } | undefined => {
  if (!has(n, v) || expArg(n)) return undefined;
  if (n.kind === 'sym') return { u: n, e: Q.ONE };
  if (isOp(n, 'Sqrt')) return { u: n.args[0]!, e: Q.rat(1, 2) };
  const e = isOp(n, 'Power') ? numOf(n.args[1]!) : undefined;
  return e && isOp(n, 'Power') ? { u: n.args[0]!, e } : undefined;
};
/** Linearer, aber nicht bloßer Inhalt: Steigung a ≠ 1. */
const innerSlope = (u: ExprNode | undefined, v: string): Rational | undefined => {
  const a = u && u.kind !== 'sym' ? slopeOf(u, v) : undefined;
  const r = a && numOf(a);
  return r && !Q.eq(r, Q.ONE) ? r : undefined;
};
const insideOf = (n: ExprNode): ExprNode | undefined => {
  const e = expArg(n);
  if (e) return e;
  if (isOp(n, 'Divide')) return isOp(n.args[1]!, 'Power') || isOp(n.args[1]!, 'Sqrt') ? n.args[1].args[0] : n.args[1];
  return n.kind === 'op' && ['Power', 'Sqrt', 'Sin', 'Cos'].includes(n.op) ? n.args[0] : undefined;
};
/** Faktor 1/a falsch behandelt: mit `power` 1 weggelassen, mit 2 malgenommen statt geteilt. */
const innerWrong = (power: 1 | 2): IntegrateHook => (n, _go, v) => {
  if (isOp(n, 'Divide') && has(n.args[0]!, v)) return undefined;
  const a = innerSlope(insideOf(n), v);
  const F = a && antiderivative(n, v);
  return a && F ? mul(numR(power === 1 ? a : Q.mul(a, a)), F) : undefined;
};
/** k · F(g(x)), wenn w = k · f(g(x)) · g′(x) mit nicht linearem g; sonst undefined. */
function composite(w: ExprNode, v: string): { k: Rational; c: Rational; F: ExprNode } | undefined {
  const all = factorsOf(w);
  for (const p of all.parts.values()) {
    const g = expArg(p.base) ?? (p.base.kind === 'op' && ['Sin', 'Cos'].includes(p.base.op) && Q.eq(p.e, Q.ONE) ? p.base.args[0]! : p.base);
    if (g.kind === 'sym' || !has(g, v) || slopeOf(g, v)) continue;
    const dg = derivative(g, v);
    if (!dg) continue;
    const d = factorsOf(neat(dg));
    const others = new Map(all.parts);
    others.delete(key(p.base));
    const same = d.parts.size === others.size && [...d.parts].every(([k, x]) => others.has(k) && Q.eq(others.get(k)!.e, x.e));
    if (!same) continue;
    const U: ExprNode = { kind: 'sym', name: 'u_0' };
    const outer = expArg(p.base) ? eTo(U) : g === p.base ? pow(U, numR(p.e)) : op((p.base as { op: 'Sin' | 'Cos' }).op, U);
    const F = antiderivative(outer, 'u_0');
    if (F) return { k: Q.div(all.c, d.c)!, c: all.c, F: substitute(F, { u_0: g }) };
  }
  return undefined;
}

export const IT_BUG_PATTERNS: readonly BugPattern[] = [
  pattern('derived', 'Abgeleitet statt integriert', 'Beim Integrieren gehst du rückwärts: Die Hochzahl wird um 1 größer, nicht kleiner. Leite dein Ergebnis zur Probe ab.', '\\int x^3\\,dx=3x^2+C', '\\int x^3\\,dx=\\frac{x^4}{4}+C', 'powers', flawed('derived', (n, _go, v) => {
    if (n.kind === 'sym') return num(1);
    const p = powerOf(n, v);
    return p?.u.kind === 'sym' ? mul(numR(p.e), pow(p.u, numR(Q.sub(p.e, Q.ONE)))) : undefined;
  })),
  pattern('not-divided', 'Teilen durch die neue Hochzahl vergessen', 'Leitest du \\(x^4\\) ab, kommt eine 4 nach vorn. Damit am Ende \\(x^3\\) herauskommt, musst du vorher durch 4 teilen.', '\\int x^3\\,dx=x^4+C', '\\int x^3\\,dx=\\frac{x^4}{4}+C', 'powers', flawed('not-divided', (n, _go, v) => {
    const p = powerOf(n, v);
    return p?.u.kind === 'sym' && !Q.eq(p.e, Q.rat(-1)) ? pow(p.u, numR(Q.add(p.e, Q.ONE))) : undefined;
  })),
  pattern('constant-missing', '+ C vergessen', 'Zu jeder Funktion gibt es unendlich viele Stammfunktionen, nur in der Höhe verschoben. Das + C steht für diese unbekannte Höhe.', '\\int 2x\\,dx=x^2', '\\int 2x\\,dx=x^2+C', 'powers'),
  pattern('low-integrated', 'Nur den Nenner integriert', 'Ein Bruch wird nicht integriert, indem du den Nenner integrierst. Schreib ihn als Potenz. Und 1/x ist der Sonderfall mit ln.', '\\int\\frac{1}{x}\\,dx=\\frac{2}{x^2}+C', '\\int\\frac{1}{x}\\,dx=\\ln|x|+C', 'elementary', flawed('low-integrated', (n, go, v) => (isOp(n, 'Divide') && has(n.args[1]!, v) && !has(n.args[0]!, v) ? div(n.args[0]!, go(n.args[1]!)) : undefined))),
  pattern('sine-sign', 'Vorzeichen bei sin und cos vertauscht', 'Rückwärts sitzt das Minus beim Sinus: Aus sin wird minus cos, aus cos wird sin. Probe: minus cos abgeleitet ergibt sin.', '\\int\\sin x\\,dx=\\cos x+C', '\\int\\sin x\\,dx=-\\cos x+C', 'elementary', flawed('sine-sign', (n, _go, v) => {
    if (!(isOp(n, 'Sin') || isOp(n, 'Cos'))) return undefined;
    const F = antiderivative(n, v);
    return F ? neg(F) : undefined;
  })),
  pattern('bounds-swapped', 'Untere minus obere Grenze', 'Erst die obere Grenze einsetzen, dann die untere abziehen. Andersherum stimmt nur das Vorzeichen nicht.', '\\left[F(x)\\right]_a^b=F(a)-F(b)', '\\left[F(x)\\right]_a^b=F(b)-F(a)', 'definite', bounds('bounds-swapped', (F, v, a, b) => boundsOf(F, v, b, a))),
  pattern('lower-forgotten', 'Untere Grenze weggelassen', 'Auch die untere Grenze gehört dazu. Bei 0 kommt oft 0 heraus, aber nicht immer: \\(e^0\\) ist 1, und \\(\\cos 0\\) auch.', '\\int_1^3 2x\\,dx=3^2', '\\int_1^3 2x\\,dx=3^2-1^2', 'definite', bounds('lower-forgotten', (F, v, _a, b) => substitute(F, { [v]: b }))),
  pattern('area-signed', 'Integral für die Fläche gehalten', 'Stücke unter der x-Achse zählen im Integral negativ. Für die Fläche teilst du an den Nullstellen und nimmst jedes Stück positiv.', 'A=\\int_{-1}^{1}x^3\\,dx=0', 'A=\\left|\\int_{-1}^{0}x^3\\,dx\\right|+\\int_0^1 x^3\\,dx=\\frac{1}{2}', 'area'),
  pattern('between-flipped', 'Untere Kurve minus obere Kurve', 'Eine Fläche ist nie negativ. Zieh die untere Kurve von der oberen ab. Welche oben liegt, siehst du an einer Probestelle dazwischen.', 'A=\\int_0^1(x^2-x)\\,dx=-\\frac{1}{6}', 'A=\\int_0^1(x-x^2)\\,dx=\\frac{1}{6}', 'between'),
  pattern('inner-forgotten', 'Nicht durch die Zahl vor x geteilt', 'Beim Ableiten von \\((2x+1)^4\\) kommt noch eine 2 aus der Klammer dazu. Rückwärts musst du deshalb durch 2 teilen.', '\\int(2x+1)^3\\,dx=\\frac{(2x+1)^4}{4}+C', '\\int(2x+1)^3\\,dx=\\frac{(2x+1)^4}{8}+C', 'linear', flawed('inner-forgotten', innerWrong(1))),
  pattern('inner-multiplied', 'Mit der Zahl vor x malgenommen', 'Malnehmen gehört zum Ableiten. Beim Integrieren gehst du rückwärts und teilst.', '\\int e^{2x}\\,dx=2e^{2x}+C', '\\int e^{2x}\\,dx=\\frac{1}{2}e^{2x}+C', 'linear', flawed('inner-multiplied', innerWrong(2))),
  pattern('du-factor', 'Zahl aus du vergessen', 'Aus \\(u=x^2\\) wird \\(du=2x\\,dx\\). Steht nur \\(x\\,dx\\) da, ist das erst die Hälfte von du. Das ½ muss vor das Integral.', '\\int x\\cdot e^{x^2}\\,dx=e^{x^2}+C', '\\int x\\cdot e^{x^2}\\,dx=\\frac{1}{2}e^{x^2}+C', 'substitution', onIntegral('du-factor', (w, v) => {
    const s = composite(w, v);
    return s && !Q.eq(s.k, s.c) ? { buggy: neat(mul(numR(s.c), s.F)), correct: neat(mul(numR(s.k), s.F)) } : undefined;
  })),
  pattern('old-bounds', 'Alte Grenzen behalten', 'Die Grenzen gehören zu x. Rechnest du mit u weiter, musst du auch sie in u umrechnen.', '\\int_0^2 2x\\cdot e^{x^2}\\,dx=\\int_0^2 e^u\\,du', '\\int_0^2 2x\\cdot e^{x^2}\\,dx=\\int_0^4 e^u\\,du', 'substitution'),
  pattern('product-single', 'Produkt Faktor für Faktor integriert', 'Für Produkte gibt es keine so einfache Regel. Leite dein Ergebnis ab, dann siehst du zwei Summanden statt einem. Nimm die partielle Integration.', '\\int x\\cdot e^x\\,dx=\\frac{x^2}{2}\\cdot e^x+C', '\\int x\\cdot e^x\\,dx=x\\cdot e^x-e^x+C', 'parts', onIntegral('product-single', (w, v) => {
    if (!isOp(w, 'Multiply')) return undefined;
    const fs = w.args.filter((f) => has(f, v));
    if (fs.length < 2) return undefined;
    const Fs = fs.map((f) => antiderivative(f, v));
    return Fs.every(Boolean) ? { buggy: neat(product([...w.args.filter((f) => !has(f, v)), ...(Fs as ExprNode[])])) } : undefined;
  })),
  pattern('parts-sign', 'Plus statt Minus beim zweiten Integral', 'Die partielle Integration ist die Produktregel rückwärts. Der zweite Summand wandert auf die andere Seite und bekommt ein Minus.', "\\int u\\cdot v'\\,dx=u\\cdot v+\\int u'\\cdot v\\,dx", "\\int u\\cdot v'\\,dx=u\\cdot v-\\int u'\\cdot v\\,dx", 'parts', onIntegral('parts-sign', (w, v, x) => {
    const p = partsOf(w, v);
    const [V, du] = [p && antiderivative(p.dv, v), p && derivative(p.u, v)];
    if (!p || !V || !du) return undefined;
    const rest = integral(neat(mul(du, V)), x);
    return { buggy: add(neat(mul(p.u, V)), rest), correct: add(neat(mul(p.u, V)), neg(rest)) };
  })),
  pattern('whole-denominator', 'ln vom ganzen Nenner genommen', 'ln passt nur, wenn im Nenner etwas Einfaches wie x − 1 steht. Bei x² − 1 zerlegst du zuerst in Partialbrüche.', '\\int\\frac{1}{x^2-1}\\,dx=\\ln|x^2-1|+C', '\\int\\frac{1}{x^2-1}\\,dx=\\frac{1}{2}\\ln|x-1|-\\frac{1}{2}\\ln|x+1|+C', 'partial', onIntegral('whole-denominator', (w, v) => {
    if (!isOp(w, 'Divide')) return undefined;
    const low = toPoly(w.args[1]!, v);
    return low?.length === 3 && !has(w.args[0]!, v) ? { buggy: neat(mul(w.args[0]!, op('Ln', op('Abs', w.args[1]!)))) } : undefined;
  })),
  pattern('mean-not-divided', 'Mittelwert ohne Teilen', 'Das Integral ist die gesamte Menge. Für den Mittelwert verteilst du sie gleichmäßig, also teilst du durch die Breite.', '\\overline{f}=\\int_a^b f(x)\\,dx', '\\overline{f}=\\frac{1}{b-a}\\int_a^b f(x)\\,dx', 'mean'),
  pattern('rotation-square', 'Radius nicht quadriert', 'Jede dünne Scheibe ist ein Kreis, und seine Fläche ist \\(\\pi r^2\\). Der Radius ist die Höhe der Kurve, also gehört \\(f(x)^2\\) ins Integral.', 'V=\\pi\\int_a^b f(x)\\,dx', 'V=\\pi\\int_a^b f(x)^2\\,dx', 'rotation'),
  pattern('arc-square', 'Steigung unter der Wurzel nicht quadriert', "Die Formel ist der Satz des Pythagoras für winzige Stücke: 1 nach rechts, \\(f'(x)\\) nach oben. Beide Seiten werden quadriert.", "L=\\int_a^b\\sqrt{1+f'(x)}\\,dx", "L=\\int_a^b\\sqrt{1+f'(x)^2}\\,dx", 'arc'),
  pattern('endless', 'Unendlich lang für unendlich groß gehalten', 'Auch ein unendlich langer Streifen kann eine endliche Fläche haben, wenn er schnell genug schmaler wird. Rechne bis b und lass b dann wachsen.', '\\int_1^{\\infty}\\frac{1}{x^2}\\,dx=\\infty', '\\int_1^{\\infty}\\frac{1}{x^2}\\,dx=1', 'improper'),
];

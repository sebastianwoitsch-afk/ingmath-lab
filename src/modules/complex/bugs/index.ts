/** Fehlermuster Komplexe Zahlen und Schwingungen. */
import type { BugPattern } from '@core/cas/types';
import { div, equal, isOp, key, mul, neg, numR, op, add } from '@core/math/ast';
import * as Q from '@core/math/rational';
import { asLatex, type ExprNode, type Rational } from '@core/math/types';
import { toPoly } from '../../equations/rules/poly';
import { cxBug, cxSkill } from '../ids';
import { cart, has, quadOf, reduce, rootLine, Z } from '../rules';

const pattern = (slug: string, title: string, misconception: string, wrong: string, right: string, skill: string, wrongLines?: (ast: ExprNode) => readonly (ExprNode | undefined)[], on: 'expression' | 'equation' = 'expression'): BugPattern => ({
  id: cxBug(slug), title, category: 'functions', misconception, wrongLaw: asLatex(wrong), correctLaw: asLatex(right), applicableTo: [on], remediationSkills: [cxSkill(skill)],
  mutate: (ast) => (wrongLines ? wrongLines(ast).flatMap((b) => (b && key(b) !== key(ast) ? [{ patternId: cxBug(slug), at: [], before: ast, buggy: b, result: b }] : [])) : []),
});
const polyI = (n: ExprNode): readonly Rational[] | undefined => { try { return toPoly(n, 'i'); } catch { return undefined; } };
/** i² wie +1 behandelt; nur wenn wirklich ein i² vorkommt. */
const plus = (n: ExprNode): ExprNode | undefined => { const p = polyI(n); return p && p.some((c, k) => k >= 2 && !Q.isZero(c)) ? cart(...reduce(p, 1)) : undefined; };
const real = (r: Rational): ExprNode => (r.num < 0 ? neg(numR(Q.abs(r))) : numR(r));

export const CX_BUG_PATTERNS: readonly BugPattern[] = [
  pattern('i-squared', 'i² wie +1 gerechnet', 'i ist genau die Zahl, die mit sich selbst malgenommen −1 ergibt. Jedes i² dreht also ein Vorzeichen um.', 'i^2=1', 'i^2=-1', 'arith', (n) => {
    if (!isOp(n, 'Divide')) return [plus(n)];
    const [N, D] = n.args as [ExprNode, ExprNode];
    const [a, b] = [plus(N), plus(D)];
    return a || b ? [div(a ?? N, b ?? D), a && div(a, D), b && div(N, b)] : [];
  }),
  pattern('square-split', 'Mittleren Teil beim Quadrat vergessen', 'Die binomische Formel gilt auch mit i: Zwischen den beiden Quadraten steht noch \\(2abi\\).', '(a+bi)^2=a^2-b^2', '(a+bi)^2=a^2-b^2+2abi', 'arith', (n) => {
    if (!isOp(n, 'Power') || !isOp(n.args[0]!, 'Add') || n.args[1]!.kind !== 'num' || n.args[1]!.value.num !== 2) return [];
    const p = polyI(n.args[0]!);
    return p && p.length === 2 ? [cart(Q.sub(Q.mul(p[0]!, p[0]!), Q.mul(p[1]!, p[1]!)), Q.ZERO), cart(Q.add(Q.mul(p[0]!, p[0]!), Q.mul(p[1]!, p[1]!)), Q.ZERO)] : [];
  }),
  pattern('conj-below-only', 'Nur unten erweitert', 'Erweitern heißt: oben und unten mit derselben Zahl malnehmen. Nur dann bleibt der Wert gleich.', '\\frac{4+2i}{1+i}=\\frac{4+2i}{(1+i)(1-i)}', '\\frac{4+2i}{1+i}=\\frac{(4+2i)(1-i)}{(1+i)(1-i)}', 'divide', (n) => {
    if (!isOp(n, 'Divide') || !has(n.args[1]!, 'i') || isOp(n.args[1]!, 'Multiply')) return [];
    const p = polyI(n.args[1]!);
    if (!p || p.length !== 2) return [];
    return [div(n.args[0]!, Q.isZero(p[0]!) ? mul(n.args[1]!, { kind: 'sym', name: 'i' }) : numR(Q.add(Q.mul(p[0]!, p[0]!), Q.mul(p[1]!, p[1]!))))];
  }),
  pattern('conj-real', 'Falsches Vorzeichen gedreht', 'Beim Konjugieren dreht sich nur das Vorzeichen vor dem i. Der Realteil bleibt, wie er ist.', '\\overline{3+2i}=-3-2i', '\\overline{3+2i}=3-2i', 'divide'),
  pattern('modulus-with-i', 'i beim Betrag mitquadriert', 'Der Betrag ist die Länge des Zeigers. Für den Pythagoras zählen nur die Längen 3 und 4, nicht das i.', '|3+4i|=\\sqrt{3^2+(4i)^2}=\\sqrt{-7}', '|3+4i|=\\sqrt{3^2+4^2}=5', 'plane'),
  pattern('quadrant', 'Winkel im falschen Viertel', 'Der Rechner kennt nur den Bruch b durch a. Ob der Zeiger nach rechts oder links zeigt, sagt dir die Skizze. Zeigt er nach links, kommen 180° dazu.', '-1-i:\\;\\varphi=45^{\\circ}', '-1-i:\\;\\varphi=225^{\\circ}', 'plane'),
  pattern('sin-cos-swap', 'Sinus und Kosinus vertauscht', 'Der Kosinus gibt den Teil nach rechts, also die Zahl ohne i. Der Sinus gibt den Teil nach oben, er steht bei i.', 're^{i\\varphi}=r\\sin\\varphi+i\\,r\\cos\\varphi', 're^{i\\varphi}=r\\cos\\varphi+i\\,r\\sin\\varphi', 'polar'),
  pattern('angle-times', 'Winkel malgenommen', 'Beim Malnehmen werden die Längen malgenommen und die Winkel addiert: Eine Drehung kommt zur anderen dazu.', '2e^{i\\alpha}\\cdot 3e^{i\\beta}=6e^{i\\alpha\\beta}', '2e^{i\\alpha}\\cdot 3e^{i\\beta}=6e^{i(\\alpha+\\beta)}', 'polar-power'),
  pattern('one-root', 'Nur eine Wurzel gefunden', 'Eine Gleichung \\(z^n=a\\) hat genau n Lösungen. Sie liegen gleichmäßig auf einem Kreis verteilt.', 'z^3=8\\;\\text{hat 1 Lösung}', 'z^3=8\\;\\text{hat 3 Lösungen}', 'roots'),
  pattern('minus-lost', 'Minus unter der Wurzel weggelassen', 'Aus \\(\\sqrt{-9}\\) wird \\(3i\\) und nicht 3. Das i merkt sich, dass unter der Wurzel ein Minus stand.', '\\sqrt{-9}=3', '\\sqrt{-9}=3i', 'quadratic', (n) => {
    const f = quadOf(n);
    const h = f && Q.div(f.p, Q.rat(2))!;
    const r = f && h ? { m: Q.neg(h), R: Q.sub(Q.mul(h, h), f.q) } : rootLine(n);
    if (!r || r.R.num >= 0) return [];
    const w = Q.nthRoot(Q.abs(r.R), 2);
    if (w.kind !== 'exact') return [];
    const pm = op('PlusMinus', numR(w.value));
    return [equal(Z, Q.isZero(r.m) ? pm : add(real(r.m), pm))];
  }, 'equation'),
  pattern('impedance-sum', 'Widerstände einfach addiert', 'Spannung an R und Spannung an der Spule sind nicht gleichzeitig am höchsten. Die Zeiger stehen senkrecht aufeinander, also gilt der Pythagoras.', '|Z|=R+X', '|Z|=\\sqrt{R^2+X^2}', 'phasor'),
  pattern('double-root', 'Zweite Lösung bei doppelter Nullstelle vergessen', 'Zweimal dieselbe e-Funktion ergibt nur eine Lösung. Die zweite bekommst du mit einem x davor.', "y''-4y'+4y=0:\\;y=C_1e^{2x}+C_2e^{2x}", "y''-4y'+4y=0:\\;y=(C_1+C_2x)\\cdot e^{2x}", 'second-order'),
  pattern('parts-swapped', 'Dämpfung und Tempo vertauscht', 'Der Realteil steht in der e-Funktion und sagt, wie schnell es abklingt. Der Teil mit i steht in Sinus und Kosinus und sagt, wie schnell es schwingt.', '\\lambda=-1\\pm 2i:\\;e^{2x}\\cos(-x)', '\\lambda=-1\\pm 2i:\\;e^{-x}\\cos(2x)', 'vibration'),
  pattern('derive-twice', 'Beim zweiten Ableiten nicht quadriert', 'Zweimal ableiten holt die innere Zahl zweimal nach vorn und dreht das Vorzeichen: Aus \\(\\cos(2x)\\) wird \\(-4\\cos(2x)\\).', "\\left(\\cos(2x)\\right)''=-2\\cos(2x)", "\\left(\\cos(2x)\\right)''=-4\\cos(2x)", 'forced'),
  pattern('resonance-ansatz', 'Im Takt angestoßen und kein x davor', 'Schwingt der Antrieb genau im Eigentakt, steckt der Ansatz schon in der freien Lösung. Dann kommt ein x davor, und der Ausschlag wächst immer weiter.', "y''+4y=\\cos(2x):\\;y_p=A\\sin(2x)", "y''+4y=\\cos(2x):\\;y_p=A\\cdot x\\cdot\\sin(2x)", 'forced'),
  pattern('one-tank', 'Nur einen Tank betrachtet', 'Was aus dem einen Tank herausläuft, kommt im anderen an. Der Unterschied schrumpft deshalb doppelt so schnell.', "x'=-k(x-y),\\;y'=k(x-y):\\;\\left(x-y\\right)'=-k(x-y)", "x'=-k(x-y),\\;y'=k(x-y):\\;\\left(x-y\\right)'=-2k(x-y)", 'system'),
];

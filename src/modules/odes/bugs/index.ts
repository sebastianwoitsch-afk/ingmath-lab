/** Fehlermuster Differenzialgleichungen. Falsche Zeilen werden wie richtige über ihr Richtungsfeld verglichen. */
import type { BugPattern } from '@core/cas/types';
import { add, div, equal, isOp, key, mul, neg, sym, variables } from '@core/math/ast';
import { eTo, numOf } from '@core/math/derive';
import { constantOf } from '@core/math/ode';
import { asLatex, type ExprNode } from '@core/math/types';
import { factorsOf, fromFactors, neat } from '../../integrals/rules/neat';
import { dgBug, dgSkill } from '../ids';
import { expOf, factorK, timesK } from '../rules';
import { anti, C, contains, DY, has, isZero, linearForm, terms, timesExp, total, Y } from '../rules/terms';

const pattern = (slug: string, title: string, misconception: string, wrong: string, right: string, skill: string, wrongLines?: (ast: ExprNode) => readonly (ExprNode | undefined)[]): BugPattern => ({
  id: dgBug(slug),
  title,
  category: 'functions',
  misconception,
  wrongLaw: asLatex(wrong),
  correctLaw: asLatex(right),
  applicableTo: ['equation'],
  remediationSkills: [dgSkill(skill)],
  mutate: (ast) => (wrongLines && isOp(ast, 'Equal') ? wrongLines(ast).flatMap((b) => (b && key(b) !== key(ast) ? [{ patternId: dgBug(slug), at: [], before: ast, buggy: b, result: b }] : [])) : []),
});
const sides = (n: ExprNode): readonly [ExprNode, ExprNode] => (n as unknown as { args: readonly [ExprNode, ExprNode] }).args;
/** y' = a(x)·y ohne Störglied */
const homogeneous = (ast: ExprNode): ExprNode | undefined => { const f = linearForm(ast); return f && isZero(f.s) && !isZero(f.a) ? neat(neg(f.a)) : undefined; };
/** ln|y| = R + C → R */
const logLine = (ast: ExprNode): ExprNode | undefined => {
  const [l, r] = sides(ast);
  if (!isOp(l, 'Ln') || contains(ast, 'Integral')) return undefined;
  const u = isOp(l.args[0]!, 'Abs') ? l.args[0].args[0]! : l.args[0]!;
  return key(u) === key(Y) && has(r, 'C') ? total(terms(r).filter((t) => key(t) !== key(C))) : undefined;
};
const one = sym('C_0');
/** e^R ohne C davor */
const bare = (R: ExprNode): ExprNode => { const f = factorsOf(expOf(R, one)); const parts = new Map(f.parts); parts.delete(key(one)); return fromFactors({ c: f.c, parts }); };
/** −1/y = R + C → −1/R */
const inverseLine = (ast: ExprNode): ExprNode | undefined => {
  const [l, r] = sides(ast);
  const f = factorsOf(l);
  if (contains(ast, 'Integral') || contains(ast, 'Derive') || !has(r, 'C') || f.parts.size !== 1 || f.parts.get(key(Y))?.e.num !== -1) return undefined;
  return neat(div(fromFactors({ c: f.c, parts: new Map() }), total(terms(r).filter((t) => key(t) !== key(C)))));
};
const inhomogeneous = (ast: ExprNode) => { const f = linearForm(ast); return f && !isZero(f.s) && !isZero(f.a) ? f : undefined; };

export const DG_BUG_PATTERNS: readonly BugPattern[] = [
  pattern('order-power', 'Hochzahl für die Ordnung gehalten', 'Die Ordnung zählt Striche, nicht Hochzahlen. \\((y\')^2\\) hat nur einen Strich, also Ordnung 1.', "(y')^2+y=0\\;\\text{hat Ordnung }2", "(y')^2+y=0\\;\\text{hat Ordnung }1", 'classify'),
  pattern('x-nonlinear', 'x² macht die Gleichung nicht krumm', 'Linear heißt nur: y und seine Ableitungen kommen einzeln und in der ersten Potenz vor. Was mit x passiert, ist egal.', "y'+x^2y=0\\;\\text{ist nicht linear}", "y'+x^2y=0\\;\\text{ist linear}", 'classify'),
  pattern('check-half', 'Beim Einsetzen das Ableiten vergessen', 'Für die Probe brauchst du zwei Terme: y und die Ableitung y′. Setz beide ein, erst dann vergleichst du links mit rechts.', "y=e^{3x}\\Rightarrow y'=e^{3x}", "y=e^{3x}\\Rightarrow y'=3e^{3x}", 'check'),
  pattern('not-separated', 'Integriert, ohne vorher zu trennen', 'y hängt selbst von x ab. Solange es rechts neben x steht, darfst du es nicht wie eine Zahl behandeln. Bring es erst zu dy.', "y'=x\\cdot y\\Rightarrow y=\\frac{x^2}{2}\\cdot y+C", "y'=x\\cdot y\\Rightarrow\\int\\frac{1}{y}\\,dy=\\int x\\,dx", 'separate', (ast) => {
    const a = homogeneous(ast);
    const A = a && anti(a);
    return [A && equal(Y, add(neat(mul(A, Y)), C))];
  }),
  pattern('constant-late', 'C erst am Ende dazugezählt', 'Das C entsteht beim Integrieren und steht dann in der Hochzahl: \\(e^{R+C}=e^C\\cdot e^R\\). Aus dem Plus wird ein Mal.', 'y=e^{\\frac{x^2}{2}}+C', 'y=C\\cdot e^{\\frac{x^2}{2}}', 'separate', (ast) => {
    const a = homogeneous(ast);
    const R = logLine(ast) ?? (a && anti(a));
    const I = inverseLine(ast);
    return [R && equal(Y, add(bare(R), C)), I && equal(Y, add(I, C))];
  }),
  pattern('constant-missing', 'Konstante weggelassen', 'Ohne C findest du nur eine einzige Kurve. Die Gleichung hat aber unendlich viele, für jeden Startwert eine.', '\\int\\frac{1}{y}\\,dy=\\int x\\,dx\\Rightarrow\\ln|y|=\\frac{x^2}{2}', '\\int\\frac{1}{y}\\,dy=\\int x\\,dx\\Rightarrow\\ln|y|=\\frac{x^2}{2}+C', 'separate'),
  pattern('sign-lost', 'Minus beim Umstellen verloren', 'Bringst du 2y auf die andere Seite, dreht sich das Vorzeichen. Kontrolle: Bei \\(y\'+2y=0\\) muss y kleiner werden, also gehört ein Minus in die Hochzahl.', "y'+2y=0\\Rightarrow y=C\\cdot e^{2x}", "y'+2y=0\\Rightarrow y=C\\cdot e^{-2x}", 'homogeneous', (ast) => {
    if (key(sides(ast)[0]) === key(DY)) return [];
    const a = homogeneous(ast);
    return [a && equal(DY, neat(mul(neat(neg(a)), Y)))];
  }),
  pattern('start-is-c', 'Startwert für C gehalten', 'C ist nur dann der Startwert, wenn beim Einsetzen alles andere zu 1 oder 0 wird. Setz x und y immer erst ein.', '80=C\\cdot e^0+20\\Rightarrow C=80', '80=C\\cdot e^0+20\\Rightarrow C=60', 'initial', (ast) => {
    if ([...variables(ast)].join() !== 'C') return [];
    const [l] = sides(ast);
    const [v, right] = [numOf(l), constantOf(ast)];
    return [v && right !== undefined && Math.abs(v.num / v.den - right) > 1e-9 ? equal(C, l) : undefined];
  }),
  pattern('variation-stop', 'C′ für C gehalten', 'Beim Einsetzen bleibt \\(C\'(x)\\) übrig, nicht C selbst. Den Strich wirst du durch Integrieren los.', "\\left(y\\cdot e^x\\right)'=e^{3x}\\Rightarrow y\\cdot e^x=e^{3x}+C", "\\left(y\\cdot e^x\\right)'=e^{3x}\\Rightarrow y\\cdot e^x=\\frac{e^{3x}}{3}+C", 'variation', (ast) => {
    const [l, r] = sides(ast);
    if (isOp(l, 'Derive') && key(l) !== key(DY)) return [equal(l.args[0]!, add(...terms(r), C))];
    return [isOp(r, 'Integral') && !contains(l, 'Integral') && !isOp(l, 'Derive') ? equal(l, add(...terms(r.args[0]!), C)) : undefined];
  }),
  pattern('c-not-divided', 'C beim Teilen vergessen', 'Du teilst die ganze Seite durch den Faktor, also auch das C. Aus C wird dabei \\(C\\cdot e^{-x}\\).', 'y\\cdot e^x=e^{2x}+C\\Rightarrow y=e^x+C', 'y\\cdot e^x=e^{2x}+C\\Rightarrow y=e^x+C\\cdot e^{-x}', 'variation', (ast) => {
    const [l, r] = sides(ast);
    if (!isOp(l, 'Multiply') || l.args.length !== 2 || contains(ast, 'Derive') || contains(ast, 'Integral') || !has(r, 'C') || has(r, 'y')) return [];
    const K = l.args.find((a) => key(a) !== key(Y))!;
    const u = isOp(K, 'Power') && K.args[0]!.kind === 'const' ? K.args[1]! : undefined;
    return [u ? equal(Y, add(...terms(timesExp(total(terms(r).filter((t) => !has(t, 'C'))), neat(neg(u)))), C)) : undefined];
  }),
  pattern('stationary', 'Durch die Zahl vor y nicht geteilt', 'Ist y eine feste Zahl, dann ist \\(y\'=0\\). Übrig bleibt \\(2y=6\\), also \\(y=3\\) und nicht 6.', "y'+2y=6\\Rightarrow y_p=6", "y'+2y=6\\Rightarrow y_p=3", 'ansatz', (ast) => {
    const f = inhomogeneous(ast);
    const K = f && factorK(f.a);
    if (!f || !K || !numOf(f.a) || !numOf(f.s)) return [];
    return [equal(sym('y_p'), f.s), equal(Y, add(f.s, mul(C, timesK(eTo(neg(mul(f.a, sym('x')))), { kind: 'num', value: { num: 1, den: 1 } }))))];
  }),
  pattern('resonance', 'Ansatz, der schon verbraucht ist', 'Steht das Störglied schon in der homogenen Lösung, kommt beim Einsetzen links 0 heraus. Mal x nehmen, dann klappt es.', "y'+2y=e^{-2x}:\\;y_p=A\\cdot e^{-2x}", "y'+2y=e^{-2x}:\\;y_p=A\\cdot x\\cdot e^{-2x}", 'ansatz'),
  pattern('room-forgotten', 'Raumtemperatur vergessen', 'Kaffee wird nicht 0 °C kalt, sondern so warm wie das Zimmer. Es klingt nur der Unterschied zur Umgebung ab.', "T'=-k\\cdot T", "T'=-k\\cdot(T-20)", 'apply', (ast) => {
    const [l, r] = sides(ast);
    if (key(l) !== key(DY)) return [];
    const f = factorsOf(r);
    const base = [...f.parts.values()].find((p) => isOp(p.base, 'Add') && has(p.base, 'y') && !has(p.base, 'x'));
    return [base && f.parts.size === 1 ? equal(DY, neat(mul({ kind: 'num', value: f.c }, Y))) : undefined];
  }),
  pattern('straight-line', 'Gleichmäßig statt immer langsamer', 'Heißer Kaffee kühlt schnell ab, lauwarmer langsam. In gleichen Zeiten halbiert sich der Unterschied, er schrumpft nicht jedes Mal um gleich viele Grad.', '80\\to 50\\;\\Rightarrow\\;50\\to 20', '80\\to 50\\;\\Rightarrow\\;50\\to 35', 'apply'),
];
